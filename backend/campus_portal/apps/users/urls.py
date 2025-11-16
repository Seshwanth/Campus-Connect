from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

app_name = 'users'

router = DefaultRouter()
# Register more specific routes first to avoid conflicts
router.register(r'club-admin-requests', views.ClubAdminRequestViewSet, basename='club-admin-request')
router.register(r'users', views.UserViewSet, basename='user')

urlpatterns = [
    path('', include(router.urls)),
]
