from django.db import models
from django.conf import settings


class AuditLog(models.Model):
    ACTION_CHOICES = [
        ('LOGIN', 'Login'),
        ('LOGOUT', 'Logout'),
        ('LOGIN_FAILED', 'Intento de Login Fallido'),
        ('ACCOUNT_LOCKED', 'Cuenta Bloqueada'),
        ('ACCOUNT_UNLOCKED', 'Cuenta Desbloqueada'),
        ('PASSWORD_CHANGED', 'Contraseña Cambiada'),
        ('PASSWORD_RESET_REQUESTED', 'Solicitud de Restablecimiento'),
        ('CREATE_USER', 'Crear Usuario'),
        ('UPDATE_USER', 'Actualizar Usuario'),
        ('DELETE_USER', 'Eliminar Usuario'),
        ('VIEW_USERS', 'Ver Usuarios'),
        ('VIEW_USER', 'Ver Usuario'),
        ('CREATE_PRODUCT', 'Crear Producto'),
        ('UPDATE_PRODUCT', 'Actualizar Producto'),
        ('DELETE_PRODUCT', 'Eliminar Producto'),
        ('VIEW_PRODUCTS', 'Ver Productos'),
        ('VIEW_INSUMOS', 'Ver Insumos'),
        ('CREATE_INSUMO', 'Crear Insumo'),
        ('UPDATE_INSUMO', 'Actualizar Insumo'),
        ('DELETE_INSUMO', 'Eliminar Insumo'),
        ('CREATE_ORDER', 'Crear Pedido'),
        ('UPDATE_ORDER', 'Actualizar Pedido'),
        ('DELETE_ORDER', 'Eliminar Pedido'),
        ('VIEW_ORDERS', 'Ver Pedidos'),
        ('EXPORT_REPORT', 'Exportar Reporte'),
        ('CREATE_CATEGORY', 'Crear Categoría'),
        ('UPDATE_CATEGORY', 'Actualizar Categoría'),
        ('DELETE_CATEGORY', 'Eliminar Categoría'),
        ('VIEW_CATEGORIES', 'Ver Categorías'),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        verbose_name='Usuario'
    )
    action = models.CharField(
        max_length=50,
        choices=ACTION_CHOICES,
        verbose_name='Acción'
    )
    timestamp = models.DateTimeField(
        auto_now_add=True,
        verbose_name='Fecha y Hora'
    )
    ip_address = models.GenericIPAddressField(
        verbose_name='Dirección IP'
    )
    details = models.JSONField(
        blank=True,
        null=True,
        verbose_name='Detalles'
    )

    class Meta:
        ordering = ['-timestamp']
        verbose_name = 'Registro de Auditoría'
        verbose_name_plural = 'Registros de Auditoría'

    def __str__(self):
        return f"{self.user.email} - {self.get_action_display()} - {self.timestamp.strftime('%Y-%m-%d %H:%M:%S')}"
