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

from users.models import User, LoginAttempt
from users.api.serializers import UserSerializer
from bitacora.utils import log_login_failed, log_account_locked, log_account_unlocked, log_password_changed, get_client_ip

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