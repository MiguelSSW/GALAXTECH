from pydantic import BaseModel


class Proveedor(BaseModel):
    nombre: str
    direccion: str
    contacto: str


class ProveedorResponse(Proveedor):
    id_proveedor: int
