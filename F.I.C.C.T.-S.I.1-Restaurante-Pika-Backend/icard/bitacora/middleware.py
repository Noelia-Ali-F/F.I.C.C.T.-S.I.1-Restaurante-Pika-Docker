from django.utils.deprecation import MiddlewareMixin
from django.contrib.auth import get_user_model
from bitacora.models import AuditLog
from django.utils import timezone
from datetime import timedelta
import json
import re

User = get_user_model()

class AuditLogMiddleware(MiddlewareMixin):
    def __init__(self, get_response):
        self.get_response = get_response
        super().__init__(get_response)

    def get_client_ip(self, request):
        """Obtener la IP del cliente"""
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0]
        else:
            ip = request.META.get('REMOTE_ADDR', '127.0.0.1')
        return ip

    def get_action_from_request(self, request, response):
        """Determinar la acción basada en la petición"""
        path = request.path
        method = request.method

        # Mapeo de rutas a acciones
        action_mapping = {
            # Autenticación
            r'^/api/auth/login/$': 'LOGIN',

            # Usuarios
            r'^/api/users/$': {
                'POST': 'CREATE_USER',
                'GET': 'VIEW_USERS'
            },
            r'^/api/users/\d+/$': {
                'PUT': 'UPDATE_USER',
                'PATCH': 'UPDATE_USER',
                'DELETE': 'DELETE_USER',
                'GET': 'VIEW_USER'
            },

            # Categorías (si existen)
            r'^/api/categories/$': {
                'POST': 'CREATE_CATEGORY',
                'GET': 'VIEW_CATEGORIES'
            },
            r'^/api/categories/\d+/$': {
                'PUT': 'UPDATE_CATEGORY',
                'PATCH': 'UPDATE_CATEGORY',
                'DELETE': 'DELETE_CATEGORY'
            },

            # Productos (si existen)
            r'^/api/products/$': {
                'POST': 'CREATE_PRODUCT',
                'GET': 'VIEW_PRODUCTS'
            },
            r'^/api/products/\d+/$': {
                'PUT': 'UPDATE_PRODUCT',
                'PATCH': 'UPDATE_PRODUCT',
                'DELETE': 'DELETE_PRODUCT'
            },

            # Pedidos (si existen)
            r'^/api/orders/$': {
                'POST': 'CREATE_ORDER',
                'GET': 'VIEW_ORDERS'
            },
            r'^/api/orders/\d+/$': {
                'PUT': 'UPDATE_ORDER',
                'PATCH': 'UPDATE_ORDER',
                'DELETE': 'DELETE_ORDER'
            },
            # Insumos
            r'^/api/insumos/$': {
                'POST': 'CREATE_INSUMO',
                'GET': 'VIEW_INSUMOS'
            },
            r'^/api/insumos/\d+/$': {
                'PUT': 'UPDATE_INSUMO',
                'PATCH': 'UPDATE_INSUMO',
                'DELETE': 'DELETE_INSUMO'
            },
        }

        for pattern, action_config in action_mapping.items():
            if re.match(pattern, path):
                if isinstance(action_config, dict):
                    return action_config.get(method)
                else:
                    return action_config

        return None

    def is_duplicate_log(self, user, action, ip_address):
        """Verificar si existe un log duplicado reciente (dentro de los últimos 5 segundos)"""
        if not user or not user.is_authenticated:
            return False

        time_threshold = timezone.now() - timedelta(seconds=5)
        recent_log = AuditLog.objects.filter(
            user=user,
            action=action,
            ip_address=ip_address,
            timestamp__gte=time_threshold
        ).first()

        return recent_log is not None

    def process_response(self, request, response):
        """Procesar la respuesta y guardar el log si es necesario"""
        # Solo logear si la respuesta es exitosa (2xx)
        if not (200 <= response.status_code < 300):
            return response

        action = self.get_action_from_request(request, response)
        if not action:
            return response

        # Manejo especial para LOGIN
        if action == 'LOGIN' and response.status_code == 200:
            try:
                import json
                response_data = json.loads(response.content)
                if 'access' in response_data:
                    # Decodificar el token para obtener el user_id
                    import jwt
                    payload = jwt.decode(response_data['access'], options={"verify_signature": False})
                    user_id = payload.get('user_id')
                    user = User.objects.get(id=user_id)

                    details = {
                        'method': request.method,
                        'path': request.path,
                        'status_code': response.status_code,
                        'login_successful': True
                    }

                    AuditLog.objects.create(
                        user=user,
                        action=action,
                        ip_address=self.get_client_ip(request),
                        details=details
                    )
            except Exception as e:
                pass  # Fallar silenciosamente para no afectar el login
            return response

        # Solo logear usuarios autenticados para otras acciones
        if not request.user.is_authenticated:
            return response

        # Verificar si es un log duplicado
        client_ip = self.get_client_ip(request)
        if self.is_duplicate_log(request.user, action, client_ip):
            return response

        # Preparar detalles adicionales
        details = {
            'method': request.method,
            'path': request.path,
            'status_code': response.status_code,
        }

        # Agregar datos del cuerpo para ciertas acciones
        if hasattr(request, 'data') and request.method in ['POST', 'PUT', 'PATCH']:
            # Filtrar campos sensibles
            safe_data = {}
            for key, value in request.data.items():
                if key.lower() not in ['password', 'token', 'secret']:
                    safe_data[key] = value
            details['request_data'] = safe_data

        try:
            # Crear el registro de auditoría
            AuditLog.objects.create(
                user=request.user,
                action=action,
                ip_address=client_ip,
                details=details
            )
        except Exception as e:
            # No queremos que falle la petición por un error en el logging
            print(f"Error creating audit log: {e}")

        return response