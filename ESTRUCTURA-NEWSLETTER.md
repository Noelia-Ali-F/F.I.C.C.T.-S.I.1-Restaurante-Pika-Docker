# 📊 Estructura del Sistema Newsletter

## 🏗️ Separación de Responsabilidades

### 👥 Tabla `users` (Empleados)
- **Propósito**: Personal del restaurante
- **Acceso**: Sistema administrativo completo
- **Características**:
  - Login con contraseña
  - Permisos y roles
  - Gestión de menús, pedidos, etc.

### 📧 Tabla `newsletter_subscribers` (Clientes)
- **Propósito**: Clientes que quieren recibir menú del día
- **Acceso**: Solo suscripción/cancelación
- **Características**:
  - Sin contraseñas
  - Solo email + confirmación
  - Registro rápido y simple

## 🎯 Ventajas de esta Arquitectura

### ✅ Seguridad
- Los clientes NO tienen acceso al sistema administrativo
- Datos separados = menos riesgo
- No requieren contraseñas complejas

### ✅ Simplicidad para Clientes
- Registro con solo email
- Confirmación automática
- Sin crear cuentas complejas

### ✅ Gestión Independiente
- Puedes gestionar empleados y clientes por separado
- Estadísticas específicas para newsletter
- Exportar listas de clientes fácilmente

### ✅ Escalabilidad
- Newsletter puede crecer sin afectar usuarios administrativos
- Fácil migración a servicios especializados
- Análiticas específicas

## 📈 Datos Actuales

```bash
# Ver todos los suscriptores
docker exec restaurante_backend python manage.py shell -c "
from newsletter.models import Newsletter
for s in Newsletter.objects.all():
    print(f'{s.email} | {s.name} | Confirmado: {s.is_confirmed}')
"

# Ver empleados
docker exec restaurante_backend python manage.py shell -c "
from users.models import User
for u in User.objects.all():
    print(f'{u.email} | Staff: {u.is_staff}')
"
```

## 🔧 Administración

### Panel de Admin para Newsletter:
- http://localhost:8000/admin/newsletter/newsletter/
- Permite ver, confirmar, desactivar suscriptores
- Exportar listas para marketing

### Panel de Admin para Empleados:
- http://localhost:8000/admin/users/user/
- Gestión completa de usuarios del sistema