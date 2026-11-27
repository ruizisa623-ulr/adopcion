import os
from contextlib import asynccontextmanager
from pathlib import Path
from dotenv import load_dotenv
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

from app.database.init_db import init_database
from app.routers import adoptions, auth, dogs, roles, services_router, users

load_dotenv()

cors_origins_env = os.getenv(
    "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
)
allowed_origins = [
    origin.strip() for origin in cors_origins_env.split(",") if origin.strip()
]

UPLOADS_DIR = Path(__file__).resolve().parents[1] / "uploads"
(UPLOADS_DIR / "dogs").mkdir(parents=True, exist_ok=True)


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_database()
    yield


app = FastAPI(
    title="Huellas de Amor API",
    description="API REST con FastAPI y PostgreSQL (Neon) para gestión de adopción de perros.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Asegura respuesta JSON con detalle claro ante fallos inesperados de BD/servidor."""
    return JSONResponse(
        status_code=500,
        content={"detail": f"Error interno del servidor: {str(exc)}"},
    )


app.mount("/uploads", StaticFiles(directory=str(UPLOADS_DIR)), name="uploads")

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(roles.router)
app.include_router(dogs.router)
app.include_router(services_router.router)
app.include_router(adoptions.router)


@app.get("/", tags=["Salud"])
def root():
    return {
        "status": "ok",
        "message": "API Huellas de Amor funcionando correctamente",
        "docs": "/docs",
    }
