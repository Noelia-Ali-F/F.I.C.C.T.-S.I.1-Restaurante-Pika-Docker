from rest_framework.viewsets import ModelViewSet
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response
from rest_framework import status
from rest_framework.decorators import action
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter
from insumos.models import Insumo
from insumos.api.serializers import InsumoSerializer, InsumoListSerializer


class InsumoViewSet(ModelViewSet):
    permission_classes = [IsAdminUser]
    serializer_class = InsumoSerializer
    queryset = Insumo.objects.all()
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    
    # Filtros
    filterset_fields = [
        'activo', 'disponible', 'categoria', 'proveedor', 
        'requiere_refrigeracion', 'es_perecedero'
    ]
    
    # Búsqueda
    search_fields = [
        'nombre', 'descripcion', 
        'proveedor', 'marca', 'tags'
    ]
    
    # Ordenamiento
    ordering_fields = [
        'nombre', 'cantidad', 'precio', 'fecha_creacion', 
        'fecha_modificacion', 'categoria', 'proveedor'
    ]
    ordering = ['-fecha_creacion']

    def get_serializer_class(self):
        """Usar serializer simplificado para listados"""
        if self.action == 'list':
            return InsumoListSerializer
        return InsumoSerializer

    def get_queryset(self):
        """Filtrar queryset según parámetros"""
        queryset = Insumo.objects.all()
        
        # Filtro por stock bajo
        stock_bajo = self.request.query_params.get('stock_bajo', None)
        if stock_bajo is not None:
            if stock_bajo.lower() == 'true':
                from django.db import models
                queryset = queryset.filter(cantidad__lte=models.F('stock_minimo'))
        
        # Filtro por próximo vencimiento
        proximo_vencimiento = self.request.query_params.get('proximo_vencimiento', None)
        if proximo_vencimiento is not None:
            if proximo_vencimiento.lower() == 'true':
                from datetime import timedelta
                from django.utils import timezone
                fecha_limite = timezone.now().date() + timedelta(days=30)
                queryset = queryset.filter(fecha_vencimiento__lte=fecha_limite)
        
        return queryset

    @action(detail=False, methods=['get'])
    def estadisticas(self, request):
        """Obtener estadísticas de insumos"""
        total_insumos = self.get_queryset().count()
        insumos_activos = self.get_queryset().filter(activo=True).count()
        stock_bajo = self.get_queryset().filter(cantidad__lte=models.F('stock_minimo')).count()
        
        # Próximos a vencer
        from datetime import timedelta
        from django.utils import timezone
        fecha_limite = timezone.now().date() + timedelta(days=30)
        proximos_vencer = self.get_queryset().filter(
            fecha_vencimiento__lte=fecha_limite,
            fecha_vencimiento__isnull=False
        ).count()
        
        # Valor total del inventario
        from django.db.models import Sum, F
        valor_total = self.get_queryset().aggregate(
            total=Sum(F('cantidad') * F('precio'))
        )['total'] or 0
        
        return Response({
            'total_insumos': total_insumos,
            'insumos_activos': insumos_activos,
            'stock_bajo': stock_bajo,
            'proximos_vencer': proximos_vencer,
            'valor_total_inventario': float(valor_total)
        })

    @action(detail=False, methods=['get'])
    def categorias(self, request):
        """Obtener lista de categorías únicas"""
        categorias = self.get_queryset().values_list('categoria', flat=True).distinct()
        categorias = [cat for cat in categorias if cat]  # Filtrar valores nulos
        return Response(sorted(categorias))

    @action(detail=False, methods=['get'])
    def proveedores(self, request):
        """Obtener lista de proveedores únicos"""
        proveedores = self.get_queryset().values_list('proveedor', flat=True).distinct()
        proveedores = [prov for prov in proveedores if prov]  # Filtrar valores nulos
        return Response(sorted(proveedores))
