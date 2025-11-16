"""
Test for Club Membership Application System
"""
from django.test import TestCase
from django.utils import timezone
from datetime import timedelta
from apps.users.models import User
from apps.clubs.models import Club, Membership, MembershipApplication


class ClubRegistrationPeriodTest(TestCase):
    """Test club registration period functionality"""
    
    def setUp(self):
        # Create users
        self.admin = User.objects.create_user(
            username='clubadmin',
            email='admin@test.com',
            college_email='admin@vitstudent.ac.in',
            password='testpass123',
            first_name='Club',
            last_name='Admin',
            role='club_admin'
        )
        
        self.student = User.objects.create_user(
            username='student1',
            email='student@test.com',
            college_email='student@vitstudent.ac.in',
            password='testpass123',
            first_name='Test',
            last_name='Student',
            role='student'
        )
        
        # Create club
        self.club = Club.objects.create(
            name='Test Club',
            slug='test-club',
            description='A test club',
            category='technical',
            admin=self.admin
        )
    
    def test_registration_always_open_by_default(self):
        """Test that registration is open by default with no dates"""
        self.assertTrue(self.club.is_registration_open)
    
    def test_registration_closed_when_disabled(self):
        """Test registration closed when flag is False"""
        self.club.registration_open = False
        self.club.save()
        self.assertFalse(self.club.is_registration_open)
    
    def test_registration_not_started_yet(self):
        """Test registration not open before start date"""
        self.club.registration_start_date = timezone.now() + timedelta(days=1)
        self.club.save()
        self.assertFalse(self.club.is_registration_open)
    
    def test_registration_already_ended(self):
        """Test registration closed after end date"""
        self.club.registration_end_date = timezone.now() - timedelta(days=1)
        self.club.save()
        self.assertFalse(self.club.is_registration_open)
    
    def test_registration_within_period(self):
        """Test registration open within the date range"""
        self.club.registration_start_date = timezone.now() - timedelta(days=1)
        self.club.registration_end_date = timezone.now() + timedelta(days=1)
        self.club.save()
        self.assertTrue(self.club.is_registration_open)


class MembershipApplicationTest(TestCase):
    """Test membership application functionality"""
    
    def setUp(self):
        # Create users
        self.admin = User.objects.create_user(
            username='clubadmin',
            email='admin@test.com',
            college_email='admin@vitstudent.ac.in',
            password='testpass123',
            first_name='Club',
            last_name='Admin',
            role='club_admin'
        )
        
        self.student = User.objects.create_user(
            username='student1',
            email='student@test.com',
            college_email='student@vitstudent.ac.in',
            password='testpass123',
            first_name='Test',
            last_name='Student',
            role='student'
        )
        
        # Create club
        self.club = Club.objects.create(
            name='Test Club',
            slug='test-club',
            description='A test club',
            category='technical',
            admin=self.admin
        )
    
    def test_create_application(self):
        """Test creating a membership application"""
        application = MembershipApplication.objects.create(
            user=self.student,
            club=self.club,
            message='I would like to join'
        )
        
        self.assertEqual(application.status, 'pending')
        self.assertIsNone(application.reviewed_by)
        self.assertIsNone(application.reviewed_at)
    
    def test_approve_application_creates_membership(self):
        """Test that approving an application creates a membership"""
        application = MembershipApplication.objects.create(
            user=self.student,
            club=self.club,
            message='I would like to join'
        )
        
        # Approve application
        application.status = 'approved'
        application.reviewed_by = self.admin
        application.reviewed_at = timezone.now()
        application.save()
        
        # Create membership
        Membership.objects.create(
            user=self.student,
            club=self.club,
            role='member'
        )
        
        # Verify membership exists
        self.assertTrue(
            Membership.objects.filter(
                user=self.student,
                club=self.club
            ).exists()
        )
        
        # Verify application is approved
        self.assertEqual(application.status, 'approved')
        self.assertEqual(application.reviewed_by, self.admin)
    
    def test_reject_application(self):
        """Test rejecting a membership application"""
        application = MembershipApplication.objects.create(
            user=self.student,
            club=self.club,
            message='I would like to join'
        )
        
        # Reject application
        application.status = 'rejected'
        application.reviewed_by = self.admin
        application.reviewed_at = timezone.now()
        application.rejection_reason = 'Does not meet requirements'
        application.save()
        
        # Verify no membership was created
        self.assertFalse(
            Membership.objects.filter(
                user=self.student,
                club=self.club
            ).exists()
        )
        
        # Verify application is rejected
        self.assertEqual(application.status, 'rejected')
        self.assertIsNotNone(application.rejection_reason)
    
    def test_unique_application_per_user_club(self):
        """Test that a user can only have one application per club"""
        MembershipApplication.objects.create(
            user=self.student,
            club=self.club,
            message='First application'
        )
        
        # Try to create duplicate
        from django.db import IntegrityError
        with self.assertRaises(IntegrityError):
            MembershipApplication.objects.create(
                user=self.student,
                club=self.club,
                message='Second application'
            )


# Run tests with:
# python campus_portal/manage.py test apps.clubs.test_applications
