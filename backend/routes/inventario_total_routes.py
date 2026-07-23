from fastapi import APIRouter

from models.inventario_total_models import inventariototal 
from services.InventarioTotal_service import (
    actualizar_inventariototal,
    eliminar_inventariototal,
    insertar_inventariototal,
    listar_inventariototal,
)

router = APIRouter()


@router.post("/inventario-total")
def crear_inventario_total(inventario: inventariototal):
    return insertar_inventariototal(inventario)


@router.get("/inventario-total")
def obtener_inventario_total():
    return listar_inventariototal()


@router.put("/inventario-total/{id_inventario}")
def editar_inventario_total(id_inventario: int, inventario: inventariototal):
    return actualizar_inventariototal(id_inventario, inventario)


@router.delete("/inventario-total/{id_inventario}")
def borrar_inventario_total(id_inventario: int):
    return eliminar_inventariototal(id_inventario)

