# Club Membership Application System - Documentation

## Overview

The club membership application system allows clubs to control when students can apply for membership and provides club admins with an approval workflow for reviewing applications.

## Features

### For Students

1. **Apply for Club Membership**: Students can submit applications to join clubs
2. **Registration Period Awareness**: System checks if club is accepting applications
3. **Application Tracking**: View status of all submitted applications
4. **Cancel Pending Applications**: Remove pending applications before review

### For Club Admins

1. **Registration Period Control**: Set when the club accepts applications
2. **Application Review**: Approve or reject membership applications
3. **Application Management**: View all pending, approved, and rejected applications
4. **Member Management**: Existing member management continues as before

## Database Models

### Club Model Updates

```python
# New fields added to Club model
registration_open = Boolean (default: True)
registration_start_date = DateTime (nullable)
registration_end_date = DateTime (nullable)
is_registration_open = Property (computed)
```

### New MembershipApplication Model

```python
user = ForeignKey(User)
club = ForeignKey(Club)
status = CharField (choices: 'pending', 'approved', 'rejected')
message = TextField (student's application message)
reviewed_by = ForeignKey(User, nullable)
reviewed_at = DateTime (nullable)
rejection_reason = TextField
created_at = DateTime
updated_at = DateTime
```

## API Endpoints

### 1. Apply to Join a Club

**Endpoint**: `POST /api/clubs/clubs/{club_id}/join/`
**Permission**: Authenticated students
**Description**: Submit an application to join a club

**Request Body**:

```json
{
  "message": "Optional message explaining why you want to join"
}
```

**Success Response (201)**:

```json
{
  "message": "Application submitted for Tech Club. Awaiting admin approval.",
  "application_id": 123
}
```

**Error Responses**:

- `400`: Club registration is closed
- `400`: Already a member
- `400`: Already has a pending application

### 2. View Club Applications (Club Admin)

**Endpoint**: `GET /api/clubs/clubs/{club_id}/applications/`
**Permission**: Club admin or super admin
**Description**: View all membership applications for the club

**Query Parameters**:

- `status`: Filter by status ('pending', 'approved', 'rejected')

**Response (200)**:

```json
[
  {
    "id": 123,
    "user": {
      "id": 45,
      "username": "john_doe",
      "email": "john@vitstudent.ac.in",
      "full_name": "John Doe"
    },
    "user_name": "John Doe",
    "club": {
      "id": 1,
      "name": "Tech Club"
    },
    "club_name": "Tech Club",
    "status": "pending",
    "message": "I'm passionate about technology...",
    "reviewed_by": null,
    "reviewed_by_name": null,
    "reviewed_at": null,
    "rejection_reason": "",
    "created_at": "2025-11-09T10:30:00Z",
    "updated_at": "2025-11-09T10:30:00Z"
  }
]
```

### 3. Review Application (Approve/Reject)

**Endpoint**: `POST /api/clubs/clubs/{club_id}/applications/{application_id}/review/`
**Permission**: Club admin or super admin
**Description**: Approve or reject a membership application

**Request Body (Approve)**:

```json
{
  "action": "approve"
}
```

**Request Body (Reject)**:

```json
{
  "action": "reject",
  "rejection_reason": "Does not meet club requirements"
}
```

**Success Response (200)**:

```json
{
  "message": "Application approved. John Doe is now a member.",
  "application": {
    "id": 123,
    "status": "approved",
    "reviewed_by": {
      "id": 10,
      "full_name": "Admin User"
    },
    "reviewed_at": "2025-11-09T11:00:00Z"
  }
}
```

**Error Responses**:

- `403`: Only club admins can review
- `404`: Application not found
- `400`: Application already reviewed
- `400`: Rejection reason required when rejecting

### 4. Update Registration Settings

**Endpoint**: `PATCH /api/clubs/clubs/{club_id}/registration_settings/`
**Permission**: Club admin or super admin
**Description**: Update club registration period settings

**Request Body**:

```json
{
  "registration_open": true,
  "registration_start_date": "2025-11-01T00:00:00Z",
  "registration_end_date": "2025-11-30T23:59:59Z"
}
```

**Response (200)**:
Returns full club object with updated settings

**Field Descriptions**:

- `registration_open`: Master toggle for accepting applications
- `registration_start_date`: When to start accepting applications (null = immediately)
- `registration_end_date`: When to stop accepting applications (null = no end date)

### 5. View My Applications (Student)

**Endpoint**: `GET /api/clubs/my-applications/`
**Permission**: Authenticated users
**Description**: View all your membership applications

**Response (200)**:

```json
[
  {
    "id": 123,
    "club": {
      "id": 1,
      "name": "Tech Club"
    },
    "club_name": "Tech Club",
    "status": "pending",
    "message": "I'm passionate about technology...",
    "reviewed_by_name": null,
    "reviewed_at": null,
    "rejection_reason": "",
    "created_at": "2025-11-09T10:30:00Z"
  }
]
```

### 6. Cancel Pending Application

**Endpoint**: `DELETE /api/clubs/my-applications/{application_id}/cancel/`
**Permission**: Application owner
**Description**: Cancel a pending membership application

**Response (200)**:

```json
{
  "message": "Application cancelled successfully"
}
```

**Error Response**:

- `400`: Only pending applications can be cancelled

### 7. Get Club Details (Updated)

**Endpoint**: `GET /api/clubs/clubs/{club_id}/`
**Description**: Includes new registration fields

**New Fields in Response**:

```json
{
  "registration_open": true,
  "registration_start_date": "2025-11-01T00:00:00Z",
  "registration_end_date": "2025-11-30T23:59:59Z",
  "is_registration_open": true,
  "has_pending_application": false
}
```

## User Flows

### Student Application Flow

1. Student browses clubs
2. Student clicks "Join Club" on club they're interested in
3. System checks if registration is open
4. Student optionally adds a message
5. Application is submitted
6. Student can view application status in "My Applications"
7. Student receives notification when reviewed

### Admin Approval Flow

1. Admin navigates to club management
2. Admin sees "Pending Applications" badge/count
3. Admin clicks to view applications
4. Admin reviews each application
5. Admin clicks "Approve" or "Reject"
6. If rejecting, admin provides reason
7. System creates membership (if approved)
8. Student is notified of decision

### Registration Period Management

1. Admin navigates to club settings
2. Admin toggles registration on/off
3. Optionally, admin sets start/end dates
4. System automatically enforces registration period
5. Students see if registration is open/closed

## Registration Logic

The `is_registration_open` property checks:

1. Is `registration_open` flag set to True?
2. If `registration_start_date` exists, has it passed?
3. If `registration_end_date` exists, has it not been exceeded?

**Examples**:

- `registration_open=True`, no dates → Always open
- `registration_open=False`, any dates → Always closed
- `registration_open=True`, start=Nov 1, end=Nov 30 → Open only in November
- `registration_open=True`, start=Nov 1, end=null → Open from Nov 1 onwards

## Frontend Integration

### Club Card Component

```typescript
// Show application status
if (club.has_pending_application) {
  return <Badge>Application Pending</Badge>;
}

if (!club.is_registration_open) {
  return <Button disabled>Registration Closed</Button>;
}

if (club.is_member) {
  return <Badge>Member</Badge>;
}

return <Button onClick={applyToClub}>Apply to Join</Button>;
```

### Admin Dashboard

```typescript
// Show pending applications count
<Badge>{club.pending_applications_count}</Badge>;

// Application list
applications.map((app) => (
  <ApplicationCard
    application={app}
    onApprove={() => reviewApplication(app.id, "approve")}
    onReject={(reason) => reviewApplication(app.id, "reject", reason)}
  />
));
```

## Notifications Integration

### Recommended Notifications

1. **Application Submitted**: Notify club admin
2. **Application Approved**: Notify student
3. **Application Rejected**: Notify student with reason
4. **Registration Opens**: Notify interested students
5. **Registration Closing Soon**: Remind students

## Testing

### Test Scenarios

1. **Registration Period**:

   - Apply when open → Success
   - Apply when closed → Error
   - Apply before start date → Error
   - Apply after end date → Error

2. **Duplicate Applications**:

   - Apply twice → Error on second attempt
   - Apply as existing member → Error

3. **Review Process**:

   - Approve creates membership
   - Reject without reason → Error
   - Review already-reviewed application → Error

4. **Permissions**:
   - Non-admin tries to view applications → Error
   - Non-admin tries to review → Error
   - Student cancels others' applications → Error

## Migration Notes

Existing clubs will have:

- `registration_open = True` (default)
- `registration_start_date = NULL`
- `registration_end_date = NULL`
- Result: Always accepting applications (backward compatible)

## Best Practices

### For Club Admins

1. Set clear registration periods at start of semester
2. Review applications promptly
3. Provide helpful rejection reasons
4. Announce registration periods in advance

### For Development

1. Always check `is_registration_open` before allowing applications
2. Validate dates (start before end)
3. Send notifications on status changes
4. Log all review actions for audit trail

## Future Enhancements

1. **Bulk Actions**: Approve/reject multiple applications
2. **Interview Scheduling**: Schedule meetings with applicants
3. **Questionnaires**: Custom application forms
4. **Automatic Approval**: Based on criteria (e.g., GPA)
5. **Waiting List**: Queue when club reaches capacity
6. **Application Templates**: Pre-filled application messages
7. **Analytics**: Application conversion rates

## API Usage Examples

### Apply to Club (Frontend)

```javascript
async function applyToClub(clubId, message) {
  const response = await api.post(`/clubs/clubs/${clubId}/join/`, { message });
  return response.data;
}
```

### Review Application (Frontend)

```javascript
async function reviewApplication(clubId, applicationId, action, reason = "") {
  const response = await api.post(
    `/clubs/clubs/${clubId}/applications/${applicationId}/review/`,
    { action, rejection_reason: reason }
  );
  return response.data;
}
```

### Update Registration Settings (Frontend)

```javascript
async function updateRegistrationSettings(clubId, settings) {
  const response = await api.patch(
    `/clubs/clubs/${clubId}/registration_settings/`,
    settings
  );
  return response.data;
}
```

## Summary

This system provides a complete membership application workflow with:

- ✅ Student application submission
- ✅ Admin review and approval
- ✅ Registration period control
- ✅ Application tracking
- ✅ Backward compatibility
- ✅ Comprehensive API
- ✅ Flexible configuration

All existing functionality is preserved while adding powerful new features for managing club membership.
