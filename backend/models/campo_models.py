from typing import Literal, Optional

from pydantic import BaseModel


class CampoEntregaUpdate(BaseModel):
    hostname: Optional[str] = None
    estado_solicitud: Literal["pendiente", "entregado"]


class CampoBodegaUpdate(BaseModel):
    tipo_activo: str
    marca: str
    modelo: str
    serie: Optional[str] = None
    capacidad_ram: str
    capacidad_disco: str
    hostname: Optional[str] = None
    estado_solicitud: str
    observacion: str


class CampoElementoResponse(BaseModel):
    id_registro: int
    id_inventario: Optional[int] = None
    id_producto: Optional[int] = None
    ticket_entrega: Optional[str] = None
    tipo_activo: Optional[str] = None
    marca: Optional[str] = None
    modelo: Optional[str] = None
    serie: Optional[str] = None
    capacidad_ram: Optional[str] = None
    capacidad_disco: Optional[str] = None
    hostname: Optional[str] = None
    id_solicitante: Optional[str] = None
    id_usuario: Optional[str] = None
    estado_solicitud: Optional[str] = None
    observaciones: Optional[str] = None
