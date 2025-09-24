# 📧 Guía: Configurar Gmail para Newsletter

## 🚀 Pasos para Habilitar Gmail

### 1. Habilitar Verificación en 2 Pasos
1. Ve a [Google Account](https://myaccount.google.com/)
2. Seguridad → Verificación en 2 pasos
3. Sigue el proceso para habilitar

### 2. Generar Contraseña de Aplicación
1. En la misma página de Seguridad
2. Busca "Contraseñas de aplicaciones"
3. Selecciona "Correo" → "Otro (nombre personalizado)"
4. Escribe: "Restaurante Pika Newsletter"
5. **COPIA LA CONTRASEÑA GENERADA** (16 caracteres)

### 3. Configuración Recomendada
```bash
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USE_TLS=True
EMAIL_HOST_USER=tu-email@gmail.com
EMAIL_HOST_PASSWORD=contraseña-de-aplicacion-aqui
DEFAULT_FROM_EMAIL=restaurante-pika@gmail.com
```

## ⚠️ Importante
- Usa la contraseña de aplicación, NO tu contraseña normal
- Gmail permite hasta 500 emails por día
- Los emails aparecerán como enviados desde tu Gmail