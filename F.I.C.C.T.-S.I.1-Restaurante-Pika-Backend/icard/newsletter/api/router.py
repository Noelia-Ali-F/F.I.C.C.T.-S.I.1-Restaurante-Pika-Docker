from django.urls import path
from newsletter.api.views import newsletter_subscribe, newsletter_confirm

urlpatterns = [
    path('subscribe/', newsletter_subscribe, name='newsletter_subscribe'),
    path('confirm/', newsletter_confirm, name='newsletter_confirm'),
]
