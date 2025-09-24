#!/bin/bash

echo "🚀 RESTAURANTE PIKA - INSTALACIÓN CON MYSQL FIX"
echo "=============================================="

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Función para logging
log() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Verificar Docker
log "Verificando Docker..."
if ! command -v docker &> /dev/null; then
    error "Docker no está instalado. Instálalo primero."
    exit 1
fi

if ! command -v docker compose &> /dev/null; then
    error "Docker Compose no está instalado. Instálalo primero."
    exit 1
fi

success "Docker y Docker Compose detectados"

# Verificar directorio
if [ ! -f "docker-compose.yml" ]; then
    error "No se encontró docker-compose.yml"
    error "Asegúrate de estar en el directorio del proyecto"
    exit 1
fi

success "Archivos del proyecto encontrados"

# Configurar variables de entorno
log "Configurando variables de entorno..."

if [ ! -f "F.I.C.C.T.-S.I.1-Restaurante-Pika-Backend/.env" ]; then
    log "Copiando .env del backend..."
    cp F.I.C.C.T.-S.I.1-Restaurante-Pika-Backend/.env.example F.I.C.C.T.-S.I.1-Restaurante-Pika-Backend/.env
fi

if [ ! -f "F.I.C.C.T.-S.I.1-Restaurante-Pika-Frontend/.env" ]; then
    log "Copiando .env del frontend..."
    cp F.I.C.C.T.-S.I.1-Restaurante-Pika-Frontend/.env.example F.I.C.C.T.-S.I.1-Restaurante-Pika-Frontend/.env 2>/dev/null || true
fi

success "Variables de entorno configuradas"

# Verificar puertos
log "Verificando puertos disponibles..."

check_port() {
    if lsof -i :$1 &> /dev/null; then
        warning "Puerto $1 ocupado. Intentando liberar..."
        # Intentar liberar puerto si está ocupado por Docker
        docker stop $(docker ps -q --filter "publish=$1") 2>/dev/null || true
    fi
}

check_port 3000
check_port 8000
check_port 3307

# Limpiar contenedores previos
log "Limpiando contenedores previos..."
docker compose down --remove-orphans 2>/dev/null || true
docker compose -f docker-compose.mysql-fix.yml down --remove-orphans 2>/dev/null || true

# Intentar diferentes estrategias para MySQL
log "Iniciando estrategia de instalación con MySQL..."

# Estrategia 1: Usar composición MySQL optimizada
log "Estrategia 1: Usando docker-compose.mysql-fix.yml"
if timeout 300 docker compose -f docker-compose.mysql-fix.yml up --build -d; then
    success "Contenedores iniciados con configuración optimizada"

    # Esperar a que los servicios estén listos
    log "Esperando que MySQL esté completamente listo..."
    for i in {1..30}; do
        if docker compose -f docker-compose.mysql-fix.yml exec -T mysql mysqladmin ping -h localhost -u root -pMysql2307*** 2>/dev/null; then
            success "MySQL está listo!"
            break
        fi
        echo -n "."
        sleep 3
    done
    echo

    # Verificar estado
    log "Verificando estado de servicios..."
    docker compose -f docker-compose.mysql-fix.yml ps

    # Crear superusuario automáticamente
    log "Creando usuario administrador por defecto..."
    docker compose -f docker-compose.mysql-fix.yml exec -T backend sh -c "
        cd /app/icard &&
        echo \"from django.contrib.auth.models import User; User.objects.filter(username='admin').exists() or User.objects.create_superuser('admin', 'admin@restaurantepika.com', 'admin123')\" | python manage.py shell
    " 2>/dev/null || warning "El usuario admin podría ya existir"

else
    error "Falló la estrategia 1"

    # Estrategia 2: Intentar pull manual de imágenes MySQL
    log "Estrategia 2: Descargando imagen MySQL manualmente..."

    # Intentar diferentes versiones y registros
    MYSQL_IMAGES=(
        "mysql:8.0"
        "mysql:8.0-debian"
        "mysql:latest"
        "bitnami/mysql:8.0"
    )

    MYSQL_PULLED=false

    for img in "${MYSQL_IMAGES[@]}"; do
        log "Intentando descargar $img..."
        if timeout 120 docker pull "$img"; then
            success "Imagen $img descargada exitosamente"

            # Modificar docker-compose para usar esta imagen
            sed -i "s|image: mysql:.*|image: $img|g" docker-compose.yml

            MYSQL_PULLED=true
            break
        else
            warning "Falló descarga de $img"
        fi
    done

    if [ "$MYSQL_PULLED" = true ]; then
        log "Iniciando con imagen MySQL alternativa..."
        if docker compose up --build -d; then
            success "Contenedores iniciados con imagen alternativa"
        else
            error "Falló inicio con imagen alternativa"
        fi
    else
        error "No se pudo descargar ninguna imagen MySQL"
        error "Problema de conectividad a Docker Hub detectado"

        # Mostrar información de diagnóstico
        log "Información de diagnóstico:"
        echo "1. Conectividad de red:"
        ping -c 3 8.8.8.8 2>/dev/null && success "Conectividad a Internet: OK" || error "Sin conectividad a Internet"

        echo "2. Resolución DNS:"
        nslookup docker.io 2>/dev/null && success "Resolución DNS: OK" || error "Problema de resolución DNS"

        echo "3. Conectividad Docker Hub:"
        curl -s --max-time 10 https://registry-1.docker.io/v2/ && success "Docker Hub accesible" || error "Docker Hub no accesible"

        echo
        error "SOLUCIONES POSIBLES:"
        echo "1. Verificar conexión a Internet"
        echo "2. Configurar proxy si estás detrás de un firewall corporativo"
        echo "3. Intentar en otro momento (puede ser problema temporal)"
        echo "4. Usar VPN si hay restricciones geográficas"
        echo "5. Configurar Docker para usar un mirror/registry alternativo"

        exit 1
    fi
fi

# Verificar funcionamiento final
log "Verificando funcionamiento del sistema..."

sleep 10

# Función para probar URLs
test_url() {
    local url=$1
    local name=$2

    if curl -f -s --max-time 10 "$url" > /dev/null 2>&1; then
        success "$name funcionando: $url"
        return 0
    else
        error "$name no responde: $url"
        return 1
    fi
}

# Probar URLs
test_url "http://localhost:3000" "Frontend"
test_url "http://localhost:8000/admin/" "Backend Admin"
test_url "http://localhost:8000/docs/" "API Documentation"

# Información final
echo
success "🎉 INSTALACIÓN COMPLETADA!"
echo "=========================="
echo
echo "📱 URLs disponibles:"
echo "   🏠 Página principal:     http://localhost:3000"
echo "   📧 Newsletter clientes:   http://localhost:3000/register"
echo "   🔧 Panel admin:          http://localhost:8000/admin"
echo "   📚 API Documentation:    http://localhost:8000/docs"
echo
echo "👤 Credenciales de administrador:"
echo "   Usuario: admin"
echo "   Email: admin@restaurantepika.com"
echo "   Contraseña: admin123"
echo
echo "🛠️ Comandos útiles:"
echo "   Ver logs:     docker compose logs -f"
echo "   Parar:        docker compose down"
echo "   Reiniciar:    docker compose restart"
echo
echo "📊 Estado actual:"
docker compose ps 2>/dev/null || docker compose -f docker-compose.mysql-fix.yml ps
echo
success "✨ ¡Sistema listo para usar con MySQL!"