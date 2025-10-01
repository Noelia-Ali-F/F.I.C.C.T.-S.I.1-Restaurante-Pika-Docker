from django.db import models
from django.contrib.auth.models import AbstractUser
from django.utils import timezone
from datetime import timedelta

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

