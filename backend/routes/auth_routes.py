from fastapi import APIRouter
from models.auth_models import LoginRequest
from services.auth_service import login_usuario

router = APIRouter()

@router.post("/login")
def login(datos: LoginRequest):
    return login_usuario(datos)