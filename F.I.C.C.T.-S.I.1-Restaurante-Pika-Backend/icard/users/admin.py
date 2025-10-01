from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from users.models import User, LoginAttempt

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

