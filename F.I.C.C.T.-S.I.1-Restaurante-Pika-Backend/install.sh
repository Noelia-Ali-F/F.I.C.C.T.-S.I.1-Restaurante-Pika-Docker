#!/bin/bash

# Script de instalación para iCard Django Backend
# Autor: Generado automáticamente
# Descripción: Instala todas las dependencias necesarias para el proyecto

echo "🚀 Iniciando instalación de iCard Django Backend..."

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Función para mostrar mensajes
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Verificar si Python3 está instalado
if ! command -v python3 &> /dev/null; then
    print_error "Python3 no está instalado. Por favor instala Python3 primero."
    exit 1
fi

print_status "Python3 encontrado: $(python3 --version)"

# Verificar si pip está disponible
if ! python3 -c "import pip" &> /dev/null; then
    print_warning "pip no está disponible. Instalando pip..."

    # Descargar e instalar pip
    if ! command -v curl &> /dev/null; then
        print_error "curl no está disponible. Por favor instala curl primero."
        exit 1
    fi

    curl https://bootstrap.pypa.io/get-pip.py -o get-pip.py
    python3 get-pip.py --user --break-system-packages
    rm get-pip.py
    print_status "pip instalado correctamente"
fi

# Verificar si requirements.txt existe
if [[ ! -f "requirements.txt" ]]; then
    print_error "requirements.txt no encontrado en el directorio actual"
    exit 1
fi

# Instalar dependencias
print_status "Instalando dependencias de Python..."
python3 -m pip install --user --break-system-packages -r requirements.txt

if [[ $? -eq 0 ]]; then
    print_status "✅ Dependencias instaladas correctamente"
else
    print_error "❌ Error al instalar dependencias"
    exit 1
fi

# Verificar si existe el directorio icard
if [[ -d "icard" ]]; then
    print_status "Verificando configuración de Django..."
    cd icard

    # Verificar configuración de Django
    python3 manage.py check

    if [[ $? -eq 0 ]]; then
        print_status "✅ Configuración de Django verificada"

        # Ejecutar migraciones
        print_status "Aplicando migraciones..."
        python3 manage.py migrate

        print_status "🎉 ¡Instalación completada!"
        echo ""
        echo "Para levantar el servidor ejecuta:"
        echo -e "${GREEN}cd icard && python3 manage.py runserver${NC}"
        echo ""
        echo "URLs disponibles:"
        echo "• Servidor: http://localhost:8000"
        echo "• API: http://localhost:8000/api/"
        echo "• Docs: http://localhost:8000/docs/"
        echo "• Admin: http://localhost:8000/admin/"
    else
        print_error "❌ Error en la configuración de Django"
        exit 1
    fi
else
    print_warning "Directorio 'icard' no encontrado. Solo se instalaron las dependencias."
    echo "Para levantar el servidor, navega al directorio del proyecto Django y ejecuta:"
    echo -e "${GREEN}python3 manage.py runserver${NC}"
fi