# 📧 Configurar Emails Reales - Newsletter Restaurante Pika

## 🚀 Pasos para Activar Emails Reales

### 1. Configurar Gmail (Recomendado)

#### Paso A: Preparar tu cuenta Gmail
1. Ve a [Google Account](https://myaccount.google.com/)
2. **Seguridad** → **Verificación en 2 pasos** → Habilitar
3. **Contraseñas de aplicaciones** → **Seleccionar app: Correo**
4. **Dispositivo: Otro** → Escribir: "Restaurante Newsletter"
5. **COPIA LA CONTRASEÑA** de 16 caracteres (ejemplo: `abcd efgh ijkl mnop`)

#### Paso B: Editar archivo .env
```bash
# Editar el archivo de configuración
nano F.I.C.C.T.-S.I.1-Restaurante-Pika-Backend/.env
```

Modificar estas líneas:
```bash
EMAIL_HOST_USER=tu-email@gmail.com
EMAIL_HOST_PASSWORD=abcd-efgh-ijkl-mnop
DEFAULT_FROM_EMAIL=restaurante-pika@gmail.com
```

#### Paso C: Reiniciar contenedores
```bash
docker compose down
docker compose up -d
```

### 2. Probar el Sistema

#### Suscripción de prueba:
```bash
curl -X POST http://localhost:8000/api/newsletter/subscribe/ \
-H "Content-Type: application/json" \
-d '{"email": "tu-email-real@gmail.com", "name": "Prueba Real"}'
```

#### Verificar en tu bandeja de entrada:
- ✅ Deberías recibir un email hermoso
- ✅ Con enlace de confirmación funcional
- ✅ Diseño profesional del restaurante

## 🔍 Verificar Estado

### Ver configuración actual:
```bash
docker logs restaurante_backend --tail 20
```

### Ver suscriptores:
```bash
docker exec restaurante_backend python manage.py shell -c "
from newsletter.models import Newsletter
for s in Newsletter.objects.all():
    print(f'{s.email} - Confirmado: {s.is_confirmed} - Fecha: {s.created_at}')
"
```

## 🎯 Límites de Gmail
- **500 emails/día** gratuitos
- **Perfecto para comenzar**
- **Emails profesionales** automáticos

## 🔧 Otras Opciones

### SendGrid (Profesional)
```bash
EMAIL_HOST=smtp.sendgrid.net
EMAIL_PORT=587
EMAIL_HOST_USER=apikey
EMAIL_HOST_PASSWORD=tu-api-key-sendgrid
```

### Outlook/Hotmail
```bash
EMAIL_HOST=smtp.live.com
EMAIL_PORT=587
EMAIL_HOST_USER=tu-email@outlook.com
EMAIL_HOST_PASSWORD=tu-password
```

## ✅ Resultado Final
Una vez configurado:
1. Los usuarios se suscriben en `http://localhost:3000/register`
2. Reciben emails REALES instantáneamente
3. Confirman haciendo clic en el enlace
4. ¡Listos para recibir el menú del día!

---

**¿Necesitas ayuda?** Revisa los logs o pregunta en el chat.