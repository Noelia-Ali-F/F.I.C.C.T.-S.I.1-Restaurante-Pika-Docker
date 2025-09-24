from django.urls import path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView

from users.api.views import UserApiViewSet, UserView
from users.api.social_auth import google_auth, facebook_auth

router_user = DefaultRouter()

router_user.register(
    prefix='users', basename='users', viewset=UserApiViewSet
)

urlpatterns = [
    path('auth/login/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('auth/me/', UserView.as_view()),
    path('auth/google/', google_auth, name='google_auth'),
    path('auth/facebook/', facebook_auth, name='facebook_auth'),
]  