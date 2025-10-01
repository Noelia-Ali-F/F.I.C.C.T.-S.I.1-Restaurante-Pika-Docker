from django.db import models
from django.contrib.auth.models import AbstractUser
from django.utils import timezone
from datetime import timedelta
import secrets
import string

class User(AbstractUser):
    email = models.EmailField(unique=True)

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = []

class LoginAttempt(models.Model):
    email = models.EmailField()
    ip_address = models.GenericIPAddressField()
    attempt_time = models.DateTimeField(auto_now_add=True)
    successful = models.BooleanField(default=False)

    class Meta:
        db_table = 'login_attempts'
        ordering = ['-attempt_time']

    @classmethod
    def is_locked_out(cls, email, ip_address):
        """Verificar si el usuario está bloqueado por intentos fallidos"""
        lockout_time = timezone.now() - timedelta(minutes=15)

        # Contar intentos fallidos en los últimos 15 minutos
        failed_attempts = cls.objects.filter(
            email=email,
            ip_address=ip_address,
            successful=False,
            attempt_time__gte=lockout_time
        ).count()

        return failed_attempts >= 3

    @classmethod
    def clear_attempts(cls, email, ip_address):
        """Limpiar intentos después de un login exitoso"""
        cls.objects.filter(
            email=email,
            ip_address=ip_address,
            successful=False
        ).delete()

    @classmethod
    def record_attempt(cls, email, ip_address, successful=False):
        """Registrar un intento de login"""
        return cls.objects.create(
            email=email,
            ip_address=ip_address,
            successful=successful
        )


class PasswordReset(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    token = models.CharField(max_length=100, unique=True)
    temporary_password = models.CharField(max_length=20)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()
    is_used = models.BooleanField(default=False)
    ip_address = models.GenericIPAddressField()

    class Meta:
        db_table = 'password_resets'
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        if not self.token:
            self.token = secrets.token_urlsafe(32)
        if not self.temporary_password:
            # Generar contraseña temporal segura
            self.temporary_password = self.generate_temporary_password()
        if not self.expires_at:
            # Expira en 30 minutos
            self.expires_at = timezone.now() + timedelta(minutes=30)
        super().save(*args, **kwargs)

    @staticmethod
    def generate_temporary_password(length=12):
        """Generar contraseña temporal segura"""
        characters = string.ascii_letters + string.digits + "!@#$%^&*"
        return ''.join(secrets.choice(characters) for _ in range(length))

    @classmethod
    def create_reset_request(cls, user, ip_address):
        """Crear nueva solicitud de restablecimiento"""
        # Invalidar solicitudes anteriores
        cls.objects.filter(user=user, is_used=False).update(is_used=True)

        # Crear nueva solicitud
        return cls.objects.create(
            user=user,
            ip_address=ip_address
        )

    def is_valid(self):
        """Verificar si el token sigue siendo válido"""
        return not self.is_used and timezone.now() < self.expires_at

    def mark_as_used(self):
        """Marcar como usado"""
        self.is_used = True
        self.save()

    def __str__(self):
        return f"Password reset for {self.user.email} - {self.created_at}"

