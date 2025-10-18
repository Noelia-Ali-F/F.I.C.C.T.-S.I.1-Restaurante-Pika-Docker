from django.core.management.base import BaseCommand
from insumos.models import Insumo
from django.utils import timezone
from datetime import timedelta


class Command(BaseCommand):
    help = 'Crea insumos de ejemplo para pruebas'

    def handle(self, *args, **options):
        # Datos de ejemplo
        insumos_data = [
            {
                'nombre': 'Tomate Fresco',
                'descripcion': 'Tomates frescos para ensaladas y salsas',
                'cantidad': 50.00,
                'precio': 2.50,
                'categoria': 'Vegetales',
                'marca': 'Fresco Natural',
                'stock_minimo': 10.00,
                'stock_maximo': 100.00,
                'proveedor': 'Distribuidora Verde',
                'contacto_proveedor': 'Juan Pérez',
                'telefono_proveedor': '+591 2 1234567',
                'email_proveedor': 'juan@distribuidoraverde.com',
                'precio_compra': 2.00,
                'precio_venta': 2.50,
                'margen_ganancia': 25.00,
                'unidad_medida': 'kg',
                'peso': 0.15,
                'activo': True,
                'disponible': True,
                'requiere_refrigeracion': True,
                'es_perecedero': True,
                'fecha_vencimiento': timezone.now().date() + timedelta(days=7),
                'observaciones': 'Tomates de primera calidad',
                'tags': 'fresco, natural, orgánico'
            },
            {
                'nombre': 'Aceite de Oliva Extra Virgen',
                'descripcion': 'Aceite de oliva de primera calidad',
                'cantidad': 5.00,
                'precio': 15.00,
                'categoria': 'Aceites',
                'marca': 'Oro del Sur',
                'stock_minimo': 2.00,
                'stock_maximo': 20.00,
                'proveedor': 'Aceites del Sur',
                'contacto_proveedor': 'María González',
                'telefono_proveedor': '+591 2 2345678',
                'email_proveedor': 'maria@aceitesdelsur.com',
                'precio_compra': 12.00,
                'precio_venta': 15.00,
                'margen_ganancia': 25.00,
                'unidad_medida': 'L',
                'volumen': 1.00,
                'activo': True,
                'disponible': True,
                'requiere_refrigeracion': False,
                'es_perecedero': False,
                'fecha_vencimiento': timezone.now().date() + timedelta(days=365),
                'observaciones': 'Aceite premium importado',
                'tags': 'premium, importado, extra virgen'
            },
            {
                'nombre': 'Sal Marina',
                'descripcion': 'Sal marina natural sin refinar',
                'cantidad': 2.00,
                'precio': 8.00,
                'categoria': 'Condimentos',
                'marca': 'Sal del Mar',
                'stock_minimo': 5.00,
                'stock_maximo': 50.00,
                'proveedor': 'Salinas del Norte',
                'contacto_proveedor': 'Carlos López',
                'telefono_proveedor': '+591 2 3456789',
                'email_proveedor': 'carlos@salinasdelnorte.com',
                'precio_compra': 6.00,
                'precio_venta': 8.00,
                'margen_ganancia': 33.33,
                'unidad_medida': 'kg',
                'peso': 1.00,
                'activo': True,
                'disponible': True,
                'requiere_refrigeracion': False,
                'es_perecedero': False,
                'observaciones': 'Sal marina de alta calidad',
                'tags': 'natural, sin refinar, marina'
            },
            {
                'nombre': 'Pollo Entero',
                'descripcion': 'Pollo fresco de granja',
                'cantidad': 8.00,
                'precio': 12.00,
                'categoria': 'Carnes',
                'marca': 'Granja Premium',
                'stock_minimo': 5.00,
                'stock_maximo': 30.00,
                'proveedor': 'Granja San José',
                'contacto_proveedor': 'Ana Rodríguez',
                'telefono_proveedor': '+591 2 4567890',
                'email_proveedor': 'ana@granjasanjose.com',
                'precio_compra': 10.00,
                'precio_venta': 12.00,
                'margen_ganancia': 20.00,
                'unidad_medida': 'kg',
                'peso': 1.50,
                'activo': True,
                'disponible': True,
                'requiere_refrigeracion': True,
                'es_perecedero': True,
                'fecha_vencimiento': timezone.now().date() + timedelta(days=3),
                'observaciones': 'Pollo fresco de granja local',
                'tags': 'fresco, local, granja'
            },
            {
                'nombre': 'Arroz Basmati',
                'descripcion': 'Arroz aromático de grano largo',
                'cantidad': 25.00,
                'precio': 4.50,
                'categoria': 'Granos',
                'marca': 'Oriental Premium',
                'stock_minimo': 10.00,
                'stock_maximo': 100.00,
                'proveedor': 'Distribuidora Oriental',
                'contacto_proveedor': 'Li Wei',
                'telefono_proveedor': '+591 2 5678901',
                'email_proveedor': 'liwei@distribuidoraoriental.com',
                'precio_compra': 3.50,
                'precio_venta': 4.50,
                'margen_ganancia': 28.57,
                'unidad_medida': 'kg',
                'peso': 1.00,
                'activo': True,
                'disponible': True,
                'requiere_refrigeracion': False,
                'es_perecedero': False,
                'fecha_vencimiento': timezone.now().date() + timedelta(days=730),
                'observaciones': 'Arroz basmati de importación',
                'tags': 'importado, aromático, premium'
            }
        ]

        # Crear insumos
        created_count = 0
        for insumo_data in insumos_data:
            insumo, created = Insumo.objects.get_or_create(
                nombre=insumo_data['nombre'],
                defaults=insumo_data
            )
            if created:
                created_count += 1
                self.stdout.write(
                    self.style.SUCCESS(f'Creado: {insumo.nombre}')
                )
            else:
                self.stdout.write(
                    self.style.WARNING(f'Ya existe: {insumo.nombre}')
                )

        self.stdout.write(
            self.style.SUCCESS(f'Se crearon {created_count} insumos de ejemplo')
        )
