from fastapi import APIRouter
from models.produc_models import Product
from services.product_service import (
    actualizar_producto,
    eliminar_producto,
    insertar_producto,
    listar_productos,
)

router = APIRouter()

@router.post("/productos")
def crear_producto(producto: Product):
    return insertar_producto(producto)

@router.get("/productos")
def obtener_productos():
    return listar_productos()

@router.put("/productos/{id_producto}")
def editar_producto(id_producto: int, producto: Product):
    return actualizar_producto(id_producto, producto)

@router.delete("/productos/{id_producto}")
def borrar_producto(id_producto: int):
    return eliminar_producto(id_producto)
