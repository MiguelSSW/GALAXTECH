from fastapi import HTTPException
from mysql.connector import Error

from config.database import conectar_db
from models.proveedores_models import Proveedor


def insertar_proveedor(datos: Proveedor):
    try:
        conexion = conectar_db()
        cursor = conexion.cursor()
        cursor.execute("SELECT COALESCE(MAX(id_proveedor), 0) + 1 FROM proveedores")
        id_generado = cursor.fetchone()[0]

        query = """
            INSERT INTO proveedores (id_proveedor, nombre, direccion, contacto)
            VALUES (%s, %s, %s, %s)
        """
        parametros = (
            id_generado,
            datos.nombre,
            datos.direccion,
            datos.contacto,
        )

        cursor.execute(query, parametros)
        conexion.commit()

        return {
            "id_proveedor": id_generado,
            "nombre": datos.nombre,
            "direccion": datos.direccion,
            "contacto": datos.contacto,
        }
    except Error as err:
        raise HTTPException(status_code=500, detail=f"Error de base de datos: {err}")
    finally:
        if "cursor" in locals():
            cursor.close()
        if "conexion" in locals() and conexion.is_connected():
            conexion.close()


def listar_proveedores():
    try:
        conexion = conectar_db()
        cursor = conexion.cursor(dictionary=True)
        cursor.execute("SELECT * FROM proveedores ORDER BY id_proveedor DESC")
        return cursor.fetchall()
    except Error as err:
        raise HTTPException(status_code=500, detail=f"Error de base de datos: {err}")
    finally:
        if "cursor" in locals():
            cursor.close()
        if "conexion" in locals() and conexion.is_connected():
            conexion.close()


def actualizar_proveedor(id_proveedor: int, datos: Proveedor):
    try:
        conexion = conectar_db()
        cursor = conexion.cursor()
        cursor.execute(
            "SELECT id_proveedor FROM proveedores WHERE id_proveedor = %s",
            (id_proveedor,),
        )

        if cursor.fetchone() is None:
            raise HTTPException(status_code=404, detail="Proveedor no encontrado")

        query = """
            UPDATE proveedores
            SET nombre = %s,
                direccion = %s,
                contacto = %s
            WHERE id_proveedor = %s
        """
        parametros = (
            datos.nombre,
            datos.direccion,
            datos.contacto,
            id_proveedor,
        )

        cursor.execute(query, parametros)
        conexion.commit()

        return {
            "id_proveedor": id_proveedor,
            "nombre": datos.nombre,
            "direccion": datos.direccion,
            "contacto": datos.contacto,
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


def eliminar_proveedor(id_proveedor: int):
    try:
        conexion = conectar_db()
        cursor = conexion.cursor()
        cursor.execute("DELETE FROM proveedores WHERE id_proveedor = %s", (id_proveedor,))
        conexion.commit()

        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Proveedor no encontrado")

        return {"message": "Proveedor eliminado correctamente"}
    except HTTPException:
        raise
    except Error as err:
        raise HTTPException(status_code=500, detail=f"Error de base de datos: {err}")
    finally:
        if "cursor" in locals():
            cursor.close()
        if "conexion" in locals() and conexion.is_connected():
            conexion.close()
