# 🍽️ Restaurante Pika - Sistema de Gestión + Newsletter

[![Docker](https://img.shields.io/badge/Docker-Supported-blue?logo=docker)](https://docker.com)
[![Django](https://img.shields.io/badge/Django-5.2.6-green?logo=django)](https://djangoproject.com)
[![React](https://img.shields.io/badge/React-18.3.1-blue?logo=react)](https://reactjs.org)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-orange?logo=mysql)](https://mysql.com)

Sistema completo de gestión para restaurantes con **sistema de newsletter** para clientes. Arquitectura moderna Frontend/Backend completamente dockerizada.

## ✨ Características

### 🆕 **Sistema Newsletter** (NUEVO)
- 📧 **Suscripción de clientes** para recibir menú del día
- ✉️ **Confirmación por email** automática
- 🔐 **Separación de usuarios** (clientes vs empleados)
- 📊 **APIs REST documentadas** con Swagger
- 🎨 **Interfaz intuitiva** diferenciada por tipo de usuario

### 🏪 **Sistema de Gestión

- 🔐 **Autenticación JWT** - Sistema seguro de usuarios
- 📱 **Responsive Design** - Compatible con móviles y tablets
- 🗄️ **API REST** - Backend robusto con Django REST Framework
- 🐳 **Docker Ready** - Despliegue con un solo comando
- 📊 **Panel Admin** - Gestión completa desde interfaz web
- 🔄 **CORS Configurado** - Frontend y Backend integrados

## 🚀 Inicio Rápido

### 1️⃣ Clonar el Repositorio
```bash
git clone https://github.com/tu-usuario/restaurante-pika.git
cd restaurante-pika
```

### 2️⃣ Configurar Variables de Entorno
```bash
# Copiar archivo de ejemplo
cp F.I.C.C.T.-S.I.1-Restaurante-Pika-Backend/.env.example F.I.C.C.T.-S.I.1-Restaurante-Pika-Backend/.env

# Editar configuración (cambiar contraseñas)
nano F.I.C.C.T.-S.I.1-Restaurante-Pika-Backend/.env
```

### 3️⃣ Ejecutar con Docker (Recomendado)
```bash
# Opción A: Script automático (recomendado)
./setup.sh

# Opción B: Manual
docker compose up -d --build
```

### 4️⃣ Acceder a la Aplicación
- **🌐 Página Principal**: http://localhost:3000
- **📧 Newsletter Clientes**: http://localhost:3000/register
- **🔧 API Backend**: http://localhost:8000
- **👤 Panel Admin**: http://localhost:8000/admin/
- **📚 API Documentation**: http://localhost:8000/docs (NUEVO)

## 👤 Credenciales por Defecto

| Servicio | Usuario | Contraseña |
|----------|---------|------------|
| **Admin Django** | admin@restaurantepika.com | admin123 |
| **MySQL** | root | Mysql2307*** |

> ⚠️ **IMPORTANTE**: Cambia estas credenciales en producción

## 🏗️ Arquitectura

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   Database      │
│   React + Nginx │◄──►│   Django + API  │◄──►│   MySQL 8.0     │
│   Port: 3000    │    │   Port: 8000    │    │   Port: 3307    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 📁 Estructura del Proyecto

```
restaurante-pika/
├── 🐳 docker-compose.yml           # Configuración Docker desarrollo
├── 🏭 docker-compose.prod.yml     # Configuración Docker producción
├── 🔧 setup.sh                    # Script automático de instalación
├── 📚 README-DOCKER.md            # Documentación Docker detallada
├──
├── 🖥️ F.I.C.C.T.-S.I.1-Restaurante-Pika-Frontend/
│   ├── 🐳 Dockerfile
│   ├── ⚙️ nginx.conf
│   ├── 📦 package.json
│   └── 📂 src/
│
└── 🔧 F.I.C.C.T.-S.I.1-Restaurante-Pika-Backend/
    ├── 🐳 Dockerfile
    ├── ⚙️ requirements.txt
    ├── 🔒 .env.example
    └── 📂 icard/
```

## 🛠️ Comandos Útiles

### Docker
```bash
# Ver estado de servicios
docker compose ps

# Ver logs en tiempo real
docker compose logs -f

# Parar todos los servicios
docker compose down

# Reiniciar un servicio específico
docker compose restart backend

# Limpiar todo (⚠️ Elimina datos)
docker compose down -v
```

### Django (Backend)
```bash
# Ejecutar migraciones
docker compose exec backend python manage.py migrate

# Crear superusuario
docker compose exec backend python manage.py createsuperuser

# Acceder a shell de Django
docker compose exec backend python manage.py shell

# Acceder a bash del contenedor
docker compose exec backend bash
```

### Base de Datos
```bash
# Backup
docker compose exec mysql mysqldump -u root -p restaurante_pika > backup.sql

# Restaurar
docker compose exec -i mysql mysql -u root -p restaurante_pika < backup.sql

# Acceder a MySQL
docker compose exec mysql mysql -u root -p
```

## 🏭 Despliegue en Producción

### 1. Configurar Variables de Producción
```bash
cp .env.production.example .env.production
nano .env.production  # Configurar valores reales
```

### 2. Desplegar
```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
```

### 3. Configuraciones Adicionales
- Configurar SSL/HTTPS
- Usar reverse proxy (Nginx/Traefik)
- Configurar backups automáticos
- Monitoreo y logs

## 🧪 Desarrollo

### Requisitos Locales (sin Docker)
- Python 3.12+
- Node.js 18+
- MySQL 8.0+

### Configuración Local
```bash
# Backend
cd F.I.C.C.T.-S.I.1-Restaurante-Pika-Backend
python -m venv venv
source venv/bin/activate  # En Windows: venv\\Scripts\\activate
pip install -r requirements.txt
python icard/manage.py runserver

# Frontend
cd F.I.C.C.T.-S.I.1-Restaurante-Pika-Frontend
npm install
npm start
```

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit tus cambios (`git commit -am 'Agrega nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Crea un Pull Request

## 📋 Tecnologías

### Frontend
- **React** 18.3.1 - Framework UI
- **Semantic UI React** - Componentes UI
- **React Router** - Navegación SPA
- **Formik + Yup** - Manejo de formularios
- **Nginx** - Servidor web en producción

### Backend
- **Django** 5.2.6 - Framework web
- **Django REST Framework** - API REST
- **JWT Authentication** - Autenticación stateless
- **PyMySQL** - Conector MySQL
- **CORS Headers** - Política CORS configurada

### Base de Datos
- **MySQL** 8.0 - Base de datos relacional
- **Persistencia** con volúmenes Docker

### DevOps
- **Docker** + **Docker Compose** - Containerización
- **Multi-stage builds** - Optimización de imágenes
- **Health checks** - Monitoreo de servicios

## 📞 Soporte

- 📧 **Email**: soporte@restaurantepika.com
- 🐛 **Issues**: [GitHub Issues](https://github.com/tu-usuario/restaurante-pika/issues)
- 📖 **Documentación**: [README-DOCKER.md](README-DOCKER.md)

## 📄 Licencia

Este proyecto está bajo la licencia MIT. Ver [LICENSE](LICENSE) para más detalles.

---

<div align="center">

**🍽️ Desarrollado con ❤️ para la gestión gastronómica moderna**

[![Estrella en GitHub](https://img.shields.io/github/stars/tu-usuario/restaurante-pika?style=social)](https://github.com/tu-usuario/restaurante-pika)

</div>