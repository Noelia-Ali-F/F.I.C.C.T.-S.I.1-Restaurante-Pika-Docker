from django.contrib import admin
from .models import Insumo


@admin.register(Insumo)
class InsumoAdmin(admin.ModelAdmin):
    list_display = [
        'nombre', 'categoria', 'cantidad', 'precio', 'proveedor', 
        'activo', 'fecha_creacion'
    ]
    list_filter = [
        'activo', 'disponible', 'categoria', 'proveedor', 
        'requiere_refrigeracion', 'es_perecedero', 'fecha_creacion'
    ]
    search_fields = [
        'nombre', 'descripcion', 
        'proveedor', 'marca'
    ]
    readonly_fields = ['fecha_creacion', 'fecha_modificacion']
    
    fieldsets = (
        ('Información Básica', {
            'fields': ('nombre', 'descripcion', 'categoria', 'marca')
        }),
        ('Inventario', {
            'fields': ('cantidad', 'stock_minimo', 'stock_maximo', 'unidad_medida')
        }),
        ('Proveedor', {
            'fields': ('proveedor', 'contacto_proveedor', 'telefono_proveedor', 'email_proveedor')
        }),
        ('Precios', {
            'fields': ('precio', 'precio_compra', 'precio_venta', 'margen_ganancia', 'descuento')
        }),
        ('Fechas', {
            'fields': ('fecha_ingreso', 'fecha_vencimiento', 'fecha_ultima_compra', 'fecha_ultima_venta')
        }),
        ('Estado', {
            'fields': ('activo', 'disponible', 'requiere_refrigeracion', 'es_perecedero')
        }),
        ('Características Físicas', {
            'fields': ('peso', 'volumen', 'dimensiones')
        }),
        ('Calidad', {
            'fields': ('calidad', 'origen', 'certificaciones')
        }),
        ('Impuestos', {
            'fields': ('iva', 'impuesto_adicional')
        }),
        ('Observaciones', {
            'fields': ('observaciones', 'tags')
        }),
        ('Archivos', {
            'fields': ('imagen', 'documento_adjunto', 'enlace_externo')
        }),
        ('Configuración', {
            'fields': ('configuracion_especial', 'metadatos')
        }),
        ('Auditoría', {
            'fields': ('creado_por', 'modificado_por', 'fecha_creacion', 'fecha_modificacion'),
            'classes': ('collapse',)
        }),
    )
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related()