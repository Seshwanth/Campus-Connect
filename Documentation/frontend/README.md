# Campus Portal - Frontend

A modern, mobile-responsive Next.js frontend for the Campus Portal web application. Built with React, TypeScript, and Tailwind CSS v4.

## Features

- **User Authentication**: Login and signup with JWT token management
- **Events Management**: Browse, filter, search, and register for campus events
- **Club Directory**: Explore clubs, join memberships, view club events
- **User Dashboard**: Track registered events and club memberships
- **Notifications**: Real-time updates and announcements
- **Admin Portal**: Club administrators can manage events and members
- **Modern White Theme**: Clean, professional UI with responsive design

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **HTTP Client**: Axios
- **State Management**: React Hooks

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Running Django backend (see `/backend` folder)

### Installation

1. Navigate to the frontend directory:

```bash
cd frontend/frontend
```

2. Install dependencies:

```bash
npm install
```

3. Configure environment variables:

```bash
cp .env.example .env.local
```

Edit `.env.local` and set your Django backend URL:

```
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

### Development

Start the development server:

```bash
npm run dev
```

The app will be available at [http://localhost:3000](http://localhost:3000)

### Build for Production

```bash
npm run build
npm start
```

## Project Structure

```
frontend/
├── app/                      # Next.js App Router pages
│   ├── admin/               # Admin portal pages
│   ├── clubs/               # Club pages (list, detail)
│   ├── dashboard/           # User dashboard
│   ├── events/              # Event pages (list, detail)
│   ├── login/               # Login page
│   ├── notifications/       # Notifications page
│   ├── signup/              # Signup page
│   ├── layout.tsx           # Root layout with Header/Footer
│   └── page.tsx             # Home page
├── components/              # Reusable React components
│   ├── ClubCard.tsx
│   ├── EventCard.tsx
│   ├── Footer.tsx
│   └── Header.tsx
├── lib/                     # Utility libraries
│   ├── api.ts              # Axios instance with interceptors
│   ├── auth.ts             # Authentication helpers
│   └── types.ts            # TypeScript type definitions
└── public/                  # Static assets

```

## Key Features Detail

### Authentication

- Token-based auth with automatic refresh
- Secure localStorage management
- Protected routes with role-based access

### Events

- Filter by type (Workshop, Seminar, Cultural, Sports, etc.)
- Search by title/description
- Sort by date, name, or recent
- Register/unregister functionality
- View participant counts and details

### Clubs

- Browse by category (Academic, Arts, Tech, etc.)
- Join/leave clubs
- View club events and members
- Social media integration

### Dashboard

- View upcoming registered events
- Track club memberships
- Quick stats and activity overview

### Admin Portal

- Create and manage events
- Update club information
- View event registrations
- Send announcements to members

## API Integration

The frontend connects to your Django REST API. Expected endpoints:

- `POST /api/auth/login/` - User login
- `POST /api/auth/signup/` - User registration
- `POST /api/auth/token/refresh/` - Token refresh
- `GET /api/events/` - List events
- `GET /api/events/:id/` - Event detail
- `POST /api/events/:id/register/` - Register for event
- `GET /api/clubs/` - List clubs
- `GET /api/clubs/:id/` - Club detail
- `POST /api/clubs/:id/join/` - Join club
- `GET /api/notifications/` - User notifications

See your Django backend API documentation for complete endpoint details.

## Environment Variables

| Variable              | Description            | Default                     |
| --------------------- | ---------------------- | --------------------------- |
| `NEXT_PUBLIC_API_URL` | Django backend API URL | `http://localhost:8000/api` |

## Contributing

1. Ensure Django backend is running
2. Test all API integrations
3. Follow TypeScript best practices
4. Maintain responsive design principles

## Notes

- The app uses localStorage for JWT tokens (consider httpOnly cookies for production)
- Tailwind CSS v4 syntax may differ from v3 (e.g., `bg-linear-to-r` vs `bg-gradient-to-r`)
- Admin features require CLUB_ADMIN or SUPERADMIN role
- All timestamps are localized to user's timezone

## Future Enhancements

- QR code check-in system for events
- Event feedback and rating system
- Real-time notifications with WebSockets
- Email verification integration
- Advanced search and filtering
- Calendar view for events
- Member profiles and networking

## License

This project is part of the Campus Portal application.
