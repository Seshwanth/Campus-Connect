from rest_framework import serializers
from .models import Notification, NotificationPreference


class NotificationSerializer(serializers.ModelSerializer):
    """Serializer for Notification model"""
    
    event_title = serializers.CharField(source='event.title', read_only=True, allow_null=True)
    club_name = serializers.CharField(source='club.name', read_only=True, allow_null=True)
    
    class Meta:
        model = Notification
        fields = [
            'id', 'recipient', 'notification_type', 'title', 'message',
            'event', 'event_title', 'club', 'club_name', 'is_read',
            'read_at', 'link', 'created_at'
        ]
        read_only_fields = ['id', 'recipient', 'read_at', 'created_at']


class NotificationCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating notifications (admin use)"""
    
    class Meta:
        model = Notification
        fields = [
            'recipient', 'notification_type', 'title', 'message',
            'event', 'club', 'link'
        ]


class NotificationPreferenceSerializer(serializers.ModelSerializer):
    """Serializer for Notification Preferences"""
    
    class Meta:
        model = NotificationPreference
        fields = [
            'id', 'user', 'email_event_created', 'email_event_reminder',
            'email_event_updates', 'email_club_announcements',
            'email_registration_status', 'inapp_event_created',
            'inapp_event_reminder', 'inapp_event_updates',
            'inapp_club_announcements', 'inapp_registration_status',
            'reminder_hours_before', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'user', 'created_at', 'updated_at']


class MarkAsReadSerializer(serializers.Serializer):
    """Serializer for marking notifications as read"""
    
    notification_ids = serializers.ListField(
        child=serializers.IntegerField(),
        required=False,
        help_text="List of notification IDs to mark as read. If not provided, marks all as read."
    )
