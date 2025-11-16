# Campus Portal Backend - Quick Reference Card

## 🚀 Quick Start Commands

```bash
# Start PostgreSQL (Docker)
cd /Users/seshwanth/Desktop/Software\ Engineering/Project/backend
docker-compose up -d

# Activate virtual environment
cd campus_portal
source ../venv/bin/activate

# Run migrations (first time)
python manage.py migrate

# Create superuser (first time)
python manage.py createsuperuser

# Create sample data (optional)
python manage.py create_sample_data

# Start server
python manage.py runserver
```

## 🔗 Important URLs

- API Base: http://localhost:8000/api/
- Admin Panel: http://localhost:8000/admin/
- Login: POST http://localhost:8000/api/auth/token/

## 📋 Main API Endpoints

### Authentication

```
POST /api/auth/token/              # Login
POST /api/auth/token/refresh/      # Refresh token
```

### Users

```
GET  /api/users/me/                # Current user
PUT  /api/users/update_profile/    # Update profile
GET  /api/users/dashboard/         # User dashboard
POST /api/users/change_password/   # Change password
```

### Clubs

```
GET  /api/clubs/clubs/             # List clubs
POST /api/clubs/clubs/{slug}/join/ # Join club
GET  /api/clubs/clubs/{slug}/events/ # Club events
```

### Events

```
GET  /api/events/events/?time=upcoming  # Upcoming events
POST /api/events/events/{slug}/register/ # Register
GET  /api/events/events/{slug}/feedback/ # Feedback
```

### Notifications

```
GET  /api/notifications/notifications/   # List notifications
POST /api/notifications/notifications/mark_all_read/ # Mark read
GET  /api/notifications/notifications/unread_count/  # Unread count
```

## 🗂️ Project Structure

```
backend/
├── campus_portal/              # Django project
│   ├── manage.py
│   ├── campus_portal/          # Settings
│   └── apps/
│       ├── users/              # User management
│       ├── clubs/              # Club management
│       ├── events/             # Event management
│       └── notifications/      # Notifications
├── venv/                       # Virtual environment
├── docker-compose.yml          # PostgreSQL setup
└── *.md                        # Documentation
```

## 🔑 Test Credentials (After create_sample_data)

- Admin: `admin` / `admin123`
- Club Admin: `tech_lead` / `password123`
- Student: `student1` / `password123`

## 🧪 Test API with curl

```bash
# Login
curl -X POST http://localhost:8000/api/auth/token/ \
  -H "Content-Type: application/json" \
  -d '{"username":"student1","password":"password123"}'

# Save token
TOKEN="your_access_token_here"

# Get profile
curl http://localhost:8000/api/users/me/ \
  -H "Authorization: Bearer $TOKEN"

# List events
curl http://localhost:8000/api/events/events/?time=upcoming \
  -H "Authorization: Bearer $TOKEN"

# Register for event
curl -X POST http://localhost:8000/api/events/events/web-dev-workshop/register/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"notes":"Looking forward to it!"}'
```

## 🔧 Common Tasks

### Check for errors

```bash
python manage.py check
```

### Make migrations

```bash
python manage.py makemigrations
python manage.py migrate
```

### Create superuser

```bash
python manage.py createsuperuser
```

### Django shell

```bash
python manage.py shell
```

### Run tests (when implemented)

```bash
python manage.py test
```

## 📊 Models Overview

- **User**: Custom user model with roles
- **Club**: Student organizations
- **Membership**: Club memberships with roles
- **Event**: Campus events with registrations
- **Registration**: Event registrations with QR check-in
- **EventFeedback**: Ratings and comments
- **Notification**: User notifications
- **NotificationPreference**: User notification settings

## 🎯 Key Features Implemented

✅ Custom user model with roles
✅ JWT authentication
✅ Club management with memberships
✅ Event creation and registration
✅ QR code check-in system
✅ Event feedback and ratings
✅ Notification system
✅ Django admin with bulk actions
✅ Comprehensive API with filtering
✅ CORS for Next.js
✅ File uploads (images)
✅ Search and pagination
✅ Sample data command

## 📚 Documentation Files

- `README.md` - Complete setup guide
- `QUICKSTART.md` - 5-minute quick start
- `API_DOCUMENTATION.md` - Full API reference
- `STRUCTURE.md` - File structure details
- `IMPLEMENTATION_COMPLETE.md` - Implementation summary
- This file - Quick reference

## 🐛 Troubleshooting

**Database error?**

```bash
docker-compose ps  # Check if PostgreSQL is running
docker-compose up -d  # Start it
```

**Port in use?**

```bash
lsof -ti:8000 | xargs kill -9  # Kill process on port 8000
```

**CORS error from Next.js?**

- Check ALLOWED_HOSTS in settings.py
- Check CORS_ALLOWED_ORIGINS includes Next.js URL

**Migration error?**

```bash
python manage.py showmigrations  # Check migration status
python manage.py migrate --fake-initial  # If needed
```

## 🌐 Next.js Integration

```javascript
// Example: Login and fetch events
const login = async (username, password) => {
  const res = await fetch("http://localhost:8000/api/auth/token/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  const data = await res.json();
  return data.access;
};

const getEvents = async (token) => {
  const res = await fetch("http://localhost:8000/api/events/events/", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.json();
};
```

## 📞 Need Help?

1. Check `API_DOCUMENTATION.md` for detailed endpoint docs
2. Check `README.md` for setup instructions
3. Visit http://localhost:8000/admin/ for data management
4. Use Django shell for debugging: `python manage.py shell`

---

**Status**: ✅ Backend fully implemented and running
**Server**: http://localhost:8000/
**Admin**: http://localhost:8000/admin/
