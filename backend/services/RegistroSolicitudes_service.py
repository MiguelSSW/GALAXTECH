from fastapi import HTTPException
from mysql.connector import Error
from datetime import date
import re
from config.database import conectar_db
from models.registro_solicitudes_models import registrosolicitudes
from services.table_resolver import error_base_datos, resolver_tabla


def _obtener_columnas(cursor, tabla):
    cursor.execute(f"SHOW COLUMNS FROM {tabla}")
    return {columna[0] for columna in cursor.fetchall()}


def _obtener_columnas_meta(cursor, tabla):
    cursor.execute(f"SHOW COLUMNS FROM {tabla}")
    return {columna[0]: columna for columna in cursor.fetchall()}


def _columna(columnas, *candidatas):
    for columna in candidatas:
        if columna in columnas:
            return columna
    return None


def _obtener_nombre_usuario(cursor, id_user):
    if not id_user:
        return None

    cursor.execute("SELECT nombre FROM usuarios WHERE id_user = %s", (id_user,))
    usuario = cursor.fetchone()
    return usuario[0] if usuario else str(id_user)


def _obtener_nombre_completo_usuario(cursor, id_user):
    if not id_user:
        return None

    cursor.execute("SELECT nombre, apellido FROM usuarios WHERE id_user = %s", (id_user,))
    usuario = cursor.fetchone()
    if not usuario:
        return str(id_user)

    return " ".join(str(valor) for valor in usuario if valor)


def _obtener_primer_proveedor(cursor):
    cursor.execute("SHOW TABLES LIKE %s", ("proveedores",))
    if not cursor.fetchone():
        return 0

    cursor.execute("SELECT id_proveedor FROM proveedores ORDER BY id_proveedor ASC LIMIT 1")
    proveedor = cursor.fetchone()
    return proveedor[0] if proveedor else 0


def _valor_estado_inventario(columnas_meta):
    estado = columnas_meta.get("estado")
    if not estado:
        return None

    tipo = estado[1]
    valor_default = estado[4]

    if valor_default not in (None, ""):
        return valor_default

    enum_valores = re.findall(r"'((?:[^']|\\')*)'", tipo or "")
    if enum_valores:
        return enum_valores[0].replace("\\'", "'")

    return "disponible"


def _valor_obligatorio_inventario(columna, meta, producto_dict, serie, id_inventario):
    if columna == "id_inventario":
        return id_inventario
    if columna in {"id_producto", "id_productos"}:
        return producto_dict.get("id_producto") or producto_dict.get("id_productos")
    if columna == "serie":
        return serie
    if columna == "fecha_recepcion":
        return producto_dict.get("fecha_recepcion") or date.today().isoformat()
    if columna == "categoria_reporte":
        return producto_dict.get("tipo_activo") or "Inventario"
    if columna == "id_proveedor":
        return None
    if columna == "estado":
        return _valor_estado_inventario({columna: meta})
    if columna == "hostname":
        return producto_dict.get("hostname")
    if columna == "estado_solicitud":
        return "pendiente"

    tipo = meta[1]
    if (tipo or "").startswith("enum("):
        enum_valores = re.findall(r"'((?:[^']|\\')*)'", tipo)
        return enum_valores[0].replace("\\'", "'") if enum_valores else ""
    if any(fragmento in (tipo or "") for fragmento in ("int", "decimal", "float", "double")):
        return 0
    if any(fragmento in (tipo or "") for fragmento in ("date", "time", "year")):
        return date.today().isoformat()

    return "Inventario"


def _completar_columnas_obligatorias(valores_base, columnas_meta, producto_dict, serie, id_inventario):
    valores = dict(valores_base)

    for columna, meta in columnas_meta.items():
        null = meta[2]
        default = meta[4]
        extra = meta[5] or ""

        if null == "NO" and default is None and "auto_increment" not in extra.lower() and columna not in valores:
            valores[columna] = _valor_obligatorio_inventario(
                columna,
                meta,
                producto_dict,
                serie,
                id_inventario,
            )

    return valores


def _resolver_o_crear_inventario_por_serie(cursor, tabla_inventario, serie):
    serie = str(serie or "").strip()
    if not serie:
        return ""

    columnas_meta_inventario = _obtener_columnas_meta(cursor, tabla_inventario)
    columnas_inventario = set(columnas_meta_inventario)
    cursor.execute(
        f"""
        SELECT id_inventario
        FROM {tabla_inventario}
        WHERE serie = %s
        ORDER BY id_inventario DESC
        LIMIT 1
        """,
        (serie,),
    )
    inventario = cursor.fetchone()
    if inventario:
        return str(inventario[0])

    columnas_productos = _obtener_columnas(cursor, "productos")
    producto_id_columna = _columna(columnas_productos, "id_productos", "id_producto")
    inventario_producto_columna = _columna(columnas_inventario, "id_productos", "id_producto")

    if not producto_id_columna or not inventario_producto_columna or "serie" not in columnas_productos:
        return ""

    columnas_productos_lista = list(columnas_productos)
    cursor.execute(
        f"""
        SELECT {", ".join(columnas_productos_lista)}
        FROM productos
        WHERE serie = %s
        ORDER BY {producto_id_columna} DESC
        LIMIT 1
        """,
        (serie,),
    )
    producto = cursor.fetchone()
    if not producto:
        return ""

    cursor.execute(f"SELECT COALESCE(MAX(id_inventario), 0) + 1 FROM {tabla_inventario}")
    id_inventario = cursor.fetchone()[0]
    producto_dict = {
        columna: producto[indice]
        for indice, columna in enumerate(columnas_productos_lista)
    }
    valores_base = {
        "id_inventario": id_inventario,
        inventario_producto_columna: producto_dict.get(producto_id_columna),
        "serie": serie,
        "fecha_recepcion": producto_dict.get("fecha_recepcion") or "",
        "categoria_reporte": producto_dict.get("tipo_activo") or "Inventario",
        "orden_compra": 0,
        "id_proveedor": _obtener_primer_proveedor(cursor),
        "estado": _valor_estado_inventario(columnas_meta_inventario),
        "hostname": producto_dict.get("hostname"),
        "estado_solicitud": "pendiente",
    }
    valores_base = _completar_columnas_obligatorias(
        valores_base,
        columnas_meta_inventario,
        producto_dict,
        serie,
        id_inventario,
    )
    columnas = [
        columna
        for columna, valor in valores_base.items()
        if columna in columnas_inventario and valor is not None
    ]
    placeholders = ", ".join(["%s"] * len(columnas))
    cursor.execute(
        f"""
        INSERT INTO {tabla_inventario} ({", ".join(columnas)})
        VALUES ({placeholders})
        """,
        tuple(valores_base[columna] for columna in columnas),
    )
    return str(id_inventario)


def _asegurar_id_inventario(cursor, tabla_inventario, datos: registrosolicitudes):
    id_inventario = str(datos.id_inventario or "").strip()

    if id_inventario and id_inventario != "0" and id_inventario.isdigit():
        return

    id_resuelto = _resolver_o_crear_inventario_por_serie(cursor, tabla_inventario, datos.serie)
    if id_resuelto:
        datos.id_inventario = id_resuelto


def _sincronizar_inventario_asignado(cursor, tabla_inventario, datos: registrosolicitudes):
    if not str(datos.id_inventario or "").strip() or str(datos.id_inventario) == "0":
        return

    columnas_inventario = _obtener_columnas(cursor, tabla_inventario)
    entregado_a_usuario = _obtener_nombre_completo_usuario(cursor, datos.id_user)
    asignaciones = []
    parametros = []

    for columna, valor in (
        ("orden_compra", datos.orden_de_compra),
        ("ticket_asignacion", datos.ticket_entrega),
        ("ticket_bodega", datos.ticket_bodega),
        ("entregado_a_usuario", entregado_a_usuario),
        ("fecha_asignacion", datos.fecha_registro),
        ("id_user", datos.id_user),
        ("id_ingeniero", datos.id_ingeniero),
        ("estado_solicitud", datos.estado_solicitud or "pendiente"),
        ("observacion", datos.observacion),
    ):
        if columna in columnas_inventario:
            asignaciones.append(f"{columna} = %s")
            parametros.append(valor)

    if not asignaciones:
        return

    parametros.append(datos.id_inventario)
    cursor.execute(
        f"""
        UPDATE {tabla_inventario}
        SET {", ".join(asignaciones)}
        WHERE id_inventario = %s
        """,
        tuple(parametros),
    )


def insertar_registrosolicitudes(datos: registrosolicitudes):
    try:
        conexion = conectar_db()
        cursor = conexion.cursor()
        tabla_solicitudes = resolver_tabla(cursor, "solicitudes")
        tabla_inventario = resolver_tabla(cursor, "inventario")
        _asegurar_id_inventario(cursor, tabla_inventario, datos)
        cursor.execute(f"SELECT COALESCE(MAX(id_registro), 0) + 1 FROM {tabla_solicitudes}")
        id_generado = cursor.fetchone()[0]

        query = f"""
            INSERT INTO {tabla_solicitudes} (
                id_registro, fecha_registro, tipo_solicitud, orden_de_compra,descripcion_solicitud,
                id_solicitante, id_user, id_ingeniero,id_inventario,ticket_entrega,ticket_bodega,
                estado_solicitud,observacion
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        """

        parametros = (
            id_generado,
            datos.fecha_registro,
            datos.tipo_solicitud,
            datos.orden_de_compra,
            datos.descripcion_solicitud,
            datos.id_solicitante,
            datos.id_user,
            datos.id_ingeniero,
            datos.id_inventario,
            datos.ticket_entrega,
            datos.ticket_bodega,
            datos.estado_solicitud,
            datos.observacion
        )


        cursor.execute(query, parametros)
        _sincronizar_inventario_asignado(cursor, tabla_inventario, datos)
        conexion.commit()

        return {
            "id_registro": id_generado,
            "fecha_registro": datos.fecha_registro,
            "tipo_solicitud": datos.tipo_solicitud,
            "orden_de_compra": datos.orden_de_compra,
            "descripcion_solicitud": datos.descripcion_solicitud,
            "id_solicitante": datos.id_solicitante,
            "id_user": datos.id_user,
            "id_ingeniero": datos.id_ingeniero,
            "id_inventario": datos.id_inventario,
            "ticket_entrega": datos.ticket_entrega,
            "ticket_bodega": datos.ticket_bodega,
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

def listar_registrosolicitudes():
    try:
        conexion = conectar_db()
        cursor = conexion.cursor(dictionary=True)
        tabla_solicitudes = resolver_tabla(cursor, "solicitudes")
        cursor.execute(
            f"""
            SELECT
                r.*,
                CONCAT_WS(' ', us.nombre, us.apellido) AS solicitante_nombre,
                CONCAT_WS(' ', uu.nombre, uu.apellido) AS usuario_nombre,
                ing.nombre AS ingeniero_nombre
            FROM {tabla_solicitudes} r
            LEFT JOIN usuarios us ON us.id_user = r.id_solicitante
            LEFT JOIN usuarios uu ON uu.id_user = r.id_user
            LEFT JOIN ingenieros ing ON ing.id_ingeniero = r.id_ingeniero
            ORDER BY r.id_registro DESC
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


def actualizar_registrosolicitudes(id_registrosolicitudes: int, datos: registrosolicitudes):
    try:
        conexion = conectar_db()
        cursor = conexion.cursor()
        tabla_solicitudes = resolver_tabla(cursor, "solicitudes")
        tabla_inventario = resolver_tabla(cursor, "inventario")
        _asegurar_id_inventario(cursor, tabla_inventario, datos)
        cursor.execute(
            f"SELECT id_registro FROM {tabla_solicitudes} WHERE id_registro = %s",
            (id_registrosolicitudes,),
        )

        if cursor.fetchone() is None:
            raise HTTPException(status_code=404, detail="registro no encontrado")

        query = f"""
            UPDATE {tabla_solicitudes}
            SET fecha_registro = %s,
                tipo_solicitud = %s,
                orden_de_compra = %s,
                descripcion_solicitud = %s,
                id_solicitante = %s,
                id_user = %s,
                id_ingeniero = %s,
                id_inventario = %s,
                ticket_entrega = %s,
                ticket_bodega = %s,
                estado_solicitud = %s,
                observacion = %s
            WHERE id_registro = %s
        """
   

        parametros = (
            datos.fecha_registro,
            datos.tipo_solicitud,
            datos.orden_de_compra,
            datos.descripcion_solicitud,
            datos.id_solicitante,
            datos.id_user,
            datos.id_ingeniero,
            datos.id_inventario,
            datos.ticket_entrega,
            datos.ticket_bodega,
            datos.estado_solicitud,
            datos.observacion,
            id_registrosolicitudes,
            
        )

        cursor.execute(query, parametros)
        _sincronizar_inventario_asignado(cursor, tabla_inventario, datos)
        conexion.commit()

        return {
            "id_registro": id_registrosolicitudes,
            "fecha_registro": datos.fecha_registro,
            "tipo_solicitud": datos.tipo_solicitud,
            "orden_de_compra": datos.orden_de_compra,
            "descripcion_solicitud": datos.descripcion_solicitud,
            "id_solicitante": datos.id_solicitante,
            "id_user": datos.id_user,
            "id_ingeniero": datos.id_ingeniero,
            "id_inventario": datos.id_inventario,
            "ticket_entrega": datos.ticket_entrega,
            "ticket_bodega": datos.ticket_bodega,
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


def eliminar_registrosolicitudes(id_registrosolicitudes: int):
    try:
        conexion = conectar_db()
        cursor = conexion.cursor()
        tabla_solicitudes = resolver_tabla(cursor, "solicitudes")
        cursor.execute(f"DELETE FROM {tabla_solicitudes} WHERE id_registro = %s", (id_registrosolicitudes,))
        conexion.commit()

        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Solicitud no encontrada")

        return {"message": "Solicitud eliminada correctamente"}
    except HTTPException:
        raise
    except Error as err:
        raise error_base_datos(err)
    finally:
        if "cursor" in locals(): 
            conexion.close()
