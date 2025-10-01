from django.urls import path
from rest_framework.routers import DefaultRouter

from users.api.views import UserApiViewSet, UserView, SecureTokenObtainPairView, ForgotPasswordView, ResetPasswordView, ValidateResetTokenView
from users.api.social_auth import google_auth, facebook_auth

router_user = DefaultRouter()

router_user.register(
    prefix='users', basename='users', viewset=UserApiViewSet
)

urlpatterns = [
    path('auth/login/', SecureTokenObtainPairView.as_view(), name='secure_token_obtain_pair'),
    path('auth/me/', UserView.as_view()),
    path('auth/forgot-password/', ForgotPasswordView.as_view(), name='forgot_password'),
    path('auth/reset-password/', ResetPasswordView.as_view(), name='reset_password'),
    path('auth/validate-reset-token/', ValidateResetTokenView.as_view(), name='validate_reset_token'),
    path('auth/google/', google_auth, name='google_auth'),
    path('auth/facebook/', facebook_auth, name='facebook_auth'),
]  