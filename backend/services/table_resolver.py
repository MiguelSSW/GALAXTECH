from fastapi import HTTPException
from mysql.connector import Error


TABLE_CANDIDATES = {
    "inventario": ("inventario_total", "inventariototal"),
    "solicitudes": ("registro_solicitudes", "registrosolicitudes"),
}


def resolver_tabla(cursor, logical_name: str) -> str:
    candidates = TABLE_CANDIDATES[logical_name]

    for table_name in candidates:
        cursor.execute("SHOW TABLES LIKE %s", (table_name,))
        if cursor.fetchone():
            return table_name

    raise HTTPException(
        status_code=500,
        detail=f"No existe ninguna tabla para {logical_name}: {', '.join(candidates)}",
    )


def error_base_datos(err: Error):
    return HTTPException(status_code=500, detail=f"Error de base de datos: {err}")
