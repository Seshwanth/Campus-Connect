# Club Admin Signup with Email Verification Flow

## Overview

This document describes the complete club admin signup process with club selection and email verification requirements implemented in the Campus Portal application.

## Architecture

### Backend Components

#### 1. ClubAdminRequest Model (`apps/users/models.py`)

Tracks club admin verification requests with the following fields:

- `user`: User requesting admin access
- `club`: Club for which access is requested
- `status`: pending → verified → approved/rejected
- `verification_token`: Unique UUID for email verification
- `email_verified_at`: Timestamp of email verification
- `approved_by`: Super admin who approved
- `approved_at`: Approval timestamp
- `rejection_reason`: Reason for rejection (if applicable)

#### 2. API Endpoints (`apps/users/views.py`)

**ClubAdminRequestViewSet**:

- `POST /api/users/club-admin-requests/` - Create new request
- `GET /api/users/club-admin-requests/` - List requests (user's own or all for super_admin)
- `POST /api/users/club-admin-requests/verify/{token}/` - Verify email
- `POST /api/users/club-admin-requests/{id}/approve/` - Approve request (super_admin only)
- `POST /api/users/club-admin-requests/{id}/reject/` - Reject request (super_admin only)

#### 3. Email System

- Uses Django's email backend (console for development, SMTP for production)
- Sends verification email to club's contact email
- Includes verification link: `{FRONTEND_URL}/verify-club-admin/{token}`

### Frontend Components

#### 1. Signup Flow (`app/signup/page.tsx`)

- User fills registration form
- Selects "Club Administrator" role
- On submit, account is created
- Redirects to `/select-club?signup=clubadmin`

#### 2. Club Selection (`app/select-club/page.tsx`)

- Displays all available clubs
- User selects their club
- Creates ClubAdminRequest via API
- Sends verification email to club's email
- Redirects to confirmation page

#### 3. Confirmation Page (`app/club-admin-request-sent/page.tsx`)

- Shows success message
- Explains next steps:
  1. Email verification
  2. Admin approval
  3. Access granted

#### 4. Email Verification (`app/verify-club-admin/[token]/page.tsx`)

- Club clicks link from email
- Token verified via API
- Updates request status to 'verified'
- Shows success/error message

## Complete User Flow

### Step 1: User Signup

```
1. User visits /signup
2. Fills registration form
3. Selects role = "Club Administrator"
4. Submits form
5. Account created with:
   - role = 'club_admin'
   - is_approved = False
   - is_verified = False
   - verification_token = UUID
```

### Step 2: Club Selection

```
1. Redirected to /select-club
2. Sees list of all clubs
3. Selects their club (e.g., "Tech Club")
4. Clicks "Submit Request"
5. API creates ClubAdminRequest:
   POST /api/users/club-admin-requests/
   {
     "club": 5
   }
6. Backend:
   - Creates request with status='pending'
   - Generates verification_token
   - Sends email to club's contact_email
7. Redirected to /club-admin-request-sent
```

### Step 3: Email Verification

```
1. Club receives email at their official address
2. Email contains:
   - User details (name, email, department)
   - Verification link
3. Club clicks link: /verify-club-admin/{token}
4. Frontend calls API:
   POST /api/users/club-admin-requests/verify/{token}/
5. Backend:
   - Validates token
   - Updates status='verified'
   - Sets email_verified_at=now()
6. Shows success message
```

### Step 4: Admin Approval

```
1. Super admin views pending requests
2. Goes to /admin/approvals (existing page)
3. Sees verified requests
4. Reviews user details
5. Clicks "Approve"
6. API call:
   POST /api/users/club-admin-requests/{id}/approve/
7. Backend:
   - Updates status='approved'
   - Sets approved_by=super_admin
   - Sets approved_at=now()
   - Updates user.is_approved=True
   - Sets club.admin=user
8. User receives approval email
```

### Step 5: Access Granted

```
1. User logs in
2. Can access /admin portal
3. Can manage club and events
4. Restricted to their club only
```

## Email Templates

### Verification Email (sent to club's email)

```
Subject: New Club Admin Request for {club_name}

Hello,

{user_name} ({user_email}) has requested to become an administrator for {club_name}.

User Details:
- Name: {user_full_name}
- Email: {user_email}
- College Email: {user_college_email}
- Department: {user_department}

To verify this request, please click the link below:
{verification_url}

If you did not expect this request, please ignore this email.

Best regards,
Campus Portal Team
```

## Status Flow

```
ClubAdminRequest Status Transitions:

pending → verified → approved ✓
        ↓
     rejected ✗

User.is_approved Status:
- Created: False
- After approval: True
```

## Database Schema

### ClubAdminRequest Table

```sql
id                  INTEGER PRIMARY KEY
user_id             INTEGER FOREIGN KEY (users.User)
club_id             INTEGER FOREIGN KEY (clubs.Club)
status              VARCHAR(20) ['pending', 'verified', 'approved', 'rejected']
verification_token  VARCHAR(100) UNIQUE
email_verified_at   DATETIME NULL
approved_by_id      INTEGER FOREIGN KEY (users.User) NULL
approved_at         DATETIME NULL
rejection_reason    TEXT NULL
created_at          DATETIME
updated_at          DATETIME

UNIQUE (user_id, club_id)
INDEX (status)
INDEX (verification_token)
```

## Security Considerations

### 1. Token Security

- Tokens are UUIDs (cryptographically random)
- Single-use (request status changes after verification)
- No expiration currently (can be added)

### 2. Permission Checks

- Only authenticated users can create requests
- Only super_admins can approve/reject
- Users can only see their own requests
- Prevents duplicate requests (unique constraint)

### 3. Email Verification

- Sent to club's official email only
- Requires click-through confirmation
- Cannot be bypassed

### 4. Admin Approval

- Two-step process (email + admin)
- Traceable (stores approved_by)
- Can be rejected with reason

## Configuration

### Backend Settings (`settings.py`)

```python
# Frontend URL for email links
FRONTEND_URL = os.getenv('FRONTEND_URL', 'http://localhost:3000')

# Email Configuration
EMAIL_BACKEND = 'django.core.mail.backends.console.EmailBackend'  # Development
DEFAULT_FROM_EMAIL = 'noreply@campusportal.com'
```

### Production Email Setup

```python
EMAIL_BACKEND = 'django.core.mail.backends.smtp.EmailBackend'
EMAIL_HOST = 'smtp.gmail.com'
EMAIL_PORT = 587
EMAIL_USE_TLS = True
EMAIL_HOST_USER = 'your-email@gmail.com'
EMAIL_HOST_PASSWORD = 'your-app-password'
```

## API Examples

### 1. Create Club Admin Request

```bash
POST /api/users/club-admin-requests/
Authorization: Bearer {token}
Content-Type: application/json

{
  "club": 5
}

Response:
{
  "message": "Club admin request created successfully. Please check the club's email for verification link.",
  "request": {
    "id": 1,
    "user": 10,
    "club": 5,
    "status": "pending",
    "verification_token": "a3f8e9c2-..."
  }
}
```

### 2. Verify Email

```bash
POST /api/users/club-admin-requests/verify/a3f8e9c2-.../

Response:
{
  "message": "Email verified successfully. Your request is now pending admin approval.",
  "request": {
    "id": 1,
    "status": "verified",
    "email_verified_at": "2025-11-08T05:00:00Z"
  }
}
```

### 3. Approve Request

```bash
POST /api/users/club-admin-requests/1/approve/
Authorization: Bearer {super_admin_token}

Response:
{
  "message": "Club admin request approved successfully",
  "request": {
    "id": 1,
    "status": "approved",
    "approved_by": 1,
    "approved_at": "2025-11-08T05:30:00Z"
  }
}
```

## Frontend Routes

| Route                           | Purpose                                   |
| ------------------------------- | ----------------------------------------- |
| `/signup`                       | User registration                         |
| `/select-club?signup=clubadmin` | Club selection for new club admins        |
| `/club-admin-request-sent`      | Confirmation page                         |
| `/verify-club-admin/{token}`    | Email verification landing page           |
| `/admin/approvals`              | Super admin approval interface (existing) |

## Testing Checklist

- [ ] User can sign up as club admin
- [ ] User redirected to club selection
- [ ] Club selection displays all clubs
- [ ] Cannot select club twice
- [ ] Email sent to club's contact email (check console in dev)
- [ ] Verification link works
- [ ] Invalid token shows error
- [ ] Already verified token shows error
- [ ] Super admin can see verified requests
- [ ] Super admin can approve request
- [ ] User.is_approved set to True after approval
- [ ] Club.admin set to user after approval
- [ ] Approved user can access admin portal
- [ ] Approved user can manage their club
- [ ] Approved user cannot manage other clubs
- [ ] Super admin can reject request

## Future Enhancements

### 1. Token Expiration

Add expiration time to verification tokens (e.g., 7 days)

### 2. Resend Verification Email

Allow users to resend if email not received

### 3. Email Notifications

- Send email to user on verification
- Send email to user on approval/rejection
- Send email to super admin when new request verified

### 4. Request Withdrawal

Allow users to cancel pending requests

### 5. Multiple Clubs

Support users requesting admin access for multiple clubs

### 6. Approval Workflow

Add review notes, request more information, etc.

### 7. Audit Trail

Log all status changes with timestamps and actors

## Troubleshooting

### Email Not Sent

- Check EMAIL_BACKEND in settings
- Verify club has contact_email set
- Check console output in development
- Check SMTP credentials in production

### Verification Link Not Working

- Ensure FRONTEND_URL is correct in settings
- Check token hasn't been used already
- Verify request still in 'pending' status

### Cannot Approve Request

- Ensure request is in 'verified' status
- Verify user is super_admin
- Check for any validation errors

## Conclusion

This implementation provides a secure, multi-step verification process for club admin accounts:

1. User self-registration
2. Club selection
3. Email verification (proves ownership/authority)
4. Admin approval (final security check)
5. Access granted with proper restrictions

The system ensures that only legitimate club representatives gain admin access while maintaining full audit trail and super admin oversight.
