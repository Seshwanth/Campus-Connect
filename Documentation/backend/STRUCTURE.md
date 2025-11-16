# Django Backend File Structure Summary

## ✅ Issue Fixed: ModuleNotFoundError

The error was caused by apps being referenced in `INSTALLED_APPS` before they were created. This has been resolved.

## Current Directory Structure

```
/Users/seshwanth/Desktop/Software Engineering/Project/backend/
│
├── campus_portal/                         # Main Django project directory
│   │
│   ├── manage.py                          # Django CLI tool
│   ├── requirements.txt                   # Python dependencies
│   ├── .env                               # Environment variables (DATABASE credentials, SECRET_KEY, etc.)
│   │
│   ├── campus_portal/                     # Project configuration package
│   │   ├── __init__.py
│   │   ├── settings.py                    # ✅ Configured with Postgres, CORS, REST framework
│   │   ├── urls.py                        # ✅ Main URL routing with JWT auth endpoints
│   │   ├── asgi.py                        # ASGI server config
│   │   └── wsgi.py                        # WSGI server config
│   │
│   └── apps/                              # All Django applications
│       ├── __init__.py                    # ✅ Makes 'apps' a Python package
│       │
│       ├── users/                         # User management app
│       │   ├── __init__.py
│       │   ├── admin.py                   # Django admin registration
│       │   ├── apps.py                    # ✅ App config (name='apps.users')
│       │   ├── models.py                  # User models
│       │   ├── views.py                   # API views
│       │   ├── urls.py                    # ✅ Created - user routes
│       │   ├── tests.py                   # Unit tests
│       │   └── migrations/
│       │       └── __init__.py
│       │
│       ├── clubs/                         # Club management app
│       │   ├── __init__.py
│       │   ├── admin.py
│       │   ├── apps.py                    # ✅ App config (name='apps.clubs')
│       │   ├── models.py                  # Club & Membership models
│       │   ├── views.py
│       │   ├── urls.py                    # ✅ Created - club routes
│       │   ├── tests.py
│       │   └── migrations/
│       │       └── __init__.py
│       │
│       ├── events/                        # Event management app
│       │   ├── __init__.py
│       │   ├── admin.py
│       │   ├── apps.py                    # ✅ App config (name='apps.events')
│       │   ├── models.py                  # Event & Registration models
│       │   ├── views.py
│       │   ├── urls.py                    # ✅ Created - event routes
│       │   ├── tests.py
│       │   └── migrations/
│       │       └── __init__.py
│       │
│       └── notifications/                 # Notifications system app
│           ├── __init__.py
│           ├── admin.py
│           ├── apps.py                    # ✅ App config (name='apps.notifications')
│           ├── models.py                  # Notification models
│           ├── views.py
│           ├── urls.py                    # ✅ Created - notification routes
│           ├── tests.py
│           └── migrations/
│               └── __init__.py
│
├── venv/                                  # ✅ Python virtual environment
└── README.md                              # ✅ Comprehensive setup documentation
```

## Key Configuration Details

### 1. App Configuration (apps.py)

Each app's `apps.py` is configured with the full module path:

```python
# apps/users/apps.py
class UsersConfig(AppConfig):
    name = 'apps.users'  # Not just 'users'
```

### 2. Settings (campus_portal/settings.py)

```python
INSTALLED_APPS = [
    # Django defaults...
    'django.contrib.admin',
    'django.contrib.auth',
    # ...

    # Third-party
    'rest_framework',
    'corsheaders',

    # Local apps
    'apps.users',
    'apps.clubs',
    'apps.events',
    'apps.notifications',
]

DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': os.getenv('DATABASE_NAME'),
        'USER': os.getenv('DATABASE_USER'),
        'PASSWORD': os.getenv('DATABASE_PASSWORD'),
        'HOST': os.getenv('DATABASE_HOST', '127.0.0.1'),
        'PORT': os.getenv('DATABASE_PORT', '5432'),
    }
}

CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",  # Next.js dev server
    "http://127.0.0.1:3000",
]

REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': (
        'rest_framework_simplejwt.authentication.JWTAuthentication',
    ),
}
```

### 3. URL Routing (campus_portal/urls.py)

```python
urlpatterns = [
    path('admin/', admin.site.urls),

    # JWT Authentication
    path('api/auth/token/', TokenObtainPairView.as_view()),
    path('api/auth/token/refresh/', TokenRefreshView.as_view()),

    # App Routes
    path('api/users/', include('apps.users.urls')),
    path('api/clubs/', include('apps.clubs.urls')),
    path('api/events/', include('apps.events.urls')),
    path('api/notifications/', include('apps.notifications.urls')),
]
```

## Dependencies (requirements.txt)

```
django>=4.2
djangorestframework
psycopg2-binary
python-dotenv
django-cors-headers
djangorestframework-simplejwt
```

## Environment Variables (.env)

```env
SECRET_KEY=your-django-secret-key
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

DATABASE_NAME=campus_db
DATABASE_USER=campus_user
DATABASE_PASSWORD=your_secure_password
DATABASE_HOST=127.0.0.1
DATABASE_PORT=5432
```

## Verification Commands

```bash
# Activate virtual environment
source /Users/seshwanth/Desktop/Software\ Engineering/Project/backend/venv/bin/activate

# Navigate to project
cd /Users/seshwanth/Desktop/Software\ Engineering/Project/backend/campus_portal

# Check for issues
python manage.py check
# Output: System check identified no issues (0 silenced).

# Create migrations
python manage.py makemigrations
# Output: No changes detected

# Run server
python manage.py runserver
```

## What Was Fixed

1. **Created app directories**: `apps/users`, `apps/clubs`, `apps/events`, `apps/notifications`
2. **Generated Django apps**: Using `python manage.py startapp <name> apps/<name>`
3. **Updated apps.py**: Changed `name` from `'users'` to `'apps.users'` in each app's config
4. **Created urls.py**: Added empty `urls.py` files for each app to prevent import errors
5. **Verified configuration**: Ran `python manage.py check` successfully

## Next Steps

Choose what you'd like to work on next:

1. **Setup PostgreSQL database** (create DB and user)
2. **Define database models** (User, Club, Event, Notification models)
3. **Create REST API endpoints** (serializers, viewsets, views)
4. **Run migrations** (after models are defined)
5. **Create superuser** (for admin access)
6. **Add Docker setup** (optional - docker-compose.yml)

---

**Status**: ✅ Django project structure is complete and error-free. Ready for database setup and model development.
