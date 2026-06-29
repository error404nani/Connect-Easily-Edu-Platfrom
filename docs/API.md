# Connect Easily — API Reference

Base URL: `http://localhost:5000/api` (development). All protected routes require header: `Authorization: Bearer <token>`.

## Auth

| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| POST | /auth/register | `{ name, email, password, role }` | Register; role: Student, Faculty, Administrator |
| POST | /auth/login | `{ email, password }` | Returns `{ token, user }` |
| GET | /auth/me | — | Current user (protected) |

## Users (protected)

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| GET | /users | Admin | List users; query: `role`, `search` |
| GET | /users/:id | Self or Admin | Get one user |
| PATCH | /users/:id | Self (profile only) or Admin | Update user; Admin can set role, isActive |
| DELETE | /users/:id | Admin | Deactivate user (sets isActive: false) |

## Resources (protected)

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| GET | /resources | All | List; query: `courseRef`, `type` |
| GET | /resources/:id | All | Get one; `?download=true` for file download |
| POST | /resources | Faculty, Admin | Upload (multipart: file, title, type, description?, courseRef?) |
| DELETE | /resources/:id | Faculty (own) or Admin | Delete resource |

## Inquiries (protected)

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| GET | /inquiries | All | List; Students see own only; query: status, courseRef |
| GET | /inquiries/:id | Owner or Faculty/Admin | Get one |
| POST | /inquiries | All | Create: `{ title, description, courseRef? }` |
| PATCH | /inquiries/:id/respond | Faculty, Admin | Respond: `{ responseText }` |
| PATCH | /inquiries/:id/status | Owner or Faculty/Admin | Set status: open, answered, closed |

## Sessions (protected)

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| GET | /sessions | All | List; Student: own, Faculty: to them, Admin: all; query: status |
| GET | /sessions/faculty | All | List faculty (for student to pick instructor) |
| GET | /sessions/:id | Participant or Admin | Get one |
| POST | /sessions | Student | Request: `{ instructorId, preferredSlot, message? }` |
| PATCH | /sessions/:id | Faculty (own) or Admin | Update: `{ status?, facultyNote?, actualSlot? }`; status: Pending, Approved, Declined, Completed |

## Health

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/health | Returns `{ status: 'ok' }` |
