@echo off
:: Batch Script para Windows - Restaurante Pika
:: Ejecutar haciendo doble click o desde CMD

chcp 65001 > nul
color 0A
cls

echo.
echo 🚀 RESTAURANTE PIKA - INSTALACION WINDOWS (CMD)
echo ==============================================
echo.

:: Verificar Docker
echo [INFO] Verificando Docker Desktop...
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Docker Desktop no está instalado o no está corriendo.
    echo [ERROR] Descarga e instala Docker Desktop desde: https://www.docker.com/products/docker-desktop
    echo [ERROR] Asegúrate de que esté corriendo antes de ejecutar este script.
    echo.
    pause
    exit /b 1
)

echo [SUCCESS] Docker detectado
docker --version

:: Verificar Docker Compose
echo [INFO] Verificando Docker Compose...
docker compose version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Docker Compose no está disponible.
    echo [ERROR] Asegúrate de tener una versión reciente de Docker Desktop.
    echo.
    pause
    exit /b 1
)

echo [SUCCESS] Docker Compose detectado
docker compose version

:: Verificar archivos del proyecto
echo [INFO] Verificando archivos del proyecto...
if not exist "docker-compose.yml" (
    echo [ERROR] No se encontró docker-compose.yml
    echo [ERROR] Asegúrate de estar en el directorio correcto del proyecto.
    echo [ERROR] Directorio actual: %CD%
    echo.
    pause
    exit /b 1
)

if not exist "docker-compose.mysql-fix.yml" (
    echo [ERROR] No se encontró docker-compose.mysql-fix.yml
    echo [ERROR] Este archivo es necesario para la instalación optimizada.
    echo.
    pause
    exit /b 1
)

echo [SUCCESS] Archivos del proyecto encontrados

:: Configurar variables de entorno
echo [INFO] Configurando variables de entorno...

if not exist "F.I.C.C.T.-S.I.1-Restaurante-Pika-Backend\.env" (
    if exist "F.I.C.C.T.-S.I.1-Restaurante-Pika-Backend\.env.example" (
        echo [INFO] Copiando .env del backend...
        copy "F.I.C.C.T.-S.I.1-Restaurante-Pika-Backend\.env.example" "F.I.C.C.T.-S.I.1-Restaurante-Pika-Backend\.env" >nul
    ) else (
        echo [WARNING] No se encontró .env.example en el backend
    )
)

if not exist "F.I.C.C.T.-S.I.1-Restaurante-Pika-Frontend\.env" (
    if exist "F.I.C.C.T.-S.I.1-Restaurante-Pika-Frontend\.env.example" (
        echo [INFO] Copiando .env del frontend...
        copy "F.I.C.C.T.-S.I.1-Restaurante-Pika-Frontend\.env.example" "F.I.C.C.T.-S.I.1-Restaurante-Pika-Frontend\.env" >nul 2>&1
    )
)

echo [SUCCESS] Variables de entorno configuradas

:: Verificar puertos (básico)
echo [INFO] Verificando puertos disponibles...
netstat -an | findstr ":3000 " >nul 2>&1
if %errorlevel% equ 0 (
    echo [WARNING] Puerto 3000 parece estar ocupado
)

netstat -an | findstr ":8000 " >nul 2>&1
if %errorlevel% equ 0 (
    echo [WARNING] Puerto 8000 parece estar ocupado
)

netstat -an | findstr ":3307 " >nul 2>&1
if %errorlevel% equ 0 (
    echo [WARNING] Puerto 3307 parece estar ocupado
)

:: Limpiar contenedores previos
echo [INFO] Limpiando contenedores previos...
docker compose down --remove-orphans >nul 2>&1
docker compose -f docker-compose.mysql-fix.yml down --remove-orphans >nul 2>&1

:: Probar conectividad básica
echo [INFO] Probando conectividad de red...
ping -n 1 8.8.8.8 >nul 2>&1
if %errorlevel% equ 0 (
    echo [SUCCESS] Conectividad a Internet: OK
) else (
    echo [WARNING] Problemas de conectividad a Internet
)

:: Iniciar servicios
echo [INFO] Iniciando servicios con MySQL optimizado...
echo [INFO] Esto puede tomar varios minutos la primera vez...
echo.

docker compose -f docker-compose.mysql-fix.yml up --build -d
if %errorlevel% neq 0 (
    echo [ERROR] Error al iniciar los contenedores
    echo [ERROR] Revisa los logs para más detalles:
    echo [ERROR] docker compose -f docker-compose.mysql-fix.yml logs
    echo.
    pause
    exit /b 1
)

echo [SUCCESS] Contenedores iniciados

:: Esperar MySQL
echo [INFO] Esperando que MySQL esté listo...
for /L %%i in (1,1,30) do (
    timeout /t 3 /nobreak >nul 2>&1
    echo | set /p="."
    docker compose -f docker-compose.mysql-fix.yml exec -T mysql mysqladmin ping -h localhost -u root -pMysql2307*** >nul 2>&1
    if !errorlevel! equ 0 (
        echo.
        echo [SUCCESS] MySQL está listo!
        goto mysql_ready
    )
)
echo.
echo [WARNING] MySQL tardó más de lo esperado, pero continuando...

:mysql_ready

:: Verificar estado
echo [INFO] Verificando estado de servicios...
docker compose -f docker-compose.mysql-fix.yml ps

:: Crear usuario admin
echo [INFO] Creando usuario administrador...
echo from django.contrib.auth.models import User; User.objects.filter(username='admin').exists() or User.objects.create_superuser('admin', 'admin@restaurantepika.com', 'admin123') | docker compose -f docker-compose.mysql-fix.yml exec -T backend sh -c "cd /app/icard && python manage.py shell" >nul 2>&1

:: Verificar URLs
echo [INFO] Verificando funcionamiento del sistema...
timeout /t 5 /nobreak >nul 2>&1

curl -f http://localhost:3000 -o nul -s >nul 2>&1
if %errorlevel% equ 0 (
    echo [SUCCESS] Frontend funcionando: http://localhost:3000
) else (
    echo [ERROR] Frontend no responde: http://localhost:3000
)

curl -f http://localhost:8000/admin/ -o nul -s >nul 2>&1
if %errorlevel% equ 0 (
    echo [SUCCESS] Backend Admin funcionando: http://localhost:8000/admin/
) else (
    echo [ERROR] Backend Admin no responde: http://localhost:8000/admin/
)

curl -f http://localhost:8000/docs/ -o nul -s >nul 2>&1
if %errorlevel% equ 0 (
    echo [SUCCESS] API Documentation funcionando: http://localhost:8000/docs/
) else (
    echo [ERROR] API Documentation no responde: http://localhost:8000/docs/
)

:: Información final
echo.
echo [SUCCESS] 🎉 INSTALACION COMPLETADA!
echo ==========================
echo.
echo 📱 URLs disponibles:
echo    🏠 Página principal:     http://localhost:3000
echo    📧 Newsletter clientes:   http://localhost:3000/register
echo    🔧 Panel admin:          http://localhost:8000/admin
echo    📚 API Documentation:    http://localhost:8000/docs
echo.
echo 👤 Credenciales de administrador:
echo    Usuario: admin
echo    Email: admin@restaurantepika.com
echo    Contraseña: admin123
echo.
echo 🛠️ Comandos útiles:
echo    Ver logs:     docker compose -f docker-compose.mysql-fix.yml logs -f
echo    Parar:        docker compose -f docker-compose.mysql-fix.yml down
echo    Reiniciar:    docker compose -f docker-compose.mysql-fix.yml restart
echo.
echo 📊 Estado actual:
docker compose -f docker-compose.mysql-fix.yml ps
echo.
echo [SUCCESS] ✨ ¡Sistema listo para usar con MySQL en Windows!
echo.
echo Presiona cualquier tecla para continuar...
pause >nul