import mysql.connector

def conectar_db():
    conexion = mysql.connector.connect(
        host="localhost",
        user="root",
        password="1234",
        database="galaxtech_db"
    )
    return conexion
