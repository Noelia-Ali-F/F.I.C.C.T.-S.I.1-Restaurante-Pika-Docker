#!/bin/bash

# Script para configurar el email SMTP en el proyecto
# Uso: ./CONFIGURAR-EMAIL.sh tu-email@gmail.com tu-app-password

set -e

if [ "$#" -ne 2 ]; then
    echo "❌ Error: Se requieren 2 argumentos"
    echo ""
    echo "Uso: ./CONFIGURAR-EMAIL.sh EMAIL APP_PASSWORD"
    echo ""
    echo "Ejemplo:"
    echo "  ./CONFIGURAR-EMAIL.sh jhasmany.fernandez.dev@gmail.com abcd1234efgh5678"
    echo ""
    echo "📝 Cómo obtener tu App Password de Gmail:"
    echo "1. Ve a https://myaccount.google.com/security"
    echo "2. Activa verificación en 2 pasos"
    echo "3. Busca 'Contraseñas de aplicaciones'"
    echo "4. Genera una para 'Mail' (16 caracteres sin espacios)"
    echo ""
    exit 1
fi

EMAIL_USER="$1"
EMAIL_PASSWORD="$2"
ENV_FILE="F.I.C.C.T.-S.I.1-Restaurante-Pika-Backend/.env"

echo "🔧 Configurando email SMTP..."
echo ""

# Verificar que el archivo .env existe
if [ ! -f "$ENV_FILE" ]; then
    echo "❌ Error: No se encuentra el archivo $ENV_FILE"
    exit 1
fi

# Hacer backup del .env
cp "$ENV_FILE" "$ENV_FILE.backup.$(date +%Y%m%d_%H%M%S)"
echo "✅ Backup creado: $ENV_FILE.backup.$(date +%Y%m%d_%H%M%S)"

# Actualizar las credenciales
sed -i "s|EMAIL_HOST_USER=.*|EMAIL_HOST_USER=$EMAIL_USER|g" "$ENV_FILE"
sed -i "s|EMAIL_HOST_PASSWORD=.*|EMAIL_HOST_PASSWORD=$EMAIL_PASSWORD|g" "$ENV_FILE"

echo "✅ Credenciales actualizadas en $ENV_FILE"
echo ""
echo "📧 Configuración:"
echo "   Email: $EMAIL_USER"
echo "   Password: ${EMAIL_PASSWORD:0:4}************"
echo ""
echo "🔄 Reiniciando contenedor backend..."

docker compose restart backend

echo ""
echo "⏳ Esperando que el backend esté listo..."
sleep 5

echo ""
echo "✅ ¡Configuración completada!"
echo ""
echo "📋 Próximos pasos:"
echo "1. Prueba el envío desde el frontend"
echo "2. Verifica los logs: docker compose logs backend -f"
echo "3. El email debería llegar a la bandeja del usuario"
echo ""
