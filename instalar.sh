#!/bin/bash

echo "🚀 INSTALANDO RESTAURANTE PIKA - SISTEMA NEWSLETTER"
echo "=================================================="

# Verificar Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Docker no está instalado. Instálalo primero."
    exit 1
fi

if ! command -v docker compose &> /dev/null; then
    echo "❌ Docker Compose no está instalado. Instálalo primero."
    exit 1
fi

echo "✅ Docker y Docker Compose detectados"

# Verificar que estamos en el directorio correcto
if [ ! -f "docker-compose.yml" ]; then
    echo "❌ No se encontró docker-compose.yml"
    echo "   Asegúrate de estar en el directorio del proyecto"
    exit 1
fi

echo "✅ Archivo docker-compose.yml encontrado"

# Configurar variables de entorno si no existen
echo "📝 Configurando variables de entorno..."

if [ ! -f "F.I.C.C.T.-S.I.1-Restaurante-Pika-Backend/.env" ]; then
    echo "   Copiando .env del backend..."
    cp F.I.C.C.T.-S.I.1-Restaurante-Pika-Backend/.env.example F.I.C.C.T.-S.I.1-Restaurante-Pika-Backend/.env
fi

if [ ! -f "F.I.C.C.T.-S.I.1-Restaurante-Pika-Frontend/.env" ]; then
    echo "   Copiando .env del frontend..."
    cp F.I.C.C.T.-S.I.1-Restaurante-Pika-Frontend/.env.example F.I.C.C.T.-S.I.1-Restaurante-Pika-Frontend/.env
fi

echo "✅ Variables de entorno configuradas"

# Verificar puertos
echo "🔍 Verificando puertos..."

if lsof -i :3000 &> /dev/null; then
    echo "⚠️  Puerto 3000 ocupado. El frontend podría no iniciarse."
fi

if lsof -i :8000 &> /dev/null; then
    echo "⚠️  Puerto 8000 ocupado. El backend podría no iniciarse."
fi

if lsof -i :3307 &> /dev/null; then
    echo "⚠️  Puerto 3307 ocupado. MySQL podría no iniciarse."
fi

# Construir y ejecutar
echo "🔨 Construyendo contenedores..."
docker compose down 2>/dev/null

echo "🚀 Iniciando servicios..."
docker compose up --build -d

# Esperar a que los servicios estén listos
echo "⏳ Esperando que los servicios estén listos..."
sleep 10

# Verificar estado
echo "📊 Verificando estado de los servicios..."
docker compose ps

# Verificar URLs
echo "🧪 Probando conectividad..."

if curl -f http://localhost:3000 -o /dev/null -s 2>/dev/null; then
    echo "✅ Frontend funcionando: http://localhost:3000"
else
    echo "❌ Frontend no responde en http://localhost:3000"
fi

if curl -f http://localhost:8000/admin/ -o /dev/null -s 2>/dev/null; then
    echo "✅ Backend funcionando: http://localhost:8000"
else
    echo "❌ Backend no responde en http://localhost:8000"
fi

# Información final
echo ""
echo "🎉 ¡INSTALACIÓN COMPLETADA!"
echo "=========================="
echo ""
echo "📱 URLs disponibles:"
echo "   🏠 Página principal:    http://localhost:3000"
echo "   📧 Newsletter clientes:  http://localhost:3000/register"
echo "   🔧 Panel admin:         http://localhost:8000/admin"
echo "   📚 API Documentation:   http://localhost:8000/docs"
echo ""
echo "👤 Para crear un administrador:"
echo "   docker compose exec backend python manage.py createsuperuser"
echo ""
echo "📋 Para ver logs:"
echo "   docker compose logs -f"
echo ""
echo "🛑 Para detener:"
echo "   docker compose down"
echo ""
echo "✨ ¡Todo listo para usar!"