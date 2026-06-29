# Connect Easily — Architecture

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           CLIENT (Browser)                                │
│  ┌───────────────────────────────────────────────────────────────────┐  │
│  │  React App (Vite)                                                   │  │
│  │  • AuthContext (JWT, user, role)                                    │  │
│  │  • Role-based routes: /student, /faculty, /admin                    │  │
│  │  • Responsive UI (Tailwind)                                         │  │
│  └───────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ HTTPS / REST
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                        EXPRESS BACKEND (Node.js)                          │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────────┐  │
│  │   Auth      │  │   RBAC      │  │   Upload    │  │   Error         │  │
│  │ Middleware  │  │ Middleware  │  │ (Multer)    │  │   Handler       │  │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘  └────────┬────────┘  │
│         │                │                │                   │           │
│  ┌──────▼────────────────▼────────────────▼───────────────────▼────────┐  │
│  │  Routes: /api/auth | /api/users | /api/resources | /api/inquiries   │  │
│  │          /api/sessions                                               │  │
│  └────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ Mongoose
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                           MONGODB                                         │
│  Collections: users, resources, inquiries, sessionrequests               │
└─────────────────────────────────────────────────────────────────────────┘
```

## Role-Based Access Control (RBAC)

| Endpoint / Action | Student | Faculty | Admin |
|-------------------|---------|---------|-------|
| GET /api/resources | ✓ | ✓ | ✓ |
| POST /api/resources | — | ✓ | ✓ |
| GET/POST /api/inquiries | ✓ (own) | ✓ (respond) | ✓ |
| GET/POST /api/sessions | ✓ (request) | ✓ (manage) | ✓ |
| CRUD /api/users | — | — | ✓ |

- **Authentication:** JWT in `Authorization: Bearer <token>`.
- **Authorization:** Middleware `requireRole(['Student','Faculty','Administrator'])` per route.

## Data Flow Examples

1. **Student submits doubt:**  
   `POST /api/inquiries` (body: title, description, courseRef) → create Inquiry → notify faculty (optional future: email/push).

2. **Faculty uploads resource:**  
   `POST /api/resources` (multipart: file + title, type, courseRef) → Multer → save file path in Resource → return resource doc.

3. **Student requests session:**  
   `POST /api/sessions` (instructorId, preferredSlot) → create SessionRequest (status: Pending) → faculty sees in dashboard and approves/declines.

## Security Considerations

- Passwords hashed with bcrypt (rounds ≥ 10).
- JWT expiry (e.g. 7d); refresh strategy can be added later.
- RBAC enforced on every protected route.
- File upload: whitelist MIME types and extensions; store outside web root or in cloud (e.g. S3) in production.
- Input validation (e.g. express-validator) on all payloads.
- CORS restricted to frontend origin in production.

## Scalability Notes

- Stateless API: horizontal scaling behind a load balancer.
- MongoDB: use indexes on role, email, resource courseRef, inquiry/session status and dates.
- File storage: move to S3/Cloudinary for multi-instance deployment.
- Optional: Redis for session blacklist or rate limiting.
