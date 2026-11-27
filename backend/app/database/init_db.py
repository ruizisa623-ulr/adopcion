from app.database.connection import Base, SessionLocal, engine
from app.models.entities import Permiso, Perro, Rol, RolPermiso, Servicio

DOGS_SEED = [
    {
        "nombre": "Max",
        "raza": "Criollo",
        "edad_aprox": "2 años",
        "tamano": "Mediano",
        "sexo": "Macho",
        "estado_salud": "Vacunado y esterilizado",
        "descripcion": "Muy juguetón, sociable con niños y otros perros.",
        "estado_adopcion": "Disponible",
        "imagen_url": "imagen1.jpg",
    },
    {
        "nombre": "Luna",
        "raza": "Labrador Mestizo",
        "edad_aprox": "1 año",
        "tamano": "Grande",
        "sexo": "Hembra",
        "estado_salud": "Vacunada, desparasitada y esterilizada",
        "descripcion": "Cariñosa, ideal para caminatas al aire libre.",
        "estado_adopcion": "Disponible",
        "imagen_url": "imagen2.jpg",
    },
    {
        "nombre": "Toby",
        "raza": "Beagle Mestizo",
        "edad_aprox": "4 meses",
        "tamano": "Grande",
        "sexo": "Macho",
        "estado_salud": "Esquema de vacunas iniciado",
        "descripcion": "Cachorro curioso y tierno buscando hogar definitivo.",
        "estado_adopcion": "Disponible",
        "imagen_url": "imagen3.jpg",
    },
    {
        "nombre": "Rocky",
        "raza": "Pastor Mestizo",
        "edad_aprox": "3 años",
        "tamano": "Grande",
        "sexo": "Macho",
        "estado_salud": "Vacunado, desparasitado y esterilizado",
        "descripcion": "Protector, leal y muy obediente en paseos diarios.",
        "estado_adopcion": "Disponible",
        "imagen_url": "imagen4.jpg",
    },
    {
        "nombre": "Bella",
        "raza": "Poodle Mestiza",
        "edad_aprox": "2 años",
        "tamano": "Pequeño",
        "sexo": "Hembra",
        "estado_salud": "Vacunada y esterilizada",
        "descripcion": "Tierna, tranquila y perfecta para vivir en apartamento.",
        "estado_adopcion": "Disponible",
        "imagen_url": "imagen5.jpg",
    },
    {
        "nombre": "Coco",
        "raza": "Golden Mestizo",
        "edad_aprox": "6 meses",
        "tamano": "Pequeño",
        "sexo": "Macho",
        "estado_salud": "Esquema de vacunas completo",
        "descripcion": "Cachorro alegre, curioso y muy cariñoso con toda la familia.",
        "estado_adopcion": "Disponible",
        "imagen_url": "imagen6.jpg",
    },
    {
        "nombre": "Simba",
        "raza": "Husky Mestizo",
        "edad_aprox": "2 años",
        "tamano": "Grande",
        "sexo": "Macho",
        "estado_salud": "Vacunado y esterilizado",
        "descripcion": "Activo, amigable y amante de las caminatas al aire libre.",
        "estado_adopcion": "Disponible",
        "imagen_url": "imagen7.jpg",
    },
    {
        "nombre": "Nala",
        "raza": "Cocker Mestiza",
        "edad_aprox": "4 años",
        "tamano": "Mediano",
        "sexo": "Hembra",
        "estado_salud": "Vacunada, desparasitada y esterilizada",
        "descripcion": "Dulce, equilibrada y acostumbrada a convivir con otros perros.",
        "estado_adopcion": "Disponible",
        "imagen_url": "imagen8.jpg",
    },
    {
        "nombre": "Zeus",
        "raza": "Criollo Senior",
        "edad_aprox": "7 años",
        "tamano": "Grande",
        "sexo": "Macho",
        "estado_salud": "Chequeo geriátrico y vacunas al día",
        "descripcion": "Abuelito noble y sereno que disfruta de compañía tranquila.",
        "estado_adopcion": "Disponible",
        "imagen_url": "imagen9.jpg",
    },
    {
        "nombre": "Mia",
        "raza": "Pinscher Mestiza",
        "edad_aprox": "1 año",
        "tamano": "Pequeño",
        "sexo": "Hembra",
        "estado_salud": "Vacunada y esterilizada",
        "descripcion": "Pequeña llena de energía, atenta y muy afectuosa.",
        "estado_adopcion": "Disponible",
        "imagen_url": "imagen10.jpg",
    },
]


def init_database() -> None:
    """Crea las tablas faltantes en PostgreSQL (Neon) y carga datos semilla sin duplicar."""
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        # 1. Roles base
        roles_seed = [
            (
                "Administrador",
                "Control total sobre usuarios, roles, permisos, perros y adopciones.",
            ),
            (
                "Empleado",
                "Gestión operativa de perros, servicios y solicitudes de adopción.",
            ),
            (
                "Cliente",
                "Adoptante registrado que consulta perros y realiza solicitudes de adopción.",
            ),
        ]
        roles_map = {}
        for nombre, descripcion in roles_seed:
            rol = db.query(Rol).filter(Rol.nombre == nombre).first()
            if not rol:
                rol = Rol(nombre=nombre, descripcion=descripcion, activo=True)
                db.add(rol)
                db.flush()
            roles_map[nombre] = rol

        # 2. Permisos base
        permisos_seed = [
            ("usuarios:leer", "Ver usuarios", "Consultar listado de usuarios y clientes"),
            ("usuarios:crear", "Crear usuarios", "Registrar nuevos usuarios desde el panel"),
            ("usuarios:editar", "Editar usuarios", "Modificar datos, rol o estado de usuarios"),
            ("usuarios:eliminar", "Eliminar usuarios", "Desactivar o eliminar usuarios"),
            ("roles:gestionar", "Gestionar roles y permisos", "Administrar roles y asignación de permisos"),
            ("perros:leer", "Ver perros", "Consultar perros registrados"),
            ("perros:crear", "Registrar perros", "Agregar nuevos perros en adopción"),
            ("perros:editar", "Editar perros", "Actualizar información y estado de adopción"),
            ("perros:eliminar", "Eliminar perros", "Desactivar o eliminar perros del catálogo"),
            ("adopciones:leer", "Ver solicitudes", "Consultar solicitudes de adopción"),
            ("adopciones:gestionar", "Gestionar adopciones", "Crear, aprobar o rechazar solicitudes de adopción"),
            ("servicios:gestionar", "Gestionar servicios", "Administrar servicios del refugio"),
        ]
        permisos_map = {}
        for codigo, nombre, descripcion in permisos_seed:
            permiso = db.query(Permiso).filter(Permiso.codigo == codigo).first()
            if not permiso:
                permiso = Permiso(
                    codigo=codigo, nombre=nombre, descripcion=descripcion, activo=True
                )
                db.add(permiso)
                db.flush()
            permisos_map[codigo] = permiso

        # 3. Relación Roles_Permisos
        role_permissions = {
            "Administrador": list(permisos_map.keys()),
            "Empleado": [
                "usuarios:leer",
                "perros:leer",
                "perros:crear",
                "perros:editar",
                "adopciones:leer",
                "adopciones:gestionar",
                "servicios:gestionar",
            ],
            "Cliente": [
                "perros:leer",
                "adopciones:leer",
                "adopciones:gestionar",
            ],
        }

        for role_name, codes in role_permissions.items():
            rol = roles_map[role_name]
            for code in codes:
                permiso = permisos_map[code]
                exists = (
                    db.query(RolPermiso)
                    .filter(
                        RolPermiso.rol_id == rol.id,
                        RolPermiso.permiso_id == permiso.id,
                    )
                    .first()
                )
                if not exists:
                    db.add(
                        RolPermiso(
                            rol_id=rol.id, permiso_id=permiso.id, activo=True
                        )
                    )

        # 4. Asegurar los 10 perros iniciales con sus 10 fotos en la primera carga
        existing_dogs = db.query(Perro).all()
        if len(existing_dogs) <= 3:
            existing_names = {dog.nombre for dog in existing_dogs}
            for idx, dog in enumerate(existing_dogs):
                if not dog.imagen_url and idx < len(DOGS_SEED):
                    dog.imagen_url = DOGS_SEED[idx]["imagen_url"]

            for dog_data in DOGS_SEED:
                if dog_data["nombre"] not in existing_names:
                    db.add(Perro(**dog_data, activo=True))

        # 5. Servicios iniciales (solo si la tabla está vacía)
        if db.query(Servicio).count() == 0:
            db.add_all(
                [
                    Servicio(
                        nombre="Valoración y adopción responsable",
                        descripcion="Entrevista, asesoría de compatibilidad y entrega con seguimiento.",
                        duracion_estimada="2 a 3 días",
                        activo=True,
                    ),
                    Servicio(
                        nombre="Jornada de vacunación y desparasitación",
                        descripcion="Control preventivo completo para perros rescatados y adoptados.",
                        duracion_estimada="45 minutos",
                        activo=True,
                    ),
                    Servicio(
                        nombre="Orientación post-adopción",
                        descripcion="Acompañamiento conductual para facilitar la adaptación en el nuevo hogar.",
                        duracion_estimada="1 hora",
                        activo=True,
                    ),
                ]
            )

        db.commit()
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()
