from django.contrib.auth.signals import user_logged_in, user_logged_out
from django.dispatch import receiver
from bitacora.models import AuditLog

@receiver(user_logged_in)
def log_user_login(sender, request, user, **kwargs):
    """Registrar cuando un usuario hace login"""
    def get_client_ip(request):
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0]
        else:
            ip = request.META.get('REMOTE_ADDR', '127.0.0.1')
        return ip

    try:
        AuditLog.objects.create(
            user=user,
            action='LOGIN',
            ip_address=get_client_ip(request),
            details={
                'method': 'LOGIN_SIGNAL',
                'user_agent': request.META.get('HTTP_USER_AGENT', ''),
            }
        )
    except Exception as e:
        print(f"Error creating login audit log: {e}")

@receiver(user_logged_out)
def log_user_logout(sender, request, user, **kwargs):
    """Registrar cuando un usuario hace logout"""
    def get_client_ip(request):
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0]
        else:
            ip = request.META.get('REMOTE_ADDR', '127.0.0.1')
        return ip

    try:
        if user:  # user puede ser None en algunos casos
            AuditLog.objects.create(
                user=user,
                action='LOGOUT',
                ip_address=get_client_ip(request),
                details={
                    'method': 'LOGOUT_SIGNAL',
                    'user_agent': request.META.get('HTTP_USER_AGENT', ''),
                }
            )
    except Exception as e:
        print(f"Error creating logout audit log: {e}")