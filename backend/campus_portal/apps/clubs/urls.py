from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

app_name = 'clubs'

router = DefaultRouter()
router.register(r'clubs', views.ClubViewSet, basename='club')
router.register(r'memberships', views.MembershipViewSet, basename='membership')
router.register(r'announcements', views.ClubAnnouncementViewSet, basename='announcement')
router.register(r'my-applications', views.MembershipApplicationViewSet, basename='my-application')

urlpatterns = [
    path('', include(router.urls)),
]
