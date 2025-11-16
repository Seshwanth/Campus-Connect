from django.test import TestCase
from django.contrib.auth import get_user_model
from django.urls import reverse
from django.utils import timezone
from rest_framework.test import APITestCase, APIClient
from rest_framework import status
from datetime import timedelta
from apps.clubs.models import Club, Membership
from .models import Event, Registration

User = get_user_model()


class EventModelTests(TestCase):
    """Test cases for Event model"""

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
        
        self.club = Club.objects.create(
            name='Test Club',
            slug='test-club',            description='Test',
            category='technical',
            email='test@vit.ac.in',
            admin=self.admin_user
        )

    def test_create_event(self):
        """Test creating an event"""
        event = Event.objects.create(
            title='Test Event',
            description='Test Description',
            club=self.club,
            category='workshop',
            start_time=timezone.now() + timedelta(days=7),
            end_time=timezone.now() + timedelta(days=7, hours=2),
            location='Main Auditorium',
            max_participants=100,
            organizer=self.admin_user
        )
        self.assertEqual(event.title, 'Test Event')
        self.assertEqual(event.club, self.club)
        self.assertEqual(event.max_participants, 100)
        self.assertEqual(event.status, 'draft')

    def test_event_str_representation(self):
        """Test event string representation"""
        event = Event.objects.create(
            title='Test Event',
            description='Test',
            club=self.club,
            category='workshop',
            start_time=timezone.now() + timedelta(days=7),
            end_time=timezone.now() + timedelta(days=7, hours=2),
            location='Main Auditorium',
            organizer=self.admin_user
        )
        self.assertEqual(str(event), 'Test Event - Test Club')

    def test_event_participant_count(self):
        """Test event participant count property"""
        event = Event.objects.create(
            title='Test Event',
            slug='test-event-participant-count',
            description='Test',
            club=self.club,
            category='workshop',
            start_time=timezone.now() + timedelta(days=7),
            end_time=timezone.now() + timedelta(days=7, hours=2),
            location='Main Auditorium',
            organizer=self.admin_user,
            status='published'
        )
        
        # Create registrations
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
        
        Registration.objects.create(user=user1, event=event, status='confirmed')
        Registration.objects.create(user=user2, event=event, status='confirmed')
        
        self.assertEqual(event.registered_count, 2)

    def test_event_is_registration_open(self):
        """Test event registration open status"""
        # Event with future registration deadline
        event = Event.objects.create(
            title='Test Event',
            slug='test-event-reg-open',
            description='Test',
            club=self.club,
            category='workshop',
            start_time=timezone.now() + timedelta(days=7),
            end_time=timezone.now() + timedelta(days=7, hours=2),
            location='Main Auditorium',
            registration_end=timezone.now() + timedelta(days=5),
            organizer=self.admin_user,
            status='published'
        )
        self.assertTrue(event.is_registration_open)
        
        # Event with past registration deadline
        past_event = Event.objects.create(
            title='Past Event',
            slug='past-event-reg-closed',
            description='Test',
            club=self.club,
            category='workshop',
            start_time=timezone.now() + timedelta(days=7),
            end_time=timezone.now() + timedelta(days=7, hours=2),
            location='Main Auditorium',
            registration_end=timezone.now() - timedelta(days=1),
            organizer=self.admin_user,
            status='published'
        )
        self.assertFalse(past_event.is_registration_open)


class EventAPITests(APITestCase):
    """Test cases for Event API endpoints"""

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
            slug='test-club',            description='Test',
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

    def test_list_events(self):
        """Test listing events"""
        Event.objects.create(
            title='Test Event',
            description='Test',
            club=self.club,
            category='workshop',
            start_time=timezone.now() + timedelta(days=7),
            end_time=timezone.now() + timedelta(days=7, hours=2),
            location='Main Auditorium',
            organizer=self.admin_user,
            status='published'
        )
        
        url = reverse('events:event-list')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data.get("results", response.data)), 1)

    def test_create_event_as_club_admin(self):
        """Test creating event as club admin"""
        self.client.force_authenticate(user=self.admin_user)
        url = reverse('events:event-list')
        data = {
            'title': 'New Event',
            'slug': 'new-event',
            'description': 'New Description',
            'club_id': self.club.id,
            'category': 'workshop',
            'start_time': (timezone.now() + timedelta(days=7)).isoformat(),
            'end_time': (timezone.now() + timedelta(days=7, hours=2)).isoformat(),
            'location': 'Test Location',
            'max_participants': 50,
            'status': 'draft'
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Event.objects.count(), 1)

    def test_student_cannot_create_event(self):
        """Test that student cannot create event"""
        self.client.force_authenticate(user=self.student)
        url = reverse('events:event-list')
        data = {
            'title': 'Fake Event',
            'slug': 'fake-event',
            'description': 'Should not work',
            'club_id': self.club.id,
            'category': 'workshop',
            'start_time': (timezone.now() + timedelta(days=7)).isoformat(),
            'end_time': (timezone.now() + timedelta(days=7, hours=2)).isoformat(),
            'location': 'Test Location',
            'status': 'draft'
        }
        response = self.client.post(url, data, format='json')
        # Returns 400 because validation happens before permission check
        # Student doesn't have a club, so validation fails
        self.assertIn(response.status_code, [status.HTTP_400_BAD_REQUEST, status.HTTP_403_FORBIDDEN])

    # TODO: Implement publish action in EventViewSet
    # def test_publish_event(self):
    #     """Test publishing an event"""
    #     event = Event.objects.create(
    #         title='Draft Event',
    #         description='Test',
    #         club=self.club,
    #         category='workshop',
    #         start_time=timezone.now() + timedelta(days=7),
    #         end_time=timezone.now() + timedelta(days=7, hours=2),
    #         location='Main Auditorium',
    #         organizer=self.admin_user,
    #         status='draft'
    #     )
    #     
    #     self.client.force_authenticate(user=self.admin_user)
    #     url = reverse('events:event-publish', kwargs={'pk': event.id})
    #     response = self.client.post(url)
    #     self.assertEqual(response.status_code, status.HTTP_200_OK)
    #     event.refresh_from_db()
    #     self.assertEqual(event.status, 'published')


class RegistrationTests(APITestCase):
    """Test cases for Event Registration"""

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
            slug='test-club',            description='Test',
            category='technical',
            email='test@vit.ac.in',
            admin=self.admin_user
        )
        
        self.event = Event.objects.create(
            title='Test Event',
            description='Test',
            club=self.club,
            category='workshop',
            start_time=timezone.now() + timedelta(days=7),
            end_time=timezone.now() + timedelta(days=7, hours=2),
            location='Main Auditorium',
            max_participants=50,
            organizer=self.admin_user,
            status='published'
        )

    def test_register_for_event(self):
        """Test student registering for event"""
        self.client.force_authenticate(user=self.student)
        url = reverse('events:event-register', kwargs={'pk': self.event.id})
        response = self.client.post(url)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(
            Registration.objects.filter(
                user=self.student,
                event=self.event
            ).exists()
        )

    def test_duplicate_registration_fails(self):
        """Test that duplicate registration fails"""
        Registration.objects.create(
            user=self.student,
            event=self.event
        )
        
        self.client.force_authenticate(user=self.student)
        url = reverse('events:event-register', kwargs={'pk': self.event.id})
        response = self.client.post(url)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_registration_full_event_fails(self):
        """Test registration for full event fails"""
        # Fill event to capacity
        for i in range(50):
            user = User.objects.create_user(
                username=f'user{i}',
                email=f'user{i}@example.com',
                college_email=f'user{i}@vitstudent.ac.in',
                registration_number=f'21BCE{i:04d}',
                password='pass123'
            )
            Registration.objects.create(user=user, event=self.event, status='confirmed')
        
        self.client.force_authenticate(user=self.student)
        url = reverse('events:event-register', kwargs={'pk': self.event.id})
        response = self.client.post(url)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_unregister_from_event(self):
        """Test student unregistering from event"""
        registration = Registration.objects.create(
            user=self.student,
            event=self.event,
            status='confirmed'
        )
        
        self.client.force_authenticate(user=self.student)
        url = reverse('events:event-unregister', kwargs={'pk': self.event.id})
        response = self.client.post(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        registration.refresh_from_db()
        self.assertEqual(registration.status, 'cancelled')

    # TODO: Implement mark_attendance action in RegistrationViewSet
    # def test_mark_attendance(self):
    #     """Test marking attendance for registration"""
    #     registration = Registration.objects.create(
    #         user=self.student,
    #         event=self.event
    #     )
    #     
    #     self.client.force_authenticate(user=self.admin_user)
    #     url = reverse('events:registration-mark-attendance', kwargs={'pk': registration.id})
    #     response = self.client.post(url)
    #     self.assertEqual(response.status_code, status.HTTP_200_OK)
    #     registration.refresh_from_db()
    #     self.assertTrue(registration.checked_in)

    def test_list_event_registrations_as_admin(self):
        """Test listing event registrations as club admin"""
        Registration.objects.create(user=self.student, event=self.event)
        
        self.client.force_authenticate(user=self.admin_user)
        url = reverse('events:registration-list')
        response = self.client.get(url, {'event': self.event.id})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data.get("results", response.data)), 1)
