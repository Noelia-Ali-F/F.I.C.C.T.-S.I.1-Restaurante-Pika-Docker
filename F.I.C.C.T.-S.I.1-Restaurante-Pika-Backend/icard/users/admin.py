from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from users.models import User, LoginAttempt, PasswordReset

@admin.register(User)
class UserAdmin(BaseUserAdmin):
    pass

@admin.register(LoginAttempt)
class LoginAttemptAdmin(admin.ModelAdmin):
    list_display = ['email', 'ip_address', 'attempt_time', 'successful']
    list_filter = ['successful', 'attempt_time']
    search_fields = ['email', 'ip_address']
    readonly_fields = ['attempt_time']
    ordering = ['-attempt_time']

@admin.register(PasswordReset)
class PasswordResetAdmin(admin.ModelAdmin):
    list_display = ['user', 'token', 'created_at', 'expires_at', 'is_used', 'ip_address']
    list_filter = ['is_used', 'created_at', 'expires_at']
    search_fields = ['user__email', 'token', 'ip_address']
    readonly_fields = ['token', 'temporary_password', 'created_at', 'expires_at']
    ordering = ['-created_at']

    def get_readonly_fields(self, request, obj=None):
        if obj:  # Editing existing object
            return self.readonly_fields + ['user', 'ip_address']
        return self.readonly_fields

