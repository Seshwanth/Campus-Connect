from django.db import models
from django.conf import settings
from django.core.validators import MinLengthValidator


class Club(models.Model):
    """Student club/organization model"""
    
    CATEGORY_CHOICES = [
        ('technical', 'Technical'),
        ('cultural', 'Cultural'),
        ('sports', 'Sports'),
        ('social', 'Social Service'),
        ('academic', 'Academic'),
        ('arts', 'Arts & Creativity'),
        ('other', 'Other'),
    ]
    
    name = models.CharField(
        max_length=200,
        unique=True,
        validators=[MinLengthValidator(3)],
        help_text='Club name'
    )
    slug = models.SlugField(
        max_length=200,
        unique=True,
        help_text='URL-friendly club identifier'
    )
    description = models.TextField(
        help_text='Detailed club description'
    )
    category = models.CharField(
        max_length=20,
        choices=CATEGORY_CHOICES,
        default='other',
        help_text='Club category'
    )
    logo = models.ImageField(
        upload_to='club_logos/',
        blank=True,
        null=True,
        help_text='Club logo image'
    )
    cover_image = models.ImageField(
        upload_to='club_covers/',
        blank=True,
        null=True,
        help_text='Club cover image'
    )
    admin = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='administered_clubs',
        help_text='Club administrator'
    )
    members = models.ManyToManyField(
        settings.AUTH_USER_MODEL,
        through='Membership',
        related_name='joined_clubs',
        help_text='Club members'
    )
    email = models.EmailField(
        blank=True,
        null=True,
        help_text='Club contact email'
    )
    website = models.URLField(
        blank=True,
        null=True,
        help_text='Club website URL'
    )
    is_active = models.BooleanField(
        default=True,
        help_text='Whether the club is currently active'
    )
    founded_date = models.DateField(
        blank=True,
        null=True,
        help_text='Club founding date'
    )
    # Registration period fields
    registration_open = models.BooleanField(
        default=True,
        help_text='Whether the club is accepting new member applications'
    )
    registration_start_date = models.DateTimeField(
        blank=True,
        null=True,
        help_text='Start date for accepting applications'
    )
    registration_end_date = models.DateTimeField(
        blank=True,
        null=True,
        help_text='End date for accepting applications'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['name']
        indexes = [
            models.Index(fields=['slug']),
            models.Index(fields=['category']),
            models.Index(fields=['is_active']),
        ]
    
    def __str__(self):
        return self.name
    
    @property
    def member_count(self):
        return self.members.count()
    
    @property
    def upcoming_events_count(self):
        from django.utils import timezone
        return self.events.filter(start_time__gte=timezone.now()).count()
    
    @property
    def is_registration_open(self):
        """Check if registration is currently open based on dates"""
        from django.utils import timezone
        
        if not self.registration_open:
            return False
        
        now = timezone.now()
        
        # If no dates are set, registration is open
        if not self.registration_start_date and not self.registration_end_date:
            return True
        
        # Check if current time is within the registration period
        if self.registration_start_date and now < self.registration_start_date:
            return False
        
        if self.registration_end_date and now > self.registration_end_date:
            return False
        
        return True


class Membership(models.Model):
    """Club membership relationship model"""
    
    ROLE_CHOICES = [
        ('member', 'Member'),
        ('coordinator', 'Coordinator'),
        ('vice_president', 'Vice President'),
        ('president', 'President'),
    ]
    
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='memberships'
    )
    club = models.ForeignKey(
        Club,
        on_delete=models.CASCADE,
        related_name='memberships'
    )
    role = models.CharField(
        max_length=20,
        choices=ROLE_CHOICES,
        default='member',
        help_text='Member role in the club'
    )
    joined_at = models.DateTimeField(auto_now_add=True)
    is_active = models.BooleanField(
        default=True,
        help_text='Whether the membership is currently active'
    )
    
    class Meta:
        unique_together = ('user', 'club')
        ordering = ['-joined_at']
        indexes = [
            models.Index(fields=['user', 'club']),
            models.Index(fields=['is_active']),
        ]
    
    def __str__(self):
        return f"{self.user.username} - {self.club.name} ({self.get_role_display()})"


class MembershipApplication(models.Model):
    """Model for club membership applications that require approval"""
    
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
    ]
    
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='membership_applications'
    )
    club = models.ForeignKey(
        Club,
        on_delete=models.CASCADE,
        related_name='membership_applications'
    )
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending',
        help_text='Application status'
    )
    message = models.TextField(
        blank=True,
        help_text='Application message from the student'
    )
    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='reviewed_applications'
    )
    reviewed_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text='When the application was reviewed'
    )
    rejection_reason = models.TextField(
        blank=True,
        help_text='Reason for rejection (if applicable)'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        unique_together = ('user', 'club')
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['club', 'status']),
            models.Index(fields=['user', 'status']),
        ]
    
    def __str__(self):
        return f"{self.user.username} -> {self.club.name} ({self.get_status_display()})"


class ClubAnnouncement(models.Model):
    """Club announcements model"""
    
    club = models.ForeignKey(
        Club,
        on_delete=models.CASCADE,
        related_name='announcements'
    )
    title = models.CharField(max_length=200)
    content = models.TextField()
    posted_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='club_announcements'
    )
    is_pinned = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-is_pinned', '-created_at']
    
    def __str__(self):
        return f"{self.club.name} - {self.title}"
