from rest_framework.serializers import ModelSerializer, CharField, DateTimeField
from bitacora.models import AuditLog


class AuditLogSerializer(ModelSerializer):
    usuario = CharField(source='user.email', read_only=True)
    fecha = DateTimeField(source='timestamp', read_only=True)
    accion = CharField(source='get_action_display', read_only=True)

    class Meta:
        model = AuditLog
        fields = ['id', 'usuario', 'accion', 'fecha', 'ip_address', 'details']
        read_only_fields = ['id', 'usuario', 'accion', 'fecha', 'ip_address', 'details']