from fastapi import HTTPException
from mysql.connector import Error
from datetime import date
import re
from config.database import conectar_db
from models.produc_models import Product
from services.table_resolver import resolver_tabla


def obtener_columnas_productos(cursor):
    cursor.execute("SHOW COLUMNS FROM productos")
    return {
        columna["Field"] if isinstance(columna, dict) else columna[0]
        for columna in cursor.fetchall()
    }


def obtener_columnas_tabla(cursor, tabla):
    cursor.execute(f"SHOW COLUMNS FROM {tabla}")
    return {
        columna["Field"] if isinstance(columna, dict) else columna[0]
        for columna in cursor.fetchall()
    }


def obtener_columnas_meta(cursor, tabla):
    cursor.execute(f"SHOW COLUMNS FROM {tabla}")
    return {
        (columna["Field"] if isinstance(columna, dict) else columna[0]): columna
        for columna in cursor.fetchall()
    }


def columna_existente(columnas, *candidatas):
    for columna in candidatas:
        if columna in columnas:
            return columna
    return None


def valor_estado_inventario(columnas_meta):
    estado = columnas_meta.get("estado")
    if not estado:
        return None

    tipo = estado["Type"] if isinstance(estado, dict) else estado[1]
    valor_default = estado["Default"] if isinstance(estado, dict) else estado[4]

    if valor_default not in (None, ""):
        return valor_default

    enum_valores = re.findall(r"'((?:[^']|\\')*)'", tipo or "")
    if enum_valores:
        return enum_valores[0].replace("\\'", "'")

    return "disponible"


def valor_obligatorio_inventario(columna, meta, datos: Product, id_producto: int, id_inventario: int):
    if columna == "id_inventario":
        return id_inventario
    if columna in {"id_producto", "id_productos"}:
        return id_producto
    if columna == "serie":
        return datos.serie
    if columna == "fecha_recepcion":
        return datos.fecha_recepcion or date.today().isoformat()
    if columna == "categoria_reporte":
        return datos.tipo_activo or "Inventario"
    if columna == "id_proveedor":
        return None
    if columna == "estado":
        return valor_estado_inventario({columna: meta})
    if columna == "hostname":
        return datos.hostname
    if columna == "estado_solicitud":
        return "pendiente"

    tipo = meta["Type"] if isinstance(meta, dict) else meta[1]
    if (tipo or "").startswith("enum("):
        enum_valores = re.findall(r"'((?:[^']|\\')*)'", tipo)
        return enum_valores[0].replace("\\'", "'") if enum_valores else ""
    if any(fragmento in (tipo or "") for fragmento in ("int", "decimal", "float", "double")):
        return 0
    if any(fragmento in (tipo or "") for fragmento in ("date", "time", "year")):
        return date.today().isoformat()

    return "Inventario"


def completar_columnas_obligatorias(valores_base, columnas_meta, datos: Product, id_producto: int, id_inventario: int):
    valores = dict(valores_base)

    for columna, meta in columnas_meta.items():
        null = meta["Null"] if isinstance(meta, dict) else meta[2]
        default = meta["Default"] if isinstance(meta, dict) else meta[4]
        extra = (meta["Extra"] if isinstance(meta, dict) else meta[5]) or ""

        if null == "NO" and default is None and "auto_increment" not in extra.lower() and columna not in valores:
            valores[columna] = valor_obligatorio_inventario(columna, meta, datos, id_producto, id_inventario)

    return valores


def obtener_primer_proveedor(cursor):
    cursor.execute("SHOW TABLES LIKE %s", ("proveedores",))
    if not cursor.fetchone():
        return 0

    cursor.execute("SELECT id_proveedor FROM proveedores ORDER BY id_proveedor ASC LIMIT 1")
    proveedor = cursor.fetchone()
    return proveedor[0] if proveedor else 0


def sincronizar_producto_con_inventario(cursor, id_producto: int, datos: Product):
    if not datos.serie:
        return

    tabla_inventario = resolver_tabla(cursor, "inventario")
    columnas_meta_inventario = obtener_columnas_meta(cursor, tabla_inventario)
    columnas_inventario = set(columnas_meta_inventario)
    inventario_producto_columna = columna_existente(columnas_inventario, "id_productos", "id_producto")

    if not inventario_producto_columna:
        return

    cursor.execute(
        f"""
        SELECT id_inventario
        FROM {tabla_inventario}
        WHERE serie = %s OR {inventario_producto_columna} = %s
        ORDER BY
            CASE WHEN serie = %s THEN 0 ELSE 1 END,
            id_inventario DESC
        LIMIT 1
        """,
        (datos.serie, id_producto, datos.serie),
    )
    inventario = cursor.fetchone()

    if inventario:
        asignaciones = []
        parametros = []

        for columna, valor in (
            (inventario_producto_columna, id_producto),
            ("serie", datos.serie),
            ("fecha_recepcion", datos.fecha_recepcion),
            ("categoria_reporte", datos.tipo_activo or "Inventario"),
            ("hostname", datos.hostname),
        ):
            if columna in columnas_inventario:
                asignaciones.append(f"{columna} = %s")
                parametros.append(valor)

        if asignaciones:
            parametros.append(inventario[0])
            cursor.execute(
                f"""
                UPDATE {tabla_inventario}
                SET {", ".join(asignaciones)}
                WHERE id_inventario = %s
                """,
                tuple(parametros),
            )
        return

    cursor.execute(f"SELECT COALESCE(MAX(id_inventario), 0) + 1 FROM {tabla_inventario}")
    id_inventario = cursor.fetchone()[0]
    valores_base = {
        "id_inventario": id_inventario,
        inventario_producto_columna: id_producto,
        "serie": datos.serie,
        "fecha_recepcion": datos.fecha_recepcion,
        "categoria_reporte": datos.tipo_activo or "Inventario",
        "orden_compra": 0,
        "id_proveedor": obtener_primer_proveedor(cursor),
        "estado": valor_estado_inventario(columnas_meta_inventario),
        "hostname": datos.hostname,
        "estado_solicitud": "pendiente",
    }
    valores_base = completar_columnas_obligatorias(
        valores_base,
        columnas_meta_inventario,
        datos,
        id_producto,
        id_inventario,
    )
    columnas = [
        columna
        for columna, valor in valores_base.items()
        if columna in columnas_inventario and valor is not None
    ]
    parametros = [valores_base[columna] for columna in columnas]
    placeholders = ", ".join(["%s"] * len(columnas))

    cursor.execute(
        f"""
        INSERT INTO {tabla_inventario} ({", ".join(columnas)})
        VALUES ({placeholders})
        """,
        tuple(parametros),
    )


def construir_producto_response(id_producto: int, datos: Product, columnas):
    producto = {
        "id_producto": id_producto,
        "tipo_activo": datos.tipo_activo,
        "modelo": datos.modelo,
        "marca": datos.marca,
        "capacidad_ram": datos.capacidad_ram,
        "capacidad_disco": datos.capacidad_disco,
        "ram": datos.capacidad_ram,
        "disco": datos.capacidad_disco,
        "fecha_recepcion": datos.fecha_recepcion,
    }

    if "serie" in columnas:
        producto["serie"] = datos.serie
    if "hostname" in columnas:
        producto["hostname"] = datos.hostname

    return producto


def insertar_producto(datos: Product):
    try:
        conexion = conectar_db()
        cursor = conexion.cursor()
        columnas_existentes = obtener_columnas_productos(cursor)
        id_columna = columna_existente(columnas_existentes, "id_productos", "id_producto")
        ram_columna = columna_existente(columnas_existentes, "ram", "capacidad_ram")
        disco_columna = columna_existente(columnas_existentes, "disco", "capacidad_disco")

        if not all([id_columna, ram_columna, disco_columna]):
            raise HTTPException(status_code=500, detail="La tabla productos no tiene las columnas minimas requeridas")

        cursor.execute(f"SELECT COALESCE(MAX({id_columna}), 0) + 1 FROM productos")
        id_generado = cursor.fetchone()[0]

        columnas = [
            id_columna,
            "tipo_activo",
            "modelo",
            "marca",
            ram_columna,
            disco_columna,
            "fecha_recepcion",
        ]
        parametros = [
            id_generado,
            datos.tipo_activo,
            datos.modelo,
            datos.marca,
            datos.capacidad_ram,
            datos.capacidad_disco,
            datos.fecha_recepcion,
        ]

        if "serie" in columnas_existentes:
            columnas.append("serie")
            parametros.append(datos.serie)
        if "hostname" in columnas_existentes:
            columnas.append("hostname")
            parametros.append(datos.hostname)

        placeholders = ", ".join(["%s"] * len(columnas))
        query = f"""
            INSERT INTO productos ({", ".join(columnas)})
            VALUES ({placeholders})
        """

        cursor.execute(query, parametros)
        sincronizar_producto_con_inventario(cursor, id_generado, datos)
        conexion.commit()

        return construir_producto_response(id_generado, datos, columnas_existentes)
    except Error as err:
        raise HTTPException(status_code=500, detail=f"Error de base de datos: {err}")
    finally:
        if "cursor" in locals():
            cursor.close()
        if "conexion" in locals() and conexion.is_connected():
            conexion.close()


def listar_productos():
    try:
        conexion = conectar_db()
        cursor = conexion.cursor(dictionary=True)
        columnas_existentes = obtener_columnas_productos(cursor)
        id_columna = columna_existente(columnas_existentes, "id_productos", "id_producto")
        ram_columna = columna_existente(columnas_existentes, "ram", "capacidad_ram")
        disco_columna = columna_existente(columnas_existentes, "disco", "capacidad_disco")
        tabla_inventario = resolver_tabla(cursor, "inventario")
        columnas_inventario = obtener_columnas_tabla(cursor, tabla_inventario)
        inventario_producto_columna = columna_existente(columnas_inventario, "id_productos", "id_producto")
        inventario_select = (
            f"""
                SELECT i1.*
                FROM {tabla_inventario} i1
                INNER JOIN (
                    SELECT {inventario_producto_columna}, MAX(id_inventario) AS id_inventario
                    FROM {tabla_inventario}
                    GROUP BY {inventario_producto_columna}
                ) ult ON ult.id_inventario = i1.id_inventario
            """
            if inventario_producto_columna
            else f"SELECT * FROM {tabla_inventario} WHERE 1 = 0"
        )
        inventario_join = (
            f"i.{inventario_producto_columna} = p.{id_columna}"
            if inventario_producto_columna
            else "1 = 0"
        )
        serie_select = (
            "COALESCE(i.serie, p.serie) AS serie"
            if "serie" in columnas_existentes
            else "i.serie AS serie"
        )
        hostname_select = (
            "COALESCE(i.hostname, p.hostname) AS hostname"
            if "hostname" in columnas_existentes
            else "i.hostname AS hostname"
        )
        cursor.execute(
            f"""
            SELECT
                p.*,
                p.{id_columna} AS id_producto,
                p.{ram_columna} AS capacidad_ram,
                p.{ram_columna} AS ram,
                p.{disco_columna} AS capacidad_disco,
                p.{disco_columna} AS disco,
                {serie_select},
                {hostname_select},
                i.estado,
                i.id_inventario,
                i.id_proveedor,
                i.ticket_asignacion,
                i.ticket_bodega,
                i.entregado_a_usuario,
                i.fecha_asignacion,
                i.id_user,
                i.id_ingeniero
            FROM productos p
            LEFT JOIN (
                {inventario_select}
            ) i ON {inventario_join}
            ORDER BY p.{id_columna} DESC
            """
        )
        return cursor.fetchall()
    except Error as err:
        raise HTTPException(status_code=500, detail=f"Error de base de datos: {err}")
    finally:
        if "cursor" in locals():
            cursor.close()
        if "conexion" in locals() and conexion.is_connected():
            conexion.close()


def actualizar_producto(id_producto: int, datos: Product):
    try:
        conexion = conectar_db()
        cursor = conexion.cursor()
        columnas_existentes = obtener_columnas_productos(cursor)
        id_columna = columna_existente(columnas_existentes, "id_productos", "id_producto")
        ram_columna = columna_existente(columnas_existentes, "ram", "capacidad_ram")
        disco_columna = columna_existente(columnas_existentes, "disco", "capacidad_disco")
        cursor.execute(
            f"SELECT {id_columna} FROM productos WHERE {id_columna} = %s",
            (id_producto,),
        )

        if cursor.fetchone() is None:
            raise HTTPException(status_code=404, detail="Producto no encontrado")

        asignaciones = [
            "tipo_activo = %s",
            "modelo = %s",
            "marca = %s",
            f"{ram_columna} = %s",
            f"{disco_columna} = %s",
            "fecha_recepcion = %s",
        ]
        parametros = [
            datos.tipo_activo,
            datos.modelo,
            datos.marca,
            datos.capacidad_ram,
            datos.capacidad_disco,
            datos.fecha_recepcion,
        ]

        if "serie" in columnas_existentes:
            asignaciones.append("serie = %s")
            parametros.append(datos.serie)
        if "hostname" in columnas_existentes:
            asignaciones.append("hostname = %s")
            parametros.append(datos.hostname)

        parametros.append(id_producto)
        query = f"""
            UPDATE productos
            SET {", ".join(asignaciones)}
            WHERE {id_columna} = %s
        """

        cursor.execute(query, parametros)
        sincronizar_producto_con_inventario(cursor, id_producto, datos)
        conexion.commit()

        return construir_producto_response(id_producto, datos, columnas_existentes)
    except HTTPException:
        raise
    except Error as err:
        raise HTTPException(status_code=500, detail=f"Error de base de datos: {err}")
    finally:
        if "cursor" in locals():
            cursor.close()
        if "conexion" in locals() and conexion.is_connected():
            conexion.close()


def eliminar_producto(id_producto: int):
    try:
        conexion = conectar_db()
        cursor = conexion.cursor()
        columnas_existentes = obtener_columnas_productos(cursor)
        id_columna = columna_existente(columnas_existentes, "id_productos", "id_producto")
        cursor.execute(f"DELETE FROM productos WHERE {id_columna} = %s", (id_producto,))
        conexion.commit()

        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Producto no encontrado")

        return {"message": "Producto eliminado correctamente"}
    except HTTPException:
        raise
    except Error as err:
        raise HTTPException(status_code=500, detail=f"Error de base de datos: {err}")
    finally:
        if "cursor" in locals():
            cursor.close()
        if "conexion" in locals() and conexion.is_connected():
            conexion.close()
