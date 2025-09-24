from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken
from social_django.utils import psa
from django.contrib.auth import get_user_model
import requests
import os

User = get_user_model()

@api_view(['POST'])
@permission_classes([AllowAny])
def google_auth(request):
    """
    Autenticación con Google OAuth2
    """
    try:
        credential = request.data.get('access_token')  # Realmente es un JWT ID token

        if not credential:
            return Response(
                {'error': 'Credential is required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Verificar JWT token con Google
        import jwt
        from jwt import PyJWKClient

        # Obtener las claves públicas de Google
        jwks_client = PyJWKClient("https://www.googleapis.com/oauth2/v3/certs")

        try:
            # Decodificar el header para obtener el kid
            signing_key = jwks_client.get_signing_key_from_jwt(credential)

            # Verificar y decodificar el token
            google_data = jwt.decode(
                credential,
                signing_key.key,
                algorithms=["RS256"],
                audience=os.getenv('GOOGLE_CLIENT_ID'),
                issuer='https://accounts.google.com'
            )
        except jwt.InvalidTokenError:
            return Response(
                {'error': 'Invalid Google token'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Buscar o crear usuario
        user, created = User.objects.get_or_create(
            email=google_data['email'],
            defaults={
                'username': google_data['email'].split('@')[0],
                'first_name': google_data.get('given_name', ''),
                'last_name': google_data.get('family_name', ''),
                'is_active': True,
            }
        )

        # Generar tokens JWT
        refresh = RefreshToken.for_user(user)
        access_token = refresh.access_token

        return Response({
            'access_token': str(access_token),
            'refresh_token': str(refresh),
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'first_name': user.first_name,
                'last_name': user.last_name,
            },
            'created': created
        }, status=status.HTTP_200_OK)

    except Exception as e:
        return Response(
            {'error': str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
@permission_classes([AllowAny])
def facebook_auth(request):
    """
    Autenticación con Facebook OAuth2
    """
    try:
        access_token = request.data.get('access_token')

        if not access_token:
            return Response(
                {'error': 'Access token is required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Verificar token con Facebook
        facebook_response = requests.get(
            f'https://graph.facebook.com/me?fields=id,name,email,first_name,last_name&access_token={access_token}'
        )

        if facebook_response.status_code != 200:
            return Response(
                {'error': 'Invalid Facebook token'},
                status=status.HTTP_400_BAD_REQUEST
            )

        facebook_data = facebook_response.json()

        # Verificar que el email esté disponible
        if 'email' not in facebook_data:
            return Response(
                {'error': 'Email permission required from Facebook'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Buscar o crear usuario
        user, created = User.objects.get_or_create(
            email=facebook_data['email'],
            defaults={
                'username': facebook_data['email'].split('@')[0],
                'first_name': facebook_data.get('first_name', ''),
                'last_name': facebook_data.get('last_name', ''),
                'is_active': True,
            }
        )

        # Generar tokens JWT
        refresh = RefreshToken.for_user(user)
        access_token = refresh.access_token

        return Response({
            'access_token': str(access_token),
            'refresh_token': str(refresh),
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'first_name': user.first_name,
                'last_name': user.last_name,
            },
            'created': created
        }, status=status.HTTP_200_OK)

    except Exception as e:
        return Response(
            {'error': str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )