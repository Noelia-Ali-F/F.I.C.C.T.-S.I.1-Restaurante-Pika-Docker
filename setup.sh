#!/bin/bash

# ====================================
# 🚀 Script de Configuración Automática
# Restaurante Pika - Docker Setup
# ====================================

set -e  # Salir si hay errores

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Función para mostrar mensajes
show_message() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

show_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

show_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

show_step() {
    echo -e "${BLUE}[STEP]${NC} $1"
}

# Banner
echo -e "${BLUE}"
echo "╔══════════════════════════════════════════╗"
echo "║         🍽️  RESTAURANTE PIKA 🍽️         ║"
echo "║         Docker Setup Automático         ║"
echo "╚══════════════════════════════════════════╝"
echo -e "${NC}"

# Verificar prerrequisitos
show_step "1. Verificando prerrequisitos..."

if ! command -v docker &> /dev/null; then
    show_error "Docker no está instalado. Por favor instala Docker primero."
    exit 1
fi

if ! command -v docker compose &> /dev/null; then
    show_error "Docker Compose no está disponible. Por favor actualiza Docker."
    exit 1
fi

show_message "✅ Docker y Docker Compose están instalados"

# Verificar archivos necesarios
show_step "2. Verificando archivos del proyecto..."

if [ ! -f "docker-compose.yml" ]; then
    show_error "docker-compose.yml no encontrado. ¿Estás en el directorio correcto?"
    exit 1
fi

show_message "✅ Archivos del proyecto encontrados"

# Configurar variables de entorno
show_step "3. Configurando variables de entorno..."

ENV_FILE="F.I.C.C.T.-S.I.1-Restaurante-Pika-Backend/.env"
ENV_EXAMPLE="F.I.C.C.T.-S.I.1-Restaurante-Pika-Backend/.env.example"

if [ ! -f "$ENV_FILE" ]; then
    if [ -f "$ENV_EXAMPLE" ]; then
        show_message "Creando archivo .env desde .env.example..."
        cp "$ENV_EXAMPLE" "$ENV_FILE"
        show_warning "⚠️  IMPORTANTE: Edita $ENV_FILE y cambia las contraseñas por seguridad"
    else
        show_error "No se encontró $ENV_EXAMPLE"
        exit 1
    fi
else
    show_message "✅ Archivo .env ya existe"
fi

# Preguntar modo de despliegue
echo ""
show_step "4. Seleccionar modo de despliegue:"
echo "1) Desarrollo (recomendado para testing)"
echo "2) Producción (requiere configuración adicional)"
read -p "Selecciona una opción (1-2): " deploy_mode

case $deploy_mode in
    1)
        COMPOSE_FILES="-f docker-compose.yml"
        show_message "Modo seleccionado: Desarrollo"
        ;;
    2)
        COMPOSE_FILES="-f docker-compose.yml -f docker-compose.prod.yml"
        show_message "Modo seleccionado: Producción"
        show_warning "Asegúrate de haber configurado .env.production"
        ;;
    *)
        show_error "Opción inválida. Usando modo desarrollo por defecto."
        COMPOSE_FILES="-f docker-compose.yml"
        ;;
esac

# Detener servicios existentes
show_step "5. Deteniendo servicios existentes..."
docker compose down 2>/dev/null || true

# Construir y ejecutar
show_step "6. Construyendo y ejecutando servicios..."
show_message "Esto puede tomar varios minutos la primera vez..."

if docker compose $COMPOSE_FILES up -d --build; then
    show_message "✅ Servicios iniciados correctamente"
else
    show_error "❌ Error al iniciar servicios"
    exit 1
fi

# Esperar a que los servicios estén listos
show_step "7. Esperando que los servicios estén listos..."
sleep 10

# Verificar estado de servicios
show_step "8. Verificando estado de servicios..."
docker compose ps

# Crear usuario administrador si no existe
show_step "9. Configurando usuario administrador..."
docker compose exec -T backend python -c "
import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'icard.settings')
django.setup()
from django.contrib.auth import get_user_model
User = get_user_model()
admin_email = 'admin@restaurantepika.com'
if not User.objects.filter(email=admin_email).exists():
    User.objects.create_superuser(
        username='admin',
        email=admin_email,
        password='admin123'
    )
    print('✅ Usuario administrador creado')
else:
    print('ℹ️  Usuario administrador ya existe')
" 2>/dev/null || show_warning "No se pudo crear usuario administrador automáticamente"

# Mostrar información final
echo ""
echo -e "${GREEN}🎉 ¡CONFIGURACIÓN COMPLETADA! 🎉${NC}"
echo ""
echo -e "${BLUE}📋 INFORMACIÓN DE ACCESO:${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🌐 Frontend:      http://localhost:3000"
echo "🔧 Backend API:   http://localhost:8000"
echo "👤 Admin Panel:   http://localhost:8000/admin/"
echo "🗄️  MySQL:        localhost:3307"
echo ""
echo -e "${YELLOW}👤 CREDENCIALES ADMIN:${NC}"
echo "📧 Email:         admin@restaurantepika.com"
echo "🔑 Password:      admin123"
echo ""
echo -e "${RED}⚠️  IMPORTANTE PARA PRODUCCIÓN:${NC}"
echo "• Cambia las contraseñas por defecto"
echo "• Configura SSL/HTTPS"
echo "• Usa variables de entorno seguras"
echo ""
echo -e "${BLUE}🛠️  COMANDOS ÚTILES:${NC}"
echo "• Ver logs:       docker compose logs -f"
echo "• Parar todo:     docker compose down"
echo "• Reiniciar:      docker compose restart"
echo ""

# Preguntar si abrir navegador (solo en sistemas con GUI)
if command -v xdg-open &> /dev/null; then
    read -p "¿Abrir la aplicación en el navegador? (y/n): " open_browser
    if [[ $open_browser =~ ^[Yy]$ ]]; then
        xdg-open http://localhost:3000 2>/dev/null &
    fi
elif command -v open &> /dev/null; then
    read -p "¿Abrir la aplicación en el navegador? (y/n): " open_browser
    if [[ $open_browser =~ ^[Yy]$ ]]; then
        open http://localhost:3000 2>/dev/null &
    fi
fi

show_message "¡Setup completado! 🚀"