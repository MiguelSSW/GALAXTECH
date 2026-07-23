from fastapi import HTTPException
from mysql.connector import Error
from datetime import date
import re
from config.database import conectar_db
from models.inventario_total_models import inventariototal
from services.table_resolver import error_base_datos, resolver_tabla


def _obtener_columnas(cursor, tabla):
    cursor.execute(f"SHOW COLUMNS FROM {tabla}")
    columnas = cursor.fetchall()
    return {
        columna["Field"] if isinstance(columna, dict) else columna[0]
        for columna in columnas
    }


def _obtener_columnas_meta(cursor, tabla):
    cursor.execute(f"SHOW COLUMNS FROM {tabla}")
    return {
        (columna["Field"] if isinstance(columna, dict) else columna[0]): columna
        for columna in cursor.fetchall()
    }


def _meta_valor(meta, nombre, indice):
    return meta[nombre] if isinstance(meta, dict) else meta[indice]


def _nombre_completo_usuario(cursor, id_user):
    if not id_user:
        return None

    cursor.execute("SELECT nombre, apellido FROM usuarios WHERE id_user = %s", (id_user,))
    usuario = cursor.fetchone()
    if not usuario:
        return None

    if isinstance(usuario, dict):
        return " ".join(
            str(valor) for valor in (usuario.get("nombre"), usuario.get("apellido")) if valor
        )

    return " ".join(str(valor) for valor in usuario if valor)


def _columna(columnas, *candidatas):
    for columna in candidatas:
        if columna in columnas:
            return columna
    return None


def _obtener_producto(cursor, id_producto):
    if not id_producto:
        return {}

    columnas_productos = _obtener_columnas(cursor, "productos")
    id_columna = _columna(columnas_productos, "id_productos", "id_producto")
    if not id_columna:
        return {}

    columnas_select = [
        columna
        for columna in ("tipo_activo", "fecha_recepcion", "hostname")
        if columna in columnas_productos
    ]
    if not columnas_select:
        return {}

    cursor.execute(
        f"SELECT {', '.join(columnas_select)} FROM productos WHERE {id_columna} = %s LIMIT 1",
        (id_producto,),
    )
    producto = cursor.fetchone()
    if not producto:
        return {}

    if isinstance(producto, dict):
        return producto

    return {
        columna: producto[indice]
        for indice, columna in enumerate(columnas_select)
        if indice < len(producto)
    }


def _valor_estado_inventario(columnas_meta):
    estado = columnas_meta.get("estado")
    if not estado:
        return None

    tipo = _meta_valor(estado, "Type", 1)
    valor_default = _meta_valor(estado, "Default", 4)

    if valor_default not in (None, ""):
        return valor_default

    enum_valores = re.findall(r"'((?:[^']|\\')*)'", tipo or "")
    if enum_valores:
        return enum_valores[0].replace("\\'", "'")

    return "disponible"


def _valor_por_tipo(meta):
    tipo = (_meta_valor(meta, "Type", 1) or "").lower()

    if tipo.startswith("enum("):
        enum_valores = re.findall(r"'((?:[^']|\\')*)'", tipo)
        return enum_valores[0].replace("\\'", "'") if enum_valores else ""
    if any(fragmento in tipo for fragmento in ("int", "decimal", "float", "double")):
        return 0
    if any(fragmento in tipo for fragmento in ("date", "time", "year")):
        return date.today().isoformat()

    return "Inventario"


def _valor_obligatorio_inventario(columna, meta, datos: inventariototal, id_inventario, producto):
    if columna == "id_inventario":
        return id_inventario
    if columna in {"id_producto", "id_productos"}:
        return datos.id_producto
    if columna == "serie":
        return datos.serie
    if columna == "fecha_recepcion":
        return datos.fecha_recepcion or producto.get("fecha_recepcion") or date.today().isoformat()
    if columna == "categoria_reporte":
        return producto.get("tipo_activo") or "Inventario"
    if columna == "orden_compra":
        return datos.orden_compra or 0
    if columna == "id_proveedor":
        return datos.id_proveedor or 0
    if columna == "estado":
        return datos.estado or _valor_estado_inventario({columna: meta})
    if columna == "hostname":
        return datos.hostname or producto.get("hostname") or ""
    if columna == "estado_solicitud":
        return datos.estado_solicitud or "pendiente"
    if columna == "observacion":
        return datos.observacion or ""

    return _valor_por_tipo(meta)


def _completar_columnas_obligatorias_inventario(valores_base, columnas_meta, datos, id_inventario, producto):
    valores = dict(valores_base)

    for columna, meta in columnas_meta.items():
        null = _meta_valor(meta, "Null", 2)
        default = _meta_valor(meta, "Default", 4)
        extra = (_meta_valor(meta, "Extra", 5) or "").lower()

        if null == "NO" and default is None and "auto_increment" not in extra and columna not in valores:
            valores[columna] = _valor_obligatorio_inventario(
                columna,
                meta,
                datos,
                id_inventario,
                producto,
            )

    return valores


def _datos_con_usuario(cursor, datos: inventariototal):
    entregado_a_usuario = _nombre_completo_usuario(cursor, datos.id_user)
    if entregado_a_usuario:
        datos.entregado_a_usuario = entregado_a_usuario
    return datos


def _sincronizar_producto(cursor, datos: inventariototal):
    columnas_productos = _obtener_columnas(cursor, "productos")
    id_columna = _columna(columnas_productos, "id_productos", "id_producto")
    asignaciones = []
    parametros = []

    for columna, valor in (
        ("fecha_recepcion", datos.fecha_recepcion),
        ("serie", datos.serie),
        ("hostname", datos.hostname),
    ):
        columna_real = _columna(columnas_productos, columna)
        if columna_real:
            asignaciones.append(f"{columna_real} = %s")
            parametros.append(valor)

    if not asignaciones or not id_columna:
        return

    parametros.append(datos.id_producto)
    cursor.execute(
        f"""
        UPDATE productos
        SET {", ".join(asignaciones)}
        WHERE {id_columna} = %s
        """,
        tuple(parametros),
    )


def _sincronizar_solicitud(cursor, tabla_solicitudes, id_inventario, datos: inventariototal):
    columnas_solicitudes = _obtener_columnas(cursor, tabla_solicitudes)
    valores_solicitud = {
        "orden_de_compra": datos.orden_compra,
        "ticket_entrega": datos.ticket_asignacion,
        "id_user": datos.id_user,
        "id_ingeniero": datos.id_ingeniero,
        "estado_solicitud": datos.estado_solicitud,
        "observacion": datos.observacion,
    }
    asignaciones = []
    parametros = []

    for columna, valor in valores_solicitud.items():
        if columna in columnas_solicitudes:
            asignaciones.append(f"{columna} = %s")
            parametros.append(valor)

    if not asignaciones:
        return

    tiene_datos_asignacion = any(
        valor not in (None, "")
        for valor in (
            datos.ticket_asignacion,
            datos.ticket_bodega,
            datos.id_user,
            datos.id_ingeniero,
            datos.fecha_asignacion,
            datos.estado_solicitud,
            datos.observacion,
        )
    )

    cursor.execute(
        f"""
        SELECT id_registro
        FROM {tabla_solicitudes}
        WHERE id_inventario = %s
        ORDER BY id_registro DESC
        LIMIT 1
        """,
        (id_inventario,),
    )
    solicitud = cursor.fetchone()

    if not solicitud:
        if not tiene_datos_asignacion:
            return

        cursor.execute(f"SELECT COALESCE(MAX(id_registro), 0) + 1 FROM {tabla_solicitudes}")
        id_registro = cursor.fetchone()[0]
        valores_base = {
            "id_registro": id_registro,
            "fecha_registro": datos.fecha_asignacion or datos.fecha_recepcion,
            "tipo_solicitud": "Asignacion",
            "orden_de_compra": datos.orden_compra,
            "descripcion_solicitud": datos.observacion or "Asignacion de inventario",
            "id_user": datos.id_user,
            "id_ingeniero": datos.id_ingeniero,
            "id_inventario": id_inventario,
            "ticket_entrega": datos.ticket_asignacion,
            "ticket_bodega": datos.ticket_bodega,
            "estado_solicitud": datos.estado_solicitud or "pendiente",
            "observacion": datos.observacion,
        }
        columnas_insert = [
            columna
            for columna, valor in valores_base.items()
            if columna in columnas_solicitudes and valor is not None
        ]
        placeholders = ", ".join(["%s"] * len(columnas_insert))
        cursor.execute(
            f"""
            INSERT INTO {tabla_solicitudes} ({", ".join(columnas_insert)})
            VALUES ({placeholders})
            """,
            tuple(valores_base[columna] for columna in columnas_insert),
        )
        return

    parametros.append(id_inventario)
    cursor.execute(
        f"""
        UPDATE {tabla_solicitudes}
        SET {", ".join(asignaciones)}
        WHERE id_inventario = %s
        ORDER BY id_registro DESC
        LIMIT 1
        """,
        tuple(parametros),
    )


def _valor_inventario(datos: inventariototal, columna):
    valores = {
        "id_producto": datos.id_producto,
        "id_productos": datos.id_producto,
        "serie": datos.serie,
        "fecha_recepcion": datos.fecha_recepcion,
        "orden_compra": datos.orden_compra,
        "id_proveedor": datos.id_proveedor,
        "estado": datos.estado,
        "hostname": datos.hostname,
        "ticket_asignacion": datos.ticket_asignacion,
        "ticket_bodega": datos.ticket_bodega,
        "entregado_a_usuario": datos.entregado_a_usuario,
        "fecha_asignacion": datos.fecha_asignacion,
        "id_user": datos.id_user,
        "id_ingeniero": datos.id_ingeniero,
        "estado_solicitud": datos.estado_solicitud,
        "observacion": datos.observacion,
    }
    return valores[columna]


def _columnas_inventario_guardables(columnas_inventario):
    posibles = [
        "id_productos",
        "id_producto",
        "serie",
        "fecha_recepcion",
        "orden_compra",
        "id_proveedor",
        "estado",
        "hostname",
        "ticket_asignacion",
        "ticket_bodega",
        "entregado_a_usuario",
        "fecha_asignacion",
        "id_user",
        "id_ingeniero",
        "estado_solicitud",
        "observacion",
    ]
    return [columna for columna in posibles if columna in columnas_inventario]


def insertar_inventariototal(datos: inventariototal):
    try:
        conexion = conectar_db()
        cursor = conexion.cursor()
        tabla_inventario = resolver_tabla(cursor, "inventario")
        tabla_solicitudes = resolver_tabla(cursor, "solicitudes")
        columnas_meta_inventario = _obtener_columnas_meta(cursor, tabla_inventario)
        columnas_inventario = set(columnas_meta_inventario)
        datos = _datos_con_usuario(cursor, datos)
        producto = _obtener_producto(cursor, datos.id_producto)
        cursor.execute(f"SELECT COALESCE(MAX(id_inventario), 0) + 1 FROM {tabla_inventario}")
        id_generado = cursor.fetchone()[0]

        valores_base = {
            "id_inventario": id_generado,
            **{
                columna: _valor_inventario(datos, columna)
                for columna in _columnas_inventario_guardables(columnas_inventario)
            },
        }
        valores = _completar_columnas_obligatorias_inventario(
            valores_base,
            columnas_meta_inventario,
            datos,
            id_generado,
            producto,
        )
        columnas = [
            columna
            for columna, valor in valores.items()
            if columna in columnas_inventario and valor is not None
        ]
        parametros = [valores[columna] for columna in columnas]
        placeholders = ", ".join(["%s"] * len(columnas))
        query = f"""
            INSERT INTO {tabla_inventario} ({", ".join(columnas)})
            VALUES ({placeholders})
        """

        cursor.execute(query, parametros)
        _sincronizar_producto(cursor, datos)
        _sincronizar_solicitud(cursor, tabla_solicitudes, id_generado, datos)
        conexion.commit()

        return {
            "id_inventario": id_generado,
            "id_producto": datos.id_producto,
            "serie": datos.serie,
            "fecha_recepcion": datos.fecha_recepcion,
            "orden_compra": datos.orden_compra,
            "id_proveedor": datos.id_proveedor,
            "estado": datos.estado,
            "hostname": datos.hostname,
            "ticket_asignacion": datos.ticket_asignacion,
            "ticket_bodega": datos.ticket_bodega,
            "entregado_a_usuario": datos.entregado_a_usuario,
            "fecha_asignacion": datos.fecha_asignacion,
            "id_user": datos.id_user,
            "id_ingeniero": datos.id_ingeniero,
            "estado_solicitud": datos.estado_solicitud,
            "observacion": datos.observacion
        }

    except Error as err:
        raise error_base_datos(err)
    finally:
        if "cursor" in locals():
            cursor.close()
        if "conexion" in locals() and conexion.is_connected():
            conexion.close()

def listar_inventariototal():
    try:
        conexion = conectar_db()
        cursor = conexion.cursor(dictionary=True)
        tabla_inventario = resolver_tabla(cursor, "inventario")
        tabla_solicitudes = resolver_tabla(cursor, "solicitudes")
        columnas_inventario = _obtener_columnas(cursor, tabla_inventario)
        columnas_productos = _obtener_columnas(cursor, "productos")
        columnas_solicitudes = _obtener_columnas(cursor, tabla_solicitudes)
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
            "COALESCE(p.ram, p.capacidad_ram, '') AS ram"
            if "ram" in columnas_productos and "capacidad_ram" in columnas_productos
            else "COALESCE(p.ram, '') AS ram"
            if "ram" in columnas_productos
            else "COALESCE(p.capacidad_ram, '') AS ram"
            if "capacidad_ram" in columnas_productos
            else "'' AS ram"
        )
        disco_select = (
            "COALESCE(p.disco, p.capacidad_disco, '') AS disco"
            if "disco" in columnas_productos and "capacidad_disco" in columnas_productos
            else "COALESCE(p.disco, '') AS disco"
            if "disco" in columnas_productos
            else "COALESCE(p.capacidad_disco, '') AS disco"
            if "capacidad_disco" in columnas_productos
            else "'' AS disco"
        )
        hostname_producto_select = (
            "COALESCE(p.hostname, i.hostname) AS hostname_producto"
            if "hostname" in columnas_productos
            else "i.hostname AS hostname_producto"
        )
        fecha_recepcion_select = (
            "COALESCE(p.fecha_recepcion, i.fecha_recepcion) AS fecha_recepcion"
            if "fecha_recepcion" in columnas_productos and "fecha_recepcion" in columnas_inventario
            else "p.fecha_recepcion AS fecha_recepcion"
            if "fecha_recepcion" in columnas_productos
            else "i.fecha_recepcion AS fecha_recepcion"
        )
        orden_compra_select = (
            "i.orden_compra AS orden_compra"
            if "orden_compra" in columnas_inventario
            else "r.orden_de_compra AS orden_compra"
            if "orden_de_compra" in columnas_solicitudes
            else "NULL AS orden_compra"
        )
        estado_solicitud_select = (
            "COALESCE(r.estado_solicitud, i.estado_solicitud) AS estado_solicitud"
            if "estado_solicitud" in columnas_inventario and "estado_solicitud" in columnas_solicitudes
            else "r.estado_solicitud AS estado_solicitud"
            if "estado_solicitud" in columnas_solicitudes
            else "NULL AS estado_solicitud"
        )
        observacion_select = (
            "COALESCE(r.observacion, i.observacion) AS observacion"
            if "observacion" in columnas_inventario and "observacion" in columnas_solicitudes
            else "r.observacion AS observacion"
            if "observacion" in columnas_solicitudes
            else "NULL AS observacion"
        )
        cursor.execute(
            f"""
            SELECT
                i.*,
                {producto_id_select},
                {fecha_recepcion_select},
                {orden_compra_select},
                {estado_solicitud_select},
                {observacion_select},
                COALESCE(p.tipo_activo, '') AS tipo_activo,
                COALESCE(p.marca, '') AS marca,
                COALESCE(p.modelo, '') AS modelo,
                {ram_select},
                {disco_select},
                {hostname_producto_select},
                COALESCE(pr.nombre, '') AS proveedor_nombre,
                CONCAT_WS(' ', u.nombre, u.apellido) AS usuario_nombre,
                COALESCE(ing.nombre, '') AS ingeniero_nombre
            FROM {tabla_inventario} i
            LEFT JOIN productos p ON {producto_join}
            LEFT JOIN (
                SELECT s1.*
                FROM {tabla_solicitudes} s1
                INNER JOIN (
                    SELECT id_inventario, MAX(id_registro) AS id_registro
                    FROM {tabla_solicitudes}
                    GROUP BY id_inventario
                ) ult ON ult.id_registro = s1.id_registro
            ) r ON r.id_inventario = i.id_inventario
            LEFT JOIN proveedores pr ON pr.id_proveedor = i.id_proveedor
            LEFT JOIN usuarios u ON u.id_user = i.id_user
            LEFT JOIN ingenieros ing ON ing.id_ingeniero = i.id_ingeniero
            ORDER BY i.id_inventario DESC
            """
        )
        return cursor.fetchall()
    except Error as err:
        raise error_base_datos(err)
    finally:
        if "cursor" in locals():
            cursor.close()
        if "conexion" in locals() and conexion.is_connected():
            conexion.close()


def actualizar_inventariototal(id_inventario: int, datos: inventariototal):
    try:
        conexion = conectar_db()
        cursor = conexion.cursor()
        tabla_inventario = resolver_tabla(cursor, "inventario")
        tabla_solicitudes = resolver_tabla(cursor, "solicitudes")
        columnas_inventario = _obtener_columnas(cursor, tabla_inventario)
        datos = _datos_con_usuario(cursor, datos)
        cursor.execute(
            f"SELECT id_inventario FROM {tabla_inventario} WHERE id_inventario = %s",
            (id_inventario,),
        )

        if cursor.fetchone() is None:
            raise HTTPException(status_code=404, detail="Inventario no encontrado")

        columnas = _columnas_inventario_guardables(columnas_inventario)
        asignaciones = [f"{columna} = %s" for columna in columnas]
        parametros = [_valor_inventario(datos, columna) for columna in columnas]
        parametros.append(id_inventario)
        query = f"""
            UPDATE {tabla_inventario}
            SET {", ".join(asignaciones)}
            WHERE id_inventario = %s
        """

        cursor.execute(query, parametros)
        _sincronizar_producto(cursor, datos)
        _sincronizar_solicitud(cursor, tabla_solicitudes, id_inventario, datos)
        conexion.commit()

        return {
            "id_inventario": id_inventario,
            "id_producto": datos.id_producto,
            "serie": datos.serie,
            "fecha_recepcion": datos.fecha_recepcion,
            "orden_compra": datos.orden_compra,
            "id_proveedor": datos.id_proveedor,
            "estado": datos.estado,
            "hostname": datos.hostname,
            "ticket_asignacion": datos.ticket_asignacion,
            "ticket_bodega": datos.ticket_bodega,
            "entregado_a_usuario": datos.entregado_a_usuario,
            "fecha_asignacion": datos.fecha_asignacion,
            "id_user": datos.id_user,
            "id_ingeniero": datos.id_ingeniero,
            "estado_solicitud": datos.estado_solicitud,
            "observacion": datos.observacion,
        }
    except HTTPException:
        raise
    except Error as err:
        raise error_base_datos(err)
    finally:
        if "cursor" in locals():
            cursor.close()
        if "conexion" in locals() and conexion.is_connected():
            conexion.close()


def eliminar_inventariototal(id_inventario: int):
    try:
        conexion = conectar_db()
        cursor = conexion.cursor()
        tabla_inventario = resolver_tabla(cursor, "inventario")
        cursor.execute(f"DELETE FROM {tabla_inventario} WHERE id_inventario = %s", (id_inventario,))
        conexion.commit()

        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Inventario no encontrado")

        return {"message": "Inventario eliminado correctamente"}
    except HTTPException:
        raise
    except Error as err:
        raise error_base_datos(err)
    finally:
        if "cursor" in locals():
            cursor.close()
        if "conexion" in locals() and conexion.is_connected():
            conexion.close()
