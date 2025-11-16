# Club Admin View & Edit Restrictions - Implementation Summary

## Overview

This document describes the implementation of view and edit restrictions for club administrators to ensure they can only access their own club and their club's events.

## Changes Implemented

### 1. Club ViewSet - View Filtering

**File:** `backend/apps/clubs/views.py`
**Method:** `get_queryset()`

**Change:**

```python
# Filter for club admins - only show their own club
if self.request.user.is_authenticated and self.request.user.role == 'club_admin':
    queryset = queryset.filter(admin=self.request.user)
```

**Effect:**

- ✅ Club admins can **only see** clubs where they are the admin
- ✅ Students and unauthenticated users see all clubs
- ✅ Super admins see all clubs

### 2. Event ViewSet - View Filtering

**File:** `backend/apps/events/views.py`
**Method:** `get_queryset()`

**Change:**

```python
# Filter for club admins - only show events from their club
if self.request.user.is_authenticated and self.request.user.role == 'club_admin':
    queryset = queryset.filter(club__admin=self.request.user)
```

**Effect:**

- ✅ Club admins can **only see** events from their club
- ✅ Students see all events
- ✅ Super admins see all events

### 3. Event ViewSet - Create Restrictions

**File:** `backend/apps/events/views.py`
**Method:** `perform_create()`

**Change:**

```python
# For club admins, ensure they can only create events for their own club
if user.role == 'club_admin':
    user_club = Club.objects.get(admin=user)
    # If club is specified in the request, verify it matches their club
    if 'club' in serializer.validated_data:
        if serializer.validated_data['club'] != user_club:
            raise PermissionDenied("You can only create events for your own club.")
    else:
        # Auto-assign to their club if not specified
        serializer.save(organizer=user, club=user_club)
```

**Effect:**

- ✅ Club admins can only create events for their own club
- ✅ If they try to specify a different club, they get a 403 error
- ✅ If no club is specified, it's automatically set to their club
- ✅ If club admin has no club assigned, they cannot create events

### 4. Membership ViewSet - View Filtering

**File:** `backend/apps/clubs/views.py`
**Method:** `get_queryset()`

**Change:**

```python
# Club admins can see all members of their club
if user.role == 'club_admin':
    user_club = Club.objects.get(admin=user)
    return queryset.filter(club=user_club, is_active=True)
```

**Effect:**

- ✅ Club admins can see all members of their club
- ✅ Students only see their own memberships
- ✅ Super admins see all memberships

### 5. Registration ViewSet - View Filtering

**File:** `backend/apps/events/views.py`
**Method:** `get_queryset()`

**Change:**

```python
# Club admins can see all registrations for their club's events
if user.role == 'club_admin':
    user_club = Club.objects.get(admin=user)
    return queryset.filter(event__club=user_club)
```

**Effect:**

- ✅ Club admins can see registrations for their club's events only
- ✅ Students only see their own registrations
- ✅ Super admins see all registrations

## Permission Matrix - Complete

### Clubs

| Action                | Student | Club Admin  | Super Admin |
| --------------------- | ------- | ----------- | ----------- |
| **View all clubs**    | ✅ All  | ✅ Own only | ✅ All      |
| **View club details** | ✅ Any  | ✅ Own only | ✅ Any      |
| **Create club**       | ❌      | ❌          | ✅          |
| **Edit club**         | ❌      | ✅ Own only | ✅ Any      |
| **Delete club**       | ❌      | ✅ Own only | ✅ Any      |
| **Join club**         | ✅      | ✅          | ✅          |

### Events

| Action                 | Student | Club Admin       | Super Admin |
| ---------------------- | ------- | ---------------- | ----------- |
| **View all events**    | ✅ All  | ✅ Own club only | ✅ All      |
| **View event details** | ✅ Any  | ✅ Own club only | ✅ Any      |
| **Create event**       | ❌      | ✅ Own club only | ✅ Any      |
| **Edit event**         | ❌      | ✅ Own club only | ✅ Any      |
| **Delete event**       | ❌      | ✅ Own club only | ✅ Any      |
| **Register for event** | ✅      | ✅               | ✅          |

### Memberships

| Action               | Student     | Club Admin       | Super Admin |
| -------------------- | ----------- | ---------------- | ----------- |
| **View memberships** | ✅ Own only | ✅ Own club only | ✅ All      |

### Registrations

| Action                   | Student     | Club Admin                | Super Admin |
| ------------------------ | ----------- | ------------------------- | ----------- |
| **View registrations**   | ✅ Own only | ✅ Own club's events only | ✅ All      |
| **Update registration**  | ✅ Own only | ✅ Own club's events only | ✅ Any      |
| **Check-in participant** | ❌          | ✅ Own club's events only | ✅ Any      |

## API Endpoint Behavior

### GET /api/clubs/clubs/

**Unauthenticated/Student:**

- Returns all clubs

**Club Admin:**

- Returns only the club(s) where they are admin
- Example: Club admin of "Tech Club" sees only "Tech Club"

**Super Admin:**

- Returns all clubs

### GET /api/events/events/

**Unauthenticated/Student:**

- Returns all events

**Club Admin:**

- Returns only events from their club
- Example: "Tech Club" admin sees only Tech Club events

**Super Admin:**

- Returns all events

### POST /api/events/events/

**Club Admin:**

- Can create events for their club only
- If `club` field is provided and doesn't match their club: **403 PermissionDenied**
- If `club` field is not provided: Auto-assigned to their club
- If no club assigned to admin: **403 PermissionDenied**

**Super Admin:**

- Can create events for any club

### GET /api/clubs/memberships/

**Student:**

- Returns only their own memberships

**Club Admin:**

- Returns all memberships for their club
- Can see list of all members

**Super Admin:**

- Returns all memberships

### GET /api/events/registrations/

**Student:**

- Returns only their own registrations

**Club Admin:**

- Returns all registrations for their club's events
- Example: "Tech Club" admin sees registrations for all Tech Club events

**Super Admin:**

- Returns all registrations

## Error Responses

### 403 Permission Denied - Club Admin trying to create event for different club

```json
{
  "detail": "You can only create events for your own club."
}
```

### 403 Permission Denied - Club Admin without assigned club

```json
{
  "detail": "You must be assigned to a club to create events."
}
```

### 403 Permission Denied - Unapproved club admin

```json
{
  "detail": "Your club admin account is pending approval."
}
```

### 403 Permission Denied - Editing other's club

```json
{
  "detail": "You can only edit your own club."
}
```

### 403 Permission Denied - Editing other's event

```json
{
  "detail": "You can only edit events from your club."
}
```

## Testing Scenarios

### Scenario 1: Club Admin Views Clubs

**Setup:**

- User A: Club admin of "Tech Club"
- User B: Club admin of "Art Club"

**Test:**

1. User A calls `GET /api/clubs/clubs/`
2. **Expected:** Returns only "Tech Club"
3. User A calls `GET /api/clubs/clubs/{art_club_id}/`
4. **Expected:** 404 Not Found (filtered out of queryset)

### Scenario 2: Club Admin Views Events

**Setup:**

- User A: Club admin of "Tech Club"
- Tech Club has 2 events
- Art Club has 1 event

**Test:**

1. User A calls `GET /api/events/events/`
2. **Expected:** Returns only Tech Club's 2 events
3. User A calls `GET /api/events/events/{art_event_id}/`
4. **Expected:** 404 Not Found (filtered out of queryset)

### Scenario 3: Club Admin Creates Event

**Setup:**

- User A: Club admin of "Tech Club" (id=1)
- Art Club exists (id=2)

**Test 1 - Create without club field:**

1. User A calls `POST /api/events/events/` with no `club` field
2. **Expected:** Event created for Tech Club (auto-assigned)

**Test 2 - Create for own club:**

1. User A calls `POST /api/events/events/` with `club=1`
2. **Expected:** Event created successfully

**Test 3 - Create for different club:**

1. User A calls `POST /api/events/events/` with `club=2`
2. **Expected:** 403 PermissionDenied

### Scenario 4: Club Admin Views Registrations

**Setup:**

- User A: Club admin of "Tech Club"
- Tech Club event has 5 registrations
- Art Club event has 3 registrations

**Test:**

1. User A calls `GET /api/events/registrations/`
2. **Expected:** Returns only 5 registrations from Tech Club event
3. User A calls `GET /api/events/registrations/?event={tech_event_id}`
4. **Expected:** Returns 5 registrations
5. User A calls `GET /api/events/registrations/?event={art_event_id}`
6. **Expected:** Returns empty list (no access)

### Scenario 5: Club Admin Views Members

**Setup:**

- User A: Club admin of "Tech Club"
- Tech Club has 10 members
- Art Club has 5 members

**Test:**

1. User A calls `GET /api/clubs/memberships/`
2. **Expected:** Returns only 10 Tech Club members
3. Cannot see Art Club members

## Frontend Impact

### Admin Dashboard

The admin dashboard now correctly shows only the club admin's club and events:

- **Edit Club Info** button works for their club only
- Event lists show only their club's events
- Registration views show only their club's event registrations

### Event Creation

When a club admin creates an event:

- Frontend doesn't need to specify `club` field (auto-assigned)
- If frontend specifies wrong club ID, backend returns 403

### API Error Handling

Frontend should handle these errors gracefully:

- 403: Show "You don't have permission" message
- 404: Show "Not found" for resources outside their scope

## Security Benefits

1. **Data Isolation:** Club admins cannot see other clubs' sensitive data
2. **Prevent Cross-Club Tampering:** Club admins cannot modify other clubs' events
3. **Membership Privacy:** Club admins only see members of their own club
4. **Registration Privacy:** Club admins only see registrations for their own events
5. **Automatic Assignment:** Events are automatically assigned to correct club

## Backward Compatibility

✅ **Students:** No change in behavior - can still see all clubs and events
✅ **Super Admins:** No change - can still see and manage everything
⚠️ **Club Admins:** Now restricted - this is the intended behavior

## Verification Checklist

- [ ] Club admin can only see their own club in club list
- [ ] Club admin cannot access other club's detail endpoint (404)
- [ ] Club admin can only see their club's events
- [ ] Club admin cannot access other club's event endpoints (404)
- [ ] Club admin can create events without specifying club (auto-assigned)
- [ ] Club admin cannot create events for other clubs (403)
- [ ] Club admin can only see members of their club
- [ ] Club admin can only see registrations for their club's events
- [ ] Club admin can edit their own club
- [ ] Club admin cannot edit other clubs
- [ ] Club admin can edit their club's events
- [ ] Club admin cannot edit other clubs' events
- [ ] Super admin can still access everything
- [ ] Students can still see all clubs and events

## Conclusion

All view and edit restrictions have been successfully implemented:

✅ **View Filtering:** Club admins only see their own club and its events
✅ **Create Restrictions:** Club admins can only create events for their club
✅ **Edit Restrictions:** Club admins can only edit their own resources
✅ **Member Access:** Club admins only see their club's members
✅ **Registration Access:** Club admins only see their events' registrations

The system now properly enforces data isolation between clubs while maintaining full functionality for students and super admins.
