# Club Admin Approval & Permission System

## Overview

This document describes the email verification and permission restriction system implemented for club administrators in the Campus Portal application.

## Features Implemented

### 1. User Model Updates

**File:** `backend/apps/users/models.py`

Added two new fields to the User model:

- `verification_token`: CharField(max_length=100) - Stores a UUID token for email verification
- `is_approved`: BooleanField(default=False) - Tracks whether a club admin has been approved

### 2. Signup Flow for Club Admins

**Files:**

- `backend/apps/users/serializers.py`
- `frontend/frontend/app/signup/page.tsx`

**Backend Changes:**

- When a user signs up with role='club_admin', the system automatically:
  - Sets `is_approved=False`
  - Generates a UUID verification token
  - Creates the account in pending state

**Frontend Changes:**

- After club admin signup, instead of redirecting to dashboard, shows a success message
- Informs user that their account is pending approval
- Prompts them to check email for verification link
- Provides link to login page

### 3. Permission Enforcement

#### Backend ViewSet Permissions

**Files:**

- `backend/apps/clubs/views.py`
- `backend/apps/events/views.py`

All club and event modification operations now check:

1. **Approval Status**: Club admins must have `is_approved=True` to perform any create/update/delete operations
2. **Ownership Validation**:
   - Club admins can only edit/delete clubs where they are the admin
   - Club admins can only create events for their club
   - Club admins can only edit/delete events where they are the organizer or their club is the host
   - Super admins bypass all restrictions

**Error Responses:**

- Returns `403 PermissionDenied` with descriptive messages when:
  - User account is not approved
  - User tries to access resources they don't own

#### Frontend Error Handling

**File:** `frontend/frontend/app/admin/events/create/page.tsx`

- Catches 403 errors from API calls
- Displays user-friendly message about approval status or permission issues

### 4. Admin Dashboard Updates

**File:** `frontend/frontend/app/admin/page.tsx`

**Approval Status Banner:**

- For unapproved club admins, displays a yellow warning banner
- Explains that account is pending approval
- Notifies them they cannot create/modify resources until approved

**Super Admin Actions:**

- Added "Approve Club Admins" button for super_admin role
- Links to the approvals management page

### 5. Super Admin Approval Interface

**File:** `frontend/frontend/app/admin/approvals/page.tsx`

New page for super admins to manage pending club admin requests:

- Lists all users with role='club_admin' and is_approved=False
- Shows user details: name, email, phone, department, application date
- Two actions per request:
  - **Approve**: Sets is_approved=True, allows user to access admin features
  - **Reject**: Deletes the user account permanently

### 6. Backend API Endpoints

**File:** `backend/apps/users/views.py`

Added three new endpoints to UserViewSet:

#### GET `/api/users/pending_approvals/`

- **Permission:** super_admin only
- **Returns:** List of all pending club admin accounts
- **Use:** Populates the approvals interface

#### POST `/api/users/{id}/approve_admin/`

- **Permission:** super_admin only
- **Action:** Approves a club admin account
- **Validation:**
  - User must have role='club_admin'
  - User must not already be approved
- **Response:** Updated user object with is_approved=True

#### POST `/api/users/{id}/reject_admin/`

- **Permission:** super_admin only
- **Action:** Deletes the club admin account
- **Validation:**
  - User must have role='club_admin'
  - User must not already be approved
- **Response:** Success message

## Database Migration

Migration file created: `apps/users/migrations/0002_user_is_approved_user_verification_token.py`

Applied to database with:

```bash
python manage.py migrate users
```

## User Flow

### Club Admin Registration

1. User signs up with role='club_admin'
2. Account created with is_approved=False
3. Verification token generated
4. Success page shown with pending approval message
5. User can login but cannot create/modify resources

### Approval Process

1. Super admin logs into admin portal
2. Clicks "Approve Club Admins" button
3. Sees list of pending club admin requests
4. Reviews user details
5. Clicks "Approve" or "Reject"
6. User account updated immediately

### Post-Approval

1. Club admin logs in
2. No warning banner shown
3. Can create events for their club
4. Can edit their club information
5. Can manage their club's events
6. Cannot access other clubs' resources

## Permission Matrix

| Action              | Student | Unapproved Club Admin | Approved Club Admin  | Super Admin |
| ------------------- | ------- | --------------------- | -------------------- | ----------- |
| View Events         | ✅      | ✅                    | ✅                   | ✅          |
| Register for Events | ✅      | ✅                    | ✅                   | ✅          |
| Create Events       | ❌      | ❌                    | ✅ (own club only)   | ✅          |
| Edit Events         | ❌      | ❌                    | ✅ (own events only) | ✅          |
| Delete Events       | ❌      | ❌                    | ✅ (own events only) | ✅          |
| Edit Own Club       | ❌      | ❌                    | ✅                   | ✅          |
| Edit Other Clubs    | ❌      | ❌                    | ❌                   | ✅          |
| Approve Club Admins | ❌      | ❌                    | ❌                   | ✅          |

## API Error Responses

### Permission Denied (403)

```json
{
  "detail": "Your club admin account is not approved yet"
}
```

```json
{
  "detail": "You can only edit your own club"
}
```

```json
{
  "detail": "You can only edit events from your club"
}
```

### Unauthorized (401)

```json
{
  "detail": "Authentication credentials were not provided."
}
```

## Frontend Type Updates

Added `is_approved` field to User interface in `frontend/frontend/lib/types.ts`:

```typescript
export interface User {
  // ... other fields
  is_approved: boolean;
  // ... other fields
}
```

## Future Enhancements

### Email Notifications (TODO)

1. Send verification email when club admin signs up
2. Send approval notification when admin approves account
3. Send rejection notification when admin rejects account
4. Include verification link in email

### Admin Dashboard Enhancements (TODO)

1. Show statistics on pending approvals
2. Add search/filter for pending requests
3. Add bulk approval/rejection
4. Add notes/comments on approval requests
5. Show approval history

### Security Enhancements (TODO)

1. Rate limiting on signup endpoint
2. Email domain validation (@college.edu required)
3. Two-factor authentication for club admins
4. Audit log for approval actions
5. Automatic expiry of pending accounts after 30 days

## Testing Checklist

- [ ] Club admin signup creates pending account
- [ ] Unapproved club admin sees warning banner
- [ ] Unapproved club admin cannot create events (403 error)
- [ ] Unapproved club admin cannot edit clubs (403 error)
- [ ] Super admin can see pending approvals
- [ ] Super admin can approve club admin
- [ ] Approved club admin can create events
- [ ] Approved club admin can only edit their own club
- [ ] Approved club admin cannot edit other clubs
- [ ] Club admin cannot access approval page (redirected)
- [ ] Student cannot create events (redirected)
- [ ] Super admin bypasses all restrictions

## Conclusion

The system successfully implements:

1. ✅ Email verification requirement (token generation in place, email sending pending)
2. ✅ Admin approval workflow
3. ✅ Permission restrictions for unapproved admins
4. ✅ Ownership validation for resources
5. ✅ Super admin management interface
6. ✅ User-friendly error messages and feedback

Club admins now require explicit approval before they can manage their clubs, and they can only access resources that belong to them.
