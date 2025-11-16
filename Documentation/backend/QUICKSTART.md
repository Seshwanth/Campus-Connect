# Quick Start Guide - Campus Portal Backend

## 🚀 Fast Track Setup (5 minutes)

### Step 1: Start PostgreSQL with Docker (Easiest)

```bash
cd /Users/seshwanth/Desktop/Software\ Engineering/Project/backend
docker-compose up -d
```

✅ PostgreSQL is now running on `localhost:5432`

- Database: `campus_db`
- User: `campus_user`
- Password: `campus_secure_pass_2025`

**OR** use Homebrew:

```bash
brew install postgresql@15
brew services start postgresql@15
./setup_postgres.sh
```

### Step 2: Update .env File

The `.env` file should already exist in `backend/campus_portal/.env`. Verify it has:

```env
SECRET_KEY=django-insecure-d0k0p%7du1fs-_v&3b4e!ll1^aj@m8xp47ez@$#3(12=d0%*%g
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

DATABASE_NAME=campus_db
DATABASE_USER=campus_user
DATABASE_PASSWORD=campus_secure_pass_2025
DATABASE_HOST=127.0.0.1
DATABASE_PORT=5432
```

### Step 3: Run Django

```bash
# Navigate to project
cd /Users/seshwanth/Desktop/Software\ Engineering/Project/backend/campus_portal

# Activate virtual environment
source ../venv/bin/activate

# Run migrations (first time only)
python manage.py migrate

# Create admin user (first time only)
python manage.py createsuperuser

# Start server
python manage.py runserver
```

### Step 4: Test Everything

Open these URLs in your browser:

1. **API Root**: http://localhost:8000/
2. **Admin Panel**: http://localhost:8000/admin/
3. **API Auth**: http://localhost:8000/api/auth/token/

---

## 📋 Current Status Checklist

- ✅ Django project created (`campus_portal`)
- ✅ Apps created (`users`, `clubs`, `events`, `notifications`)
- ✅ Settings configured (Postgres, CORS, REST Framework, JWT)
- ✅ URLs configured (admin, auth, app routes)
- ✅ Virtual environment ready
- ✅ Requirements.txt with all dependencies
- ⬜ PostgreSQL database running
- ⬜ Migrations run
- ⬜ Superuser created
- ⬜ Models defined
- ⬜ API endpoints implemented

---

## 🔥 Common Commands

```bash
# Start venv
source /Users/seshwanth/Desktop/Software\ Engineering/Project/backend/venv/bin/activate

# Run server
cd campus_portal && python manage.py runserver

# Create migrations
python manage.py makemigrations

# Apply migrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Django shell
python manage.py shell

# Check for issues
python manage.py check
```

---

## 🐳 Docker Commands

```bash
# Start PostgreSQL only
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Remove all data (⚠️ destructive)
docker-compose down -v
```

---

## 🧪 Test Your Setup

### 1. Check Django is working

```bash
python manage.py check
```

Expected: `System check identified no issues (0 silenced).`

### 2. Test database connection

```bash
python manage.py dbshell
```

Expected: PostgreSQL prompt appears

### 3. Test API (after server is running)

```bash
curl http://localhost:8000/admin/
```

Expected: HTML response (Django admin page)

---

## 📦 What's Included

### Project Files

- `README.md` - Comprehensive documentation
- `STRUCTURE.md` - File structure details
- `QUICKSTART.md` - This guide
- `requirements.txt` - Python dependencies
- `docker-compose.yml` - Docker setup
- `setup_postgres.sh` - PostgreSQL setup script
- `.gitignore` - Git ignore rules
- `Dockerfile` - Django container definition

### Django Apps (Empty, ready for models)

1. **users** - User profiles, authentication
2. **clubs** - Club management, memberships
3. **events** - Events, registrations
4. **notifications** - User notifications

### Configured Features

- ✅ PostgreSQL database
- ✅ Django REST Framework
- ✅ JWT Authentication
- ✅ CORS for Next.js
- ✅ Admin panel
- ✅ Environment variables

---

## 🔧 Next Development Steps

### 1. Define Models (Priority)

Create models in each app's `models.py`:

**users/models.py**

```python
from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    ROLE_CHOICES = [
        ('student', 'Student'),
        ('admin', 'Club Admin'),
    ]
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default='student')
    college_email = models.EmailField(unique=True)
    is_verified = models.BooleanField(default=False)
    phone = models.CharField(max_length=15, blank=True)
    bio = models.TextField(blank=True)
    profile_picture = models.ImageField(upload_to='profiles/', blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.username
```

**clubs/models.py**

```python
from django.db import models
from django.conf import settings

class Club(models.Model):
    name = models.CharField(max_length=200)
    description = models.TextField()
    logo = models.ImageField(upload_to='club_logos/', blank=True, null=True)
    admin = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='administered_clubs')
    members = models.ManyToManyField(settings.AUTH_USER_MODEL, through='Membership', related_name='joined_clubs')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name

class Membership(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    club = models.ForeignKey(Club, on_delete=models.CASCADE)
    joined_at = models.DateTimeField(auto_now_add=True)
    role = models.CharField(max_length=50, default='member')

    class Meta:
        unique_together = ('user', 'club')
```

**events/models.py**

```python
from django.db import models
from django.conf import settings
from apps.clubs.models import Club

class Event(models.Model):
    CATEGORY_CHOICES = [
        ('workshop', 'Workshop'),
        ('seminar', 'Seminar'),
        ('competition', 'Competition'),
        ('social', 'Social'),
        ('other', 'Other'),
    ]

    title = models.CharField(max_length=200)
    description = models.TextField()
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES)
    club = models.ForeignKey(Club, on_delete=models.CASCADE, related_name='events')
    organizer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    location = models.CharField(max_length=300)
    start_time = models.DateTimeField()
    end_time = models.DateTimeField()
    max_participants = models.IntegerField(null=True, blank=True)
    banner = models.ImageField(upload_to='event_banners/', blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.title

class Registration(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    event = models.ForeignKey(Event, on_delete=models.CASCADE, related_name='registrations')
    registered_at = models.DateTimeField(auto_now_add=True)
    checked_in = models.BooleanField(default=False)
    check_in_time = models.DateTimeField(null=True, blank=True)

    class Meta:
        unique_together = ('user', 'event')
```

### 2. Run Migrations

```bash
python manage.py makemigrations
python manage.py migrate
```

### 3. Create Serializers (DRF)

Create `serializers.py` in each app.

### 4. Create ViewSets/Views

Implement API logic in `views.py`.

### 5. Register in Admin

Update `admin.py` to manage models via Django admin.

---

## 🎯 Project Goals Recap

**Core Features to Implement:**

- [ ] User authentication & authorization
- [ ] User profiles (student & admin roles)
- [ ] Club CRUD operations
- [ ] Club membership management
- [ ] Event CRUD operations
- [ ] Event registration system
- [ ] User dashboard (my events, my clubs)
- [ ] Notification system
- [ ] Search & filtering

**Optional Features:**

- [ ] QR code check-in
- [ ] Event feedback/ratings
- [ ] Email verification
- [ ] Event reminders (Celery)

---

## 📞 Troubleshooting

### Issue: "ModuleNotFoundError: No module named 'apps.xxx'"

**Fixed!** All apps are now properly configured.

### Issue: Database connection refused

```bash
# Check if PostgreSQL is running
docker-compose ps  # for Docker
brew services list  # for Homebrew
```

### Issue: Port 8000 already in use

```bash
lsof -ti:8000 | xargs kill -9
# Or use different port
python manage.py runserver 8001
```

---

## 🎉 You're Ready!

Your Django backend is fully set up and ready for development. Start by defining models in the next step!

**Questions?** Check `README.md` for detailed documentation.
