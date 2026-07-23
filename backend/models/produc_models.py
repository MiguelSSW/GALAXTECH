from typing import Optional

from pydantic import BaseModel

class Product(BaseModel):
    tipo_activo: str
    modelo: str
    marca: str
    capacidad_ram: str
    capacidad_disco: str
    fecha_recepcion: str
    serie: Optional[str] = None
    hostname: Optional[str] = None

class ProductResponse(Product):
    id_producto: int
    creado_en: str
