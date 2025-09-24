# 🚀 Guía de Instalación - Nueva Máquina

## 📋 Requisitos Previos
- ✅ **Docker** instalado
- ✅ **Docker Compose** instalado
- ✅ **Git** instalado
- ✅ **Puertos libres**: 3000, 8000, 3307

## 🔧 Pasos de Instalación

### **PASO 1: Clonar el Repositorio**
```bash
# Clonar el proyecto
git clone https://github.com/tu-usuario/tu-repositorio.git
cd tu-repositorio
```

### **PASO 2: Verificar Archivos**
```bash
# Verificar que existan los archivos necesarios
ls -la
# Deberías ver: docker-compose.yml, README.md, etc.

ls -la F.I.C.C.T.-S.I.1-Restaurante-Pika-Frontend/
ls -la F.I.C.C.T.-S.I.1-Restaurante-Pika-Backend/
```

### **PASO 3: Configurar Variables de Entorno**
```bash
# Copiar archivos de ejemplo
cp F.I.C.C.T.-S.I.1-Restaurante-Pika-Backend/.env.example F.I.C.C.T.-S.I.1-Restaurante-Pika-Backend/.env
cp F.I.C.C.T.-S.I.1-Restaurante-Pika-Frontend/.env.example F.I.C.C.T.-S.I.1-Restaurante-Pika-Frontend/.env
```

### **PASO 4: Construir y Ejecutar**
```bash
# Construir y ejecutar todos los contenedores
docker compose up --build -d
```

### **PASO 5: Esperar que Todo Inicie**
```bash
# Ver los logs (opcional)
docker compose logs -f

# Verificar estado de contenedores
docker compose ps
```

### **PASO 6: Crear Usuario Administrador**
```bash
# Crear superusuario (opcional)
docker compose exec backend python manage.py createsuperuser
```

## ✅ Verificación de Funcionamiento

### **URLs para probar:**
- 🏠 **Frontend**: http://localhost:3000
- 🔧 **Admin Django**: http://localhost:8000/admin
- 📚 **API Docs**: http://localhost:8000/docs
- 📧 **Newsletter**: http://localhost:3000/register

### **Comandos de verificación:**
```bash
# Verificar que todo funcione
curl http://localhost:3000
curl http://localhost:8000/api/newsletter/

# Ver logs si hay problemas
docker compose logs backend
docker compose logs frontend
docker compose logs mysql
```

## 🛠️ Comandos Útiles

### **Reiniciar servicios:**
```bash
docker compose restart
```

### **Ver logs en tiempo real:**
```bash
docker compose logs -f backend
```

### **Detener y limpiar:**
```bash
docker compose down
docker compose down -v  # También elimina volúmenes
```

### **Reconstruir todo:**
```bash
docker compose down
docker compose up --build -d
```

## 📧 Configuración de Email (Opcional)

Si quieres emails reales, edita el archivo `.env` del backend:
```bash
nano F.I.C.C.T.-S.I.1-Restaurante-Pika-Backend/.env
```

Añadir:
```env
EMAIL_HOST_USER=tu-email@gmail.com
EMAIL_HOST_PASSWORD=tu-password-de-aplicacion
```

Luego reiniciar:
```bash
docker compose restart backend
```

## 🐛 Solución de Problemas

### **Error de puertos ocupados:**
```bash
# Cambiar puertos en docker-compose.yml si es necesario
# Por ejemplo, cambiar 3000:80 por 3001:80
```

### **Error de permisos:**
```bash
sudo chown -R $USER:$USER .
```

### **Limpiar Docker:**
```bash
docker system prune -a
docker volume prune
```

### **Base de datos corrupta:**
```bash
docker compose down -v
docker compose up --build -d
```

## 🎯 Resultado Final

Una vez completado, tendrás:
- ✅ **Sistema completo** funcionando
- ✅ **Newsletter** con confirmación por email
- ✅ **APIs documentadas** en Swagger
- ✅ **Panel administrativo** Django
- ✅ **Frontend** responsive y funcional

## 📞 Contacto y Soporte

Si tienes problemas:
1. Revisa los logs con `docker compose logs`
2. Verifica que los puertos estén libres
3. Asegúrate de tener la última versión de Docker

---

**¡Listo para funcionar en cualquier máquina con Docker!** 🚀