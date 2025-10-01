#!/usr/bin/env python
"""
Script de prueba para diagnosticar el problema de email en la nube
"""
import os
import sys
import django

# Setup Django
sys.path.append('/home/jhasmany/Repository-Ubuntu/Noelia/F.I.C.C.T.-S.I.1-Restaurante-Pika-Backend/icard')
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'icard.settings')
django.setup()

from django.core.mail import send_mail
from django.conf import settings
from users.models import User, PasswordReset
from users.email_service import send_password_reset_email
from django.http import HttpRequest

def test_email_config():
    """Probar configuración básica de email"""
    print("=== CONFIGURACIÓN DE EMAIL ===")
    print(f"EMAIL_BACKEND: {getattr(settings, 'EMAIL_BACKEND', 'No configurado')}")
    print(f"EMAIL_HOST: {getattr(settings, 'EMAIL_HOST', 'No configurado')}")
    print(f"EMAIL_PORT: {getattr(settings, 'EMAIL_PORT', 'No configurado')}")
    print(f"EMAIL_USE_TLS: {getattr(settings, 'EMAIL_USE_TLS', 'No configurado')}")
    print(f"EMAIL_HOST_USER: {getattr(settings, 'EMAIL_HOST_USER', 'No configurado')}")
    print(f"DEFAULT_FROM_EMAIL: {getattr(settings, 'DEFAULT_FROM_EMAIL', 'No configurado')}")

def test_simple_email():
    """Probar envío básico de email"""
    print("\n=== PRUEBA DE EMAIL BÁSICO ===")
    try:
        result = send_mail(
            'Test Email Cloud',
            'Este es un email de prueba desde la nube.',
            settings.DEFAULT_FROM_EMAIL,
            ['jhasmany.fernandez.dev@gmail.com'],
            fail_silently=False
        )
        print(f"✓ Email básico enviado: {result}")
        return True
    except Exception as e:
        print(f"✗ Error en email básico: {e}")
        return False

def test_password_reset_flow():
    """Probar flujo completo de reset password"""
    print("\n=== PRUEBA DE RESET PASSWORD ===")
    try:
        # Obtener usuario
        user = User.objects.get(email='jhasmany.fernandez.dev@gmail.com')
        print(f"✓ Usuario encontrado: {user.email}")

        # Crear PasswordReset
        password_reset = PasswordReset.create_reset_request(user, '127.0.0.1')
        print(f"✓ PasswordReset creado: {password_reset.token[:20]}...")

        # Crear request
        request = HttpRequest()
        request.META['HTTP_HOST'] = '35.225.250.79:8000'
        request.META['wsgi.url_scheme'] = 'http'

        # Enviar email
        result = send_password_reset_email(user, password_reset, request)
        print(f"✓ Email reset enviado: {result}")

        if result:
            print(f"✓ Contraseña temporal: {password_reset.temporary_password}")
            print(f"✓ URL: http://35.225.250.79:3000/reset-password?token={password_reset.token}")
            return True
        else:
            print("✗ Error al enviar email de reset")
            return False

    except Exception as e:
        print(f"✗ Error en reset password: {e}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == "__main__":
    print("DIAGNÓSTICO DE EMAIL EN LA NUBE")
    print("=" * 50)

    test_email_config()

    basic_ok = test_simple_email()
    reset_ok = test_password_reset_flow()

    print("\n=== RESUMEN ===")
    print(f"Email básico: {'✓' if basic_ok else '✗'}")
    print(f"Reset password: {'✓' if reset_ok else '✗'}")

    if basic_ok and reset_ok:
        print("\n🎉 TODOS LOS TESTS PASARON")
        print("El problema debe estar en el servidor web Django, no en el código")
    else:
        print("\n⚠️  HAY PROBLEMAS DE CONFIGURACIÓN")