from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status
from django.core.mail import send_mail
from django.conf import settings
from django.template.loader import render_to_string
from django.utils.html import strip_tags
from drf_yasg.utils import swagger_auto_schema
from drf_yasg import openapi
from newsletter.models import Newsletter
from newsletter.api.serializers import NewsletterSubscribeSerializer, NewsletterConfirmSerializer
import os

@swagger_auto_schema(
    method='post',
    operation_description='Suscribir email al newsletter con confirmación por email',
    operation_summary='Suscripción al Newsletter',
    request_body=NewsletterSubscribeSerializer,
    responses={
        201: openapi.Response(
            description='Suscripción exitosa',
            examples={
                'application/json': {
                    'message': 'Te hemos enviado un email de confirmación. Por favor, revisa tu bandeja de entrada.',
                    'email': 'usuario@example.com'
                }
            }
        ),
        400: openapi.Response(
            description='Error en los datos enviados',
            examples={
                'application/json': {
                    'error': 'Este email ya está suscrito a nuestro newsletter'
                }
            }
        )
    },
    tags=['Newsletter']
)
@api_view(['POST'])
@permission_classes([AllowAny])
def newsletter_subscribe(request):
    """
    Suscribir email al newsletter con confirmación
    """
    try:
        serializer = NewsletterSubscribeSerializer(data=request.data)
        
        if serializer.is_valid():
            email = serializer.validated_data['email']
            name = serializer.validated_data.get('name', '')
            
            # Verificar si ya existe una suscripción pendiente
            existing = Newsletter.objects.filter(email=email).first()
            if existing:
                if existing.is_confirmed:
                    return Response(
                        {'error': 'Este email ya está confirmado en nuestro newsletter'},
                        status=status.HTTP_400_BAD_REQUEST
                    )
                else:
                    # Reenviar email de confirmación
                    subscriber = existing
                    subscriber.generate_new_token()
            else:
                # Crear nueva suscripción
                subscriber = Newsletter.objects.create(
                    email=email,
                    name=name,
                    provider='email'
                )
            
            # Enviar email de confirmación
            send_confirmation_email(subscriber)
            
            return Response({
                'message': 'Te hemos enviado un email de confirmación. Por favor, revisa tu bandeja de entrada.',
                'email': email
            }, status=status.HTTP_201_CREATED)
        else:
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
            
    except Exception as e:
        return Response(
            {'error': f'Error interno del servidor: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )

@swagger_auto_schema(
    method='get',
    operation_description='Confirmar suscripción al newsletter mediante token enviado por email',
    operation_summary='Confirmar Suscripción',
    manual_parameters=[
        openapi.Parameter(
            'token',
            openapi.IN_QUERY,
            description='Token de confirmación recibido por email',
            type=openapi.TYPE_STRING,
            required=True
        )
    ],
    responses={
        200: openapi.Response(
            description='Confirmación exitosa',
            examples={
                'application/json': {
                    'message': '¡Suscripción confirmada exitosamente! Ahora recibirás nuestro menú del día.',
                    'email': 'usuario@example.com'
                }
            }
        ),
        400: openapi.Response(
            description='Token inválido o expirado',
            examples={
                'application/json': {
                    'error': 'Token de confirmación inválido'
                }
            }
        )
    },
    tags=['Newsletter']
)
@api_view(['GET'])
@permission_classes([AllowAny])
def newsletter_confirm(request):
    """
    Confirmar suscripción al newsletter mediante token
    """
    try:
        token = request.GET.get('token')
        
        if not token:
            return Response(
                {'error': 'Token de confirmación requerido'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            subscriber = Newsletter.objects.get(confirmation_token=token)
        except Newsletter.DoesNotExist:
            return Response(
                {'error': 'Token de confirmación inválido'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        if subscriber.is_confirmed:
            return Response(
                {'message': 'Tu suscripción ya ha sido confirmada previamente'},
                status=status.HTTP_200_OK
            )
        
        if subscriber.is_confirmation_expired():
            return Response(
                {'error': 'El token de confirmación ha expirado. Solicita un nuevo email de confirmación.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Confirmar suscripción
        subscriber.confirm_subscription()
        
        return Response({
            'message': '¡Suscripción confirmada exitosamente! Ahora recibirás nuestro menú del día.',
            'email': subscriber.email
        }, status=status.HTTP_200_OK)
        
    except Exception as e:
        return Response(
            {'error': f'Error interno del servidor: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )

def send_confirmation_email(subscriber):
    """
    Enviar email de confirmación
    """
    try:
        frontend_url = os.getenv('FRONTEND_URL', 'http://localhost:3000')
        confirmation_url = f"{frontend_url}/newsletter/confirm?token={subscriber.confirmation_token}"
        
        # Contexto para el template
        context = {
            'name': subscriber.name or 'Cliente',
            'email': subscriber.email,
            'confirmation_url': confirmation_url,
            'restaurant_name': 'Restaurante Pika'
        }
        
        # Renderizar email HTML
        html_message = render_to_string('newsletter/confirmation_email.html', context)
        plain_message = strip_tags(html_message)
        
        # Enviar email
        send_mail(
            subject='Confirma tu suscripción al Newsletter - Restaurante Pika',
            message=plain_message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[subscriber.email],
            html_message=html_message,
            fail_silently=False,
        )
        
        return True
    except Exception as e:
        print(f"Error enviando email de confirmación: {e}")
        return False
