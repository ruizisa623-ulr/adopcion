-- ============================================================================
-- Script SQL para PostgreSQL (Neon) - Proyecto: Huellas de Amor (Adopción)
-- ============================================================================

-- 1. Tabla de Roles
CREATE TABLE IF NOT EXISTS roles (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL UNIQUE,
    descripcion VARCHAR(255),
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tabla de Permisos
CREATE TABLE IF NOT EXISTS permisos (
    id SERIAL PRIMARY KEY,
    codigo VARCHAR(80) NOT NULL UNIQUE,
    nombre VARCHAR(100) NOT NULL,
    descripcion VARCHAR(255),
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3. Tabla intermedia Roles_Permisos (relación N:M)
CREATE TABLE IF NOT EXISTS roles_permisos (
    id SERIAL PRIMARY KEY,
    rol_id INT NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    permiso_id INT NOT NULL REFERENCES permisos(id) ON DELETE CASCADE,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_rol_permiso UNIQUE (rol_id, permiso_id)
);

-- 4. Tabla de Usuarios (credenciales, rol y estado)
CREATE TABLE IF NOT EXISTS usuarios (
    id SERIAL PRIMARY KEY,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    rol_id INT NOT NULL REFERENCES roles(id) ON DELETE RESTRICT,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    actualizado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5. Tabla de Clientes / Perfil de Usuario (relación 1:1 con usuarios)
CREATE TABLE IF NOT EXISTS clientes (
    id SERIAL PRIMARY KEY,
    usuario_id INT NOT NULL UNIQUE REFERENCES usuarios(id) ON DELETE CASCADE,
    nombre VARCHAR(50) NOT NULL,
    apellido VARCHAR(50) NOT NULL,
    tipo_documento VARCHAR(10) NOT NULL CHECK (tipo_documento IN ('CC', 'CE', 'PAS', 'TI')),
    numero_documento VARCHAR(20) NOT NULL UNIQUE,
    direccion VARCHAR(120) NOT NULL,
    telefono VARCHAR(15) NOT NULL,
    acepta_datos BOOLEAN NOT NULL DEFAULT FALSE,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 6. Tabla de Perros en Adopción (entidad principal de la temática)
CREATE TABLE IF NOT EXISTS perros (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(60) NOT NULL,
    raza VARCHAR(80) NOT NULL,
    edad_aprox VARCHAR(40) NOT NULL,
    tamano VARCHAR(20) NOT NULL CHECK (tamano IN ('Pequeño', 'Mediano', 'Grande')),
    sexo VARCHAR(15) NOT NULL CHECK (sexo IN ('Macho', 'Hembra')),
    estado_salud VARCHAR(150) NOT NULL,
    descripcion TEXT NOT NULL,
    estado_adopcion VARCHAR(25) NOT NULL DEFAULT 'Disponible'
        CHECK (estado_adopcion IN ('Disponible', 'En proceso', 'Adoptado')),
    imagen_url VARCHAR(255),
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 7. Tabla de Servicios del Refugio
CREATE TABLE IF NOT EXISTS servicios (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE,
    descripcion TEXT NOT NULL,
    duracion_estimada VARCHAR(50),
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 8. Tabla de Solicitudes de Adopción
CREATE TABLE IF NOT EXISTS solicitudes_adopcion (
    id SERIAL PRIMARY KEY,
    cliente_id INT NOT NULL REFERENCES clientes(id) ON DELETE RESTRICT,
    perro_id INT NOT NULL REFERENCES perros(id) ON DELETE RESTRICT,
    motivo TEXT NOT NULL,
    estado VARCHAR(25) NOT NULL DEFAULT 'Pendiente'
        CHECK (estado IN ('Pendiente', 'En revisión', 'Aprobada', 'Rechazada')),
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_solicitud TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 9. Tabla de Recuperación de Contraseña
CREATE TABLE IF NOT EXISTS recuperacion_contrasena (
    id SERIAL PRIMARY KEY,
    usuario_id INT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    token VARCHAR(120) NOT NULL UNIQUE,
    expira_en TIMESTAMP NOT NULL,
    usado BOOLEAN NOT NULL DEFAULT FALSE,
    creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- Datos semilla iniciales (Roles, Permisos, Perros y Servicios)
-- ============================================================================

INSERT INTO roles (nombre, descripcion) VALUES
    ('Administrador', 'Control total sobre usuarios, roles, permisos, perros y adopciones.'),
    ('Empleado', 'Gestión operativa de perros, servicios y solicitudes de adopción.'),
    ('Cliente', 'Adoptante registrado que consulta perros y realiza solicitudes de adopción.')
ON CONFLICT (nombre) DO NOTHING;

INSERT INTO permisos (codigo, nombre, descripcion) VALUES
    ('usuarios:leer', 'Ver usuarios', 'Consultar listado de usuarios y clientes'),
    ('usuarios:crear', 'Crear usuarios', 'Registrar nuevos usuarios desde el panel'),
    ('usuarios:editar', 'Editar usuarios', 'Modificar datos, rol o estado de usuarios'),
    ('usuarios:eliminar', 'Eliminar usuarios', 'Desactivar o eliminar usuarios'),
    ('roles:gestionar', 'Gestionar roles y permisos', 'Administrar roles y asignación de permisos'),
    ('perros:leer', 'Ver perros', 'Consultar perros registrados'),
    ('perros:crear', 'Registrar perros', 'Agregar nuevos perros en adopción'),
    ('perros:editar', 'Editar perros', 'Actualizar información y estado de adopción'),
    ('perros:eliminar', 'Eliminar perros', 'Desactivar o eliminar perros del catálogo'),
    ('adopciones:leer', 'Ver solicitudes', 'Consultar solicitudes de adopción'),
    ('adopciones:gestionar', 'Gestionar adopciones', 'Crear, aprobar o rechazar solicitudes de adopción'),
    ('servicios:gestionar', 'Gestionar servicios', 'Administrar servicios del refugio')
ON CONFLICT (codigo) DO NOTHING;

-- Asignar todos los permisos al rol Administrador
INSERT INTO roles_permisos (rol_id, permiso_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permisos p
WHERE r.nombre = 'Administrador'
ON CONFLICT (rol_id, permiso_id) DO NOTHING;

-- Asignar permisos operativos al rol Empleado
INSERT INTO roles_permisos (rol_id, permiso_id)
SELECT r.id, p.id
FROM roles r
JOIN permisos p ON p.codigo IN (
    'usuarios:leer',
    'perros:leer', 'perros:crear', 'perros:editar',
    'adopciones:leer', 'adopciones:gestionar',
    'servicios:gestionar'
)
WHERE r.nombre = 'Empleado'
ON CONFLICT (rol_id, permiso_id) DO NOTHING;

-- Asignar permisos básicos al rol Cliente
INSERT INTO roles_permisos (rol_id, permiso_id)
SELECT r.id, p.id
FROM roles r
JOIN permisos p ON p.codigo IN ('perros:leer', 'adopciones:leer', 'adopciones:gestionar')
WHERE r.nombre = 'Cliente'
ON CONFLICT (rol_id, permiso_id) DO NOTHING;

-- Perros iniciales de ejemplo (10 perros enlazados a imagen1.jpg ... imagen10.jpg)
INSERT INTO perros (nombre, raza, edad_aprox, tamano, sexo, estado_salud, descripcion, estado_adopcion, imagen_url) VALUES
    ('Max', 'Criollo', '2 años', 'Mediano', 'Macho', 'Vacunado y esterilizado', 'Muy juguetón, sociable con niños y otros perros.', 'Disponible', 'imagen1.jpg'),
    ('Luna', 'Labrador Mestizo', '1 año', 'Grande', 'Hembra', 'Vacunada, desparasitada y esterilizada', 'Cariñosa, ideal para caminatas al aire libre.', 'Disponible', 'imagen2.jpg'),
    ('Toby', 'Beagle Mestizo', '4 meses', 'Grande', 'Macho', 'Esquema de vacunas iniciado', 'Cachorro curioso y tierno buscando hogar definitivo.', 'Disponible', 'imagen3.jpg'),
    ('Rocky', 'Pastor Mestizo', '3 años', 'Grande', 'Macho', 'Vacunado, desparasitado y esterilizado', 'Protector, leal y muy obediente en paseos diarios.', 'Disponible', 'imagen4.jpg'),
    ('Bella', 'Poodle Mestiza', '2 años', 'Pequeño', 'Hembra', 'Vacunada y esterilizada', 'Tierna, tranquila y perfecta para vivir en apartamento.', 'Disponible', 'imagen5.jpg'),
    ('Coco', 'Golden Mestizo', '6 meses', 'Pequeño', 'Macho', 'Esquema de vacunas completo', 'Cachorro alegre, curioso y muy cariñoso con toda la familia.', 'Disponible', 'imagen6.jpg'),
    ('Simba', 'Husky Mestizo', '2 años', 'Grande', 'Macho', 'Vacunado y esterilizado', 'Activo, amigable y amante de las caminatas al aire libre.', 'Disponible', 'imagen7.jpg'),
    ('Nala', 'Cocker Mestiza', '4 años', 'Mediano', 'Hembra', 'Vacunada, desparasitada y esterilizada', 'Dulce, equilibrada y acostumbrada a convivir con otros perros.', 'Disponible', 'imagen8.jpg'),
    ('Zeus', 'Criollo Senior', '7 años', 'Grande', 'Macho', 'Chequeo geriátrico y vacunas al día', 'Abuelito noble y sereno que disfruta de compañía tranquila.', 'Disponible', 'imagen9.jpg'),
    ('Mia', 'Pinscher Mestiza', '1 año', 'Pequeño', 'Hembra', 'Vacunada y esterilizada', 'Pequeña llena de energía, atenta y muy afectuosa.', 'Disponible', 'imagen10.jpg')
ON CONFLICT DO NOTHING;

-- Servicios iniciales del refugio
INSERT INTO servicios (nombre, descripcion, duracion_estimada) VALUES
    ('Valoración y adopción responsable', 'Entrevista, asesoría de compatibilidad y entrega con seguimiento.', '2 a 3 días'),
    ('Jornada de vacunación y desparasitación', 'Control preventivo completo para perros rescatados y adoptados.', '45 minutos'),
    ('Orientación post-adopción', 'Acompañamiento conductual para facilitar la adaptación en el nuevo hogar.', '1 hora')
ON CONFLICT (nombre) DO NOTHING;
