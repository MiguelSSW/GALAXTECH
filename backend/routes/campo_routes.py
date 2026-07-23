from fastapi import APIRouter
from typing import Optional

from models.campo_models import CampoBodegaUpdate, CampoEntregaUpdate
from services.campo_service import (
    actualizar_entrega_campo,
    actualizar_envio_bodega,
    listar_consulta_elementos,
    listar_elementos_asignados,
    listar_elementos_entregados,
)

router = APIRouter(prefix="/campo")


@router.get("/elementos-asignados")
def obtener_elementos_asignados(id_ingeniero: Optional[str] = None):
    return listar_elementos_asignados(id_ingeniero)


@router.put("/elementos-asignados/{id_registro}")
def editar_entrega_campo(id_registro: int, datos: CampoEntregaUpdate):
    return actualizar_entrega_campo(id_registro, datos)


@router.get("/envio-bodega")
def obtener_elementos_para_bodega(id_ingeniero: Optional[str] = None):
    return listar_elementos_entregados(id_ingeniero)


@router.put("/envio-bodega/{id_registro}")
def editar_envio_bodega(id_registro: int, datos: CampoBodegaUpdate):
    return actualizar_envio_bodega(id_registro, datos)


@router.get("/consulta-elementos")
def obtener_consulta_elementos(id_ingeniero: Optional[str] = None):
    return listar_consulta_elementos(id_ingeniero)
