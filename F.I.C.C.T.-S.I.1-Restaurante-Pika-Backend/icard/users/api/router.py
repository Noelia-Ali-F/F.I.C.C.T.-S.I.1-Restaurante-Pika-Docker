from django.urls import path
from rest_framework.routers import DefaultRouter

from users.api.views import UserApiViewSet, UserView, SecureTokenObtainPairView
from users.api.social_auth import google_auth, facebook_auth

router_user = DefaultRouter()

router_user.register(
    prefix='users', basename='users', viewset=UserApiViewSet
)

urlpatterns = [
    path('auth/login/', SecureTokenObtainPairView.as_view(), name='secure_token_obtain_pair'),
    path('auth/me/', UserView.as_view()),
    path('auth/google/', google_auth, name='google_auth'),
    path('auth/facebook/', facebook_auth, name='facebook_auth'),
]  