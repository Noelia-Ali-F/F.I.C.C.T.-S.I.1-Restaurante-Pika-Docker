from django.contrib import admin
from .models import Newsletter

@admin.register(Newsletter)
class NewsletterAdmin(admin.ModelAdmin):
    list_display = ['email', 'name', 'is_confirmed', 'provider', 'created_at', 'is_active']
    list_filter = ['is_confirmed', 'provider', 'is_active', 'created_at']
    search_fields = ['email', 'name']
    readonly_fields = ['id', 'confirmation_token', 'created_at', 'confirmed_at']
    
    fieldsets = (
        ('Información Básica', {
            'fields': ('email', 'name', 'is_active')
        }),
        ('Estado de Confirmación', {
            'fields': ('is_confirmed', 'confirmation_token', 'confirmed_at')
        }),
        ('Autenticación Social', {
            'fields': ('provider', 'provider_id')
        }),
        ('Fechas', {
            'fields': ('created_at',)
        }),
    )
    
    actions = ['confirm_subscriptions', 'deactivate_subscriptions']
    
    def confirm_subscriptions(self, request, queryset):
        updated = queryset.update(is_confirmed=True)
        self.message_user(request, f"{updated} suscripciones confirmadas.")
    confirm_subscriptions.short_description = "Confirmar suscripciones seleccionadas"
    
    def deactivate_subscriptions(self, request, queryset):
        updated = queryset.update(is_active=False)
        self.message_user(request, f"{updated} suscripciones desactivadas.")
    deactivate_subscriptions.short_description = "Desactivar suscripciones seleccionadas"
