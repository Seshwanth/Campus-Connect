from django.db import models
from django.conf import settings
from django.core.validators import MinValueValidator
from django.utils import timezone
from apps.clubs.models import Club
import uuid


class Event(models.Model):
    """Event model for club events and activities"""
    
    CATEGORY_CHOICES = [
        ('workshop', 'Workshop'),
        ('seminar', 'Seminar'),
        ('competition', 'Competition'),
        ('hackathon', 'Hackathon'),
        ('social', 'Social Event'),
        ('cultural', 'Cultural Event'),
        ('sports', 'Sports Event'),
        ('conference', 'Conference'),
        ('meetup', 'Meetup'),
        ('other', 'Other'),
    ]
    
    STATUS_CHOICES = [
        ('draft', 'Draft'),
        ('published', 'Published'),
        ('ongoing', 'Ongoing'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    ]
    
    title = models.CharField(
        max_length=200,
        help_text='Event title'
    )
    slug = models.SlugField(
        max_length=200,
        unique=True,
        help_text='URL-friendly event identifier'
    )
    description = models.TextField(
        help_text='Detailed event description'
    )
    category = models.CharField(
        max_length=20,
        choices=CATEGORY_CHOICES,
        help_text='Event category'
    )
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='draft',
        help_text='Event status'
    )
    club = models.ForeignKey(
        Club,
        on_delete=models.CASCADE,
        related_name='events',
        help_text='Organizing club'
    )
    organizer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='organized_events',
        help_text='Event organizer'
    )
    location = models.CharField(
        max_length=300,
        help_text='Event location/venue'
    )
    venue_details = models.TextField(
        blank=True,
        null=True,
        help_text='Additional venue information'
    )
    start_time = models.DateTimeField(
        help_text='Event start date and time'
    )
    end_time = models.DateTimeField(
        help_text='Event end date and time'
    )
    registration_start = models.DateTimeField(
        blank=True,
        null=True,
        help_text='Registration start date and time'
    )
    registration_end = models.DateTimeField(
        blank=True,
        null=True,
        help_text='Registration deadline'
    )
    max_participants = models.IntegerField(
        blank=True,
        null=True,
        validators=[MinValueValidator(1)],
        help_text='Maximum number of participants (leave blank for unlimited)'
    )
    banner = models.ImageField(
        upload_to='event_banners/',
        blank=True,
        null=True,
        help_text='Event banner image'
    )
    is_featured = models.BooleanField(
        default=False,
        help_text='Whether this event should be featured on homepage'
    )
    requires_approval = models.BooleanField(
        default=False,
        help_text='Whether registrations need admin approval'
    )
    event_link = models.URLField(
        blank=True,
        null=True,
        help_text='External event link (e.g., Zoom, Google Meet)'
    )
    tags = models.CharField(
        max_length=500,
        blank=True,
        null=True,
        help_text='Comma-separated tags'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-start_time']
        indexes = [
            models.Index(fields=['slug']),
            models.Index(fields=['category']),
            models.Index(fields=['status']),
            models.Index(fields=['start_time']),
            models.Index(fields=['club']),
        ]
    
    def __str__(self):
        return f"{self.title} - {self.club.name}"
    
    @property
    def is_registration_open(self):
        """Check if registration is currently open"""
        now = timezone.now()
        if self.registration_start and self.registration_end:
            return self.registration_start <= now <= self.registration_end
        elif self.registration_end:
            return now <= self.registration_end
        return now < self.start_time
    
    @property
    def is_upcoming(self):
        """Check if event is upcoming"""
        return self.start_time > timezone.now()
    
    @property
    def is_ongoing(self):
        """Check if event is currently ongoing"""
        now = timezone.now()
        return self.start_time <= now <= self.end_time
    
    @property
    def is_past(self):
        """Check if event has ended"""
        return self.end_time < timezone.now()
    
    @property
    def registered_count(self):
        """Get count of registered participants"""
        return self.registrations.filter(status='confirmed').count()
    
    @property
    def is_full(self):
        """Check if event has reached max capacity"""
        if self.max_participants:
            return self.registered_count >= self.max_participants
        return False
    
    @property
    def spots_remaining(self):
        """Get number of spots remaining"""
        if self.max_participants:
            return max(0, self.max_participants - self.registered_count)
        return None


class Registration(models.Model):
    """Event registration model"""
    
    STATUS_CHOICES = [
        ('pending', 'Pending Approval'),
        ('confirmed', 'Confirmed'),
        ('cancelled', 'Cancelled'),
        ('rejected', 'Rejected'),
    ]
    
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='event_registrations'
    )
    event = models.ForeignKey(
        Event,
        on_delete=models.CASCADE,
        related_name='registrations'
    )
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending',
        help_text='Registration status'
    )
    registered_at = models.DateTimeField(auto_now_add=True)
    checked_in = models.BooleanField(
        default=False,
        help_text='Whether user has checked in at the event'
    )
    check_in_time = models.DateTimeField(
        blank=True,
        null=True,
        help_text='Time of check-in'
    )
    check_in_code = models.UUIDField(
        default=uuid.uuid4,
        editable=False,
        unique=True,
        help_text='QR code for check-in'
    )
    notes = models.TextField(
        blank=True,
        null=True,
        help_text='Additional registration notes'
    )
    
    class Meta:
        unique_together = ('user', 'event')
        ordering = ['-registered_at']
        indexes = [
            models.Index(fields=['user', 'event']),
            models.Index(fields=['status']),
            models.Index(fields=['checked_in']),
        ]
    
    def __str__(self):
        return f"{self.user.username} - {self.event.title}"
    
    def check_in_user(self):
        """Mark user as checked in"""
        if not self.checked_in:
            self.checked_in = True
            self.check_in_time = timezone.now()
            self.save()


class EventFeedback(models.Model):
    """Event feedback and rating model"""
    
    event = models.ForeignKey(
        Event,
        on_delete=models.CASCADE,
        related_name='feedbacks'
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='event_feedbacks'
    )
    rating = models.IntegerField(
        validators=[MinValueValidator(1)],
        help_text='Rating from 1 to 5'
    )
    comment = models.TextField(
        blank=True,
        null=True,
        help_text='Feedback comment'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        unique_together = ('user', 'event')
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.user.username} - {self.event.title} ({self.rating}★)"
