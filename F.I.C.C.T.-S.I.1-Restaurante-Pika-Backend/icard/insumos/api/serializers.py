from rest_framework.serializers import ModelSerializer, DecimalField, CharField, DateTimeField, DateField, BooleanField
from insumos.models import Insumo


class InsumoSerializer(ModelSerializer):
    valor_total = DecimalField(max_digits=12, decimal_places=2, read_only=True)
    stock_bajo = BooleanField(read_only=True)
    proximo_vencimiento = BooleanField(read_only=True)
    fecha_creacion_formatted = DateTimeField(source='fecha_creacion', read_only=True)
    fecha_modificacion_formatted = DateTimeField(source='fecha_modificacion', read_only=True)
    fecha_ingreso_formatted = DateTimeField(source='fecha_ingreso', read_only=True)
    fecha_vencimiento_formatted = DateField(source='fecha_vencimiento', read_only=True)
    fecha_ultima_compra_formatted = DateField(source='fecha_ultima_compra', read_only=True)
    fecha_ultima_venta_formatted = DateField(source='fecha_ultima_venta', read_only=True)

    class Meta:
        model = Insumo
        fields = [
            'id', 'nombre', 'descripcion', 'cantidad', 'precio',
            'categoria', 'marca',
            'stock_minimo', 'stock_maximo',
            'proveedor', 'contacto_proveedor', 'telefono_proveedor', 'email_proveedor',
            'precio_compra', 'precio_venta', 'margen_ganancia', 'descuento',
            'fecha_ingreso', 'fecha_vencimiento', 'fecha_ultima_compra', 'fecha_ultima_venta',
            'activo', 'disponible', 'requiere_refrigeracion', 'es_perecedero',
            'unidad_medida', 'peso', 'volumen', 'dimensiones',
            'calidad', 'origen', 'certificaciones',
            'iva', 'impuesto_adicional',
            'observaciones', 'tags',
            'creado_por', 'modificado_por', 'fecha_creacion', 'fecha_modificacion',
            'imagen', 'documento_adjunto', 'enlace_externo',
            'configuracion_especial', 'metadatos',
            'valor_total', 'stock_bajo', 'proximo_vencimiento',
            'fecha_creacion_formatted', 'fecha_modificacion_formatted',
            'fecha_ingreso_formatted', 'fecha_vencimiento_formatted',
            'fecha_ultima_compra_formatted', 'fecha_ultima_venta_formatted'
        ]


class InsumoListSerializer(ModelSerializer):
    """Serializer simplificado para listados"""
    valor_total = DecimalField(max_digits=12, decimal_places=2, read_only=True)
    stock_bajo = BooleanField(read_only=True)
    proximo_vencimiento = BooleanField(read_only=True)

    class Meta:
        model = Insumo
        fields = [
            'id', 'nombre', 'descripcion', 'cantidad', 'precio',
            'categoria', 'proveedor', 'activo', 'disponible',
            'unidad_medida', 'stock_minimo', 'stock_maximo',
            'valor_total', 'stock_bajo', 'proximo_vencimiento',
            'fecha_creacion', 'fecha_modificacion'
        ]
