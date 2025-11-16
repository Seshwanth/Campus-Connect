# Campus Portal Backend (Django + PostgreSQL)

A centralized web application backend for students to discover events, join clubs, and receive notifications.

## Project Structure

```
backend/
├── campus_portal/                # Django project root
│   ├── manage.py                 # Django management script
│   ├── .env                      # Environment variables (not committed)
│   ├── requirements.txt          # Python dependencies
│   │
│   ├── campus_portal/            # Project configuration
│   │   ├── __init__.py
│   │   ├── settings.py           # Django settings
│   │   ├── urls.py               # Main URL routing
│   │   ├── wsgi.py               # WSGI config
│   │   └── asgi.py               # ASGI config
│   │
│   └── apps/                     # Application modules
│       ├── __init__.py
│       │
│       ├── users/                # User authentication & profiles
│       │   ├── migrations/
│       │   ├── __init__.py
│       │   ├── admin.py
│       │   ├── apps.py
│       │   ├── models.py         # User models
│       │   ├── views.py          # API views
│       │   ├── urls.py           # User routes
│       │   └── tests.py
│       │
│       ├── clubs/                # Club management
│       │   ├── migrations/
│       │   ├── __init__.py
│       │   ├── admin.py
│       │   ├── apps.py
│       │   ├── models.py         # Club & Membership models
│       │   ├── views.py
│       │   ├── urls.py
│       │   └── tests.py
│       │
│       ├── events/               # Event management
│       │   ├── migrations/
│       │   ├── __init__.py
│       │   ├── admin.py
│       │   ├── apps.py
│       │   ├── models.py         # Event & Registration models
│       │   ├── views.py
│       │   ├── urls.py
│       │   └── tests.py
│       │
│       └── notifications/        # Notifications system
│           ├── migrations/
│           ├── __init__.py
│           ├── admin.py
│           ├── apps.py
│           ├── models.py         # Notification models
│           ├── views.py
│           ├── urls.py
│           └── tests.py
│
├── venv/                         # Python virtual environment
└── docker-compose.yml            # (Optional) Docker setup
```

## Tech Stack

- **Backend Framework**: Django 5.2+ with Django REST Framework
- **Database**: PostgreSQL 15+
- **Authentication**: JWT (djangorestframework-simplejwt)
- **CORS**: django-cors-headers (for Next.js frontend)

## Prerequisites

- Python 3.10+
- PostgreSQL 15+ (via Homebrew or Docker)
- macOS/Linux/WSL

## Setup Instructions

### 1. Install PostgreSQL (Choose one method)

#### Option A: Homebrew (macOS)

```bash
brew update
brew install postgresql@15
brew services start postgresql@15
```

#### Option B: Docker

```bash
# Use the provided docker-compose.yml
docker-compose up -d
```

### 2. Create Database and User

```bash
# Connect to PostgreSQL
psql postgres

# Inside psql, run:
CREATE ROLE campus_user WITH LOGIN PASSWORD 'your_secure_password';
ALTER ROLE campus_user CREATEDB;
CREATE DATABASE campus_db OWNER campus_user;
\q
```

### 3. Set Up Python Environment

```bash
# Navigate to project directory
cd /Users/seshwanth/Desktop/Software\ Engineering/Project/backend/campus_portal

# Activate virtual environment
source ../venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### 4. Configure Environment Variables

Create a `.env` file in `campus_portal/` directory:

```env
SECRET_KEY=your-secret-key-here-generate-with-django
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

# Database Configuration
DATABASE_NAME=campus_db
DATABASE_USER=campus_user
DATABASE_PASSWORD=your_secure_password
DATABASE_HOST=127.0.0.1
DATABASE_PORT=5432

# Email Configuration (Gmail SMTP)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USE_TLS=True
EMAIL_HOST_USER=seshwanth@gmail.com
# Generate App Password from: https://myaccount.google.com/apppasswords
EMAIL_HOST_PASSWORD=your_gmail_app_password_here
DEFAULT_FROM_EMAIL=seshwanth@gmail.com

# Frontend URL
FRONTEND_URL=http://localhost:3000

# Google OAuth
GOOGLE_OAUTH_CLIENT_ID=706970521993-t0cncgnea4s20dplern4ajhbhrp4dp07.apps.googleusercontent.com

# CORS (for Next.js frontend)
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
```

**Important**: Never commit `.env` to version control!

**Email Setup**: See [EMAIL_SETUP.md](EMAIL_SETUP.md) for Gmail configuration instructions.

### 5. Run Database Migrations

```bash
# Create migration files
python manage.py makemigrations

# Apply migrations to database
python manage.py migrate
```

### 6. Create Django Superuser

```bash
python manage.py createsuperuser
# Follow the prompts to set username, email, and password
```

### 7. Run Development Server

```bash
python manage.py runserver 0.0.0.0:8000
```

The server will be available at:

- API: http://localhost:8000/
- Admin Panel: http://localhost:8000/admin/

## API Endpoints

### Authentication

- `POST /api/auth/token/` - Obtain JWT token (login)
- `POST /api/auth/token/refresh/` - Refresh access token

### Users

- `/api/users/` - User management endpoints

### Clubs

- `/api/clubs/` - Club listing and management

### Events

- `/api/events/` - Event listing and registration

### Notifications

- `/api/notifications/` - User notifications

## Next.js Integration

### CORS Configuration

The Django backend is configured to accept requests from:

- `http://localhost:3000` (Next.js dev server)
- `http://127.0.0.1:3000`

### Authentication Flow

1. Frontend sends credentials to `POST /api/auth/token/`
2. Backend returns `access` and `refresh` tokens
3. Frontend includes `Authorization: Bearer <access_token>` in subsequent requests
4. Use refresh token to obtain new access token when expired

### Example: Fetch from Next.js

```javascript
// In your Next.js app
const response = await fetch("http://localhost:8000/api/events/", {
  method: "GET",
  headers: {
    Authorization: `Bearer ${accessToken}`,
    "Content-Type": "application/json",
  },
  credentials: "include",
});
```

## Docker Setup (Optional)

Create `docker-compose.yml` in the `backend/` directory:

```yaml
version: "3.8"

services:
  db:
    image: postgres:15
    restart: always
    environment:
      POSTGRES_DB: campus_db
      POSTGRES_USER: campus_user
      POSTGRES_PASSWORD: your_secure_password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U campus_user"]
      interval: 10s
      timeout: 5s
      retries: 5

  web:
    build: .
    command: python manage.py runserver 0.0.0.0:8000
    volumes:
      - ./campus_portal:/app
    ports:
      - "8000:8000"
    depends_on:
      db:
        condition: service_healthy
    environment:
      - DATABASE_HOST=db
      - DATABASE_PORT=5432

volumes:
  postgres_data:
```

Start with:

```bash
docker-compose up -d
```

## Common Commands

```bash
# Activate virtual environment
source ../venv/bin/activate

# Run migrations
python manage.py makemigrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Run development server
python manage.py runserver

# Run tests
python manage.py test

# Create a new app
python manage.py startapp <app_name> apps/<app_name>

# Django shell
python manage.py shell

# Collect static files (for production)
python manage.py collectstatic
```

## Development Workflow

1. **Start PostgreSQL**

   ```bash
   brew services start postgresql@15
   # OR
   docker-compose up -d
   ```

2. **Activate Virtual Environment**

   ```bash
   source ../venv/bin/activate
   ```

3. **Run Django Server**

   ```bash
   cd campus_portal
   python manage.py runserver
   ```

4. **Access Admin Panel**
   - URL: http://localhost:8000/admin/
   - Login with superuser credentials

## Troubleshooting

### ModuleNotFoundError: No module named 'apps.xxx'

- Ensure each app's `apps.py` has `name = 'apps.xxx'` (not just `'xxx'`)
- Verify `apps/__init__.py` exists

### Database Connection Error

- Check PostgreSQL is running: `brew services list` or `docker ps`
- Verify `.env` credentials match database user
- Test connection: `psql -U campus_user -d campus_db -h 127.0.0.1`

### CORS Errors from Next.js

- Verify `CORS_ALLOWED_ORIGINS` includes your Next.js dev server URL
- Check `corsheaders` middleware is at the top of `MIDDLEWARE` list

### Port Already in Use

- Kill process on port 8000: `lsof -ti:8000 | xargs kill -9`
- Or use a different port: `python manage.py runserver 8001`

## Project Features (Planned)

### Core Features

- ✅ User authentication (JWT)
- ✅ Django REST Framework setup
- ✅ PostgreSQL database
- ✅ CORS configuration for Next.js
- ⬜ User profiles (student & admin roles)
- ⬜ Event CRUD operations
- ⬜ Event registration system
- ⬜ Club directory & membership
- ⬜ User dashboard
- ⬜ Notifications system

### Optional Features

- ⬜ QR code event check-in
- ⬜ Event feedback/rating system
- ⬜ Email verification (college email)
- ⬜ Search & filtering
- ⬜ Event reminders (Celery + Redis)

## Next Steps

1. Define models in each app (`models.py`)
2. Create serializers for API endpoints
3. Implement viewsets and API logic
4. Register models in admin panel
5. Write API documentation
6. Add unit tests
7. Set up Celery for async tasks (optional)

## Contributing

1. Create a new branch for features
2. Write tests for new functionality
3. Update documentation
4. Submit pull request

## License

[Specify your license]

---

**Note**: This is a development setup. For production deployment:

- Use environment-specific settings
- Enable HTTPS
- Set `DEBUG=False`
- Use a production WSGI server (gunicorn)
- Set up proper logging
- Configure static/media file serving
- Use secure secret keys
- Set up database backups
