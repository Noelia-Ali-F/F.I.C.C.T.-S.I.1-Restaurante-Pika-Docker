from django.db import models
from django.utils import timezone


class Insumo(models.Model):
    # Campos principales
    nombre = models.CharField(max_length=200, verbose_name='Nombre')
    descripcion = models.TextField(blank=True, null=True, verbose_name='Descripción')
    cantidad = models.DecimalField(max_digits=10, decimal_places=2, default=0, verbose_name='Cantidad')
    precio = models.DecimalField(max_digits=10, decimal_places=2, default=0, verbose_name='Precio')
    
    # Campos de categorización
    categoria = models.CharField(max_length=100, blank=True, null=True, verbose_name='Categoría')
    marca = models.CharField(max_length=100, blank=True, null=True, verbose_name='Marca')
    
    # Campos de inventario
    stock_minimo = models.DecimalField(max_digits=10, decimal_places=2, default=0, verbose_name='Stock Mínimo')
    stock_maximo = models.DecimalField(max_digits=10, decimal_places=2, default=0, verbose_name='Stock Máximo')
    
    # Campos de proveedor
    proveedor = models.CharField(max_length=200, blank=True, null=True, verbose_name='Proveedor')
    contacto_proveedor = models.CharField(max_length=200, blank=True, null=True, verbose_name='Contacto Proveedor')
    telefono_proveedor = models.CharField(max_length=20, blank=True, null=True, verbose_name='Teléfono Proveedor')
    email_proveedor = models.EmailField(blank=True, null=True, verbose_name='Email Proveedor')
    
    # Campos de precios y costos
    precio_compra = models.DecimalField(max_digits=10, decimal_places=2, default=0, verbose_name='Precio de Compra')
    precio_venta = models.DecimalField(max_digits=10, decimal_places=2, default=0, verbose_name='Precio de Venta')
    margen_ganancia = models.DecimalField(max_digits=5, decimal_places=2, default=0, verbose_name='Margen de Ganancia (%)')
    descuento = models.DecimalField(max_digits=5, decimal_places=2, default=0, verbose_name='Descuento (%)')
    
    # Campos de fechas
    fecha_ingreso = models.DateTimeField(default=timezone.now, verbose_name='Fecha de Ingreso')
    fecha_vencimiento = models.DateField(blank=True, null=True, verbose_name='Fecha de Vencimiento')
    fecha_ultima_compra = models.DateField(blank=True, null=True, verbose_name='Fecha Última Compra')
    fecha_ultima_venta = models.DateField(blank=True, null=True, verbose_name='Fecha Última Venta')
    
    # Campos de estado
    activo = models.BooleanField(default=True, verbose_name='Activo')
    disponible = models.BooleanField(default=True, verbose_name='Disponible')
    requiere_refrigeracion = models.BooleanField(default=False, verbose_name='Requiere Refrigeración')
    es_perecedero = models.BooleanField(default=False, verbose_name='Es Perecedero')
    
    # Campos de unidades
    unidad_medida = models.CharField(max_length=20, default='unidad', verbose_name='Unidad de Medida')
    peso = models.DecimalField(max_digits=8, decimal_places=3, default=0, verbose_name='Peso (kg)')
    volumen = models.DecimalField(max_digits=8, decimal_places=3, default=0, verbose_name='Volumen (L)')
    dimensiones = models.CharField(max_length=100, blank=True, null=True, verbose_name='Dimensiones')
    
    # Campos de calidad
    calidad = models.CharField(max_length=50, blank=True, null=True, verbose_name='Calidad')
    origen = models.CharField(max_length=100, blank=True, null=True, verbose_name='Origen')
    certificaciones = models.TextField(blank=True, null=True, verbose_name='Certificaciones')
    
    # Campos de impuestos
    iva = models.DecimalField(max_digits=5, decimal_places=2, default=0, verbose_name='IVA (%)')
    impuesto_adicional = models.DecimalField(max_digits=5, decimal_places=2, default=0, verbose_name='Impuesto Adicional (%)')
    
    # Campos de control
    observaciones = models.TextField(blank=True, null=True, verbose_name='Observaciones')
    tags = models.CharField(max_length=500, blank=True, null=True, verbose_name='Tags')
    
    # Campos de auditoría
    creado_por = models.CharField(max_length=100, blank=True, null=True, verbose_name='Creado por')
    modificado_por = models.CharField(max_length=100, blank=True, null=True, verbose_name='Modificado por')
    fecha_creacion = models.DateTimeField(auto_now_add=True, verbose_name='Fecha de Creación')
    fecha_modificacion = models.DateTimeField(auto_now=True, verbose_name='Fecha de Modificación')
    
    # Campos adicionales
    imagen = models.URLField(blank=True, null=True, verbose_name='URL de Imagen')
    documento_adjunto = models.URLField(blank=True, null=True, verbose_name='Documento Adjunto')
    enlace_externo = models.URLField(blank=True, null=True, verbose_name='Enlace Externo')
    
    # Campos de configuración
    configuracion_especial = models.JSONField(blank=True, null=True, verbose_name='Configuración Especial')
    metadatos = models.JSONField(blank=True, null=True, verbose_name='Metadatos')
    
    class Meta:
        ordering = ['-fecha_creacion']
        verbose_name = 'Insumo'
        verbose_name_plural = 'Insumos'
        db_table = 'insumos'

    def __str__(self):
        return f"{self.nombre} - {self.cantidad} {self.unidad_medida}"

    @property
    def valor_total(self):
        """Calcula el valor total del insumo (cantidad * precio)"""
        return self.cantidad * self.precio

    @property
    def stock_bajo(self):
        """Verifica si el stock está por debajo del mínimo"""
        return self.cantidad <= self.stock_minimo

    @property
    def proximo_vencimiento(self):
        """Verifica si está próximo a vencer (30 días)"""
        if not self.fecha_vencimiento:
            return False
        from datetime import timedelta
        return self.fecha_vencimiento <= timezone.now().date() + timedelta(days=30)