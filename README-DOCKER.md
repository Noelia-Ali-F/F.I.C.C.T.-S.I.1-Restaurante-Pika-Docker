# 🐳 Dockerización del Proyecto Restaurante Pika

## 🚀 Inicio Rápido

### Prerrequisitos
- **Docker** instalado ([Descargar Docker](https://docs.docker.com/get-docker/))
- **Docker Compose** incluido con Docker Desktop

### 📥 Clonar y Configurar

```bash
# 1. Clonar el repositorio
git clone https://github.com/tu-usuario/restaurante-pika.git
cd restaurante-pika

# 2. Crear archivo de variables de entorno
cp F.I.C.C.T.-S.I.1-Restaurante-Pika-Backend/.env.example F.I.C.C.T.-S.I.1-Restaurante-Pika-Backend/.env

# 3. Editar las variables (cambiar contraseñas por seguridad)
nano F.I.C.C.T.-S.I.1-Restaurante-Pika-Backend/.env
```

### 🛠️ Ejecutar en Desarrollo

```bash
# Construir y ejecutar todos los servicios
docker compose up --build

# Ejecutar en segundo plano
docker compose up -d --build

# Ver logs en tiempo real
docker compose logs -f
```

### 🌐 Acceder a los Servicios
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **Admin Django**: http://localhost:8000/admin/
- **MySQL**: localhost:3307

### 👤 Usuario Administrador por Defecto
- **Email**: admin@restaurantepika.com
- **Password**: admin123
- ⚠️ **IMPORTANTE**: Cambia estas credenciales en producción

## 🏭 Despliegue en Producción

### 1. Configurar Variables de Producción
```bash
# Crear archivo de producción
cp .env.production.example .env.production

# Editar con valores reales de producción
nano .env.production
```

### 2. Ejecutar en Producción
```bash
# Desplegar con configuración de producción
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build

# Verificar estado
docker compose ps
```

## 🔄 Migración de Datos

### Crear y Aplicar Migraciones
```bash
# Crear migraciones (si hay cambios en modelos)
docker compose exec backend python manage.py makemigrations

# Aplicar migraciones
docker compose exec backend python manage.py migrate

# Crear superusuario manualmente
docker compose exec backend python manage.py createsuperuser
```

## 📊 Backup y Restauración

### Backup de la Base de Datos
```bash
# Crear backup
docker compose exec mysql mysqldump -u root -p restaurante_pika > backup_$(date +%Y%m%d).sql
```

### Restaurar Base de Datos
```bash
# Restaurar desde backup
docker compose exec -i mysql mysql -u root -p restaurante_pika < backup_20240101.sql
```

## 📁 Estructura del Proyecto Dockerizado

```
.
├── docker-compose.yml              # Orquestación de servicios
├── F.I.C.C.T.-S.I.1-Restaurante-Pika-Backend/
│   ├── Dockerfile                  # Imagen del backend Django
│   ├── .dockerignore              # Archivos excluidos del build
│   ├── .env                       # Variables de entorno
│   └── requirements.txt           # Dependencias Python
└── F.I.C.C.T.-S.I.1-Restaurante-Pika-Frontend/
    ├── Dockerfile                 # Imagen del frontend React
    ├── .dockerignore             # Archivos excluidos del build
    └── nginx.conf                # Configuración Nginx
```

## 🔧 Servicios

### MySQL (Base de Datos)
- **Puerto**: 3306
- **Base de datos**: restaurante_pika
- **Usuario**: root
- **Contraseña**: Mysql2307***

### Backend (Django)
- **Puerto**: 8000
- **Framework**: Django 5.2.6 + DRF
- **Variables de entorno**: Configuradas en docker-compose.yml

### Frontend (React)
- **Puerto**: 80
- **Framework**: React 18.3.1
- **Servidor web**: Nginx
- **Proxy API**: /api/* → backend:8000

## 🛠️ Comandos Útiles

```bash
# Ver logs en tiempo real
docker-compose logs -f

# Ver logs de un servicio específico
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f mysql

# Parar todos los servicios
docker-compose down

# Parar y eliminar volúmenes
docker-compose down -v

# Reconstruir solo un servicio
docker-compose build backend
docker-compose up -d backend

# Acceder al contenedor del backend
docker-compose exec backend bash

# Ejecutar comandos Django
docker-compose exec backend python icard/manage.py migrate
docker-compose exec backend python icard/manage.py createsuperuser
docker-compose exec backend python icard/manage.py collectstatic

# Acceder a MySQL
docker-compose exec mysql mysql -u root -p restaurante_pika
```

## 🔄 Desarrollo

### Backend
Para desarrollar el backend, los cambios se reflejan automáticamente gracias al volumen montado.

### Frontend
Para desarrollo del frontend, es recomendable usar el modo desarrollo:
```bash
# Parar el contenedor del frontend
docker-compose stop frontend

# Ejecutar React en modo desarrollo
cd F.I.C.C.T.-S.I.1-Restaurante-Pika-Frontend
npm start
```

## 📊 Variables de Entorno

Las variables de entorno están configuradas en:
- `docker-compose.yml` para los servicios
- `.env` en el directorio del backend

### Principales variables:
- `DEBUG`: Modo debug de Django
- `SECRET_KEY`: Clave secreta de Django
- `DB_HOST`: Host de la base de datos (mysql)
- `DB_NAME`: Nombre de la base de datos
- `DB_USER`: Usuario de MySQL
- `DB_PASSWORD`: Contraseña de MySQL

## 🚨 Troubleshooting

### El backend no se conecta a MySQL
```bash
# Verificar que MySQL esté corriendo
docker-compose ps

# Ver logs de MySQL
docker-compose logs mysql

# Verificar la red
docker network ls
```

### El frontend no puede acceder al backend
- Verificar que el proxy en `nginx.conf` apunte a `backend:8000`
- Confirmar que ambos servicios estén en la misma red

### Problemas de permisos
```bash
# Cambiar propietario de archivos
sudo chown -R $USER:$USER .
```

## 🔒 Producción

Para producción, modificar:
1. `DEBUG=False` en variables de entorno
2. Cambiar `SECRET_KEY` por uno seguro
3. Configurar `ALLOWED_HOSTS` apropiadamente
4. Usar variables de entorno para credenciales sensibles
5. Configurar volúmenes persistentes para datos