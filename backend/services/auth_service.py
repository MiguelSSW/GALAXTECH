from fastapi import HTTPException
from mysql.connector import Error
from config.database import conectar_db

def login_usuario(datos):
    
    try:
        conexion = conectar_db()
        cursor = conexion.cursor(dictionary=True)

        query = """
        SELECT id_ingeniero, nombre, nivel
        FROM ingenieros
        WHERE id_ingeniero = %s AND password = %s
        """

        cursor.execute(query, (datos.id_ingeniero, datos.password))
        resultado = cursor.fetchone()

    except Error:
        raise HTTPException(
            status_code=500,
            detail="No fue posible conectar con la base de datos"
        )

    finally:
        if "cursor" in locals():
            cursor.close()
        if "conexion" in locals() and conexion.is_connected():
            conexion.close()

    if not resultado:
        raise HTTPException(
            status_code=401,
            detail="Credenciales incorrectas"
        )
    
    nivel_nombre = resultado["nivel"]

    return {
        "id_ingeniero": resultado["id_ingeniero"],
        "nombre": resultado["nombre"],
        "nivel": nivel_nombre,
        "message": "Login exitoso"
    }