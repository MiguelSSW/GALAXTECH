from pydantic import BaseModel


class Usuario(BaseModel):
    id_user: str
    nombre: str
    apellido: str
    direccion: str


class UsuarioResponse(Usuario):
    pass
