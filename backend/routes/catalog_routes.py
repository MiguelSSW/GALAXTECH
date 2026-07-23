from fastapi import APIRouter
from services.catalog_service import listar_catalogo

router = APIRouter()


@router.get("/catalogos/{nombre_catalogo}")
def obtener_catalogo(nombre_catalogo: str):
    return listar_catalogo(nombre_catalogo)
