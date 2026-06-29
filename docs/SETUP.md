# Connect Easily — Setup & Development

## Prerequisites

- **Node.js** 18 or later
- **MongoDB** 6+ (local installation or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) free tier)
- **npm** or **yarn**

## 1. Clone and install

```bash
cd MINI
```

## 2. Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env` and set:

- **MONGODB_URI** — e.g. `mongodb://localhost:27017/connect-easily` or your Atlas connection string
- **JWT_SECRET** — a long random string (e.g. `openssl rand -hex 32`)
- **PORT** (optional) — default 5000
- **UPLOAD_PATH** (optional) — directory for uploaded files; default `./uploads`

Start the server:

```bash
npm run dev
```

The API will be available at `http://localhost:5000`. Health check: `GET http://localhost:5000/api/health`.

## 3. Frontend setup

In a new terminal:

```bash
cd frontend
npm install
npm run dev
```

The app will run at `http://localhost:5173`. It proxies `/api` and `/uploads` to the backend.

## 4. Create the first admin user

The app does not seed users by default. Create an administrator via the API or the Register page.

**Option A — Register page**

1. Open `http://localhost:5173/register`.
2. Fill in name, email, password.
3. Choose role **Administrator**.
4. Submit. You will be logged in as admin.

**Option B — API**

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Admin","email":"admin@example.com","password":"admin123","role":"Administrator"}'
```

Then log in at `/login` with that email and password.

## 5. Create faculty and students

- **Faculty:** Register with role **Faculty** (or an admin can create accounts if you add a user-creation UI).
- **Students:** Register with role **Student**.

## 6. Usage summary

| Role          | Login → Redirect   | Main actions |
|---------------|--------------------|---------------|
| Student       | `/student`         | View resources, submit inquiries, request sessions |
| Faculty       | `/faculty`         | Upload resources, respond to inquiries, manage sessions |
| Administrator | `/admin`           | Manage users, same as faculty for resources/inquiries/sessions |

## 7. Optional: seed script

You can add a one-off script to seed an admin and sample data. Example location: `backend/scripts/seed.js`. Run with `node backend/scripts/seed.js` (after setting `MONGODB_URI`). Implement using the same Mongoose models and logic as the auth register route.

## 8. Troubleshooting

- **CORS errors:** Ensure `CORS_ORIGIN` in backend `.env` matches the frontend origin (e.g. `http://localhost:5173`).
- **401 on API calls:** Token may be expired or missing. Log in again.
- **File upload fails:** Check `UPLOAD_PATH` exists and is writable; ensure file type is allowed (see `backend/middleware/upload.js`).
- **MongoDB connection fails:** Check `MONGODB_URI`, network, and that MongoDB is running (or Atlas IP allowlist).

## 9. Linting / formatting (optional)

Add ESLint and Prettier to both `backend` and `frontend` for consistent style. Run before commits.
