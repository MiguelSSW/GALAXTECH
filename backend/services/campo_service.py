from fastapi import HTTPException
from mysql.connector import Error

from config.database import conectar_db
from models.campo_models import CampoBodegaUpdate, CampoEntregaUpdate
from services.table_resolver import error_base_datos, resolver_tabla


def _obtener_columnas(cursor, tabla):
    cursor.execute(f"SHOW COLUMNS FROM {tabla}")
    columnas = cursor.fetchall()
    return {
        columna["Field"] if isinstance(columna, dict) else columna[0]
        for columna in columnas
    }


def _normalizar_estado(estado):
    return (estado or "").strip().lower()


def _columna(columnas, *candidatas):
    for columna in candidatas:
        if columna in columnas:
            return columna
    return None


def _select_elementos(where_clause="", parametros=()):
    try:
        conexion = conectar_db()
        cursor = conexion.cursor(dictionary=True)
        tabla_solicitudes = resolver_tabla(cursor, "solicitudes")
        tabla_inventario = resolver_tabla(cursor, "inventario")
        columnas_productos = _obtener_columnas(cursor, "productos")
        columnas_inventario = _obtener_columnas(cursor, tabla_inventario)
        producto_id_columna = _columna(columnas_productos, "id_productos", "id_producto")
        inventario_producto_columna = _columna(columnas_inventario, "id_productos", "id_producto")
        producto_join = (
            f"p.{producto_id_columna} = i.{inventario_producto_columna}"
            if producto_id_columna and inventario_producto_columna
            else "1 = 0"
        )
        producto_id_select = (
            f"i.{inventario_producto_columna} AS id_producto"
            if inventario_producto_columna
            else "NULL AS id_producto"
        )
        ram_select = (
            "COALESCE(p.ram, p.capacidad_ram, '') AS capacidad_ram"
            if "ram" in columnas_productos and "capacidad_ram" in columnas_productos
            else "COALESCE(p.ram, '') AS capacidad_ram"
            if "ram" in columnas_productos
            else "COALESCE(p.capacidad_ram, '') AS capacidad_ram"
            if "capacidad_ram" in columnas_productos
            else "'' AS capacidad_ram"
        )
        disco_select = (
            "COALESCE(p.disco, p.capacidad_disco, '') AS capacidad_disco"
            if "disco" in columnas_productos and "capacidad_disco" in columnas_productos
            else "COALESCE(p.disco, '') AS capacidad_disco"
            if "disco" in columnas_productos
            else "COALESCE(p.capacidad_disco, '') AS capacidad_disco"
            if "capacidad_disco" in columnas_productos
            else "'' AS capacidad_disco"
        )
        serie_select = (
            "COALESCE(p.serie, i.serie) AS serie"
            if "serie" in columnas_productos
            else "i.serie AS serie"
        )
        hostname_select = (
            "COALESCE(i.hostname, p.hostname) AS hostname"
            if "hostname" in columnas_productos
            else "i.hostname AS hostname"
        )
        query = f"""
            SELECT
                r.id_registro,
                r.ticket_entrega,
                r.id_solicitante,
                r.id_user AS id_usuario,
                r.estado_solicitud,
                r.tipo_solicitud,
                r.observacion AS observaciones,
                CONCAT_WS(' ', us.nombre, us.apellido) AS solicitante_nombre,
                CONCAT_WS(' ', uu.nombre, uu.apellido) AS usuario_nombre,
                i.id_inventario,
                {producto_id_select},
                {hostname_select},
                COALESCE(p.tipo_activo, '') AS tipo_activo,
                COALESCE(p.marca, '') AS marca,
                COALESCE(p.modelo, '') AS modelo,
                {serie_select},
                {ram_select},
                {disco_select}
            FROM {tabla_solicitudes} r
            LEFT JOIN {tabla_inventario} i ON i.id_inventario = r.id_inventario
            LEFT JOIN productos p ON {producto_join}
            LEFT JOIN usuarios us ON us.id_user = r.id_solicitante
            LEFT JOIN usuarios uu ON uu.id_user = r.id_user
            {where_clause}
            ORDER BY r.id_registro DESC
        """
        cursor.execute(query, parametros)
        return cursor.fetchall()
    except Error as err:
        raise error_base_datos(err)
    finally:
        if "cursor" in locals():
            cursor.close()
        if "conexion" in locals() and conexion.is_connected():
            conexion.close()


def listar_elementos_asignados(id_ingeniero=None):
    where = "WHERE LOWER(TRIM(COALESCE(r.estado_solicitud, ''))) IN ('', 'pendiente')"
    parametros = []

    if id_ingeniero:
        where += " AND r.id_ingeniero = %s"
        parametros.append(str(id_ingeniero))

    return _select_elementos(where, tuple(parametros))


def listar_elementos_entregados(id_ingeniero=None):
    where = "WHERE LOWER(TRIM(COALESCE(r.estado_solicitud, ''))) = 'entregado'"
    parametros = []

    if id_ingeniero:
        where += " AND r.id_ingeniero = %s"
        parametros.append(str(id_ingeniero))

    return _select_elementos(where, tuple(parametros))


def listar_consulta_elementos(id_ingeniero=None):
    if id_ingeniero:
        return _select_elementos("WHERE r.id_ingeniero = %s", (str(id_ingeniero),))

    return _select_elementos()


def _obtener_relacion(cursor, id_registro, tabla_solicitudes, tabla_inventario):
    columnas_inventario = _obtener_columnas(cursor, tabla_inventario)
    id_producto_columna = _columna(columnas_inventario, "id_productos", "id_producto")
    id_producto_select = (
        f"i.{id_producto_columna} AS id_producto"
        if id_producto_columna
        else "NULL AS id_producto"
    )
    cursor.execute(
        f"""
        SELECT r.id_registro, r.id_inventario, {id_producto_select}
        FROM {tabla_solicitudes} r
        LEFT JOIN {tabla_inventario} i ON i.id_inventario = r.id_inventario
        WHERE r.id_registro = %s
        """,
        (id_registro,),
    )
    relacion = cursor.fetchone()
    if relacion is None:
        raise HTTPException(status_code=404, detail="Solicitud no encontrada")
    return relacion


def actualizar_entrega_campo(id_registro: int, datos: CampoEntregaUpdate):
    estado = _normalizar_estado(datos.estado_solicitud)
    if estado not in {"pendiente", "entregado"}:
        raise HTTPException(status_code=400, detail="Estado de solicitud invalido")

    try:
        conexion = conectar_db()
        cursor = conexion.cursor(dictionary=True)
        tabla_solicitudes = resolver_tabla(cursor, "solicitudes")
        tabla_inventario = resolver_tabla(cursor, "inventario")
        columnas_inventario = _obtener_columnas(cursor, tabla_inventario)
        columnas_productos = _obtener_columnas(cursor, "productos")
        producto_id_columna = _columna(columnas_productos, "id_productos", "id_producto")
        relacion = _obtener_relacion(cursor, id_registro, tabla_solicitudes, tabla_inventario)

        cursor.execute(
            f"""
            UPDATE {tabla_solicitudes}
            SET estado_solicitud = %s
            WHERE id_registro = %s
            """,
            (estado, id_registro),
        )

        if estado == "entregado":
            if relacion.get("id_inventario"):
                asignaciones = []
                parametros = []

                if "hostname" in columnas_inventario:
                    asignaciones.append("hostname = %s")
                    parametros.append((datos.hostname or "").strip() or None)
                if "estado_solicitud" in columnas_inventario:
                    asignaciones.append("estado_solicitud = %s")
                    parametros.append(estado)

                if asignaciones:
                    parametros.append(relacion["id_inventario"])
                    cursor.execute(
                        f"""
                        UPDATE {tabla_inventario}
                        SET {", ".join(asignaciones)}
                        WHERE id_inventario = %s
                        """,
                        tuple(parametros),
                    )

            if relacion.get("id_producto") and producto_id_columna and "hostname" in columnas_productos:
                cursor.execute(
                    f"UPDATE productos SET hostname = %s WHERE {producto_id_columna} = %s",
                    ((datos.hostname or "").strip() or None, relacion["id_producto"]),
                )

        conexion.commit()
        return {"message": "Entrega actualizada correctamente"}
    except HTTPException:
        raise
    except Error as err:
        raise error_base_datos(err)
    finally:
        if "cursor" in locals():
            cursor.close()
        if "conexion" in locals() and conexion.is_connected():
            conexion.close()


def actualizar_envio_bodega(id_registro: int, datos: CampoBodegaUpdate):
    campos_obligatorios = [
        datos.tipo_activo,
        datos.marca,
        datos.modelo,
        datos.capacidad_ram,
        datos.capacidad_disco,
        datos.estado_solicitud,
        datos.observacion,
    ]
    if any(not str(campo).strip() for campo in campos_obligatorios):
        raise HTTPException(status_code=400, detail="Todos los campos son obligatorios")

    try:
        conexion = conectar_db()
        cursor = conexion.cursor(dictionary=True)
        tabla_solicitudes = resolver_tabla(cursor, "solicitudes")
        tabla_inventario = resolver_tabla(cursor, "inventario")
        columnas_inventario = _obtener_columnas(cursor, tabla_inventario)
        columnas_productos = _obtener_columnas(cursor, "productos")
        producto_id_columna = _columna(columnas_productos, "id_productos", "id_producto")
        relacion = _obtener_relacion(cursor, id_registro, tabla_solicitudes, tabla_inventario)

        cursor.execute(
            f"""
            UPDATE {tabla_solicitudes}
            SET estado_solicitud = %s,
                observacion = %s
            WHERE id_registro = %s
            """,
            (datos.estado_solicitud.strip(), datos.observacion.strip(), id_registro),
        )

        if relacion.get("id_inventario"):
            asignaciones = []
            parametros = []
            for columna, valor in (
                ("serie", datos.serie),
                ("hostname", datos.hostname),
                ("estado_solicitud", datos.estado_solicitud),
                ("observacion", datos.observacion),
            ):
                if columna in columnas_inventario:
                    asignaciones.append(f"{columna} = %s")
                    parametros.append(valor.strip() if valor else None)

            if asignaciones:
                parametros.append(relacion["id_inventario"])
                cursor.execute(
                    f"""
                    UPDATE {tabla_inventario}
                    SET {", ".join(asignaciones)}
                    WHERE id_inventario = %s
                    """,
                    tuple(parametros),
                )

        if relacion.get("id_producto") and producto_id_columna:
            asignaciones = []
            parametros = []
            for columna, valor in (
                ("tipo_activo", datos.tipo_activo),
                ("marca", datos.marca),
                ("modelo", datos.modelo),
                ("serie", datos.serie),
                (_columna(columnas_productos, "ram", "capacidad_ram"), datos.capacidad_ram),
                (_columna(columnas_productos, "disco", "capacidad_disco"), datos.capacidad_disco),
                ("hostname", datos.hostname),
            ):
                if columna and columna in columnas_productos:
                    asignaciones.append(f"{columna} = %s")
                    parametros.append(valor.strip() if valor else None)

            if asignaciones:
                parametros.append(relacion["id_producto"])
                cursor.execute(
                    f"""
                    UPDATE productos
                    SET {", ".join(asignaciones)}
                    WHERE {producto_id_columna} = %s
                    """,
                    tuple(parametros),
                )

        conexion.commit()
        return {"message": "Envio a bodega actualizado correctamente"}
    except HTTPException:
        raise
    except Error as err:
        raise error_base_datos(err)
    finally:
        if "cursor" in locals():
            cursor.close()
        if "conexion" in locals() and conexion.is_connected():
            conexion.close()
