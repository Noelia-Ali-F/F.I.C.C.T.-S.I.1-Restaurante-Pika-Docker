# 🔐 Configuración de Autenticación Social

## 📋 Resumen

Se ha implementado autenticación social con **Google** y **Facebook** en el sistema de registro. Los usuarios ahora pueden registrarse e iniciar sesión usando sus cuentas de estas plataformas.

## ⚙️ Configuración Requerida

### 1. 🔵 Google OAuth Setup

#### Paso 1: Crear Proyecto en Google Console
1. Ve a [Google Cloud Console](https://console.cloud.google.com/)
2. Crea un nuevo proyecto o selecciona uno existente
3. Habilita la **Google+ API**

#### Paso 2: Configurar OAuth 2.0
1. Ve a **APIs & Services** > **Credentials**
2. Click **Create Credentials** > **OAuth 2.0 Client IDs**
3. Selecciona **Web application**
4. Configura:
   - **Name**: Restaurante Pika App
   - **Authorized JavaScript origins**:
     - `http://localhost:3000` (desarrollo)
     - `https://tu-dominio.com` (producción)
   - **Authorized redirect URIs**:
     - `http://localhost:3000` (desarrollo)
     - `https://tu-dominio.com` (producción)

#### Paso 3: Copiar Credenciales
```bash
GOOGLE_CLIENT_ID=123456789-abc123def456.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-abc123def456ghi789
```

### 2. 🔵 Facebook OAuth Setup

#### Paso 1: Crear App en Facebook Developers
1. Ve a [Facebook Developers](https://developers.facebook.com/)
2. Click **My Apps** > **Create App**
3. Selecciona **Consumer** > **Next**
4. Completa la información de la app

#### Paso 2: Configurar Facebook Login
1. En tu app dashboard, ve a **Products** > **Facebook Login** > **Settings**
2. Configura:
   - **Valid OAuth Redirect URIs**:
     - `http://localhost:3000` (desarrollo)
     - `https://tu-dominio.com` (producción)

#### Paso 3: Copiar Credenciales
```bash
FACEBOOK_APP_ID=123456789012345
FACEBOOK_APP_SECRET=abc123def456ghi789jkl012mno345pqr
```

## 🔧 Configuración del Proyecto

### Backend (.env)
```bash
# Social Authentication
GOOGLE_CLIENT_ID=tu-google-client-id-aqui
GOOGLE_CLIENT_SECRET=tu-google-client-secret-aqui
FACEBOOK_APP_ID=tu-facebook-app-id-aqui
FACEBOOK_APP_SECRET=tu-facebook-app-secret-aqui
FRONTEND_URL=http://localhost:3000
```

### Frontend (.env)
```bash
# Social Authentication
REACT_APP_GOOGLE_CLIENT_ID=tu-google-client-id-aqui
REACT_APP_FACEBOOK_APP_ID=tu-facebook-app-id-aqui
```

## 🚀 Despliegue

### 1. Copiar Variables de Entorno
```bash
# Backend
cp F.I.C.C.T.-S.I.1-Restaurante-Pika-Backend/.env.example F.I.C.C.T.-S.I.1-Restaurante-Pika-Backend/.env

# Frontend
cp F.I.C.C.T.-S.I.1-Restaurante-Pika-Frontend/.env.example F.I.C.C.T.-S.I.1-Restaurante-Pika-Frontend/.env
```

### 2. Editar Variables
```bash
# Editar backend
nano F.I.C.C.T.-S.I.1-Restaurante-Pika-Backend/.env

# Editar frontend
nano F.I.C.C.T.-S.I.1-Restaurante-Pika-Frontend/.env
```

### 3. Reconstruir Contenedores
```bash
# Reconstruir con nuevas variables
docker compose down
docker compose up --build -d
```

## 🎯 Funcionalidades Implementadas

### ✅ Características
- ✅ Registro con Google OAuth 2.0
- ✅ Registro con Facebook OAuth 2.0
- ✅ Integración con sistema de autenticación existente
- ✅ Generación automática de tokens JWT
- ✅ Creación automática de usuarios
- ✅ Interfaz responsive con botones estilizados
- ✅ Manejo de errores y validaciones
- ✅ Feedback al usuario con toasts

### 🎨 UI/UX
- Botones estilizados con iconos de Google y Facebook
- Separador visual "O continúa con"
- Mensajes de confirmación personalizados
- Diseño responsive para móviles

### 🔒 Seguridad
- Validación de tokens en el backend
- Verificación con APIs oficiales de Google/Facebook
- Manejo seguro de credenciales
- Integración con JWT existente

## 🧪 Pruebas

### Flujo de Registro con Google
1. Usuario hace click en "Continuar con Google"
2. Se abre popup de autorización de Google
3. Usuario autoriza permisos
4. Sistema valida token con Google API
5. Se crea/busca usuario en base de datos
6. Se generan tokens JWT
7. Usuario es redirigido al dashboard

### Flujo de Registro con Facebook
1. Usuario hace click en "Continuar con Facebook"
2. Se abre popup de autorización de Facebook
3. Usuario autoriza permisos (incluyendo email)
4. Sistema valida token con Facebook Graph API
5. Se crea/busca usuario en base de datos
6. Se generan tokens JWT
7. Usuario es redirigido al dashboard

## 🛠️ APIs Añadidas

### Backend Endpoints
```
POST /api/auth/google/     - Autenticación con Google
POST /api/auth/facebook/   - Autenticación con Facebook
```

### Request Format
```json
{
  "access_token": "token-from-oauth-provider"
}
```

### Response Format
```json
{
  "access_token": "jwt-access-token",
  "refresh_token": "jwt-refresh-token",
  "user": {
    "id": 1,
    "username": "usuario",
    "email": "usuario@email.com",
    "first_name": "Nombre",
    "last_name": "Apellido"
  },
  "created": true
}
```

## 🚨 Troubleshooting

### Error: "Invalid Google token"
- Verificar que `GOOGLE_CLIENT_ID` esté correctamente configurado
- Asegurar que el dominio esté autorizado en Google Console

### Error: "Email permission required from Facebook"
- Verificar que la app de Facebook tenga permisos de email
- Revisar la configuración de scopes en Facebook Developers

### Error: CORS issues
- Verificar configuración de CORS en Django
- Asegurar que el frontend URL esté en ALLOWED_HOSTS

## 📚 Referencias

- [Google OAuth 2.0 Docs](https://developers.google.com/identity/protocols/oauth2)
- [Facebook Login Docs](https://developers.facebook.com/docs/facebook-login/)
- [Django Social Auth](https://python-social-auth.readthedocs.io/)

---

**¡La autenticación social está lista! 🎉**

Los usuarios ahora pueden registrarse con Google o Facebook en: `http://localhost:3000/register`