from fastapi import APIRouter

from models.proveedores_models import Proveedor
from services.proveedores_service import (
    actualizar_proveedor,
    eliminar_proveedor,
    insertar_proveedor,
    listar_proveedores,
)

router = APIRouter()


@router.post("/proveedores")
def crear_proveedor(proveedor: Proveedor):
    return insertar_proveedor(proveedor)


@router.get("/proveedores")
def obtener_proveedores():
    return listar_proveedores()


@router.put("/proveedores/{id_proveedor}")
def editar_proveedor(id_proveedor: int, proveedor: Proveedor):
    return actualizar_proveedor(id_proveedor, proveedor)


@router.delete("/proveedores/{id_proveedor}")
def borrar_proveedor(id_proveedor: int):
    return eliminar_proveedor(id_proveedor)
