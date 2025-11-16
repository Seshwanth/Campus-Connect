# Club Membership Application System - Quick Reference

## 🚀 Quick Start

### Apply to Join a Club (Student)

```bash
POST /api/clubs/clubs/1/join/
{
  "message": "I'm interested in joining because..."
}
```

### View My Applications (Student)

```bash
GET /api/clubs/my-applications/
```

### View Pending Applications (Admin)

```bash
GET /api/clubs/clubs/1/applications/?status=pending
```

### Approve Application (Admin)

```bash
POST /api/clubs/clubs/1/applications/123/review/
{
  "action": "approve"
}
```

### Reject Application (Admin)

```bash
POST /api/clubs/clubs/1/applications/123/review/
{
  "action": "reject",
  "rejection_reason": "Does not meet club requirements"
}
```

### Set Registration Period (Admin)

```bash
PATCH /api/clubs/clubs/1/registration_settings/
{
  "registration_open": true,
  "registration_start_date": "2025-11-01T00:00:00Z",
  "registration_end_date": "2025-11-30T23:59:59Z"
}
```

## 📊 Database Schema

### Club (Updated)

```
+ registration_open: Boolean (default: True)
+ registration_start_date: DateTime (nullable)
+ registration_end_date: DateTime (nullable)
+ is_registration_open: Computed Property
```

### MembershipApplication (New)

```
id: Integer (PK)
user_id: Integer (FK → User)
club_id: Integer (FK → Club)
status: String (pending/approved/rejected)
message: Text
reviewed_by_id: Integer (FK → User, nullable)
reviewed_at: DateTime (nullable)
rejection_reason: Text
created_at: DateTime
updated_at: DateTime

UNIQUE(user_id, club_id)
```

## 🔐 Permissions

| Endpoint                     | Who Can Access                 |
| ---------------------------- | ------------------------------ |
| Apply to club                | Any authenticated student      |
| View club applications       | Club admin, Super admin        |
| Review applications          | Club admin, Super admin        |
| Update registration settings | Club admin, Super admin        |
| View own applications        | Application owner              |
| Cancel application           | Application owner (if pending) |

## 📝 Application States

```
pending → approved → Membership created
pending → rejected → No membership
pending → (deleted via cancel)
```

## ✅ Validation Rules

1. **Can only apply when registration is open**
2. **Can't apply if already a member**
3. **Can't have duplicate pending applications**
4. **Must provide rejection reason when rejecting**
5. **Can't review already-reviewed applications**
6. **Can only cancel pending applications**

## 🧪 Testing

```bash
cd backend
source venv/bin/activate
python3 campus_portal/manage.py test apps.clubs.test_applications
```

## 📁 Files Changed

- `apps/clubs/models.py` - Added fields and new model
- `apps/clubs/serializers.py` - Added serializers
- `apps/clubs/views.py` - Added endpoints
- `apps/clubs/urls.py` - Added routes
- `apps/clubs/test_applications.py` - Added tests
- `apps/clubs/migrations/0003_*.py` - Migration file

## 💡 Common Use Cases

### Semester-based Registration

```json
{
  "registration_open": true,
  "registration_start_date": "2025-08-01T00:00:00Z",
  "registration_end_date": "2025-08-31T23:59:59Z"
}
```

### Event-based Registration

```json
{
  "registration_open": true,
  "registration_start_date": "2025-11-01T00:00:00Z",
  "registration_end_date": "2025-11-15T23:59:59Z"
}
```

### Closed Registration

```json
{
  "registration_open": false
}
```

### Always Open

```json
{
  "registration_open": true,
  "registration_start_date": null,
  "registration_end_date": null
}
```

## 🐛 Troubleshooting

**Q: Registration appears closed even though flag is true?**
A: Check `registration_start_date` and `registration_end_date`. Current time must be within range.

**Q: Can't apply even though registration is open?**
A: Check if user already has a pending application or is already a member.

**Q: Application not appearing in admin panel?**
A: Ensure you're logged in as the club admin or super admin for that specific club.

**Q: Can't reject without reason?**
A: Rejection reason is required - add `rejection_reason` field to request.

## 📚 Full Documentation

- **Detailed API Docs**: `CLUB_MEMBERSHIP_APPLICATION_SYSTEM.md`
- **Implementation Summary**: `CLUB_MEMBERSHIP_APPLICATION_IMPLEMENTATION.md`
- **Tests**: `apps/clubs/test_applications.py`
