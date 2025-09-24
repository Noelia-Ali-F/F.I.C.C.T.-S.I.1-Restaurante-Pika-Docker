#!/bin/bash

# Script para probar el sistema de newsletter

echo "🧪 PROBANDO SISTEMA DE NEWSLETTER"
echo "=================================="

# Verificar estado actual
echo "📊 Estado actual del email:"
docker exec restaurante_backend python manage.py shell -c "
from django.conf import settings
print(f'Backend: {settings.EMAIL_BACKEND}')
print(f'Usuario: {settings.EMAIL_HOST_USER or \"No configurado\"}')
"

echo ""
echo "📧 Probando suscripción..."

# Probar suscripción
curl -X POST http://localhost:8000/api/newsletter/subscribe/ \
-H "Content-Type: application/json" \
-d '{"email": "test-'$(date +%s)'@example.com", "name": "Usuario Prueba"}'

echo ""
echo ""
echo "📋 Suscriptores actuales:"
docker exec restaurante_backend python manage.py shell -c "
from newsletter.models import Newsletter
print(f'Total: {Newsletter.objects.count()}')
for s in Newsletter.objects.all()[:5]:
    print(f'- {s.email} ({\"✅\" if s.is_confirmed else \"⏳\"})')
"

echo ""
echo "🎯 Para emails REALES:"
echo "1. Configura EMAIL_HOST_USER y EMAIL_HOST_PASSWORD en .env"
echo "2. Reinicia: docker compose down && docker compose up -d"
echo "3. Ejecuta este script nuevamente"