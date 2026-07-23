from fastapi import APIRouter

from models.registro_solicitudes_models import registrosolicitudes 
from services.RegistroSolicitudes_service import (
    actualizar_registrosolicitudes,
    eliminar_registrosolicitudes,
    insertar_registrosolicitudes,
    listar_registrosolicitudes,
)

router = APIRouter()


@router.post("/registro-solicitudes")
def crear_registro_solicitudes(registro: registrosolicitudes):
    return insertar_registrosolicitudes(registro)


@router.get("/registro-solicitudes")
def obtener_registro_solicitudes():
    return listar_registrosolicitudes()


@router.put("/registro-solicitudes/{id_registro}")
def editar_registro_solicitudes(id_registro: int, registro: registrosolicitudes):
    return actualizar_registrosolicitudes(id_registro, registro)


@router.delete("/registro-solicitudes/{id_registro}")
def borrar_registro_solicitudes(id_registro: int):
    return eliminar_registrosolicitudes(id_registro)

