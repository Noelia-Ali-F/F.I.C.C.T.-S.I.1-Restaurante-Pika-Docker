# 🪟 Instalación en Windows - Restaurante Pika

## 🎯 Opciones de Instalación para Windows

Tu proyecto ahora incluye **3 métodos diferentes** para instalar en Windows, sin problemas:

### **Opción 1: PowerShell (Recomendado)**
```powershell
# Abrir PowerShell como Administrador
# Click derecho en PowerShell -> "Ejecutar como administrador"

# Navegar al directorio del proyecto
cd "ruta\a\tu\proyecto"

# Ejecutar script
powershell -ExecutionPolicy Bypass -File instalar-windows.ps1
```

### **Opción 2: Batch/CMD (Más Simple)**
```cmd
# Hacer doble click en el archivo o desde CMD:
instalar-windows.bat
```

### **Opción 3: Git Bash (Para Developers)**
```bash
# Abrir Git Bash en el directorio del proyecto
./instalar-mysql-fix.sh
```

## 📋 Requisitos Previos Windows

### **1. Docker Desktop**
- ✅ Descarga desde: https://www.docker.com/products/docker-desktop
- ✅ Asegúrate de que esté **corriendo** (ícono en la bandeja del sistema)
- ✅ Verifica con: `docker --version`

### **2. Git for Windows (opcional para Opción 3)**
- ✅ Descarga desde: https://git-scm.com/download/win
- ✅ Incluye Git Bash automáticamente

### **3. Puertos Libres**
- ✅ Puerto **3000** (Frontend)
- ✅ Puerto **8000** (Backend)
- ✅ Puerto **3307** (MySQL)

## 🚀 Instrucciones Paso a Paso

### **PASO 1: Descargar el Proyecto**
```cmd
git clone tu-repositorio-github.git
cd tu-proyecto
```

### **PASO 2: Elegir Método de Instalación**

#### **Método PowerShell:**
```powershell
# Abrir PowerShell como Administrador
powershell -ExecutionPolicy Bypass -File instalar-windows.ps1
```

#### **Método Batch (Más Fácil):**
```cmd
# Hacer doble click en:
instalar-windows.bat
```

#### **Método Git Bash:**
```bash
./instalar-mysql-fix.sh
```

### **PASO 3: Esperar Instalación**
- ⏳ La primera vez puede tardar **5-10 minutos**
- 📦 Descarga imágenes Docker automáticamente
- 🔧 Configura todo automáticamente

### **PASO 4: ¡Listo!**
Verás estos mensajes de éxito:
```
✅ Frontend funcionando: http://localhost:3000
✅ Backend Admin funcionando: http://localhost:8000/admin/
✅ API Documentation funcionando: http://localhost:8000/docs/
```

## 🎯 URLs Finales

Una vez instalado:
- **🏠 Página Principal**: http://localhost:3000
- **📧 Newsletter Clientes**: http://localhost:3000/register
- **🔧 Panel Admin**: http://localhost:8000/admin
- **📚 API Documentation**: http://localhost:8000/docs

## 👤 Credenciales Automáticas

Los scripts crean automáticamente:
- **Usuario**: `admin`
- **Email**: `admin@restaurantepika.com`
- **Contraseña**: `admin123`

## 🛠️ Comandos Útiles Windows

### **Ver Logs:**
```cmd
docker compose -f docker-compose.mysql-fix.yml logs -f
```

### **Detener Todo:**
```cmd
docker compose -f docker-compose.mysql-fix.yml down
```

### **Reiniciar:**
```cmd
docker compose -f docker-compose.mysql-fix.yml restart
```

### **Ver Estado:**
```cmd
docker compose -f docker-compose.mysql-fix.yml ps
```

## 🆘 Solución de Problemas Windows

### **Docker no funciona:**
1. Verificar que Docker Desktop esté corriendo
2. Reiniciar Docker Desktop
3. Reiniciar Windows si es necesario

### **Puertos ocupados:**
```cmd
# Ver qué usa el puerto
netstat -ano | findstr :3000
netstat -ano | findstr :8000
netstat -ano | findstr :3307

# Terminar proceso (usar PID de la salida anterior)
taskkill /PID [numero-pid] /F
```

### **Permisos PowerShell:**
```powershell
# Si hay error de permisos:
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### **Error de conectividad:**
1. Verificar conexión a Internet
2. Verificar firewall/antivirus
3. Probar con VPN si hay restricciones de red
4. Verificar proxy corporativo

## ✅ Características de los Scripts Windows

### **PowerShell Script** (`instalar-windows.ps1`):
- ✅ Colores y formato bonito
- ✅ Verificaciones exhaustivas
- ✅ Manejo de errores avanzado
- ✅ Tests de conectividad
- ✅ Múltiples estrategias de descarga
- ✅ Información detallada

### **Batch Script** (`instalar-windows.bat`):
- ✅ Más simple y compatible
- ✅ Funciona en cualquier Windows
- ✅ No requiere permisos especiales
- ✅ Interfaz clara y directa
- ✅ Doble click para ejecutar

### **Bash Script** (`instalar-mysql-fix.sh`):
- ✅ Para usuarios técnicos
- ✅ Funciones avanzadas
- ✅ Compatible con Git Bash
- ✅ Máximo control y flexibilidad

---

**🎯 Con estos scripts, tu proyecto funciona perfectamente en Windows sin complicaciones**