from django.test import TestCase
from django.contrib.auth import get_user_model
from django.urls import reverse
from django.utils import timezone
from rest_framework.test import APITestCase, APIClient
from rest_framework import status
from datetime import timedelta
from apps.clubs.models import Club
from apps.events.models import Event
from .models import Notification

User = get_user_model()


class NotificationModelTests(TestCase):
    """Test cases for Notification model"""

    def setUp(self):
        self.user = User.objects.create_user(
            username='testuser',
            email='test@example.com',
            college_email='test@vitstudent.ac.in',
            registration_number='21BCE1234',
            password='pass123'
        )
        
        self.admin_user = User.objects.create_user(
            username='clubadmin',
            email='admin@example.com',
            college_email='admin@vitstudent.ac.in',
            registration_number='21BCE0001',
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
        
        self.event = Event.objects.create(
            title='Test Event',
            description='Test',
            club=self.club,
            category='Workshop',
            start_time=timezone.now() + timedelta(days=7),
            end_time=timezone.now() + timedelta(days=7, hours=2),
            location='Main Auditorium',
            organizer=self.admin_user,
            status='published'
        )

    def test_create_notification(self):
        """Test creating a notification"""
        notification = Notification.objects.create(
            recipient=self.user,
            title='Test Notification',
            message='This is a test notification',
            notification_type='system'
        )
        self.assertEqual(notification.user, self.user)
        self.assertEqual(notification.title, 'Test Notification')
        self.assertFalse(notification.is_read)

    def test_notification_str_representation(self):
        """Test notification string representation"""
        notification = Notification.objects.create(
            recipient=self.user,
            title='Test Notification',
            message='Test message',
            notification_type='system'
        )
        expected = f"{self.user.username} - Test Notification"
        self.assertEqual(str(notification), expected)

    def test_event_notification_with_related_event(self):
        """Test creating notification with related event"""
        notification = Notification.objects.create(
            recipient=self.user,
            title='Event Reminder',
            message='Your event is coming up',
            notification_type='EVENT_REMINDER',
            related_event=self.event
        )
        self.assertEqual(notification.related_event, self.event)

    def test_club_notification_with_related_club(self):
        """Test creating notification with related club"""
        notification = Notification.objects.create(
            recipient=self.user,
            title='Club Announcement',
            message='New club announcement',
            notification_type='CLUB_ANNOUNCEMENT',
            related_club=self.club
        )
        self.assertEqual(notification.related_club, self.club)


class NotificationAPITests(APITestCase):
    """Test cases for Notification API endpoints"""

    def setUp(self):
        self.client = APIClient()
        
        self.user = User.objects.create_user(
            username='testuser',
            email='test@example.com',
            college_email='test@vitstudent.ac.in',
            registration_number='21BCE1234',
            password='pass123'
        )
        
        self.other_user = User.objects.create_user(
            username='otheruser',
            email='other@example.com',
            college_email='other@vitstudent.ac.in',
            registration_number='21BCE5678',
            password='pass123'
        )

    def test_list_user_notifications(self):
        """Test listing notifications for authenticated user"""
        # Create notifications for user
        Notification.objects.create(
            recipient=self.user,
            title='Notification 1',
            message='Test 1',
            notification_type='system'
        )
        Notification.objects.create(
            recipient=self.user,
            title='Notification 2',
            message='Test 2',
            notification_type='system'
        )
        
        # Create notification for other user
        Notification.objects.create(
            recipient=self.other_user,
            title='Other Notification',
            message='Test',
            notification_type='system'
        )
        
        self.client.force_authenticate(user=self.user)
        url = reverse('notifications:notification-list')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        # Should only see own notifications
        self.assertEqual(len(response.data.get("results", response.data)), 2)

    def test_mark_notification_as_read(self):
        """Test marking notification as read"""
        notification = Notification.objects.create(
            recipient=self.user,
            title='Test Notification',
            message='Test',
            notification_type='system',
            is_read=False
        )
        
        self.client.force_authenticate(user=self.user)
        url = reverse('notifications:notification-mark-read', kwargs={'pk': notification.id})
        response = self.client.post(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        notification.refresh_from_db()
        self.assertTrue(notification.is_read)

    def test_mark_all_as_read(self):
        """Test marking all notifications as read"""
        Notification.objects.create(
            recipient=self.user,
            title='Notification 1',
            message='Test 1',
            notification_type='system',
            is_read=False
        )
        Notification.objects.create(
            recipient=self.user,
            title='Notification 2',
            message='Test 2',
            notification_type='system',
            is_read=False
        )
        
        self.client.force_authenticate(user=self.user)
        url = reverse('notifications:notification-mark-all-read')
        response = self.client.post(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
        # Check all notifications are marked as read
        unread_count = Notification.objects.filter(
            recipient=self.user,
            is_read=False
        ).count()
        self.assertEqual(unread_count, 0)

    def test_delete_notification(self):
        """Test deleting a notification"""
        notification = Notification.objects.create(
            recipient=self.user,
            title='Test Notification',
            message='Test',
            notification_type='system'
        )
        
        self.client.force_authenticate(user=self.user)
        url = reverse('notifications:notification-detail', kwargs={'pk': notification.id})
        response = self.client.delete(url)
        # Delete method is not implemented in NotificationViewSet
        # Should return 405 Method Not Allowed
        self.assertEqual(response.status_code, status.HTTP_405_METHOD_NOT_ALLOWED)

    def test_user_cannot_access_other_user_notification(self):
        """Test that user cannot access another user's notification"""
        notification = Notification.objects.create(
            recipient=self.other_user,
            title='Private Notification',
            message='Test',
            notification_type='system'
        )
        
        self.client.force_authenticate(user=self.user)
        url = reverse('notifications:notification-detail', kwargs={'pk': notification.id})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_filter_unread_notifications(self):
        """Test filtering unread notifications"""
        Notification.objects.create(
            recipient=self.user,
            title='Read Notification',
            message='Test',
            notification_type='system',
            is_read=True
        )
        Notification.objects.create(
            recipient=self.user,
            title='Unread Notification',
            message='Test',
            notification_type='system',
            is_read=False
        )
        
        self.client.force_authenticate(user=self.user)
        url = reverse('notifications:notification-list')
        response = self.client.get(url, {'is_read': 'false'})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data.get("results", response.data)), 1)
        self.assertEqual(response.data[0]['title'], 'Unread Notification')
