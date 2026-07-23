from fastapi import HTTPException
from mysql.connector import Error

from config.database import conectar_db
from models.usuarios_models import Usuario


def insertar_usuario(datos: Usuario):
    try:
        conexion = conectar_db()
        cursor = conexion.cursor()
        cursor.execute(
            "SELECT id_user FROM usuarios WHERE id_user = %s",
            (datos.id_user,),
        )

        if cursor.fetchone() is not None:
            raise HTTPException(status_code=409, detail="El usuario ya existe")

        query = """
            INSERT INTO usuarios (id_user, nombre, apellido, direccion)
            VALUES (%s, %s, %s, %s)
        """
        parametros = (
            datos.id_user,
            datos.nombre,
            datos.apellido,
            datos.direccion,
        )

        cursor.execute(query, parametros)
        conexion.commit()

        return {
            "id_user": datos.id_user,
            "nombre": datos.nombre,
            "apellido": datos.apellido,
            "direccion": datos.direccion,
        }
    except HTTPException:
        raise
    except Error as err:
        raise HTTPException(status_code=500, detail=f"Error de base de datos: {err}")
    finally:
        if "cursor" in locals():
            cursor.close()
        if "conexion" in locals() and conexion.is_connected():
            conexion.close()


def listar_usuarios():
    try:
        conexion = conectar_db()
        cursor = conexion.cursor(dictionary=True)
        cursor.execute("SELECT * FROM usuarios ORDER BY id_user DESC")
        return cursor.fetchall()
    except Error as err:
        raise HTTPException(status_code=500, detail=f"Error de base de datos: {err}")
    finally:
        if "cursor" in locals():
            cursor.close()
        if "conexion" in locals() and conexion.is_connected():
            conexion.close()


def actualizar_usuario(id_user: str, datos: Usuario):
    try:
        conexion = conectar_db()
        cursor = conexion.cursor()
        cursor.execute(
            "SELECT id_user FROM usuarios WHERE id_user = %s",
            (id_user,),
        )

        if cursor.fetchone() is None:
            raise HTTPException(status_code=404, detail="Usuario no encontrado")

        if datos.id_user != id_user:
            cursor.execute(
                "SELECT id_user FROM usuarios WHERE id_user = %s",
                (datos.id_user,),
            )
            if cursor.fetchone() is not None:
                raise HTTPException(status_code=409, detail="El usuario ya existe")

        query = """
            UPDATE usuarios
            SET id_user = %s,
                nombre = %s,
                apellido = %s,
                direccion = %s
            WHERE id_user = %s
        """
        parametros = (
            datos.id_user,
            datos.nombre,
            datos.apellido,
            datos.direccion,
            id_user,
        )

        cursor.execute(query, parametros)
        conexion.commit()

        return {
            "id_user": datos.id_user,
            "nombre": datos.nombre,
            "apellido": datos.apellido,
            "direccion": datos.direccion,
        }
    except HTTPException:
        raise
    except Error as err:
        raise HTTPException(status_code=500, detail=f"Error de base de datos: {err}")
    finally:
        if "cursor" in locals():
            cursor.close()
        if "conexion" in locals() and conexion.is_connected():
            conexion.close()


def eliminar_usuario(id_user: str):
    try:
        conexion = conectar_db()
        cursor = conexion.cursor()
        cursor.execute("DELETE FROM usuarios WHERE id_user = %s", (id_user,))
        conexion.commit()

        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Usuario no encontrado")

        return {"message": "Usuario eliminado correctamente"}
    except HTTPException:
        raise
    except Error as err:
        raise HTTPException(status_code=500, detail=f"Error de base de datos: {err}")
    finally:
        if "cursor" in locals():
            cursor.close()
        if "conexion" in locals() and conexion.is_connected():
            conexion.close()
