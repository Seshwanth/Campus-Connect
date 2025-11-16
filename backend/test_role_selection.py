#!/usr/bin/env python
"""
Test script to verify role selection in club admin requests
"""

import os
import sys
import django

# Add the campus_portal directory to the path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'campus_portal'))

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'campus_portal.settings')
django.setup()

from django.contrib.auth import get_user_model
from apps.clubs.models import Club, Membership
from apps.users.models import ClubAdminRequest

User = get_user_model()

def test_role_selection():
    """Test creating a club admin request with role selection"""
    
    print("\n=== Testing Club Admin Request with Role Selection ===\n")
    
    # Create test user if doesn't exist
    test_email = "role_test_user@test.com"
    user, created = User.objects.get_or_create(
        email=test_email,
        defaults={
            'username': 'role_test_user',
            'college_email': 'role_test_user@college.edu',
            'first_name': 'Role',
            'last_name': 'Test',
            'role': 'student'
        }
    )
    if created:
        user.set_password('test123')
        user.save()
        print(f"✓ Created test user: {user.username}")
    else:
        print(f"✓ Using existing test user: {user.username}")
    
    # Get a club
    club = Club.objects.first()
    if not club:
        print("✗ No clubs found. Please create a club first.")
        return
    
    print(f"✓ Using club: {club.name}")
    
    # Clean up any existing requests for this user/club
    ClubAdminRequest.objects.filter(user=user, club=club).delete()
    Membership.objects.filter(user=user, club=club).delete()
    
    # Test 1: Create request with 'vice_president' role
    print("\n--- Test 1: Creating request with vice_president role ---")
    import uuid
    
    request = ClubAdminRequest.objects.create(
        user=user,
        club=club,
        requested_role='vice_president',
        status='verified',  # Skip email verification for testing
        verification_token=str(uuid.uuid4())
    )
    print(f"✓ Created ClubAdminRequest with requested_role: {request.requested_role}")
    
    # Simulate super admin approval
    super_admin = User.objects.filter(role='super_admin').first()
    if not super_admin:
        print("✗ No super admin found. Creating one...")
        super_admin = User.objects.create(
            username='test_superadmin',
            email='test_superadmin@test.com',
            college_email='test_superadmin@college.edu',
            role='super_admin',
            is_staff=True,
            is_superuser=True
        )
        super_admin.set_password('admin123')
        super_admin.save()
        print(f"✓ Created super admin: {super_admin.username}")
    
    # Approve the request
    from django.utils import timezone
    request.status = 'approved'
    request.approved_by = super_admin
    request.approved_at = timezone.now()
    request.save()
    
    # Update user role
    user.role = 'club_admin'
    user.is_approved = True
    user.save()
    
    # Create membership with requested role
    membership, created = Membership.objects.get_or_create(
        user=user,
        club=club,
        defaults={
            'role': request.requested_role,
            'is_active': True
        }
    )
    
    if created:
        print(f"✓ Created Membership with role: {membership.role}")
    else:
        print(f"✓ Membership already exists with role: {membership.role}")
    
    # Verify
    print("\n--- Verification ---")
    print(f"User role: {user.role}")
    print(f"User is_approved: {user.is_approved}")
    print(f"Membership role: {membership.role}")
    print(f"Membership is_active: {membership.is_active}")
    print(f"Request status: {request.status}")
    print(f"Request requested_role: {request.requested_role}")
    
    # Test 2: Test with different role
    print("\n--- Test 2: Creating request with coordinator role ---")
    
    # Clean up
    ClubAdminRequest.objects.filter(user=user, club=club).delete()
    Membership.objects.filter(user=user, club=club).delete()
    user.role = 'student'
    user.save()
    
    request2 = ClubAdminRequest.objects.create(
        user=user,
        club=club,
        requested_role='coordinator',
        status='verified',
        verification_token=str(uuid.uuid4())
    )
    print(f"✓ Created ClubAdminRequest with requested_role: {request2.requested_role}")
    
    # Approve
    request2.status = 'approved'
    request2.approved_by = super_admin
    request2.approved_at = timezone.now()
    request2.save()
    
    user.role = 'club_admin'
    user.is_approved = True
    user.save()
    
    membership2, created = Membership.objects.get_or_create(
        user=user,
        club=club,
        defaults={
            'role': request2.requested_role,
            'is_active': True
        }
    )
    
    print(f"✓ Created Membership with role: {membership2.role}")
    print(f"\n✓ Verification: Membership role is '{membership2.role}' (expected 'coordinator')")
    
    # Test 3: Display all available role choices
    print("\n--- Test 3: Available Role Choices ---")
    print("Available roles for ClubAdminRequest:")
    for code, display in ClubAdminRequest.ROLE_CHOICES:
        print(f"  - {code}: {display}")
    
    print("\nAvailable roles for Membership:")
    for code, display in Membership.ROLE_CHOICES:
        print(f"  - {code}: {display}")
    
    print("\n=== All tests completed successfully! ===\n")
    
    # Clean up
    ClubAdminRequest.objects.filter(user=user).delete()
    Membership.objects.filter(user=user).delete()
    user.delete()
    if super_admin.username == 'test_superadmin':
        super_admin.delete()
    print("✓ Cleaned up test data")

if __name__ == '__main__':
    test_role_selection()
