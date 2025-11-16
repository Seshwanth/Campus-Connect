from django.test import TestCase
from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework.test import APITestCase, APIClient
from rest_framework import status
from apps.clubs.models import Club
from .models import ClubAdminRequest
import uuid

User = get_user_model()


class UserModelTests(TestCase):
    """Test cases for User model"""

    def setUp(self):
        self.user_data = {
            'username': 'testuser',
            'email': 'test@example.com',
            'college_email': 'test@vitstudent.ac.in',
            'registration_number': '21BCE1234',
            'first_name': 'Test',
            'last_name': 'User',
            'password': 'testpass123'
        }

    def test_create_user(self):
        """Test creating a regular user"""
        user = User.objects.create_user(**self.user_data)
        self.assertEqual(user.username, 'testuser')
        self.assertEqual(user.email, 'test@example.com')
        self.assertEqual(user.college_email, 'test@vitstudent.ac.in')
        self.assertEqual(user.registration_number, '21BCE1234')
        self.assertEqual(user.role, 'student')
        self.assertFalse(user.is_verified)
        self.assertFalse(user.is_approved)
        self.assertTrue(user.check_password('testpass123'))

    def test_user_full_name(self):
        """Test user full_name property"""
        user = User.objects.create_user(**self.user_data)
        self.assertEqual(user.full_name, 'Test User')

    def test_user_is_club_admin_property(self):
        """Test is_club_admin property"""
        user = User.objects.create_user(**self.user_data)
        self.assertFalse(user.is_club_admin)
        
        user.role = 'club_admin'
        user.save()
        self.assertTrue(user.is_club_admin)

    def test_user_str_representation(self):
        """Test user string representation"""
        user = User.objects.create_user(**self.user_data)
        self.assertEqual(str(user), 'testuser (Student)')


class UserRegistrationTests(APITestCase):
    """Test cases for user registration"""

    def setUp(self):
        self.client = APIClient()
        self.register_url = reverse('users:user-list')

    def test_register_student_success(self):
        """Test successful student registration"""
        data = {
            'username': 'newstudent',
            'email': 'student@example.com',
            'college_email': 'student@vitstudent.ac.in',
            'registration_number': '21BCE5678',
            'password': 'securepass123',
            'password_confirm': 'securepass123',
            'first_name': 'New',
            'last_name': 'Student',
            'role': 'student'
        }
        response = self.client.post(self.register_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(User.objects.count(), 1)
        user = User.objects.get(username='newstudent')
        self.assertEqual(user.role, 'student')
        self.assertEqual(user.registration_number, '21BCE5678')

    def test_register_with_invalid_vit_email(self):
        """Test registration with non-VIT email fails"""
        data = {
            'username': 'newstudent',
            'email': 'student@example.com',
            'college_email': 'student@gmail.com',  # Invalid domain
            'registration_number': '21BCE5678',
            'password': 'securepass123',
            'password_confirm': 'securepass123',
            'first_name': 'New',
            'last_name': 'Student',
            'role': 'student'
        }
        response = self.client.post(self.register_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('college_email', response.data)

    def test_register_without_registration_number(self):
        """Test registration without registration number fails"""
        data = {
            'username': 'newstudent',
            'email': 'student@example.com',
            'college_email': 'student@vitstudent.ac.in',
            'password': 'securepass123',
            'password_confirm': 'securepass123',
            'first_name': 'New',
            'last_name': 'Student',
            'role': 'student'
        }
        response = self.client.post(self.register_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('registration_number', response.data)

    def test_register_password_mismatch(self):
        """Test registration with password mismatch fails"""
        data = {
            'username': 'newstudent',
            'email': 'student@example.com',
            'college_email': 'student@vitstudent.ac.in',
            'registration_number': '21BCE5678',
            'password': 'securepass123',
            'password_confirm': 'differentpass',
            'first_name': 'New',
            'last_name': 'Student',
            'role': 'student'
        }
        response = self.client.post(self.register_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_register_duplicate_email(self):
        """Test registration with duplicate college_email fails"""
        User.objects.create_user(
            username='existing',
            email='test@example.com',
            college_email='existing@vitstudent.ac.in',
            registration_number='21BCE0001',
            password='pass123'
        )
        data = {
            'username': 'newuser',
            'email': 'newemail@example.com',
            'college_email': 'existing@vitstudent.ac.in',  # Duplicate college_email
            'registration_number': '21BCE0002',
            'password': 'securepass123',
            'password_confirm': 'securepass123',
            'first_name': 'New',
            'last_name': 'User',
            'role': 'student'
        }
        response = self.client.post(self.register_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)


class UserAuthenticationTests(APITestCase):
    """Test cases for user authentication"""

    def setUp(self):
        self.client = APIClient()
        self.login_url = reverse('token_obtain_pair')  # JWT token endpoint
        self.user = User.objects.create_user(
            username='testuser',
            email='test@example.com',
            college_email='test@vitstudent.ac.in',
            registration_number='21BCE1234',
            password='testpass123'
        )

    def test_login_success(self):
        """Test successful login"""
        data = {
            'username': 'testuser',
            'password': 'testpass123'
        }
        response = self.client.post(self.login_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)

    def test_login_wrong_password(self):
        """Test login with wrong password fails"""
        data = {
            'username': 'testuser',
            'password': 'wrongpassword'
        }
        response = self.client.post(self.login_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_login_nonexistent_user(self):
        """Test login with non-existent user fails"""
        data = {
            'username': 'nonexistent',
            'password': 'testpass123'
        }
        response = self.client.post(self.login_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)


class ClubAdminRequestTests(APITestCase):
    """Test cases for club admin requests"""

    def setUp(self):
        self.client = APIClient()
        
        # Create a student user
        self.student = User.objects.create_user(
            username='student',
            email='student@example.com',
            college_email='student@vitstudent.ac.in',
            registration_number='21BCE1111',
            password='pass123',
            role='student'
        )
        
        # Create a super admin
        self.super_admin = User.objects.create_user(
            username='superadmin',
            email='admin@example.com',
            college_email='admin@vitstudent.ac.in',
            registration_number='19BCE0001',
            password='adminpass123',
            role='super_admin',
            is_staff=True,
            is_superuser=True
        )
        
        # Create a club
        self.club = Club.objects.create(
            name='Test Club',
            slug='test-club',            description='Test Description',
            category='technical',
            email='testclub@vit.ac.in',
            admin=self.super_admin
        )

    def test_create_club_admin_request(self):
        """Test creating a club admin request"""
        self.client.force_authenticate(user=self.student)
        url = reverse('clubadminrequest-list')
        data = {
            'club': self.club.id,
            'requested_role': 'president'
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(ClubAdminRequest.objects.count(), 1)
        request = ClubAdminRequest.objects.first()
        self.assertEqual(request.user, self.student)
        self.assertEqual(request.club, self.club)
        self.assertEqual(request.requested_role, 'president')
        self.assertEqual(request.status, 'pending')

    def test_create_duplicate_request_fails(self):
        """Test creating duplicate request for same club fails"""
        self.client.force_authenticate(user=self.student)
        url = reverse('clubadminrequest-list')
        data = {
            'club': self.club.id,
            'requested_role': 'president'
        }
        # Create first request
        self.client.post(url, data, format='json')
        # Try to create duplicate
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_verify_club_admin_request(self):
        """Test email verification of club admin request"""
        request = ClubAdminRequest.objects.create(
            user=self.student,
            club=self.club,
            requested_role='vice_president',
            status='pending',
            verification_token=str(uuid.uuid4())
        )
        url = reverse('clubadminrequest-verify', kwargs={'token': request.verification_token})
        response = self.client.post(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        request.refresh_from_db()
        self.assertEqual(request.status, 'verified')

    def test_approve_club_admin_request(self):
        """Test super admin approving club admin request"""
        request = ClubAdminRequest.objects.create(
            user=self.student,
            club=self.club,
            requested_role='coordinator',
            status='verified',
            verification_token=str(uuid.uuid4())
        )
        self.client.force_authenticate(user=self.super_admin)
        url = reverse('clubadminrequest-approve', kwargs={'pk': request.id})
        response = self.client.post(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
        # Check request is approved
        request.refresh_from_db()
        self.assertEqual(request.status, 'approved')
        
        # Check user is promoted to club_admin
        self.student.refresh_from_db()
        self.assertEqual(self.student.role, 'club_admin')
        self.assertTrue(self.student.is_approved)
        
        # Check membership created with correct role
        from apps.clubs.models import Membership
        membership = Membership.objects.get(user=self.student, club=self.club)
        self.assertEqual(membership.role, 'coordinator')
        self.assertTrue(membership.is_active)

    def test_reject_club_admin_request(self):
        """Test super admin rejecting club admin request"""
        request = ClubAdminRequest.objects.create(
            user=self.student,
            club=self.club,
            requested_role='president',
            status='verified',
            verification_token=str(uuid.uuid4())
        )
        self.client.force_authenticate(user=self.super_admin)
        url = reverse('clubadminrequest-reject', kwargs={'pk': request.id})
        data = {'reason': 'Not qualified'}
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
        request.refresh_from_db()
        self.assertEqual(request.status, 'rejected')
        self.assertEqual(request.rejection_reason, 'Not qualified')

    def test_non_super_admin_cannot_approve(self):
        """Test that non-super admin cannot approve requests"""
        request = ClubAdminRequest.objects.create(
            user=self.student,
            club=self.club,
            requested_role='president',
            status='verified',
            verification_token=str(uuid.uuid4())
        )
        # Create another regular user
        regular_user = User.objects.create_user(
            username='regular',
            email='regular@example.com',
            college_email='regular@vitstudent.ac.in',
            registration_number='21BCE2222',
            password='pass123',
            role='student'
        )
        self.client.force_authenticate(user=regular_user)
        url = reverse('clubadminrequest-approve', kwargs={'pk': request.id})
        response = self.client.post(url)
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
