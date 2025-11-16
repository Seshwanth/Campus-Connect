from django.core.management.base import BaseCommand
from apps.users.models import User


class Command(BaseCommand):
    help = 'Create a super admin user'

    def handle(self, *args, **options):
        # Check if super admin already exists
        if User.objects.filter(role='super_admin').exists():
            self.stdout.write(
                self.style.WARNING('Super admin user already exists!')
            )
            super_admin = User.objects.filter(role='super_admin').first()
            self.stdout.write(
                self.style.SUCCESS(f'Username: {super_admin.username}')
            )
            return

        # Create super admin
        username = 'superadmin'
        email = 'superadmin@campus.edu'
        college_email = 'admin@college.edu'
        password = 'Admin@123'
        
        user = User.objects.create(
            username=username,
            email=email,
            college_email=college_email,
            first_name='Super',
            last_name='Admin',
            role='super_admin',
            is_staff=True,
            is_superuser=True,
            is_verified=True,
            is_approved=True,
        )
        user.set_password(password)
        user.save()
        
        self.stdout.write(
            self.style.SUCCESS('Successfully created super admin user!')
        )
        self.stdout.write(
            self.style.SUCCESS(f'Username: {username}')
        )
        self.stdout.write(
            self.style.SUCCESS(f'Password: {password}')
        )
        self.stdout.write(
            self.style.WARNING('\nPlease change this password after first login!')
        )
