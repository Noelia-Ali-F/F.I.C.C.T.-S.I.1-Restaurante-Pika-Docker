from rest_framework import serializers
from newsletter.models import Newsletter

class NewsletterSubscribeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Newsletter
        fields = ['email', 'name']
    
    def validate_email(self, value):
        if Newsletter.objects.filter(email=value, is_active=True).exists():
            raise serializers.ValidationError("Este email ya está suscrito a nuestro newsletter.")
        return value

class NewsletterConfirmSerializer(serializers.Serializer):
    token = serializers.UUIDField()

class NewsletterSerializer(serializers.ModelSerializer):
    class Meta:
        model = Newsletter
        fields = ['id', 'email', 'name', 'is_confirmed', 'created_at', 'provider']
        read_only_fields = ['id', 'created_at']
