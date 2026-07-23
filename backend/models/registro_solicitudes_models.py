from typing import Optional

from pydantic import BaseModel


class registrosolicitudes (BaseModel):
    fecha_registro: str
    tipo_solicitud: str
    orden_de_compra: int
    descripcion_solicitud: str
    serie: Optional[str] = None
    id_solicitante: str
    id_user: str
    id_ingeniero: str
    id_inventario: str
    ticket_entrega: str    
    ticket_bodega: str
    estado_solicitud: str
    observacion: str


class registrosolicitudesResponse(registrosolicitudes):
    id_registro: int
