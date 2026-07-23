from fastapi import HTTPException
from mysql.connector import Error
from config.database import conectar_db
from services.table_resolver import resolver_tabla


CATALOGOS = {
    "productos": {
        "table": "productos",
        "id": ("id_productos", "id_producto"),
        "label": "modelo",
        "extra": [
            "tipo_activo",
            "marca",
            "ram",
            "capacidad_ram",
            "disco",
            "capacidad_disco",
            "fecha_recepcion",
            "serie",
            "hostname",
        ],
    },
    "proveedores": {
        "table": "proveedores",
        "id": "id_proveedor",
        "label": "nombre",
        "extra": [],
    },
    "usuarios": {
        "table": "usuarios",
        "id": "id_user",
        "label": "nombre",
        "extra": ["apellido", "direccion"],
    },
    "ingenieros": {
        "table": "ingenieros",
        "id": "id_ingeniero",
        "label": "nombre",
        "extra": ["nivel"],
    },
    "inventario_total": {
        "table": "inventario_total",
        "id": "id_inventario",
        "label": "serie",
        "extra": [
            "id_producto",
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
        ],
    },
    "registro_solicitudes": {
        "table": "registro_solicitudes",
        "id": "id_registro",
        "label": "tipo_solicitud",
        "extra": [
            "orden_de_compra",
            "id_solicitante",
            "id_user",
            "id_ingeniero",
            "id_inventario",
            "ticket_entrega",
            "ticket_bodega",
            "estado_solicitud",
            "observacion",
        ],
    },
}


def _columna(columnas, candidatas):
    if isinstance(candidatas, str):
        candidatas = (candidatas,)

    for columna in candidatas:
        if columna in columnas:
            return columna
    return None


def _obtener_columnas(cursor, tabla):
    cursor.execute(f"SHOW COLUMNS FROM {tabla}")
    return {columna["Field"] for columna in cursor.fetchall()}


def _normalizar_serie(item, origen):
    ram = item.get("capacidad_ram") or item.get("ram") or ""
    disco = item.get("capacidad_disco") or item.get("disco") or ""

    item["origen_serie"] = origen
    item["capacidad_ram"] = ram
    item["ram"] = ram
    item["capacidad_disco"] = disco
    item["disco"] = disco
    return item


def _agregar_series(series_por_valor, items, origen):
    for item in items:
        serie = str(item.get("serie") or "").strip()

        if not serie:
            continue

        llave = serie.lower()
        item = _normalizar_serie(item, origen)

        if llave not in series_por_valor:
            series_por_valor[llave] = item
            continue

        existente = series_por_valor[llave]
        if not existente.get("id_inventario") and item.get("id_inventario"):
            series_por_valor[llave] = {**existente, **item}
        else:
            for campo, valor in item.items():
                if not existente.get(campo) and valor:
                    existente[campo] = valor


def listar_series():
    try:
        conexion = conectar_db()
        cursor = conexion.cursor(dictionary=True)
        tabla_inventario = resolver_tabla(cursor, "inventario")
        tabla_solicitudes = resolver_tabla(cursor, "solicitudes")
        columnas_productos = _obtener_columnas(cursor, "productos")
        columnas_inventario = _obtener_columnas(cursor, tabla_inventario)
        columnas_solicitudes = _obtener_columnas(cursor, tabla_solicitudes)
        producto_id_columna = _columna(columnas_productos, ("id_productos", "id_producto"))
        inventario_producto_columna = _columna(columnas_inventario, ("id_productos", "id_producto"))
        ram_producto = _columna(columnas_productos, ("capacidad_ram", "ram"))
        disco_producto = _columna(columnas_productos, ("capacidad_disco", "disco"))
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
        producto_id_directo = (
            f"p.{producto_id_columna} AS id_producto"
            if producto_id_columna
            else "NULL AS id_producto"
        )
        ram_select = (
            f"COALESCE(p.{ram_producto}, '') AS capacidad_ram"
            if ram_producto
            else "'' AS capacidad_ram"
        )
        disco_select = (
            f"COALESCE(p.{disco_producto}, '') AS capacidad_disco"
            if disco_producto
            else "'' AS capacidad_disco"
        )
        serie_producto_select = (
            "COALESCE(i.serie, p.serie) AS serie"
            if "serie" in columnas_productos
            else "i.serie AS serie"
        )
        serie_solicitudes_where = (
            "TRIM(COALESCE(i.serie, p.serie, '')) <> ''"
            if "serie" in columnas_productos
            else "TRIM(COALESCE(i.serie, '')) <> ''"
        )
        serie_directa_select = (
            "p.serie AS serie"
            if "serie" in columnas_productos
            else "NULL AS serie"
        )
        orden_compra_select = (
            "i.orden_compra AS orden_compra"
            if "orden_compra" in columnas_inventario
            else "NULL AS orden_compra"
        )
        estado_solicitud_select = (
            "COALESCE(r.estado_solicitud, i.estado_solicitud) AS estado_solicitud"
            if "estado_solicitud" in columnas_inventario and "estado_solicitud" in columnas_solicitudes
            else "i.estado_solicitud AS estado_solicitud"
            if "estado_solicitud" in columnas_inventario
            else "r.estado_solicitud AS estado_solicitud"
            if "estado_solicitud" in columnas_solicitudes
            else "NULL AS estado_solicitud"
        )
        series_por_valor = {}

        cursor.execute(
            f"""
            SELECT
                i.id_inventario,
                {producto_id_select},
                {serie_producto_select},
                COALESCE(p.tipo_activo, '') AS tipo_activo,
                COALESCE(p.marca, '') AS marca,
                COALESCE(p.modelo, '') AS modelo,
                {ram_select},
                {disco_select},
                {orden_compra_select},
                {estado_solicitud_select}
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
            WHERE TRIM(COALESCE(i.serie, '')) <> ''
            ORDER BY i.id_inventario DESC
            """
        )
        _agregar_series(series_por_valor, cursor.fetchall(), "inventario")

        cursor.execute(
            f"""
            SELECT
                NULL AS id_inventario,
                {producto_id_directo},
                {serie_directa_select},
                COALESCE(p.tipo_activo, '') AS tipo_activo,
                COALESCE(p.marca, '') AS marca,
                COALESCE(p.modelo, '') AS modelo,
                {ram_select},
                {disco_select},
                NULL AS orden_compra,
                NULL AS estado_solicitud
            FROM productos p
            WHERE TRIM(COALESCE({serie_directa_select.split(' AS ')[0]}, '')) <> ''
            ORDER BY id_producto DESC
            """
        )
        _agregar_series(series_por_valor, cursor.fetchall(), "productos")

        cursor.execute(
            f"""
            SELECT
                i.id_inventario,
                {producto_id_select},
                {serie_producto_select},
                COALESCE(p.tipo_activo, '') AS tipo_activo,
                COALESCE(p.marca, '') AS marca,
                COALESCE(p.modelo, '') AS modelo,
                {ram_select},
                {disco_select},
                r.orden_de_compra AS orden_compra,
                r.estado_solicitud
            FROM {tabla_solicitudes} r
            LEFT JOIN {tabla_inventario} i ON i.id_inventario = r.id_inventario
            LEFT JOIN productos p ON {producto_join}
            WHERE {serie_solicitudes_where}
            ORDER BY r.id_registro DESC
            """
        )
        _agregar_series(series_por_valor, cursor.fetchall(), "solicitudes")

        return list(series_por_valor.values())
    except Error as err:
        raise HTTPException(status_code=500, detail=f"No se pudo cargar el catalogo de series: {err}")
    finally:
        if "cursor" in locals():
            cursor.close()
        if "conexion" in locals() and conexion.is_connected():
            conexion.close()


def listar_estados_solicitud():
    try:
        conexion = conectar_db()
        cursor = conexion.cursor(dictionary=True)
        tabla_inventario = resolver_tabla(cursor, "inventario")
        tabla_solicitudes = resolver_tabla(cursor, "solicitudes")
        columnas_inventario = _obtener_columnas(cursor, tabla_inventario)
        columnas_solicitudes = _obtener_columnas(cursor, tabla_solicitudes)
        selects = []

        if "estado_solicitud" in columnas_solicitudes:
            selects.append(
                f"""
                SELECT TRIM(estado_solicitud) AS estado_solicitud
                FROM {tabla_solicitudes}
                WHERE TRIM(COALESCE(estado_solicitud, '')) <> ''
                """
            )

        if "estado_solicitud" in columnas_inventario:
            selects.append(
                f"""
                SELECT TRIM(estado_solicitud) AS estado_solicitud
                FROM {tabla_inventario}
                WHERE TRIM(COALESCE(estado_solicitud, '')) <> ''
                """
            )

        if not selects:
            return [{"estado_solicitud": "pendiente"}]

        cursor.execute(
            f"""
            SELECT estado_solicitud
            FROM (
                {" UNION ".join(selects)}
                UNION
                SELECT 'pendiente' AS estado_solicitud
            ) estados
            ORDER BY estado_solicitud
            """
        )
        return cursor.fetchall()
    except Error as err:
        raise HTTPException(
            status_code=500,
            detail=f"No se pudo cargar el catalogo de estados de solicitud: {err}",
        )
    finally:
        if "cursor" in locals():
            cursor.close()
        if "conexion" in locals() and conexion.is_connected():
            conexion.close()


def listar_catalogo(nombre_catalogo: str):
    if nombre_catalogo == "series":
        return listar_series()
    if nombre_catalogo == "estados_solicitud":
        return listar_estados_solicitud()

    catalogo = CATALOGOS.get(nombre_catalogo)

    if catalogo is None:
        raise HTTPException(status_code=404, detail="Catalogo no encontrado")

    try:
        conexion = conectar_db()
        cursor = conexion.cursor(dictionary=True)
        cursor.execute(f"SHOW COLUMNS FROM {catalogo['table']}")
        columnas_existentes = {columna["Field"] for columna in cursor.fetchall()}
        id_columna = _columna(columnas_existentes, catalogo["id"])
        label_columna = _columna(columnas_existentes, catalogo["label"])
        columnas = [columna for columna in [id_columna, label_columna, *catalogo["extra"]] if columna in columnas_existentes]
        columnas_sql = ", ".join(columnas)
        cursor.execute(
            f"""
            SELECT {columnas_sql}
            FROM {catalogo["table"]}
            ORDER BY {id_columna} DESC
            """
        )
        items = cursor.fetchall()

        if nombre_catalogo == "productos":
            for item in items:
                item["id_producto"] = item.get("id_producto") or item.get("id_productos")
                item["capacidad_ram"] = item.get("capacidad_ram") or item.get("ram")
                item["capacidad_disco"] = item.get("capacidad_disco") or item.get("disco")
                item["ram"] = item.get("ram") or item.get("capacidad_ram")
                item["disco"] = item.get("disco") or item.get("capacidad_disco")

        return items
    except Error as err:
        raise HTTPException(
            status_code=500,
            detail=f"No se pudo cargar el catalogo {nombre_catalogo}: {err}",
        )
    finally:
        if "cursor" in locals():
            cursor.close()
        if "conexion" in locals() and conexion.is_connected():
            conexion.close()
