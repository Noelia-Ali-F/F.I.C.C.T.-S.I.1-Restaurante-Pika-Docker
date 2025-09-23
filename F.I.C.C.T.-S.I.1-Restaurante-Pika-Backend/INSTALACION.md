# 🍽️ Restaurante Pika - Instalación Automática

## 🚀 Instalación Rápida (Recomendada)

### 1. Clonar el repositorio
```bash
git clone [URL_DEL_REPOSITORIO]
cd F.I.C.C.T.-S.I.1-Restaurante-Pika-Backend
```

### 2. Ejecutar script de instalación
```bash
./setup.sh
```

### 3. Iniciar el servidor
```bash
cd icard
python manage.py runserver
```

## 👤 Credenciales por Defecto

El superusuario se crea automáticamente con estas credenciales:
- **Usuario:** `admin`
- **Email:** `admin@restaurante.com`
- **Contraseña:** `admin123`

## ⚙️ Personalización

Para usar credenciales personalizadas, crea un archivo `.env` antes de ejecutar `setup.sh`:

```bash
# .env
DJANGO_SUPERUSER_USERNAME=mi_admin
DJANGO_SUPERUSER_EMAIL=mi_email@ejemplo.com
DJANGO_SUPERUSER_PASSWORD=mi_contraseña_segura
```

## 🐳 Instalación Manual

Si prefieres instalación manual:

```bash
# 1. Crear entorno virtual
python -m venv envs/icard
source envs/icard/bin/activate

# 2. Instalar dependencias
pip install -r requirements.txt

# 3. Navegar a Django
cd icard

# 4. Migraciones
python manage.py makemigrations
python manage.py migrate

# 5. Crear superusuario automáticamente
python manage.py create_superuser_if_none

# 6. Iniciar servidor
python manage.py runserver
```

## 📝 Notas Importantes

- El comando `create_superuser_if_none` solo crea el superusuario si no existe uno
- Las credenciales se pueden configurar via variables de entorno
- El script detecta automáticamente si ya existe un superusuario