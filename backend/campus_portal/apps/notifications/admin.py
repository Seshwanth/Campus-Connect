from django.contrib import admin
from .models import Notification, NotificationPreference


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    """Admin configuration for Notification model"""
    
    list_display = [
        'recipient', 'notification_type', 'title', 
        'is_read', 'created_at'
    ]
    list_filter = ['notification_type', 'is_read', 'created_at']
    search_fields = ['recipient__username', 'title', 'message']
    ordering = ['-created_at']
    date_hierarchy = 'created_at'
    
    fieldsets = (
        ('Notification Info', {
            'fields': (
                'recipient', 'notification_type', 'title', 'message'
            )
        }),
        ('Related Objects', {
            'fields': ('event', 'club', 'link'),
            'classes': ('collapse',)
        }),
        ('Status', {
            'fields': ('is_read', 'read_at')
        }),
        ('Timestamps', {
            'fields': ('created_at',),
            'classes': ('collapse',)
        }),
    )
    
    readonly_fields = ['created_at', 'read_at']
    
    actions = ['mark_as_read', 'mark_as_unread']
    
    def mark_as_read(self, request, queryset):
        """Bulk mark notifications as read"""
        from django.utils import timezone
        count = queryset.update(is_read=True, read_at=timezone.now())
        self.message_user(request, f'{count} notification(s) marked as read')
    mark_as_read.short_description = 'Mark selected as read'
    
    def mark_as_unread(self, request, queryset):
        """Bulk mark notifications as unread"""
        count = queryset.update(is_read=False, read_at=None)
        self.message_user(request, f'{count} notification(s) marked as unread')
    mark_as_unread.short_description = 'Mark selected as unread'


@admin.register(NotificationPreference)
class NotificationPreferenceAdmin(admin.ModelAdmin):
    """Admin configuration for Notification Preferences"""
    
    list_display = [
        'user', 'email_event_created', 'email_event_reminder',
        'inapp_event_created', 'reminder_hours_before'
    ]
    search_fields = ['user__username']
    ordering = ['user']
    
    fieldsets = (
        ('User', {
            'fields': ('user',)
        }),
        ('Email Notifications', {
            'fields': (
                'email_event_created', 'email_event_reminder',
                'email_event_updates', 'email_club_announcements',
                'email_registration_status'
            )
        }),
        ('In-App Notifications', {
            'fields': (
                'inapp_event_created', 'inapp_event_reminder',
                'inapp_event_updates', 'inapp_club_announcements',
                'inapp_registration_status'
            )
        }),
        ('General Settings', {
            'fields': ('reminder_hours_before',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    readonly_fields = ['created_at', 'updated_at']

