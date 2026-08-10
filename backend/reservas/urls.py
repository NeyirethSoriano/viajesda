from django.urls import path
from .views import urlpatterns as api_urlpatterns

urlpatterns = [
    *api_urlpatterns,
]
