# Club Admin Role Selection - Implementation Summary

## Overview

Implemented role selection for club admin registration, allowing applicants to choose their role (President, Vice President, or Coordinator) which will be assigned to them upon approval.

## Changes Made

### Backend

#### 1. Models (`backend/campus_portal/apps/users/models.py`)

- Added `ROLE_CHOICES` to `ClubAdminRequest` model:
  - `coordinator`: Coordinator
  - `vice_president`: Vice President
  - `president`: President
- Added `requested_role` field to `ClubAdminRequest` model:
  ```python
  requested_role = models.CharField(
      max_length=20,
      choices=ROLE_CHOICES,
      default='coordinator',
      help_text='Role requested by the user in the club'
  )
  ```
- Fixed `rejection_reason` field to allow null values

#### 2. Serializers (`backend/campus_portal/apps/users/serializers.py`)

- Updated `ClubAdminRequestSerializer` to include `requested_role` field
- Updated `ClubAdminRequestCreateSerializer`:
  - Added `requested_role` to fields list
  - Added validation for `requested_role`
  - Updated `create()` method to save the requested role

#### 3. Views (`backend/campus_portal/apps/users/views.py`)

- Updated `ClubAdminRequestViewSet.approve()` method:
  - Changed from hardcoded `role='president'` to `role=admin_request.requested_role`
  - Added check to skip membership creation for super_admin users
  - Added check to not change role for super_admin users

#### 4. Admin (`backend/campus_portal/apps/users/admin.py`)

- Removed reference to non-existent `email_verified_at` field
- Added `requested_role` to list_display
- Added `requested_role` to list_filter
- Added `requested_role` to fieldsets

#### 5. Migration

- Created migration: `0004_add_requested_role_to_club_admin_request`
- Adds `requested_role` field to ClubAdminRequest table
- Removes obsolete `email_verified_at` field

### Frontend

#### 1. Types (`frontend/frontend/lib/types.ts`)

- Added `ClubAdminRequest` interface with all fields including `requested_role`

#### 2. Club Selection Page (`frontend/frontend/app/select-club/page.tsx`)

- Added `selectedRole` state (default: 'coordinator')
- Added role selection dropdown that appears after selecting a club
- Updated `handleSubmit()` to include `requested_role` in API request
- Added validation to ensure role is selected before submission
- UI shows role dropdown with three options:
  - Coordinator
  - Vice President
  - President

#### 3. Super Admin Requests Page (`frontend/frontend/app/super-admin/club-admin-requests/page.tsx`)

- Updated `ClubAdminRequest` interface to include `requested_role`
- Added "Requested Role" column to the requests table
- Display role with color-coded badge (purple)
- Shows formatted role names (e.g., "Vice President" instead of "vice_president")

## Features

### For Students Applying for Club Admin:

1. Select the club they want to manage
2. Choose their role (President, Vice President, or Coordinator)
3. Submit request for verification
4. Once approved, they become a club admin with their requested role as membership role

### For Super Admins:

1. View all club admin requests
2. See the role each applicant has requested
3. Approve or reject requests
4. When approved, the user automatically becomes a member with their requested role

### Special Handling:

- **Super Admin Exception**: Super admins who request club admin access do NOT get a membership created (as mentioned in requirements: "superadmin must just have the superadmin role in every club")
- **Auto-Membership**: Regular users get automatic membership with their requested role upon approval

## Testing

Created comprehensive test script (`test_role_selection.py`) that verifies:

- ✅ Creating ClubAdminRequest with different roles
- ✅ Approval process creates Membership with correct role
- ✅ Role choices are properly defined
- ✅ All three roles work correctly (coordinator, vice_president, president)

Test results:

```
✓ Request with vice_president role → Membership with vice_president role
✓ Request with coordinator role → Membership with coordinator role
✓ All available roles displayed correctly
```

## Database Schema

### ClubAdminRequest Model Fields:

- `user`: ForeignKey to User
- `club`: ForeignKey to Club
- `status`: pending | verified | approved | rejected
- **`requested_role`: coordinator | vice_president | president** ← NEW
- `verification_token`: UUID for email verification
- `approved_by`: ForeignKey to User (super admin)
- `approved_at`: DateTime
- `rejection_reason`: TextField (nullable)
- `created_at`, `updated_at`: DateTime

### Membership Model Fields:

- `user`: ForeignKey to User
- `club`: ForeignKey to Club
- `role`: member | coordinator | vice_president | president
- `joined_at`: DateTime
- `is_active`: Boolean

## Workflow

1. **Student Registration**:

   ```
   Student → Select Club → Choose Role → Submit Request
   ```

2. **Email Verification**:

   ```
   System sends verification email → Club verifies → Status: verified
   ```

3. **Super Admin Approval**:

   ```
   Super Admin reviews request (with visible role) → Approves
   ```

4. **Automatic Processing**:
   ```
   - User.role = 'club_admin'
   - User.is_approved = True
   - Club.admin = User
   - Membership created with requested_role
   ```

## Files Modified

### Backend:

- `apps/users/models.py`
- `apps/users/serializers.py`
- `apps/users/views.py`
- `apps/users/admin.py`
- `apps/users/migrations/0004_add_requested_role_to_club_admin_request.py`

### Frontend:

- `lib/types.ts`
- `app/select-club/page.tsx`
- `app/super-admin/club-admin-requests/page.tsx`

### Testing:

- `test_role_selection.py`

## API Endpoints

### Create Club Admin Request:

```
POST /api/users/club-admin-requests/
Body: {
  "club": <club_id>,
  "requested_role": "president" | "vice_president" | "coordinator"
}
```

### List Club Admin Requests (Super Admin):

```
GET /api/users/club-admin-requests/
Response includes: requested_role field
```

### Approve Request (Super Admin):

```
POST /api/users/club-admin-requests/<id>/approve/
Creates Membership with role from requested_role
```

## Next Steps (Optional Enhancements)

1. **Email Notifications**: Include requested role in verification emails
2. **Role Descriptions**: Add tooltips/help text explaining each role's responsibilities
3. **Role Restrictions**: Consider limiting certain roles (e.g., only one president per club)
4. **Audit Log**: Track role changes and approval history
5. **Bulk Operations**: Allow super admin to approve multiple requests at once

## Notes

- The default role if not specified is `'coordinator'`
- Role choices are restricted to coordinator, vice_president, and president (not 'member')
- Super admins can request club admin access but won't get membership records
- Existing requests without requested_role will default to 'coordinator' after migration
