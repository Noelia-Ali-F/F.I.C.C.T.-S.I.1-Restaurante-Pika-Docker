from django.db import models
import uuid
from django.utils import timezone
from datetime import timedelta

class Newsletter(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email = models.EmailField(unique=True)
    name = models.CharField(max_length=100, blank=True, null=True)
    is_confirmed = models.BooleanField(default=False)
    confirmation_token = models.UUIDField(default=uuid.uuid4, editable=False)
    created_at = models.DateTimeField(auto_now_add=True)
    confirmed_at = models.DateTimeField(blank=True, null=True)
    is_active = models.BooleanField(default=True)

    # Campos adicionales para autenticación social
    provider = models.CharField(max_length=20, blank=True, null=True,
                               choices=[('google', 'Google'), ('facebook', 'Facebook'), ('email', 'Email')])
    provider_id = models.CharField(max_length=100, blank=True, null=True)

    class Meta:
        db_table = 'newsletter_subscribers'
        verbose_name = 'Suscriptor Newsletter'
        verbose_name_plural = 'Suscriptores Newsletter'

    def __str__(self):
        return f"{self.email} {'(Confirmado)' if self.is_confirmed else '(Pendiente)'}"

    def is_confirmation_expired(self):
        """Verificar si el token de confirmación ha expirado (24 horas)"""
        if not self.created_at:
            return True
        expiry_time = self.created_at + timedelta(hours=24)
        return timezone.now() > expiry_time

    def confirm_subscription(self):
        """Confirmar la suscripción"""
        self.is_confirmed = True
        self.confirmed_at = timezone.now()
        self.save()

    def generate_new_token(self):
        """Generar un nuevo token de confirmación"""
        self.confirmation_token = uuid.uuid4()
        self.save()
