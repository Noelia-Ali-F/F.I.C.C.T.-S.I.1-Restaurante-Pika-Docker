# PowerShell Script para Windows - Restaurante Pika
# Ejecutar con: powershell -ExecutionPolicy Bypass -File instalar-windows.ps1

param(
    [switch]$Force = $false
)

# Configuración de colores para PowerShell
$Host.UI.RawUI.BackgroundColor = "Black"
Clear-Host

# Funciones para colores
function Write-Info {
    param([string]$Message)
    Write-Host "[INFO] $Message" -ForegroundColor Blue
}

function Write-Success {
    param([string]$Message)
    Write-Host "[SUCCESS] $Message" -ForegroundColor Green
}

function Write-Warning {
    param([string]$Message)
    Write-Host "[WARNING] $Message" -ForegroundColor Yellow
}

function Write-Error {
    param([string]$Message)
    Write-Host "[ERROR] $Message" -ForegroundColor Red
}

# Banner de inicio
Write-Host "🚀 RESTAURANTE PIKA - INSTALACIÓN WINDOWS" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

# Verificar PowerShell como Administrador
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole] "Administrator")
if (-not $isAdmin -and -not $Force) {
    Write-Warning "Se recomienda ejecutar como Administrador para evitar problemas de permisos."
    $response = Read-Host "¿Continuar de todos modos? (y/n)"
    if ($response -ne "y" -and $response -ne "Y") {
        Write-Info "Reinicia PowerShell como Administrador y ejecuta nuevamente."
        Write-Info "Click derecho en PowerShell -> 'Ejecutar como administrador'"
        exit 1
    }
}

# Verificar Docker Desktop
Write-Info "Verificando Docker Desktop..."
try {
    $dockerVersion = docker --version 2>$null
    if ($LASTEXITCODE -eq 0) {
        Write-Success "Docker detectado: $dockerVersion"
    } else {
        throw "Docker no encontrado"
    }
} catch {
    Write-Error "Docker Desktop no está instalado o no está corriendo."
    Write-Error "Descarga e instala Docker Desktop desde: https://www.docker.com/products/docker-desktop"
    Write-Error "Asegúrate de que esté corriendo antes de ejecutar este script."
    exit 1
}

# Verificar Docker Compose
try {
    $dockerComposeVersion = docker compose version 2>$null
    if ($LASTEXITCODE -eq 0) {
        Write-Success "Docker Compose detectado: $dockerComposeVersion"
    } else {
        throw "Docker Compose no encontrado"
    }
} catch {
    Write-Error "Docker Compose no está disponible."
    Write-Error "Asegúrate de tener una versión reciente de Docker Desktop."
    exit 1
}

# Verificar archivos del proyecto
Write-Info "Verificando archivos del proyecto..."
if (-not (Test-Path "docker-compose.yml")) {
    Write-Error "No se encontró docker-compose.yml"
    Write-Error "Asegúrate de estar en el directorio correcto del proyecto."
    Write-Error "Directorio actual: $PWD"
    exit 1
}

if (-not (Test-Path "docker-compose.mysql-fix.yml")) {
    Write-Error "No se encontró docker-compose.mysql-fix.yml"
    Write-Error "Este archivo es necesario para la instalación optimizada."
    exit 1
}

Write-Success "Archivos del proyecto encontrados"

# Configurar variables de entorno
Write-Info "Configurando variables de entorno..."

$backendEnvPath = "F.I.C.C.T.-S.I.1-Restaurante-Pika-Backend\.env"
$backendEnvExample = "F.I.C.C.T.-S.I.1-Restaurante-Pika-Backend\.env.example"

if (-not (Test-Path $backendEnvPath)) {
    if (Test-Path $backendEnvExample) {
        Write-Info "Copiando .env del backend..."
        Copy-Item $backendEnvExample $backendEnvPath
    } else {
        Write-Warning "No se encontró .env.example en el backend"
    }
}

$frontendEnvPath = "F.I.C.C.T.-S.I.1-Restaurante-Pika-Frontend\.env"
$frontendEnvExample = "F.I.C.C.T.-S.I.1-Restaurante-Pika-Frontend\.env.example"

if (-not (Test-Path $frontendEnvPath)) {
    if (Test-Path $frontendEnvExample) {
        Write-Info "Copiando .env del frontend..."
        Copy-Item $frontendEnvExample $frontendEnvPath
    }
}

Write-Success "Variables de entorno configuradas"

# Función para verificar puertos
function Test-Port {
    param([int]$Port)
    try {
        $connection = New-Object System.Net.Sockets.TcpClient
        $connection.Connect("127.0.0.1", $Port)
        $connection.Close()
        return $true
    } catch {
        return $false
    }
}

# Verificar puertos
Write-Info "Verificando puertos disponibles..."

$ports = @(3000, 8000, 3307)
foreach ($port in $ports) {
    if (Test-Port $port) {
        Write-Warning "Puerto $port está ocupado."
        Write-Info "Intentando liberar puerto $port..."

        # Intentar detener contenedores que usen este puerto
        try {
            docker ps --filter "publish=$port" --format "{{.ID}}" | ForEach-Object {
                if ($_ -ne "") {
                    docker stop $_ 2>$null
                    Write-Info "Detenido contenedor que usaba puerto $port"
                }
            }
        } catch {
            Write-Warning "No se pudo liberar automáticamente el puerto $port"
        }
    }
}

# Limpiar contenedores previos
Write-Info "Limpiando contenedores previos..."
try {
    docker compose down --remove-orphans 2>$null
    docker compose -f docker-compose.mysql-fix.yml down --remove-orphans 2>$null
} catch {
    Write-Info "No había contenedores previos que limpiar"
}

# Función para probar conectividad
function Test-Connectivity {
    Write-Info "Probando conectividad de red..."

    # Probar ping a Google DNS
    try {
        $ping = Test-NetConnection -ComputerName "8.8.8.8" -Port 53 -InformationLevel Quiet
        if ($ping) {
            Write-Success "Conectividad a Internet: OK"
        } else {
            Write-Warning "Problemas de conectividad a Internet"
        }
    } catch {
        Write-Warning "No se pudo verificar conectividad"
    }

    # Probar acceso a Docker Hub
    try {
        $response = Invoke-WebRequest -Uri "https://registry-1.docker.io/v2/" -TimeoutSec 10 -UseBasicParsing
        if ($response.StatusCode -eq 200 -or $response.StatusCode -eq 401) {
            Write-Success "Docker Hub accesible"
        } else {
            Write-Warning "Docker Hub no completamente accesible"
        }
    } catch {
        Write-Warning "Problemas de acceso a Docker Hub: $($_.Exception.Message)"
    }
}

# Estrategia principal de instalación
Write-Info "Iniciando instalación con MySQL optimizado..."

# Probar conectividad primero
Test-Connectivity

Write-Info "Estrategia 1: Usando docker-compose.mysql-fix.yml optimizado"

try {
    # Timeout de 5 minutos para la descarga inicial
    $job = Start-Job -ScriptBlock {
        param($workingDir)
        Set-Location $workingDir
        docker compose -f docker-compose.mysql-fix.yml up --build -d
    } -ArgumentList $PWD

    $timeout = 300 # 5 minutos
    $completed = Wait-Job $job -Timeout $timeout

    if ($completed) {
        $result = Receive-Job $job
        Remove-Job $job

        if ($LASTEXITCODE -eq 0) {
            Write-Success "Contenedores iniciados con configuración optimizada"
        } else {
            throw "Error al iniciar contenedores"
        }
    } else {
        Remove-Job $job -Force
        throw "Timeout en descarga de imágenes"
    }

} catch {
    Write-Error "Falló la estrategia principal: $($_.Exception.Message)"

    # Estrategia alternativa
    Write-Info "Estrategia 2: Descarga manual de imágenes MySQL"

    $mysqlImages = @(
        "mysql:8.0-debian",
        "mysql:8.0",
        "mysql:latest",
        "bitnami/mysql:8.0"
    )

    $success = $false
    foreach ($image in $mysqlImages) {
        Write-Info "Intentando descargar $image..."
        try {
            $pullJob = Start-Job -ScriptBlock {
                param($img)
                docker pull $img
            } -ArgumentList $image

            $pullCompleted = Wait-Job $pullJob -Timeout 120

            if ($pullCompleted) {
                $pullResult = Receive-Job $pullJob
                Remove-Job $pullJob

                if ($LASTEXITCODE -eq 0) {
                    Write-Success "Imagen $image descargada exitosamente"

                    # Modificar docker-compose.yml para usar esta imagen
                    $composeContent = Get-Content "docker-compose.yml"
                    $composeContent = $composeContent -replace "image: mysql:.*", "image: $image"
                    Set-Content "docker-compose.yml" $composeContent

                    # Intentar iniciar con la imagen alternativa
                    docker compose up --build -d
                    if ($LASTEXITCODE -eq 0) {
                        Write-Success "Contenedores iniciados con imagen alternativa $image"
                        $success = $true
                        break
                    }
                }
            } else {
                Remove-Job $pullJob -Force
                Write-Warning "Timeout descargando $image"
            }
        } catch {
            Write-Warning "Error descargando $image`: $($_.Exception.Message)"
        }
    }

    if (-not $success) {
        Write-Error "No se pudo descargar ninguna imagen MySQL"
        Write-Error "SOLUCIONES POSIBLES:"
        Write-Host "1. Verificar conexión a Internet"
        Write-Host "2. Verificar que Docker Desktop esté corriendo"
        Write-Host "3. Configurar proxy si estás en red corporativa"
        Write-Host "4. Intentar en otro momento (problema temporal)"
        Write-Host "5. Usar VPN si hay restricciones geográficas"
        Write-Host "6. Reiniciar Docker Desktop"
        exit 1
    }
}

# Esperar a que los servicios estén listos
Write-Info "Esperando que MySQL esté completamente listo..."
$maxAttempts = 30
$attempt = 0

do {
    $attempt++
    Start-Sleep -Seconds 3
    Write-Host "." -NoNewline

    try {
        $mysqlTest = docker compose -f docker-compose.mysql-fix.yml exec -T mysql mysqladmin ping -h localhost -u root -pMysql2307*** 2>$null
        if ($LASTEXITCODE -eq 0) {
            Write-Host ""
            Write-Success "MySQL está listo!"
            break
        }
    } catch {
        # Continuar intentando
    }

    if ($attempt -ge $maxAttempts) {
        Write-Host ""
        Write-Warning "MySQL tardó más de lo esperado, pero continuando..."
        break
    }
} while ($attempt -lt $maxAttempts)

# Verificar estado de contenedores
Write-Info "Verificando estado de servicios..."
docker compose -f docker-compose.mysql-fix.yml ps

# Crear usuario administrador
Write-Info "Creando usuario administrador por defecto..."
try {
    $adminScript = @"
from django.contrib.auth.models import User
if not User.objects.filter(username='admin').exists():
    User.objects.create_superuser('admin', 'admin@restaurantepika.com', 'admin123')
    print('Usuario admin creado')
else:
    print('Usuario admin ya existe')
"@

    $adminScript | docker compose -f docker-compose.mysql-fix.yml exec -T backend python -c "
import sys
import os
import django
sys.path.append('/app/icard')
os.chdir('/app/icard')
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'icard.settings')
django.setup()
exec(sys.stdin.read())
" 2>$null

} catch {
    Write-Warning "El usuario admin podría ya existir o hay un problema menor"
}

# Verificar funcionamiento
Write-Info "Verificando funcionamiento del sistema..."
Start-Sleep -Seconds 5

function Test-Url {
    param([string]$Url, [string]$Name)
    try {
        $response = Invoke-WebRequest -Uri $Url -TimeoutSec 10 -UseBasicParsing
        if ($response.StatusCode -eq 200) {
            Write-Success "$Name funcionando: $Url"
            return $true
        }
    } catch {
        Write-Error "$Name no responde: $Url"
        return $false
    }
}

# Probar URLs principales
$frontendOK = Test-Url "http://localhost:3000" "Frontend"
$backendOK = Test-Url "http://localhost:8000/admin/" "Backend Admin"
$docsOK = Test-Url "http://localhost:8000/docs/" "API Documentation"

# Información final
Write-Host ""
Write-Success "🎉 INSTALACIÓN COMPLETADA!"
Write-Host "=========================="
Write-Host ""
Write-Host "📱 URLs disponibles:"
Write-Host "   🏠 Página principal:     http://localhost:3000" -ForegroundColor White
Write-Host "   📧 Newsletter clientes:   http://localhost:3000/register" -ForegroundColor White
Write-Host "   🔧 Panel admin:          http://localhost:8000/admin" -ForegroundColor White
Write-Host "   📚 API Documentation:    http://localhost:8000/docs" -ForegroundColor White
Write-Host ""
Write-Host "👤 Credenciales de administrador:"
Write-Host "   Usuario: admin" -ForegroundColor Yellow
Write-Host "   Email: admin@restaurantepika.com" -ForegroundColor Yellow
Write-Host "   Contraseña: admin123" -ForegroundColor Yellow
Write-Host ""
Write-Host "🛠️ Comandos útiles (PowerShell):"
Write-Host "   Ver logs:     docker compose -f docker-compose.mysql-fix.yml logs -f"
Write-Host "   Parar:        docker compose -f docker-compose.mysql-fix.yml down"
Write-Host "   Reiniciar:    docker compose -f docker-compose.mysql-fix.yml restart"
Write-Host ""
Write-Host "📊 Estado actual:"
docker compose -f docker-compose.mysql-fix.yml ps
Write-Host ""
Write-Success "✨ ¡Sistema listo para usar con MySQL en Windows!"

# Pausa final para que el usuario pueda leer
Write-Host ""
Write-Host "Presiona cualquier tecla para continuar..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")