from django.test import TestCase
from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework.test import APITestCase, APIClient
from rest_framework import status
from .models import Club, Membership, ClubAnnouncement

User = get_user_model()


class ClubModelTests(TestCase):
    """Test cases for Club model"""

    def setUp(self):
        self.admin_user = User.objects.create_user(
            username='clubadmin',
            email='admin@example.com',
            college_email='admin@vitstudent.ac.in',
            registration_number='21BCE1234',
            password='pass123',
            role='club_admin',
            is_approved=True
        )
        
    def test_create_club(self):
        """Test creating a club"""
        club = Club.objects.create(
            name='Test Club',
            slug='test-club',
            description='Test Description',
            category='technical',
            email='test@vit.ac.in',
            admin=self.admin_user
        )
        self.assertEqual(club.name, 'Test Club')
        self.assertEqual(club.admin, self.admin_user)
        self.assertTrue(club.is_active)

    def test_club_str_representation(self):
        """Test club string representation"""
        club = Club.objects.create(
            name='Test Club',
            slug='test-club',
            description='Test',
            category='technical',
            email='test@vit.ac.in',
            admin=self.admin_user
        )
        self.assertEqual(str(club), 'Test Club')

    def test_club_member_count(self):
        """Test club member count property"""
        club = Club.objects.create(
            name='Test Club',
            slug='test-club',
            description='Test',
            category='technical',
            email='test@vit.ac.in',
            admin=self.admin_user
        )
        # Add members
        user1 = User.objects.create_user(
            username='user1',
            email='user1@example.com',
            college_email='user1@vitstudent.ac.in',
            registration_number='21BCE0001',
            password='pass123'
        )
        user2 = User.objects.create_user(
            username='user2',
            email='user2@example.com',
            college_email='user2@vitstudent.ac.in',
            registration_number='21BCE0002',
            password='pass123'
        )
        Membership.objects.create(user=user1, club=club, role='member')
        Membership.objects.create(user=user2, club=club, role='member')
        
        self.assertEqual(club.member_count, 2)


class ClubAPITests(APITestCase):
    """Test cases for Club API endpoints"""

    def setUp(self):
        self.client = APIClient()
        
        # Create users
        self.admin_user = User.objects.create_user(
            username='clubadmin',
            email='admin@example.com',
            college_email='admin@vitstudent.ac.in',
            registration_number='21BCE1234',
            password='pass123',
            role='club_admin',
            is_approved=True
        )
        
        self.super_admin = User.objects.create_user(
            username='superadmin',
            email='superadmin@example.com',
            college_email='superadmin@vitstudent.ac.in',
            registration_number='19BCE0001',
            password='adminpass123',
            role='super_admin',
            is_staff=True
        )
        
        self.student = User.objects.create_user(
            username='student',
            email='student@example.com',
            college_email='student@vitstudent.ac.in',
            registration_number='21BCE5678',
            password='pass123',
            role='student'
        )
        
        # Create a club
        self.club = Club.objects.create(
            name='Test Club',
            slug='test-club',
            description='Test Description',
            category='technical',
            email='test@vit.ac.in',
            admin=self.admin_user
        )

    def test_list_clubs(self):
        """Test listing all clubs"""
        url = reverse('clubs:club-list')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data.get("results", response.data)), 1)

    def test_retrieve_club(self):
        """Test retrieving a single club"""
        url = reverse('clubs:club-detail', kwargs={'pk': self.club.id})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['name'], 'Test Club')

    def test_create_club_as_super_admin(self):
        """Test creating club as super admin"""
        self.client.force_authenticate(user=self.super_admin)
        url = reverse('clubs:club-list')
        data = {
            'name': 'New Club',
            'slug': 'new-club',
            'description': 'New Description',
            'category': 'cultural',
            'email': 'newclub@vit.ac.in',
            'admin': self.admin_user.id
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Club.objects.count(), 2)

    def test_update_club_as_admin(self):
        """Test updating club as club admin"""
        self.client.force_authenticate(user=self.admin_user)
        url = reverse('clubs:club-detail', kwargs={'pk': self.club.id})
        data = {
            'name': 'Updated Club',
            'slug': 'updated-club',
            'description': 'Updated Description',
            'category': 'technical',
            'email': 'updated@vit.ac.in',
            'admin': self.admin_user.id
        }
        response = self.client.put(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.club.refresh_from_db()
        self.assertEqual(self.club.name, 'Updated Club')

    def test_student_cannot_update_club(self):
        """Test that student cannot update club"""
        self.client.force_authenticate(user=self.student)
        url = reverse('clubs:club-detail', kwargs={'pk': self.club.id})
        data = {
            'name': 'Hacked Club',
            'slug': 'hacked-club',
            'description': 'Hacked',
            'category': 'technical',
            'email': 'hacked@vit.ac.in',
            'admin': self.student.id
        }
        response = self.client.put(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)


class MembershipTests(APITestCase):
    """Test cases for Club Membership"""

    def setUp(self):
        self.client = APIClient()
        
        self.admin_user = User.objects.create_user(
            username='clubadmin',
            email='admin@example.com',
            college_email='admin@vitstudent.ac.in',
            registration_number='21BCE1234',
            password='pass123',
            role='club_admin',
            is_approved=True
        )
        
        self.student = User.objects.create_user(
            username='student',
            email='student@example.com',
            college_email='student@vitstudent.ac.in',
            registration_number='21BCE5678',
            password='pass123',
            role='student'
        )
        
        self.club = Club.objects.create(
            name='Test Club',
            slug='test-club',
            description='Test',
            category='technical',
            email='test@vit.ac.in',
            admin=self.admin_user
        )

    def test_create_membership(self):
        """Test creating a membership"""
        membership = Membership.objects.create(
            user=self.student,
            club=self.club,
            role='member'
        )
        self.assertEqual(membership.user, self.student)
        self.assertEqual(membership.club, self.club)
        self.assertEqual(membership.role, 'member')
        self.assertTrue(membership.is_active)

    def test_membership_str_representation(self):
        """Test membership string representation"""
        membership = Membership.objects.create(
            user=self.student,
            club=self.club,
            role='president'
        )
        expected = f"{self.student.username} - {self.club.name} (President)"
        self.assertEqual(str(membership), expected)

    def test_unique_membership_constraint(self):
        """Test that user cannot have duplicate membership in same club"""
        Membership.objects.create(
            user=self.student,
            club=self.club,
            role='member'
        )
        with self.assertRaises(Exception):
            Membership.objects.create(
                user=self.student,
                club=self.club,
                role='coordinator'
            )

    def test_join_club(self):
        """Test student joining a club"""
        self.client.force_authenticate(user=self.student)
        url = reverse('clubs:club-join', kwargs={'pk': self.club.id})
        response = self.client.post(url)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(
            Membership.objects.filter(
                user=self.student,
                club=self.club
            ).exists()
        )

    def test_leave_club(self):
        """Test student leaving a club"""
        Membership.objects.create(
            user=self.student,
            club=self.club,
            role='member'
        )
        self.client.force_authenticate(user=self.student)
        url = reverse('clubs:club-leave', kwargs={'pk': self.club.id})
        response = self.client.post(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertFalse(
            Membership.objects.filter(
                user=self.student,
                club=self.club,
                is_active=True
            ).exists()
        )


class ClubAnnouncementTests(APITestCase):
    """Test cases for Club Announcements"""

    def setUp(self):
        self.client = APIClient()
        
        self.admin_user = User.objects.create_user(
            username='clubadmin',
            email='admin@example.com',
            college_email='admin@vitstudent.ac.in',
            registration_number='21BCE1234',
            password='pass123',
            role='club_admin',
            is_approved=True
        )
        
        self.student = User.objects.create_user(
            username='student',
            email='student@example.com',
            college_email='student@vitstudent.ac.in',
            registration_number='21BCE5678',
            password='pass123',
            role='student'
        )
        
        self.club = Club.objects.create(
            name='Test Club',
            slug='test-club',
            description='Test',
            category='technical',
            email='test@vit.ac.in',
            admin=self.admin_user
        )
        
        # Add admin as member
        Membership.objects.create(
            user=self.admin_user,
            club=self.club,
            role='president'
        )

    def test_create_announcement_as_admin(self):
        """Test creating announcement as club admin"""
        self.client.force_authenticate(user=self.admin_user)
        url = reverse('clubs:announcement-list')
        data = {
            'club': self.club.id,
            'title': 'Test Announcement',
            'content': 'This is a test announcement',
            'is_pinned': False
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(ClubAnnouncement.objects.count(), 1)

    def test_student_cannot_create_announcement(self):
        """Test that student cannot create announcement"""
        self.client.force_authenticate(user=self.student)
        url = reverse('clubs:announcement-list')
        data = {
            'club': self.club.id,
            'title': 'Fake Announcement',
            'content': 'This should not work',
            'is_pinned': False
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    # TODO: Implement pin action in ClubAnnouncementViewSet
    # def test_pin_announcement(self):
    #     """Test pinning an announcement"""
    #     announcement = ClubAnnouncement.objects.create(
    #         club=self.club,
    #         title='Test',
    #         content='Test content',
    #         is_pinned=False
    #     )
    #     self.client.force_authenticate(user=self.admin_user)
    #     url = reverse('clubs:announcement-pin', kwargs={'pk': announcement.id})
    #     response = self.client.post(url)
    #     self.assertEqual(response.status_code, status.HTTP_200_OK)
    #     announcement.refresh_from_db()
    #     self.assertTrue(announcement.is_pinned)

    def test_list_announcements_for_member(self):
        """Test that member can see club announcements"""
        # Add student as member
        Membership.objects.create(
            user=self.student,
            club=self.club,
            role='member'
        )
        
        # Create announcement
        ClubAnnouncement.objects.create(
            club=self.club,
            title='Member Announcement',
            content='Test content'
        )
        
        self.client.force_authenticate(user=self.student)
        url = reverse('clubs:announcement-list')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data.get("results", response.data)), 1)
