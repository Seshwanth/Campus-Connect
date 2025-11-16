# Campus Portal - Quick Reference

## 🚀 Quick Start Commands

### Frontend (Next.js)

```bash
# Navigate to frontend
cd frontend/frontend

# Install dependencies (if not done)
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Lint code
npm run lint
```

### Backend (Django)

```bash
# Navigate to backend
cd backend/campus_portal

# Activate virtual environment (if using one)
source venv/bin/activate  # macOS/Linux
# or
venv\Scripts\activate     # Windows

# Start Django server
python manage.py runserver

# Run migrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Create sample data
python manage.py create_sample_data
```

## 🌐 Access URLs

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000/api
- **Django Admin**: http://localhost:8000/admin

## 📋 Common Tasks

### Test the Full Stack

1. Start Django backend: `cd backend/campus_portal && python manage.py runserver`
2. Start Next.js frontend: `cd frontend/frontend && npm run dev`
3. Visit http://localhost:3000
4. Create an account and test features

### Add Sample Data

```bash
cd backend/campus_portal
python manage.py create_sample_data
```

### Check Logs

- **Next.js**: Terminal where `npm run dev` is running
- **Django**: Terminal where `python manage.py runserver` is running
- **Browser**: Open DevTools (F12) → Console tab

### Reset Database (if needed)

```bash
cd backend/campus_portal
rm db.sqlite3
python manage.py migrate
python manage.py createsuperuser
python manage.py create_sample_data
```

## 🔧 Configuration Files

### Frontend Environment (`.env.local`)

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

### Backend Settings

- Main settings: `backend/campus_portal/campus_portal/settings.py`
- Update CORS: Add `http://localhost:3000` to `CORS_ALLOWED_ORIGINS`

## 🎨 Customization

### Change Theme Colors

Edit `frontend/frontend/app/globals.css`:

```css
:root {
  --primary: #2563eb; /* Change blue */
  --secondary: #8b5cf6; /* Change purple */
  --success: #10b981; /* Change green */
}
```

### Update Logo

1. Add logo image to `frontend/frontend/public/logo.png`
2. Update Header component to use it

### Add Event/Club Categories

1. Backend: Update choices in `backend/campus_portal/apps/events/models.py`
2. Frontend: Update arrays in Events/Clubs page components

## 🐛 Debugging Tips

### API Not Connecting

```bash
# Check if backend is running
curl http://localhost:8000/api/

# Check CORS settings in Django settings.py
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
]
```

### Login Not Working

1. Check Django logs for errors
2. Open browser DevTools → Network tab
3. Look for 401/403 errors
4. Verify JWT settings in Django

### Page Not Found

1. Check if route exists in `frontend/frontend/app/`
2. Verify dynamic routes like `[id]` folders
3. Clear Next.js cache: `rm -rf .next`

## 📱 Testing Checklist

- [ ] User can sign up (Student & Club Admin)
- [ ] User can log in
- [ ] User can browse events
- [ ] User can register for events
- [ ] User can browse clubs
- [ ] User can join clubs
- [ ] Dashboard shows user data
- [ ] Notifications display correctly
- [ ] Admin portal accessible to Club Admins
- [ ] Mobile responsive design works

## 🚢 Production Deployment

### Frontend (Vercel - Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
cd frontend/frontend
vercel

# Set environment variable in Vercel dashboard:
# NEXT_PUBLIC_API_URL = https://your-backend-url.com/api
```

### Backend (Railway/Heroku/DigitalOcean)

1. Set up PostgreSQL database
2. Update `DATABASES` in settings.py
3. Set environment variables (SECRET_KEY, DEBUG=False, etc.)
4. Run migrations
5. Collect static files: `python manage.py collectstatic`
6. Configure CORS for your frontend URL

## 📚 Documentation

- **Frontend README**: `frontend/frontend/README.md`
- **Setup Guide**: `frontend/frontend/SETUP_COMPLETE.md`
- **Backend Docs**: `backend/API_DOCUMENTATION.md`
- **Django API**: http://localhost:8000/api/ (when running)

## 💡 Pro Tips

1. **Use React DevTools** for debugging components
2. **Check Network tab** to see API calls
3. **Use Django Debug Toolbar** for backend debugging
4. **Keep both servers running** during development
5. **Clear browser cache** if you see stale data
6. **Use TypeScript** errors to catch bugs early

## 🆘 Get Help

- Check browser console for errors (F12)
- Check terminal logs for both servers
- Look at API response in Network tab
- Verify .env.local is correctly configured
- Make sure both servers are running

---

**Happy Coding! 🎉**

Need to make changes? All source code is in:

- Frontend: `/frontend/frontend/`
- Backend: `/backend/campus_portal/`
