from rest_framework.routers import DefaultRouter
from bitacora.api.views import AuditLogViewSet

router_bitacora = DefaultRouter()
router_bitacora.register(
    prefix='audit-logs',
    basename='audit-logs',
    viewset=AuditLogViewSet
)