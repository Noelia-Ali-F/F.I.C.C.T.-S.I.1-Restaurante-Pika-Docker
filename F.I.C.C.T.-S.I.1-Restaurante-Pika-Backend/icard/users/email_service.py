from django.core.mail import send_mail
from django.template.loader import render_to_string
from django.conf import settings
from django.utils.html import strip_tags


def send_password_reset_email(user, password_reset, request):
    """
    Enviar email con contraseña temporal para restablecimiento
    """
    try:
        # URL para el restablecimiento
        try:
            frontend_url = request.build_absolute_uri('/').rstrip('/')
            reset_url = f"{frontend_url.replace(':8000', ':3000')}/reset-password?token={password_reset.token}"
        except Exception:
            # Fallback si la request no tiene HOST válido
            reset_url = f"http://35.225.250.79:3000/reset-password?token={password_reset.token}"

        # Contexto para el template
        context = {
            'user': user,
            'temporary_password': password_reset.temporary_password,
            'reset_url': reset_url,
            'expires_minutes': 30,
            'site_name': 'Restaurante Pika'
        }

        # Crear contenido del email
        subject = 'Recuperación de Contraseña - Restaurante Pika'

        # Template HTML del email
        html_message = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <style>
                body {{
                    font-family: Arial, sans-serif;
                    line-height: 1.6;
                    color: #333;
                    max-width: 600px;
                    margin: 0 auto;
                    padding: 20px;
                }}
                .header {{
                    background-color: #f8f9fa;
                    padding: 20px;
                    text-align: center;
                    border-radius: 8px 8px 0 0;
                }}
                .content {{
                    background-color: #ffffff;
                    padding: 30px;
                    border: 1px solid #dee2e6;
                }}
                .temp-password {{
                    background-color: #e9ecef;
                    padding: 15px;
                    border-radius: 5px;
                    font-family: monospace;
                    font-size: 18px;
                    text-align: center;
                    margin: 20px 0;
                    border-left: 4px solid #007bff;
                }}
                .button {{
                    display: inline-block;
                    padding: 12px 24px;
                    background-color: #007bff;
                    color: white;
                    text-decoration: none;
                    border-radius: 5px;
                    margin: 20px 0;
                }}
                .warning {{
                    background-color: #fff3cd;
                    border: 1px solid #ffeaa7;
                    color: #856404;
                    padding: 15px;
                    border-radius: 5px;
                    margin: 20px 0;
                }}
                .footer {{
                    background-color: #f8f9fa;
                    padding: 20px;
                    text-align: center;
                    font-size: 12px;
                    color: #6c757d;
                    border-radius: 0 0 8px 8px;
                }}
            </style>
        </head>
        <body>
            <div class="header">
                <h1>🔑 Recuperación de Contraseña</h1>
                <h2>Restaurante Pika</h2>
            </div>

            <div class="content">
                <p>Hola <strong>{user.first_name or user.email}</strong>,</p>

                <p>Hemos recibido una solicitud para restablecer la contraseña de tu cuenta. Por motivos de seguridad, tu cuenta ha sido temporalmente bloqueada.</p>

                <p>Para restablecer tu contraseña, utiliza la siguiente contraseña temporal:</p>

                <div class="temp-password">
                    <strong>{password_reset.temporary_password}</strong>
                </div>

                <p>Para completar el proceso:</p>
                <ol>
                    <li>Haz clic en el siguiente enlace</li>
                    <li>Ingresa la contraseña temporal mostrada arriba</li>
                    <li>Establece tu nueva contraseña</li>
                </ol>

                <p style="text-align: center;">
                    <a href="{reset_url}" class="button">Restablecer Contraseña</a>
                </p>

                <div class="warning">
                    <strong>⚠️ Importante:</strong>
                    <ul>
                        <li>Esta contraseña temporal expira en <strong>30 minutos</strong></li>
                        <li>Solo puede ser usada una vez</li>
                        <li>Si no solicitaste este restablecimiento, ignora este email</li>
                    </ul>
                </div>

                <p>Si tienes problemas con el enlace, puedes copiar y pegar la siguiente URL en tu navegador:</p>
                <p style="word-break: break-all; color: #6c757d; font-size: 12px;">{reset_url}</p>
            </div>

            <div class="footer">
                <p>Este email fue enviado automáticamente. No respondas a este mensaje.</p>
                <p>© 2025 Restaurante Pika - Sistema de Gestión</p>
            </div>
        </body>
        </html>
        """

        # Versión texto plano
        text_message = f"""
Recuperación de Contraseña - Restaurante Pika

Hola {user.first_name or user.email},

Hemos recibido una solicitud para restablecer la contraseña de tu cuenta.

Contraseña temporal: {password_reset.temporary_password}

Para restablecer tu contraseña, visita:
{reset_url}

IMPORTANTE:
- Esta contraseña temporal expira en 30 minutos
- Solo puede ser usada una vez
- Si no solicitaste este restablecimiento, ignora este email

---
Este email fue enviado automáticamente.
© 2025 Restaurante Pika
        """

        # Enviar email
        result = send_mail(
            subject=subject,
            message=text_message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[user.email],
            html_message=html_message,
            fail_silently=False
        )

        return result > 0

    except Exception as e:
        print(f"Error sending password reset email: {e}")
        return False


def send_password_changed_notification(user, request, changed_by_admin=False):
    """
    Enviar notificación de cambio de contraseña exitoso
    """
    try:
        subject = 'Contraseña Cambiada - Restaurante Pika'

        change_method = "administrador" if changed_by_admin else "ti mismo"

        html_message = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <style>
                body {{
                    font-family: Arial, sans-serif;
                    line-height: 1.6;
                    color: #333;
                    max-width: 600px;
                    margin: 0 auto;
                    padding: 20px;
                }}
                .header {{
                    background-color: #d4edda;
                    padding: 20px;
                    text-align: center;
                    border-radius: 8px 8px 0 0;
                }}
                .content {{
                    background-color: #ffffff;
                    padding: 30px;
                    border: 1px solid #dee2e6;
                }}
                .success {{
                    background-color: #d1ecf1;
                    border: 1px solid #bee5eb;
                    color: #0c5460;
                    padding: 15px;
                    border-radius: 5px;
                    margin: 20px 0;
                }}
                .footer {{
                    background-color: #f8f9fa;
                    padding: 20px;
                    text-align: center;
                    font-size: 12px;
                    color: #6c757d;
                    border-radius: 0 0 8px 8px;
                }}
            </style>
        </head>
        <body>
            <div class="header">
                <h1>✅ Contraseña Cambiada</h1>
                <h2>Restaurante Pika</h2>
            </div>

            <div class="content">
                <p>Hola <strong>{user.first_name or user.email}</strong>,</p>

                <div class="success">
                    <p><strong>Tu contraseña ha sido cambiada exitosamente</strong></p>
                    <p>Cambio realizado por: {change_method}</p>
                </div>

                <p>Si no realizaste este cambio, por favor contacta inmediatamente al administrador del sistema.</p>

                <p>Por seguridad, recomendamos:</p>
                <ul>
                    <li>Usar una contraseña fuerte y única</li>
                    <li>No compartir tus credenciales</li>
                    <li>Cerrar sesión en dispositivos no confiables</li>
                </ul>
            </div>

            <div class="footer">
                <p>Este email fue enviado automáticamente. No respondas a este mensaje.</p>
                <p>© 2025 Restaurante Pika - Sistema de Gestión</p>
            </div>
        </body>
        </html>
        """

        text_message = f"""
Contraseña Cambiada - Restaurante Pika

Hola {user.first_name or user.email},

Tu contraseña ha sido cambiada exitosamente por {change_method}.

Si no realizaste este cambio, contacta al administrador inmediatamente.

---
© 2025 Restaurante Pika
        """

        result = send_mail(
            subject=subject,
            message=text_message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[user.email],
            html_message=html_message,
            fail_silently=False
        )

        return result > 0

    except Exception as e:
        print(f"Error sending password changed notification: {e}")
        return False