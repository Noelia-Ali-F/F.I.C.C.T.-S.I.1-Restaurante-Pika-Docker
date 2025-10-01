from bitacora.models import AuditLog
from users.models import User


def get_client_ip(request):
    """Obtener la IP real del cliente"""
    x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
    if x_forwarded_for:
        ip = x_forwarded_for.split(',')[0]
    else:
        ip = request.META.get('REMOTE_ADDR', '127.0.0.1')
    return ip


def log_security_event(action, email, ip_address, request=None, details=None, user=None):
    """
    Registrar eventos de seguridad en la bitácora

    Args:
        action: Tipo de acción (LOGIN_FAILED, ACCOUNT_LOCKED, etc.)
        email: Email del usuario
        ip_address: Dirección IP
        request: Request object (opcional)
        details: Información adicional (opcional)
        user: Usuario object (opcional, se busca por email si no se proporciona)
    """
    try:
        # Si no se proporciona usuario, intentar encontrarlo por email
        if not user:
            try:
                user = User.objects.get(email=email)
            except User.DoesNotExist:
                # Para intentos de login con emails inexistentes, crear entrada sin usuario
                user = None

        # Si no hay usuario y es un evento que requiere usuario, no registrar
        if not user and action in ['ACCOUNT_LOCKED', 'ACCOUNT_UNLOCKED', 'PASSWORD_CHANGED']:
            return

        # Preparar detalles
        event_details = {
            'email': email,
            'method': 'SECURITY_EVENT',
        }

        if request:
            event_details.update({
                'user_agent': request.META.get('HTTP_USER_AGENT', ''),
                'referer': request.META.get('HTTP_REFERER', ''),
            })

        if details:
            event_details.update(details)

        # Para eventos sin usuario registrado, crear una entrada especial
        if not user:
            # Crear usuario temporal para registro de auditoría
            temp_user, created = User.objects.get_or_create(
                email='system@audit.log',
                defaults={
                    'username': 'system_audit',
                    'first_name': 'Sistema',
                    'last_name': 'Auditoría',
                    'is_active': False,
                    'is_staff': False,
                }
            )
            user = temp_user
            event_details['target_email'] = email

        AuditLog.objects.create(
            user=user,
            action=action,
            ip_address=ip_address,
            details=event_details
        )

    except Exception as e:
        print(f"Error creating security audit log: {e}")


def log_login_failed(email, ip_address, request=None, attempts_remaining=None):
    """Registrar intento de login fallido"""
    details = {}
    if attempts_remaining is not None:
        details['attempts_remaining'] = attempts_remaining

    log_security_event(
        action='LOGIN_FAILED',
        email=email,
        ip_address=ip_address,
        request=request,
        details=details
    )


def log_account_locked(email, ip_address, request=None, lockout_duration=15):
    """Registrar bloqueo de cuenta"""
    details = {
        'lockout_duration_minutes': lockout_duration,
        'reason': 'failed_login_attempts'
    }

    log_security_event(
        action='ACCOUNT_LOCKED',
        email=email,
        ip_address=ip_address,
        request=request,
        details=details
    )


def log_account_unlocked(user, ip_address, request=None):
    """Registrar desbloqueo de cuenta por login exitoso"""
    details = {
        'unlock_method': 'successful_login'
    }

    log_security_event(
        action='ACCOUNT_UNLOCKED',
        email=user.email,
        ip_address=ip_address,
        request=request,
        details=details,
        user=user
    )


def log_password_changed(user, ip_address, request=None, changed_by_admin=False):
    """Registrar cambio de contraseña"""
    details = {
        'changed_by_admin': changed_by_admin,
        'change_method': 'admin_panel' if changed_by_admin else 'user_self_service'
    }

    log_security_event(
        action='PASSWORD_CHANGED',
        email=user.email,
        ip_address=ip_address,
        request=request,
        details=details,
        user=user
    )