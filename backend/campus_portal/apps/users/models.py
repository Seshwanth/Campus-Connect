from django.contrib.auth.models import AbstractUser
from django.db import models
from django.conf import settings
import uuid


class User(AbstractUser):
    """Extended User model with role-based access and profile information"""
    
    ROLE_CHOICES = [
        ('student', 'Student'),
        ('club_admin', 'Club Admin'),
        ('super_admin', 'Super Admin'),
    ]
    
    role = models.CharField(
        max_length=20,
        choices=ROLE_CHOICES,
        default='student',
        help_text='User role in the system'
    )
    college_email = models.EmailField(
        unique=True,
        help_text='Official college email address'
    )
    registration_number = models.CharField(
        max_length=20,
        blank=True,
        null=True,
        help_text='Student registration number'
    )
    is_verified = models.BooleanField(
        default=False,
        help_text='Email verification status'
    )
    verification_token = models.CharField(
        max_length=100,
        blank=True,
        null=True,
        help_text='Email verification token'
    )
    is_approved = models.BooleanField(
        default=False,
        help_text='Admin approval status for club_admin role'
    )
    phone = models.CharField(
        max_length=15,
        blank=True,
        null=True,
        help_text='Contact phone number'
    )
    bio = models.TextField(
        blank=True,
        null=True,
        help_text='User biography'
    )
    profile_picture = models.ImageField(
        upload_to='profiles/',
        blank=True,
        null=True,
        help_text='Profile picture'
    )
    date_of_birth = models.DateField(
        blank=True,
        null=True,
        help_text='Date of birth'
    )
    department = models.CharField(
        max_length=100,
        blank=True,
        null=True,
        help_text='Academic department'
    )
    year_of_study = models.IntegerField(
        blank=True,
        null=True,
        help_text='Current year of study'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['college_email']),
            models.Index(fields=['role']),
        ]
    
    def __str__(self):
        return f"{self.username} ({self.get_role_display()})"
    
    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}".strip() or self.username
    
    @property
    def is_club_admin(self):
        return self.role in ['club_admin', 'super_admin']


class ClubAdminRequest(models.Model):
    """Model to track club admin verification and approval"""
    
    STATUS_CHOICES = [
        ('pending', 'Pending Email Verification'),
        ('verified', 'Email Verified - Awaiting Admin Approval'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
    ]
    
    ROLE_CHOICES = [
        ('coordinator', 'Coordinator'),
        ('vice_president', 'Vice President'),
        ('president', 'President'),
    ]
    
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='club_admin_requests'
    )
    club = models.ForeignKey(
        'clubs.Club',
        on_delete=models.CASCADE,
        related_name='admin_requests'
    )
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending',
        help_text='Current status of the club admin request'
    )
    requested_role = models.CharField(
        max_length=20,
        choices=ROLE_CHOICES,
        default='coordinator',
        help_text='Role requested by the user in the club'
    )
    verification_token = models.CharField(
        max_length=100,
        unique=True,
        help_text='Token for email verification'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    # Approval/Rejection fields
    approved_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='approved_club_admin_requests',
        help_text='Super admin who approved/rejected this request'
    )
    approved_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text='When the request was approved/rejected'
    )
    rejection_reason = models.TextField(
        blank=True,
        null=True,
        default='',
        help_text='Reason for rejection (if rejected)'
    )

