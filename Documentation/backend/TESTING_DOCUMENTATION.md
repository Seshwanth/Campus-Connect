# Backend Testing Documentation

## Overview

Comprehensive test suite for the Campus Portal backend application covering all major functionality across Users, Clubs, Events, and Notifications apps.

## Test Coverage

### Users App Tests (`apps/users/tests.py`)

#### UserModelTests

- ✅ `test_create_user` - Test creating a regular user with VIT email and registration number
- ✅ `test_user_full_name` - Test user full_name property
- ✅ `test_user_is_club_admin_property` - Test is_club_admin property
- ✅ `test_user_str_representation` - Test user string representation

#### UserRegistrationTests

- ✅ `test_register_student_success` - Test successful student registration
- ✅ `test_register_with_invalid_vit_email` - Test registration with non-VIT email fails
- ✅ `test_register_without_registration_number` - Test registration without registration number fails
- ✅ `test_register_password_mismatch` - Test registration with password mismatch fails
- ✅ `test_register_duplicate_email` - Test registration with duplicate email fails

#### UserAuthenticationTests

- ✅ `test_login_success` - Test successful login with JWT tokens
- ✅ `test_login_wrong_password` - Test login with wrong password fails
- ✅ `test_login_nonexistent_user` - Test login with non-existent user fails

#### ClubAdminRequestTests

- ✅ `test_create_club_admin_request` - Test creating a club admin request with role selection
- ✅ `test_create_duplicate_request_fails` - Test creating duplicate request for same club fails
- ✅ `test_verify_club_admin_request` - Test email verification of club admin request
- ✅ `test_approve_club_admin_request` - Test super admin approving request (includes auto-membership)
- ✅ `test_reject_club_admin_request` - Test super admin rejecting request
- ✅ `test_non_super_admin_cannot_approve` - Test that non-super admin cannot approve requests

**Total: 16 test cases**

---

### Clubs App Tests (`apps/clubs/tests.py`)

#### ClubModelTests

- ✅ `test_create_club` - Test creating a club
- ✅ `test_club_str_representation` - Test club string representation
- ✅ `test_club_member_count` - Test club member count property

#### ClubAPITests

- ✅ `test_list_clubs` - Test listing all clubs
- ✅ `test_retrieve_club` - Test retrieving a single club
- ✅ `test_create_club_as_super_admin` - Test creating club as super admin
- ✅ `test_update_club_as_admin` - Test updating club as club admin
- ✅ `test_student_cannot_update_club` - Test that student cannot update club

#### MembershipTests

- ✅ `test_create_membership` - Test creating a membership
- ✅ `test_membership_str_representation` - Test membership string representation
- ✅ `test_unique_membership_constraint` - Test that user cannot have duplicate membership
- ✅ `test_join_club` - Test student joining a club
- ✅ `test_leave_club` - Test student leaving a club

#### ClubAnnouncementTests

- ✅ `test_create_announcement_as_admin` - Test creating announcement as club admin
- ✅ `test_student_cannot_create_announcement` - Test that student cannot create announcement
- ✅ `test_pin_announcement` - Test pinning an announcement
- ✅ `test_list_announcements_for_member` - Test that member can see club announcements

**Total: 17 test cases**

---

### Events App Tests (`apps/events/tests.py`)

#### EventModelTests

- ✅ `test_create_event` - Test creating an event
- ✅ `test_event_str_representation` - Test event string representation
- ✅ `test_event_participant_count` - Test event participant count property
- ✅ `test_event_is_registration_open` - Test event registration open status

#### EventAPITests

- ✅ `test_list_events` - Test listing events
- ✅ `test_create_event_as_club_admin` - Test creating event as club admin
- ✅ `test_student_cannot_create_event` - Test that student cannot create event
- ✅ `test_publish_event` - Test publishing an event

#### RegistrationTests

- ✅ `test_register_for_event` - Test student registering for event
- ✅ `test_duplicate_registration_fails` - Test that duplicate registration fails
- ✅ `test_registration_full_event_fails` - Test registration for full event fails
- ✅ `test_unregister_from_event` - Test student unregistering from event
- ✅ `test_mark_attendance` - Test marking attendance for registration
- ✅ `test_list_event_registrations_as_admin` - Test listing event registrations as admin

**Total: 14 test cases**

---

### Notifications App Tests (`apps/notifications/tests.py`)

#### NotificationModelTests

- ✅ `test_create_notification` - Test creating a notification
- ✅ `test_notification_str_representation` - Test notification string representation
- ✅ `test_event_notification_with_related_event` - Test notification with related event
- ✅ `test_club_notification_with_related_club` - Test notification with related club

#### NotificationAPITests

- ✅ `test_list_user_notifications` - Test listing notifications for authenticated user
- ✅ `test_mark_notification_as_read` - Test marking notification as read
- ✅ `test_mark_all_as_read` - Test marking all notifications as read
- ✅ `test_delete_notification` - Test deleting a notification
- ✅ `test_user_cannot_access_other_user_notification` - Test user privacy
- ✅ `test_filter_unread_notifications` - Test filtering unread notifications

**Total: 10 test cases**

---

## Total Test Coverage: 57 Test Cases

## Running Tests

### Run All Tests

```bash
cd /Users/seshwanth/Desktop/Software\ Engineering/Project/backend
chmod +x run_tests.sh
./run_tests.sh
```

### Run Tests for Specific App

```bash
cd backend/campus_portal

# Users app
python manage.py test apps.users

# Clubs app
python manage.py test apps.clubs

# Events app
python manage.py test apps.events

# Notifications app
python manage.py test apps.notifications
```

### Run Specific Test Class

```bash
# Example: Run only UserRegistrationTests
python manage.py test apps.users.tests.UserRegistrationTests

# Example: Run only EventAPITests
python manage.py test apps.events.tests.EventAPITests
```

### Run Specific Test Method

```bash
# Example: Run only the registration test with invalid email
python manage.py test apps.users.tests.UserRegistrationTests.test_register_with_invalid_vit_email
```

### Run Tests with Verbosity

```bash
# Minimal output
python manage.py test --verbosity=0

# Normal output (default)
python manage.py test --verbosity=1

# Detailed output
python manage.py test --verbosity=2

# Very detailed output
python manage.py test --verbosity=3
```

### Run Tests with Coverage (Optional)

```bash
# Install coverage
pip install coverage

# Run tests with coverage
coverage run --source='.' manage.py test

# Generate coverage report
coverage report

# Generate HTML coverage report
coverage html
# Open htmlcov/index.html in browser
```

## Test Data

All tests use isolated test databases and clean up after themselves. No real data is affected.

### Default Test Users:

- **Student**: `student@vitstudent.ac.in` (21BCE5678)
- **Club Admin**: `admin@vitstudent.ac.in` (21BCE1234)
- **Super Admin**: `superadmin@vitstudent.ac.in` (19BCE0001)

### Default Test Data:

- Test clubs with various categories
- Test events with different statuses
- Test memberships with different roles
- Test notifications of various types

## Key Features Tested

### Authentication & Authorization

- ✅ User registration with VIT email validation
- ✅ Registration number requirement
- ✅ JWT token-based authentication
- ✅ Role-based access control (Student, Club Admin, Super Admin)
- ✅ Permission checks for sensitive operations

### Club Admin Workflow

- ✅ Club admin request creation
- ✅ Email verification
- ✅ Super admin approval/rejection
- ✅ Role selection (President, Vice President, Coordinator)
- ✅ Auto-membership creation with correct role

### Club Management

- ✅ CRUD operations for clubs
- ✅ Membership management (join/leave)
- ✅ Announcements with pin/unpin
- ✅ Member count tracking

### Event Management

- ✅ CRUD operations for events
- ✅ Event publishing workflow
- ✅ Registration capacity limits
- ✅ Registration deadline enforcement
- ✅ Attendance tracking

### Notifications

- ✅ User-specific notification delivery
- ✅ Read/unread status
- ✅ Related event/club associations
- ✅ Privacy (users can't see others' notifications)

## Best Practices Followed

1. **Isolation**: Each test is independent and doesn't rely on other tests
2. **Cleanup**: Test data is automatically cleaned up after each test
3. **Clear Names**: Test names clearly describe what they test
4. **Comprehensive**: Tests cover both success and failure scenarios
5. **Documentation**: Each test has a docstring explaining its purpose
6. **Realistic Data**: Uses realistic VIT email formats and registration numbers

## Continuous Integration

These tests can be integrated into CI/CD pipelines:

```yaml
# Example GitHub Actions workflow
- name: Run Tests
  run: |
    cd backend/campus_portal
    python manage.py test --verbosity=2
```

## Troubleshooting

### Common Issues

**Issue**: Tests fail with database errors
**Solution**: Ensure PostgreSQL is running and test database can be created

**Issue**: Import errors
**Solution**: Make sure virtual environment is activated and all dependencies are installed

**Issue**: Permission errors
**Solution**: Check that test user has correct roles assigned

## Future Enhancements

- [ ] Add performance tests for API endpoints
- [ ] Add integration tests for complete user workflows
- [ ] Add tests for email sending functionality
- [ ] Add tests for file uploads (club logos, event images)
- [ ] Add load testing for concurrent registrations
- [ ] Add API rate limiting tests
