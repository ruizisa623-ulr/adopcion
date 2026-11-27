# Huellas de Amor — Adopción Responsable de Perros

Aplicación web Full Stack desarrollada con **React + Vite + Tailwind CSS**, **FastAPI (Python)** y **PostgreSQL (Neon)**.

## Estructura del proyecto

```text
Adopcion/
├── frontend/
│   ├── src/
│   │   ├── assets/images/        # 10 imágenes del carrusel
│   │   ├── components/           # Header, Footer, Carousel, Logo, WhatsAppButton, Modales y AdminLayout
│   │   ├── context/              # AuthContext
│   │   ├── hooks/                # useAuth
│   │   ├── pages/                # Index, Nosotros, Contacto, Login y módulos admin/
│   │   ├── routes/               # ProtectedRoute
│   │   ├── services/             # apiClient, authService, adminService
│   │   └── utils/                # Validaciones en tiempo real y RegEx
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
└── backend/
    ├── app/
    │   ├── database/             # connection.py, init_db.py, schema.sql, MER.md
    │   ├── models/               # Entidades SQLAlchemy
    │   ├── routers/              # auth, users, roles, dogs, services_router, adoptions
    │   ├── schemas/              # Esquemas Pydantic y validaciones
    │   ├── services/             # Seguridad (bcrypt, JWT y permisos)
    │   └── main.py
    ├── .env.example
    └── requirements.txt
```

## Cómo ejecutar el proyecto

### 1. Base de datos (PostgreSQL / Neon)
Ejecuta [schema.sql](backend/app/database/schema.sql) en tu instancia de Neon (además, al iniciar FastAPI, `init_db.py` verifica las tablas y datos base automáticamente).

### 2. Backend (FastAPI)
```bat
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --reload-dir app
```
- Documentación interactiva Swagger UI: `http://127.0.0.1:8000/docs`

### 3. Frontend (React + Vite + Tailwind CSS)
```bat
cd frontend
npm install
npm run dev
```
- Aplicación web: `http://localhost:5173/`
