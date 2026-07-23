from pydantic import BaseModel

class LoginRequest(BaseModel):
    id_ingeniero: str
    password: str

class LoginResponse(BaseModel):
    id_ingeniero: str
    nombre: str
    nivel: str
    message: str