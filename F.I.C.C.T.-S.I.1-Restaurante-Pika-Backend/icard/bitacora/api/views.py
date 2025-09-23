from rest_framework.viewsets import ModelViewSet
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response
from rest_framework import status
from bitacora.models import AuditLog
from bitacora.api.serializers import AuditLogSerializer


class AuditLogViewSet(ModelViewSet):
    permission_classes = [IsAdminUser]
    serializer_class = AuditLogSerializer
    queryset = AuditLog.objects.all()

    # Solo permitir operaciones de lectura (GET)
    http_method_names = ['get', 'head', 'options']

    def get_queryset(self):
        """
        Filtrar logs por usuario o fecha si se proporcionan parámetros
        """
        queryset = AuditLog.objects.all()

        # Filtro por usuario
        user_email = self.request.query_params.get('user', None)
        if user_email is not None:
            queryset = queryset.filter(user__email__icontains=user_email)

        # Filtro por acción
        action = self.request.query_params.get('action', None)
        if action is not None:
            queryset = queryset.filter(action=action)

        return queryset.order_by('-timestamp')