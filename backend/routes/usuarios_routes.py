from fastapi import APIRouter

from models.usuarios_models import Usuario
from services.usuarios_service import (
    actualizar_usuario,
    eliminar_usuario,
    insertar_usuario,
    listar_usuarios,
)

router = APIRouter()


@router.post("/usuarios")
def crear_usuario(usuario: Usuario):
    return insertar_usuario(usuario)


@router.get("/usuarios")
def obtener_usuarios():
    return listar_usuarios()


@router.put("/usuarios/{id_user}")
def editar_usuario(id_user: str, usuario: Usuario):
    return actualizar_usuario(id_user, usuario)


@router.delete("/usuarios/{id_user}")
def borrar_usuario(id_user: str):
    return eliminar_usuario(id_user)
