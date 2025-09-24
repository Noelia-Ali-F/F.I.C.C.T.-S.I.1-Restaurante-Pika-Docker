# 🛠️ Solución a Problemas de MySQL en Docker

## 🚨 Problema Identificado
Error al descargar imagen MySQL desde Docker Hub:
- `TLS handshake timeout`
- `connectex: A connection attempt failed`
- Problemas de conectividad con CloudFlare storage

## 🎯 Soluciones Implementadas

### **Opción 1: Script de Instalación Mejorado (RECOMENDADO)**
```bash
# Usar el nuevo script con múltiples estrategias
./instalar-mysql-fix.sh
```

**Características:**
- ✅ Intenta múltiples imágenes MySQL
- ✅ Configuración optimizada de timeouts
- ✅ Diagnóstico automático de conectividad
- ✅ Fallbacks automáticos
- ✅ Crea usuario admin automáticamente

### **Opción 2: Docker Compose Optimizado**
```bash
# Usar la versión optimizada directamente
docker compose -f docker-compose.mysql-fix.yml up --build -d
```

### **Opción 3: Descarga Manual de Imágenes**
```bash
# Intentar diferentes imágenes MySQL
docker pull mysql:8.0-debian
# O alternativa:
docker pull bitnami/mysql:8.0
```

## 🔧 Configuraciones de Red Mejoradas

### **Docker Compose Optimizado (docker-compose.mysql-fix.yml)**
- Timeouts extendidos (40s start_period)
- Configuración MySQL nativa
- Health checks más robustos
- Reintentos aumentados

### **MySQL Configurado con:**
- `--default-authentication-plugin=mysql_native_password`
- `--bind-address=0.0.0.0`
- Configuración de red mejorada

## 📋 Diagnóstico Manual

### **1. Verificar Conectividad**
```bash
# Probar conectividad
ping -c 3 8.8.8.8

# Probar DNS
nslookup docker.io

# Probar Docker Hub
curl -s --max-time 10 https://registry-1.docker.io/v2/
```

### **2. Verificar Docker**
```bash
# Estado de Docker
sudo systemctl status docker

# Reiniciar Docker si es necesario
sudo systemctl restart docker
```

### **3. Limpiar Cache Docker**
```bash
# Limpiar sistema Docker
docker system prune -a
docker volume prune
```

## 🚀 Pasos de Instalación

### **PASO 1: Ejecutar Script Mejorado**
```bash
cd tu-proyecto
chmod +x instalar-mysql-fix.sh
./instalar-mysql-fix.sh
```

### **PASO 2: Si Falla, Diagnóstico**
El script automáticamente:
1. Intenta múltiples estrategias
2. Muestra diagnóstico de red
3. Sugiere soluciones específicas

### **PASO 3: Verificación Manual**
```bash
# Ver logs detallados
docker compose logs mysql

# Probar conexión MySQL
docker compose exec mysql mysqladmin ping -h localhost -u root -pMysql2307***
```

## 🌐 Alternativas de Registry

### **Si Docker Hub sigue fallando:**
```bash
# Configurar mirror alternativo (ejemplo)
sudo tee /etc/docker/daemon.json <<EOF
{
    "registry-mirrors": ["https://mirror.gcr.io"]
}
EOF

sudo systemctl restart docker
```

## ✅ Verificación Final

Una vez instalado, deberías ver:
- ✅ MySQL corriendo en puerto 3307
- ✅ Backend corriendo en puerto 8000
- ✅ Frontend corriendo en puerto 3000
- ✅ Usuario admin creado automáticamente

```bash
# Verificar estado
docker compose ps

# Probar URLs
curl http://localhost:3000
curl http://localhost:8000/admin/
```

## 🆘 Si Nada Funciona

### **Últimas opciones:**
1. **Usar hotspot móvil** - Cambiar red temporalmente
2. **VPN** - Cambiar ubicación geográfica
3. **Proxy corporativo** - Configurar si estás en red empresarial
4. **Horario diferente** - Intentar en horario de menor tráfico

---

**🎯 Con estas soluciones mantienes MySQL como requiere tu proyecto**