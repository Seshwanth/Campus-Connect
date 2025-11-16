from django.db import models
from django.conf import settings
from apps.clubs.models import Club
from apps.events.models import Event


class Notification(models.Model):
    """User notification model"""
    
    TYPE_CHOICES = [
        ('event_created', 'New Event Created'),
        ('event_reminder', 'Event Reminder'),
        ('event_updated', 'Event Updated'),
        ('event_cancelled', 'Event Cancelled'),
        ('registration_confirmed', 'Registration Confirmed'),
        ('registration_rejected', 'Registration Rejected'),
        ('club_announcement', 'Club Announcement'),
        ('club_joined', 'Joined Club'),
        ('club_role_updated', 'Club Role Updated'),
        ('system', 'System Notification'),
        ('other', 'Other'),
    ]
    
    recipient = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='notifications',
        help_text='Notification recipient'
    )
    notification_type = models.CharField(
        max_length=30,
        choices=TYPE_CHOICES,
        help_text='Type of notification'
    )
    title = models.CharField(
        max_length=200,
        help_text='Notification title'
    )
    message = models.TextField(
        help_text='Notification message'
    )
    
    # Optional related objects
    event = models.ForeignKey(
        Event,
        on_delete=models.CASCADE,
        blank=True,
        null=True,
        related_name='notifications',
        help_text='Related event'
    )
    club = models.ForeignKey(
        Club,
        on_delete=models.CASCADE,
        blank=True,
        null=True,
        related_name='notifications',
        help_text='Related club'
    )
    
    # Notification metadata
    is_read = models.BooleanField(
        default=False,
        help_text='Whether notification has been read'
    )
    read_at = models.DateTimeField(
        blank=True,
        null=True,
        help_text='Time when notification was read'
    )
    link = models.CharField(
        max_length=500,
        blank=True,
        null=True,
        help_text='Link to related resource'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['recipient', 'is_read']),
            models.Index(fields=['notification_type']),
            models.Index(fields=['created_at']),
        ]
    
    def __str__(self):
        return f"{self.recipient.username} - {self.title}"
    
    def mark_as_read(self):
        """Mark notification as read"""
        if not self.is_read:
            from django.utils import timezone
            self.is_read = True
            self.read_at = timezone.now()
            self.save()


class NotificationPreference(models.Model):
    """User notification preference model"""
    
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='notification_preferences'
    )
    
    # Email notifications
    email_event_created = models.BooleanField(
        default=True,
        help_text='Email when new event is created by followed clubs'
    )
    email_event_reminder = models.BooleanField(
        default=True,
        help_text='Email reminders for registered events'
    )
    email_event_updates = models.BooleanField(
        default=True,
        help_text='Email when registered events are updated'
    )
    email_club_announcements = models.BooleanField(
        default=True,
        help_text='Email for club announcements'
    )
    email_registration_status = models.BooleanField(
        default=True,
        help_text='Email for registration confirmations/rejections'
    )
    
    # In-app notifications
    inapp_event_created = models.BooleanField(default=True)
    inapp_event_reminder = models.BooleanField(default=True)
    inapp_event_updates = models.BooleanField(default=True)
    inapp_club_announcements = models.BooleanField(default=True)
    inapp_registration_status = models.BooleanField(default=True)
    
    # General preferences
    reminder_hours_before = models.IntegerField(
        default=24,
        help_text='Hours before event to send reminder'
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name_plural = 'Notification preferences'
    
    def __str__(self):
        return f"{self.user.username}'s notification preferences"
