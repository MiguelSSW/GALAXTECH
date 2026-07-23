from typing import Optional

from pydantic import BaseModel


class inventariototal(BaseModel):
    id_producto: int
    serie: str
    fecha_recepcion: str
    orden_compra: int
    id_proveedor: int
    estado: str
    hostname: Optional[str] = None
    ticket_asignacion: Optional[str] = None
    ticket_bodega: Optional[str] = None
    entregado_a_usuario: Optional[str] = None
    fecha_asignacion: Optional[str] = None
    id_user: Optional[str] = None
    id_ingeniero: Optional[str] = None
    estado_solicitud: Optional[str] = None
    observacion: Optional[str] = None


class inventariototalResponse(inventariototal):
    id_inventario: int
