# Campus Portal API Documentation

## Base URL

```
http://localhost:8000/api/
```

## Authentication

All authenticated endpoints require JWT Bearer token in the Authorization header:

```
Authorization: Bearer <access_token>
```

### Authentication Endpoints

#### 1. Obtain JWT Token (Login)

```http
POST /api/auth/token/
Content-Type: application/json

{
  "username": "string",
  "password": "string"
}

Response:
{
  "refresh": "string",
  "access": "string"
}
```

#### 2. Refresh JWT Token

```http
POST /api/auth/token/refresh/
Content-Type: application/json

{
  "refresh": "string"
}

Response:
{
  "access": "string"
}
```

---

## User Endpoints

### Base: `/api/users/`

#### 1. Register New User

```http
POST /api/users/
Content-Type: application/json

{
  "username": "string",
  "email": "user@example.com",
  "college_email": "user@college.edu",
  "password": "string",
  "password_confirm": "string",
  "first_name": "string",
  "last_name": "string",
  "phone": "string",
  "department": "string",
  "year_of_study": 1
}
```

#### 2. Get Current User Profile

```http
GET /api/users/me/
Authorization: Bearer <token>
```

#### 3. Update Current User Profile

```http
PUT /api/users/update_profile/
PATCH /api/users/update_profile/
Authorization: Bearer <token>

{
  "first_name": "string",
  "last_name": "string",
  "phone": "string",
  "bio": "string",
  "department": "string"
}
```

#### 4. Change Password

```http
POST /api/users/change_password/
Authorization: Bearer <token>

{
  "old_password": "string",
  "new_password": "string",
  "new_password_confirm": "string"
}
```

#### 5. Get User's Clubs

```http
GET /api/users/my_clubs/
Authorization: Bearer <token>
```

#### 6. Get User's Events

```http
GET /api/users/my_events/
Authorization: Bearer <token>
```

#### 7. Get User Dashboard

```http
GET /api/users/dashboard/
Authorization: Bearer <token>
```

#### 8. List All Users

```http
GET /api/users/?role=student&department=Computer Science
```

Query Parameters:

- `role`: Filter by role (student, club_admin, super_admin)
- `department`: Filter by department
- `search`: Search by username, email, name
- `ordering`: Order by fields (username, created_at, role)

---

## Club Endpoints

### Base: `/api/clubs/`

#### 1. List All Clubs

```http
GET /api/clubs/clubs/
```

Query Parameters:

- `category`: Filter by category (technical, cultural, sports, etc.)
- `is_active`: Filter by active status (true/false)
- `my_clubs`: Filter user's clubs (requires auth)
- `search`: Search by name, description
- `ordering`: Order by fields (name, created_at, member_count)

#### 2. Get Club Details

```http
GET /api/clubs/clubs/{slug}/
```

#### 3. Create New Club

```http
POST /api/clubs/clubs/
Authorization: Bearer <token>

{
  "name": "string",
  "description": "string",
  "category": "technical",
  "email": "club@college.edu",
  "website": "https://club.example.com",
  "logo": "file",
  "cover_image": "file"
}
```

#### 4. Update Club

```http
PUT /api/clubs/clubs/{slug}/
PATCH /api/clubs/clubs/{slug}/
Authorization: Bearer <token>
```

#### 5. Join Club

```http
POST /api/clubs/clubs/{slug}/join/
Authorization: Bearer <token>
```

#### 6. Leave Club

```http
POST /api/clubs/clubs/{slug}/leave/
Authorization: Bearer <token>
```

#### 7. Get Club Members

```http
GET /api/clubs/clubs/{slug}/members/
```

#### 8. Get Club Events

```http
GET /api/clubs/clubs/{slug}/events/?time=upcoming
```

Query Parameters:

- `time`: Filter by time (upcoming, past)

#### 9. Get/Post Club Announcements

```http
GET /api/clubs/clubs/{slug}/announcements/
POST /api/clubs/clubs/{slug}/announcements/
Authorization: Bearer <token>

POST Body:
{
  "title": "string",
  "content": "string",
  "is_pinned": false
}
```

#### 10. Get User Memberships

```http
GET /api/clubs/memberships/
Authorization: Bearer <token>
```

---

## Event Endpoints

### Base: `/api/events/`

#### 1. List All Events

```http
GET /api/events/events/
```

Query Parameters:

- `category`: Filter by category (workshop, seminar, hackathon, etc.)
- `status`: Filter by status (draft, published, ongoing, completed, cancelled)
- `club`: Filter by club slug
- `time`: Filter by time (upcoming, ongoing, past)
- `featured`: Filter featured events (true)
- `my_events`: Filter user's registered events (requires auth)
- `search`: Search by title, description, location
- `ordering`: Order by fields (start_time, created_at, registered_count)

#### 2. Get Event Details

```http
GET /api/events/events/{slug}/
```

#### 3. Create New Event

```http
POST /api/events/events/
Authorization: Bearer <token>

{
  "title": "string",
  "description": "string",
  "category": "workshop",
  "status": "published",
  "club_id": 1,
  "location": "string",
  "venue_details": "string",
  "start_time": "2025-12-01T10:00:00Z",
  "end_time": "2025-12-01T12:00:00Z",
  "registration_start": "2025-11-15T00:00:00Z",
  "registration_end": "2025-11-30T23:59:59Z",
  "max_participants": 50,
  "requires_approval": false,
  "is_featured": false,
  "event_link": "https://zoom.us/...",
  "tags": "python,workshop,beginner",
  "banner": "file"
}
```

#### 4. Update Event

```http
PUT /api/events/events/{slug}/
PATCH /api/events/events/{slug}/
Authorization: Bearer <token>
```

#### 5. Register for Event

```http
POST /api/events/events/{slug}/register/
Authorization: Bearer <token>

{
  "notes": "string (optional)"
}
```

#### 6. Cancel Registration

```http
POST /api/events/events/{slug}/cancel_registration/
Authorization: Bearer <token>
```

#### 7. Get Event Registrations (Organizers Only)

```http
GET /api/events/events/{slug}/registrations/?status=confirmed
Authorization: Bearer <token>
```

Query Parameters:

- `status`: Filter by status (pending, confirmed, cancelled, rejected)

#### 8. Check-in Participant (Organizers Only)

```http
POST /api/events/events/{slug}/check_in/
Authorization: Bearer <token>

{
  "check_in_code": "uuid"
}
```

#### 9. Get/Submit Event Feedback

```http
GET /api/events/events/{slug}/feedback/
POST /api/events/events/{slug}/feedback/
Authorization: Bearer <token>

POST Body:
{
  "rating": 5,
  "comment": "string (optional)"
}
```

#### 10. Get User Registrations

```http
GET /api/events/registrations/
Authorization: Bearer <token>
```

---

## Notification Endpoints

### Base: `/api/notifications/`

#### 1. List User Notifications

```http
GET /api/notifications/notifications/
Authorization: Bearer <token>
```

Query Parameters:

- `is_read`: Filter by read status (true/false)
- `type`: Filter by notification type
- `ordering`: Order by fields (created_at)

#### 2. Get Notification Details

```http
GET /api/notifications/notifications/{id}/
Authorization: Bearer <token>
```

#### 3. Mark Notification as Read

```http
POST /api/notifications/notifications/{id}/mark_read/
Authorization: Bearer <token>
```

#### 4. Mark All Notifications as Read

```http
POST /api/notifications/notifications/mark_all_read/
Authorization: Bearer <token>

{
  "notification_ids": [1, 2, 3]  // Optional, omit to mark all
}
```

#### 5. Get Unread Count

```http
GET /api/notifications/notifications/unread_count/
Authorization: Bearer <token>

Response:
{
  "unread_count": 5
}
```

#### 6. Clear All Read Notifications

```http
DELETE /api/notifications/notifications/clear_all/
Authorization: Bearer <token>
```

#### 7. Get Notification Preferences

```http
GET /api/notifications/preferences/my_preferences/
Authorization: Bearer <token>
```

#### 8. Update Notification Preferences

```http
PUT /api/notifications/preferences/my_preferences/
PATCH /api/notifications/preferences/my_preferences/
Authorization: Bearer <token>

{
  "email_event_created": true,
  "email_event_reminder": true,
  "inapp_event_created": true,
  "reminder_hours_before": 24
}
```

---

## Response Formats

### Success Response (200 OK, 201 Created)

```json
{
  "id": 1,
  "field1": "value1",
  "field2": "value2"
}
```

### List Response (200 OK)

```json
{
  "count": 100,
  "next": "http://localhost:8000/api/resource/?page=2",
  "previous": null,
  "results": [
    {...},
    {...}
  ]
}
```

### Error Response (400 Bad Request, 403 Forbidden, 404 Not Found)

```json
{
  "field_name": ["Error message"],
  "non_field_errors": ["General error message"]
}
```

OR

```json
{
  "message": "Error description"
}
```

### Validation Error (400 Bad Request)

```json
{
  "username": ["This field is required."],
  "email": ["Enter a valid email address."]
}
```

---

## Pagination

All list endpoints are paginated with 20 items per page by default.

Query Parameters:

- `page`: Page number (default: 1)
- `page_size`: Items per page (max: 100)

Example:

```http
GET /api/events/events/?page=2&page_size=10
```

---

## Filtering & Search

### Search

Use `search` parameter to search across multiple fields:

```http
GET /api/events/events/?search=workshop
GET /api/clubs/clubs/?search=tech
GET /api/users/?search=john
```

### Ordering

Use `ordering` parameter to sort results:

```http
GET /api/events/events/?ordering=-start_time
GET /api/clubs/clubs/?ordering=name
GET /api/users/?ordering=-created_at
```

Prefix with `-` for descending order.

---

## Common HTTP Status Codes

- `200 OK`: Successful GET, PUT, PATCH, DELETE
- `201 Created`: Successful POST (resource created)
- `204 No Content`: Successful DELETE (no content returned)
- `400 Bad Request`: Validation error or invalid request
- `401 Unauthorized`: Authentication required
- `403 Forbidden`: Permission denied
- `404 Not Found`: Resource not found
- `500 Internal Server Error`: Server error

---

## File Uploads

For endpoints that accept file uploads (profile pictures, logos, banners):

```http
POST /api/clubs/clubs/
Content-Type: multipart/form-data
Authorization: Bearer <token>

FormData:
  name: "Tech Club"
  description: "..."
  logo: <file>
  cover_image: <file>
```

---

## Rate Limiting

Currently no rate limiting is implemented. In production, consider adding rate limiting for:

- Authentication endpoints: 5 requests/minute
- API endpoints: 60 requests/minute

---

## CORS

CORS is enabled for:

- `http://localhost:3000`
- `http://127.0.0.1:3000`

Credentials are allowed for cookie-based auth.

---

## Testing with curl

### Login and Get Token

```bash
curl -X POST http://localhost:8000/api/auth/token/ \
  -H "Content-Type: application/json" \
  -d '{"username":"student1","password":"password123"}'
```

### Use Token in Request

```bash
TOKEN="your_access_token_here"

curl -X GET http://localhost:8000/api/users/me/ \
  -H "Authorization: Bearer $TOKEN"
```

### Register for Event

```bash
curl -X POST http://localhost:8000/api/events/events/web-dev-workshop/register/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"notes":"Excited to learn!"}'
```

---

## Next.js Integration Example

```javascript
// api/client.js
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export async function login(username, password) {
  const response = await fetch(`${API_URL}/api/auth/token/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  return response.json();
}

export async function getEvents(token) {
  const response = await fetch(`${API_URL}/api/events/events/?time=upcoming`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.json();
}

export async function registerForEvent(token, eventSlug, notes = "") {
  const response = await fetch(
    `${API_URL}/api/events/events/${eventSlug}/register/`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ notes }),
    }
  );
  return response.json();
}
```

---

For more details, visit the Django admin panel at `http://localhost:8000/admin/`
