from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes.auth_routes import router as auth_router
from routes.campo_routes import router as campo_router
from routes.catalog_routes import router as catalog_router
from routes.inventario_total_routes import router as inventario_total_router
from routes.product_routes import router as product_router
from routes.proveedores_routes import router as proveedores_router
from routes.registro_solicitudes_routes import router as registro_solicitudes_router
from routes.usuarios_routes import router as usuarios_router

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(campo_router)
app.include_router(catalog_router)
app.include_router(product_router)
app.include_router(inventario_total_router)
app.include_router(registro_solicitudes_router)
app.include_router(proveedores_router)
app.include_router(usuarios_router)
