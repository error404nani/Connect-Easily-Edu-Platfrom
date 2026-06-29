# Connect Easily — Educational Portal

A MERN-stack web application for seamless communication and resource sharing among **Students**, **Faculty**, and **Administrators**.

## Features by Role

| Role | Capabilities |
|------|--------------|
| **Students** | Access learning resources, submit academic doubts, request one-on-one sessions with instructors |
| **Faculty** | Upload materials (images, videos, documents), respond to inquiries, manage session requests |
| **Administrators** | Manage user accounts, monitor registrations, maintain system integrity |

## Tech Stack

- **Frontend:** React 18, React Router, Axios, Tailwind CSS (responsive)
- **Backend:** Node.js, Express.js, JWT, bcrypt
- **Database:** MongoDB with Mongoose
- **Auth:** JWT-based with role-based access control (RBAC)

## Project Structure

```
MINI/
├── backend/          # Express API
│   ├── config/       # DB, env
│   ├── middleware/   # auth, RBAC, upload
│   ├── models/       # User, Resource, Inquiry, SessionRequest
│   ├── routes/       # auth, users, resources, inquiries, sessions
│   └── server.js
├── frontend/         # React app
│   ├── src/
│   │   ├── components/
│   │   ├── context/  # AuthContext
│   │   ├── pages/    # role-specific dashboards
│   │   └── services/ # API client
│   └── package.json
├── docs/
│   ├── ARCHITECTURE.md
│   ├── SETUP.md
│   └── DEPLOYMENT.md
└── README.md
```

## Quick Start

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- npm or yarn

### Backend

```bash
cd backend
npm install
cp .env.example .env   # Set MONGODB_URI, JWT_SECRET
npm run dev
```

API runs at `http://localhost:5000`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

App runs at `http://localhost:5173`.

### Default Admin (first run)

Create an admin user via API or seed script (see `docs/SETUP.md`).

## Documentation

- [Architecture & Design](docs/ARCHITECTURE.md)
- [Setup & Development](docs/SETUP.md)
- [Deployment](docs/DEPLOYMENT.md)
- [API Reference](docs/API.md)

## License

MIT
