from rest_framework.viewsets import ModelViewSet
from rest_framework.views import APIView
from rest_framework.permissions import IsAdminUser, IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from rest_framework_simplejwt.views import TokenObtainPairView
from django.contrib.auth.hashers import make_password
from django.contrib.auth import authenticate
from django.utils import timezone
from datetime import timedelta

from users.models import User, LoginAttempt, PasswordReset
from users.api.serializers import UserSerializer
from users.email_service import send_password_reset_email, send_password_changed_notification
from bitacora.utils import log_login_failed, log_account_locked, log_account_unlocked, log_password_changed, get_client_ip, log_security_event

class UserApiViewSet(ModelViewSet):
    permissions_classes = [IsAdminUser]
    serializer_class = UserSerializer
    queryset = User.objects.all()

    def create(self, request, *args, **kwargs):
        request.data['password'] = make_password(request.data['password'])
        return super().create(request, *args, **kwargs)

    def partial_update(self, request, *args, **kwargs):
        password = request.data.get('password')
        user_being_updated = self.get_object()

        # Proteger al usuario administrador del sistema
        if user_being_updated.username == 'admin' and user_being_updated.email == 'admin@restaurantepika.com':
            # Permitir cambio de contraseña pero no de otros campos críticos
            if 'is_active' in request.data and not request.data['is_active']:
                return Response({
                    'error': 'No se puede desactivar al usuario administrador del sistema'
                }, status=status.HTTP_403_FORBIDDEN)
            if 'is_staff' in request.data and not request.data['is_staff']:
                return Response({
                    'error': 'No se puede quitar privilegios de staff al usuario administrador del sistema'
                }, status=status.HTTP_403_FORBIDDEN)

        if password:
            # Registrar cambio de contraseña en la bitácora
            ip_address = get_client_ip(request)
            is_admin_change = request.user != user_being_updated

            log_password_changed(
                user=user_being_updated,
                ip_address=ip_address,
                request=request,
                changed_by_admin=is_admin_change
            )

            request.data['password'] = make_password(password)
        else:
            request.data['password'] = user_being_updated.password

        return super().update(request, *args, **kwargs)

    def destroy(self, request, *args, **kwargs):
        user_to_delete = self.get_object()

        # Proteger al usuario administrador del sistema
        if user_to_delete.username == 'admin' and user_to_delete.email == 'admin@restaurantepika.com':
            return Response({
                'error': 'No se puede eliminar al usuario administrador del sistema'
            }, status=status.HTTP_403_FORBIDDEN)

        return super().destroy(request, *args, **kwargs)
    
class UserView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)

class SecureTokenObtainPairView(TokenObtainPairView):
    """Vista personalizada de login con sistema de bloqueo por intentos fallidos"""

    def get_client_ip(self, request):
        """Obtener la IP real del cliente"""
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0]
        else:
            ip = request.META.get('REMOTE_ADDR')
        return ip

    def post(self, request, *args, **kwargs):
        email = request.data.get('email')
        password = request.data.get('password')
        ip_address = self.get_client_ip(request)

        if not email or not password:
            return Response({
                'error': 'Email y contraseña son requeridos'
            }, status=status.HTTP_400_BAD_REQUEST)

        # Verificar si el usuario está bloqueado
        if LoginAttempt.is_locked_out(email, ip_address):
            # Calcular tiempo restante de bloqueo
            lockout_time = timezone.now() - timedelta(minutes=15)
            last_attempt = LoginAttempt.objects.filter(
                email=email,
                ip_address=ip_address,
                successful=False,
                attempt_time__gte=lockout_time
            ).first()

            if last_attempt:
                time_remaining = (last_attempt.attempt_time + timedelta(minutes=15)) - timezone.now()
                minutes_remaining = int(time_remaining.total_seconds() / 60)

                # Registrar intento de acceso a cuenta bloqueada
                log_login_failed(email, ip_address, request, attempts_remaining=0)

                return Response({
                    'error': f'Cuenta bloqueada por intentos fallidos. Inténtalo en {minutes_remaining} minutos.',
                    'locked_until': (last_attempt.attempt_time + timedelta(minutes=15)).isoformat(),
                    'attempts_remaining': 0
                }, status=status.HTTP_423_LOCKED)

        # Intentar autenticación
        user = authenticate(request, username=email, password=password)

        if user is not None:
            # Verificar si había intentos fallidos previos para registrar desbloqueo
            lockout_time = timezone.now() - timedelta(minutes=15)
            had_failed_attempts = LoginAttempt.objects.filter(
                email=email,
                ip_address=ip_address,
                successful=False,
                attempt_time__gte=lockout_time
            ).exists()

            # Login exitoso - limpiar intentos fallidos
            LoginAttempt.clear_attempts(email, ip_address)
            LoginAttempt.record_attempt(email, ip_address, successful=True)

            # Registrar desbloqueo si había intentos fallidos
            if had_failed_attempts:
                log_account_unlocked(user, ip_address, request)

            # Proceder con el login normal
            return super().post(request, *args, **kwargs)
        else:
            # Login fallido - registrar intento
            LoginAttempt.record_attempt(email, ip_address, successful=False)

            # Contar intentos fallidos
            lockout_time = timezone.now() - timedelta(minutes=15)
            failed_attempts = LoginAttempt.objects.filter(
                email=email,
                ip_address=ip_address,
                successful=False,
                attempt_time__gte=lockout_time
            ).count()

            attempts_remaining = max(0, 3 - failed_attempts)

            # Registrar el intento fallido en la bitácora
            log_login_failed(email, ip_address, request, attempts_remaining)

            if attempts_remaining == 0:
                # Registrar bloqueo de cuenta
                log_account_locked(email, ip_address, request)

                return Response({
                    'error': 'Cuenta bloqueada por 3 intentos fallidos. Inténtalo en 15 minutos.',
                    'attempts_remaining': 0
                }, status=status.HTTP_423_LOCKED)
            else:
                return Response({
                    'error': f'Credenciales incorrectas. Te quedan {attempts_remaining} intentos.',
                    'attempts_remaining': attempts_remaining
                }, status=status.HTTP_401_UNAUTHORIZED)


class ForgotPasswordView(APIView):
    """Vista para solicitar restablecimiento de contraseña"""

    def post(self, request):
        email = request.data.get('email')
        ip_address = get_client_ip(request)

        if not email:
            return Response({
                'error': 'El email es requerido'
            }, status=status.HTTP_400_BAD_REQUEST)

        try:
            user = User.objects.get(email=email)

            # Crear solicitud de restablecimiento
            password_reset = PasswordReset.create_reset_request(user, ip_address)

            # Enviar email
            email_sent = send_password_reset_email(user, password_reset, request)

            if email_sent:
                # Registrar evento en auditoría
                log_security_event(
                    action='PASSWORD_RESET_REQUESTED',
                    email=email,
                    ip_address=ip_address,
                    request=request,
                    details={'method': 'forgot_password'}
                )

                return Response({
                    'message': 'Se ha enviado un email con las instrucciones para restablecer tu contraseña.',
                    'success': True
                }, status=status.HTTP_200_OK)
            else:
                return Response({
                    'error': 'Error al enviar el email. Inténtalo más tarde.'
                }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        except User.DoesNotExist:
            # Por seguridad, no revelar si el email existe o no
            return Response({
                'message': 'Si el email existe en nuestro sistema, recibirás las instrucciones para restablecer tu contraseña.',
                'success': True
            }, status=status.HTTP_200_OK)


class ResetPasswordView(APIView):
    """Vista para restablecer contraseña con token temporal"""

    def post(self, request):
        token = request.data.get('token')
        temporary_password = request.data.get('temporary_password')
        new_password = request.data.get('new_password')
        confirm_password = request.data.get('confirm_password')
        ip_address = get_client_ip(request)

        # Validaciones
        if not all([token, temporary_password, new_password, confirm_password]):
            return Response({
                'error': 'Todos los campos son requeridos'
            }, status=status.HTTP_400_BAD_REQUEST)

        if new_password != confirm_password:
            return Response({
                'error': 'Las contraseñas no coinciden'
            }, status=status.HTTP_400_BAD_REQUEST)

        if len(new_password) < 8:
            return Response({
                'error': 'La contraseña debe tener al menos 8 caracteres'
            }, status=status.HTTP_400_BAD_REQUEST)

        try:
            # Buscar solicitud de restablecimiento
            password_reset = PasswordReset.objects.get(token=token)

            # Verificar validez
            if not password_reset.is_valid():
                return Response({
                    'error': 'El token ha expirado o ya fue usado'
                }, status=status.HTTP_400_BAD_REQUEST)

            # Verificar contraseña temporal
            if password_reset.temporary_password != temporary_password:
                return Response({
                    'error': 'La contraseña temporal es incorrecta'
                }, status=status.HTTP_400_BAD_REQUEST)

            # Cambiar contraseña
            user = password_reset.user
            user.set_password(new_password)
            user.save()

            # Marcar token como usado
            password_reset.mark_as_used()

            # Limpiar intentos de login fallidos para este usuario
            LoginAttempt.clear_attempts(user.email, ip_address)

            # Registrar en auditoría
            log_password_changed(
                user=user,
                ip_address=ip_address,
                request=request,
                changed_by_admin=False
            )

            # Enviar notificación de cambio exitoso
            send_password_changed_notification(user, request, changed_by_admin=False)

            return Response({
                'message': 'Contraseña restablecida exitosamente. Ya puedes iniciar sesión.',
                'success': True
            }, status=status.HTTP_200_OK)

        except PasswordReset.DoesNotExist:
            return Response({
                'error': 'Token inválido'
            }, status=status.HTTP_400_BAD_REQUEST)


class ValidateResetTokenView(APIView):
    """Vista para validar si un token de restablecimiento es válido"""

    def get(self, request):
        token = request.query_params.get('token')

        if not token:
            return Response({
                'error': 'Token requerido'
            }, status=status.HTTP_400_BAD_REQUEST)

        try:
            password_reset = PasswordReset.objects.get(token=token)

            if password_reset.is_valid():
                return Response({
                    'valid': True,
                    'email': password_reset.user.email,
                    'expires_at': password_reset.expires_at.isoformat()
                }, status=status.HTTP_200_OK)
            else:
                return Response({
                    'valid': False,
                    'error': 'Token expirado o ya usado'
                }, status=status.HTTP_400_BAD_REQUEST)

        except PasswordReset.DoesNotExist:
            return Response({
                'valid': False,
                'error': 'Token inválido'
            }, status=status.HTTP_400_BAD_REQUEST)