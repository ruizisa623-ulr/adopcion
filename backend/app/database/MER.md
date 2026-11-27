# Modelo Entidad-Relación (MER) — Huellas de Amor (PostgreSQL / Neon)

```mermaid
erDiagram
    ROLES ||--o{ ROLES_PERMISOS : tiene
    PERMISOS ||--o{ ROLES_PERMISOS : asignado_a
    ROLES ||--o{ USUARIOS : clasifica
    USUARIOS ||--|| CLIENTES : posee_perfil
    USUARIOS ||--o{ RECUPERACION_CONTRASENA : solicita
    CLIENTES ||--o{ SOLICITUDES_ADOPCION : realiza
    PERROS ||--o{ SOLICITUDES_ADOPCION : recibe

    ROLES {
        int id PK
        string nombre UK
        string descripcion
        boolean activo
        timestamp creado_en
    }

    PERMISOS {
        int id PK
        string codigo UK
        string nombre
        string descripcion
        boolean activo
    }

    ROLES_PERMISOS {
        int id PK
        int rol_id FK
        int permiso_id FK
        boolean activo
    }

    USUARIOS {
        int id PK
        string email UK
        string password_hash
        int rol_id FK
        boolean activo
        timestamp creado_en
    }

    CLIENTES {
        int id PK
        int usuario_id FK
        string nombre
        string apellido
        string tipo_documento
        string numero_documento UK
        string direccion
        string telefono
        boolean acepta_datos
        boolean activo
    }

    PERROS {
        int id PK
        string nombre
        string raza
        string edad_aprox
        string tamano
        string sexo
        string estado_salud
        text descripcion
        string estado_adopcion
        boolean activo
    }

    SERVICIOS {
        int id PK
        string nombre UK
        text descripcion
        string duracion_estimada
        boolean activo
    }

    SOLICITUDES_ADOPCION {
        int id PK
        int cliente_id FK
        int perro_id FK
        text motivo
        string estado
        boolean activo
        timestamp fecha_solicitud
    }

    RECUPERACION_CONTRASENA {
        int id PK
        int usuario_id FK
        string token UK
        timestamp expira_en
        boolean usado
    }
```
