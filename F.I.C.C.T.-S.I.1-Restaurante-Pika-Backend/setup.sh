#!/bin/bash

# Script de inicialización del proyecto Django Restaurante Pika
# Este script configura automáticamente la base de datos y crea un superusuario

echo "🚀 Iniciando configuración del proyecto Restaurante Pika..."

# Cargar variables de entorno si existe .env
if [ -f .env ]; then
    echo "📁 Cargando variables de entorno desde .env"
    export $(cat .env | xargs)
else
    echo "⚠️  Archivo .env no encontrado, usando .env.example"
    if [ -f .env.example ]; then
        cp .env.example .env
        echo "✅ Archivo .env creado desde .env.example"
    fi
fi

# Navegar al directorio de Django
cd icard

# Activar entorno virtual si existe
if [ -d "../envs/icard" ]; then
    echo "🐍 Activando entorno virtual..."
    source ../envs/icard/bin/activate
fi

# Instalar dependencias
echo "📦 Instalando dependencias..."
pip install -r ../requirements.txt

# Ejecutar migraciones
echo "🗄️  Ejecutando migraciones de base de datos..."
python manage.py makemigrations
python manage.py migrate

# Crear superusuario automáticamente
echo "👤 Creando superusuario si no existe..."
python manage.py create_superuser_if_none

echo "✅ ¡Configuración completada!"
echo ""
echo "📋 Credenciales del superusuario:"
echo "   Usuario: ${DJANGO_SUPERUSER_USERNAME:-admin}"
echo "   Email: ${DJANGO_SUPERUSER_EMAIL:-admin@restaurante.com}"
echo "   Contraseña: ${DJANGO_SUPERUSER_PASSWORD:-admin123}"
echo ""
echo "🌐 Para iniciar el servidor ejecuta:"
echo "   python manage.py runserver"