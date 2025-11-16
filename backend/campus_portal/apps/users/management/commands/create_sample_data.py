from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import timedelta
from apps.users.models import User
from apps.clubs.models import Club, Membership, ClubAnnouncement
from apps.events.models import Event, Registration
from apps.notifications.models import Notification


class Command(BaseCommand):
    help = 'Create sample data for testing the Campus Portal'

    def handle(self, *args, **kwargs):
        self.stdout.write('Creating sample data...')
        
        # Create users
        self.stdout.write('Creating users...')
        
        # Admin user
        admin_user, created = User.objects.get_or_create(
            username='admin',
            defaults={
                'email': 'admin@example.com',
                'college_email': 'admin@college.edu',
                'first_name': 'Admin',
                'last_name': 'User',
                'role': 'super_admin',
                'is_verified': True,
                'is_staff': True,
                'is_superuser': True,
            }
        )
        if created:
            admin_user.set_password('admin123')
            admin_user.save()
            self.stdout.write(self.style.SUCCESS(f'Created admin user: admin/admin123'))
        
        # Club admins
        club_admin1, created = User.objects.get_or_create(
            username='tech_lead',
            defaults={
                'email': 'tech@example.com',
                'college_email': 'tech.lead@college.edu',
                'first_name': 'Tech',
                'last_name': 'Leader',
                'role': 'club_admin',
                'is_verified': True,
                'department': 'Computer Science',
                'year_of_study': 3,
            }
        )
        if created:
            club_admin1.set_password('password123')
            club_admin1.save()
        
        club_admin2, created = User.objects.get_or_create(
            username='culture_head',
            defaults={
                'email': 'culture@example.com',
                'college_email': 'culture.head@college.edu',
                'first_name': 'Culture',
                'last_name': 'Head',
                'role': 'club_admin',
                'is_verified': True,
                'department': 'Arts',
                'year_of_study': 4,
            }
        )
        if created:
            club_admin2.set_password('password123')
            club_admin2.save()
        
        # Regular students
        students = []
        for i in range(1, 6):
            student, created = User.objects.get_or_create(
                username=f'student{i}',
                defaults={
                    'email': f'student{i}@example.com',
                    'college_email': f'student{i}@college.edu',
                    'first_name': f'Student',
                    'last_name': f'Number{i}',
                    'role': 'student',
                    'is_verified': True,
                    'department': ['Computer Science', 'Mechanical', 'Electronics', 'Civil', 'Arts'][i-1],
                    'year_of_study': (i % 4) + 1,
                }
            )
            if created:
                student.set_password('password123')
                student.save()
            students.append(student)
        
        self.stdout.write(self.style.SUCCESS(f'Created {len(students) + 2} users'))
        
        # Create clubs
        self.stdout.write('Creating clubs...')
        
        tech_club, created = Club.objects.get_or_create(
            slug='tech-club',
            defaults={
                'name': 'Tech Club',
                'description': 'A club for technology enthusiasts. We organize workshops, hackathons, and tech talks.',
                'category': 'technical',
                'admin': club_admin1,
                'email': 'tech@college.edu',
                'is_active': True,
            }
        )
        if created:
            Membership.objects.create(user=club_admin1, club=tech_club, role='president')
            for student in students[:3]:
                Membership.objects.create(user=student, club=tech_club, role='member')
        
        cultural_club, created = Club.objects.get_or_create(
            slug='cultural-club',
            defaults={
                'name': 'Cultural Club',
                'description': 'Promoting arts, music, and cultural activities on campus.',
                'category': 'cultural',
                'admin': club_admin2,
                'email': 'cultural@college.edu',
                'is_active': True,
            }
        )
        if created:
            Membership.objects.create(user=club_admin2, club=cultural_club, role='president')
            for student in students[2:5]:
                Membership.objects.create(user=student, club=cultural_club, role='member')
        
        sports_club, created = Club.objects.get_or_create(
            slug='sports-club',
            defaults={
                'name': 'Sports Club',
                'description': 'For sports lovers! Join us for tournaments, training sessions, and fitness activities.',
                'category': 'sports',
                'admin': students[0],
                'email': 'sports@college.edu',
                'is_active': True,
            }
        )
        if created:
            Membership.objects.create(user=students[0], club=sports_club, role='president')
            for student in students[1:4]:
                Membership.objects.create(user=student, club=sports_club, role='member')
        
        self.stdout.write(self.style.SUCCESS('Created 3 clubs'))
        
        # Create events
        self.stdout.write('Creating events...')
        
        now = timezone.now()
        
        # Upcoming event 1
        event1, created = Event.objects.get_or_create(
            slug='web-dev-workshop',
            defaults={
                'title': 'Web Development Workshop',
                'description': 'Learn modern web development with React and Django. Hands-on workshop for beginners.',
                'category': 'workshop',
                'status': 'published',
                'club': tech_club,
                'organizer': club_admin1,
                'location': 'Computer Lab A',
                'start_time': now + timedelta(days=7),
                'end_time': now + timedelta(days=7, hours=3),
                'registration_end': now + timedelta(days=5),
                'max_participants': 30,
                'is_featured': True,
            }
        )
        if created:
            for student in students[:4]:
                Registration.objects.create(
                    user=student,
                    event=event1,
                    status='confirmed'
                )
        
        # Upcoming event 2
        event2, created = Event.objects.get_or_create(
            slug='hackathon-2025',
            defaults={
                'title': 'Campus Hackathon 2025',
                'description': '24-hour hackathon with amazing prizes! Build innovative solutions to real-world problems.',
                'category': 'hackathon',
                'status': 'published',
                'club': tech_club,
                'organizer': club_admin1,
                'location': 'Main Auditorium',
                'start_time': now + timedelta(days=14),
                'end_time': now + timedelta(days=15),
                'registration_end': now + timedelta(days=10),
                'max_participants': 100,
                'requires_approval': True,
                'is_featured': True,
            }
        )
        
        # Cultural event
        event3, created = Event.objects.get_or_create(
            slug='music-fest',
            defaults={
                'title': 'Annual Music Festival',
                'description': 'Live music performances, competitions, and jam sessions!',
                'category': 'cultural',
                'status': 'published',
                'club': cultural_club,
                'organizer': club_admin2,
                'location': 'College Ground',
                'start_time': now + timedelta(days=21),
                'end_time': now + timedelta(days=21, hours=6),
                'registration_end': now + timedelta(days=18),
                'is_featured': True,
            }
        )
        if created:
            for student in students[2:5]:
                Registration.objects.create(
                    user=student,
                    event=event3,
                    status='confirmed'
                )
        
        # Past event
        event4, created = Event.objects.get_or_create(
            slug='intro-to-python',
            defaults={
                'title': 'Introduction to Python',
                'description': 'Beginner-friendly Python workshop covering basics and practical applications.',
                'category': 'workshop',
                'status': 'completed',
                'club': tech_club,
                'organizer': club_admin1,
                'location': 'Computer Lab B',
                'start_time': now - timedelta(days=10),
                'end_time': now - timedelta(days=10, hours=-2),
                'max_participants': 25,
            }
        )
        if created:
            for student in students[:3]:
                reg = Registration.objects.create(
                    user=student,
                    event=event4,
                    status='confirmed',
                    checked_in=True,
                    check_in_time=now - timedelta(days=10)
                )
        
        self.stdout.write(self.style.SUCCESS('Created 4 events'))
        
        # Create announcements
        self.stdout.write('Creating announcements...')
        
        ClubAnnouncement.objects.get_or_create(
            club=tech_club,
            title='Welcome to Tech Club!',
            defaults={
                'content': 'Welcome all new members! Check out our upcoming events and workshops.',
                'posted_by': club_admin1,
                'is_pinned': True,
            }
        )
        
        ClubAnnouncement.objects.get_or_create(
            club=cultural_club,
            title='Music Fest Registration Open',
            defaults={
                'content': 'Register now for the annual music festival. Limited spots available!',
                'posted_by': club_admin2,
                'is_pinned': True,
            }
        )
        
        self.stdout.write(self.style.SUCCESS('Created announcements'))
        
        # Create sample notifications
        self.stdout.write('Creating notifications...')
        
        for student in students[:3]:
            Notification.objects.get_or_create(
                recipient=student,
                notification_type='event_created',
                title='New Event: Web Development Workshop',
                defaults={
                    'message': 'Tech Club has created a new event. Check it out!',
                    'event': event1,
                    'club': tech_club,
                    'link': f'/events/{event1.slug}',
                }
            )
        
        self.stdout.write(self.style.SUCCESS('Created sample notifications'))
        
        self.stdout.write(self.style.SUCCESS('='*50))
        self.stdout.write(self.style.SUCCESS('Sample data created successfully!'))
        self.stdout.write(self.style.SUCCESS('='*50))
        self.stdout.write('')
        self.stdout.write('Login credentials:')
        self.stdout.write('  Admin: admin / admin123')
        self.stdout.write('  Club Admin 1: tech_lead / password123')
        self.stdout.write('  Club Admin 2: culture_head / password123')
        self.stdout.write('  Students: student1-5 / password123')
        self.stdout.write('')
        self.stdout.write('Summary:')
        self.stdout.write(f'  Users: {User.objects.count()}')
        self.stdout.write(f'  Clubs: {Club.objects.count()}')
        self.stdout.write(f'  Events: {Event.objects.count()}')
        self.stdout.write(f'  Registrations: {Registration.objects.count()}')
        self.stdout.write(f'  Memberships: {Membership.objects.count()}')
