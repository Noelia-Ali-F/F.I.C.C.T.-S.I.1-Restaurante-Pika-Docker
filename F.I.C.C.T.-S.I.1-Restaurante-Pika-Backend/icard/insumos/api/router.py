from django.urls import path
from rest_framework.routers import DefaultRouter
from insumos.api.views import InsumoViewSet

router_insumos = DefaultRouter()
router_insumos.register(
    prefix='insumos', basename='insumos', viewset=InsumoViewSet
)

urlpatterns = []

