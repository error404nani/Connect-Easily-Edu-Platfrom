# Connect Easily — Deployment Guide

This document outlines how to deploy the Connect Easily MERN application to a cloud platform with scalability and performance in mind.

## Architecture overview

- **Frontend:** Static React build (HTML, JS, CSS) served by a web server or CDN.
- **Backend:** Node.js (Express) API; stateless so it can scale horizontally.
- **Database:** MongoDB (Atlas recommended for production).
- **File storage:** Local uploads for single-instance; use **S3** or **Cloudinary** for multi-instance or scalability.

## 1. Environment and security

- Set **NODE_ENV=production**.
- Use a **strong JWT_SECRET** (e.g. 32+ random bytes).
- Set **MONGODB_URI** to your production MongoDB (Atlas) connection string; use a dedicated database user with minimal required privileges.
- Configure **CORS** to allow only your frontend origin(s), e.g. `https://yourapp.com`.
- Never commit `.env` or secrets; use the platform’s environment variable configuration.

## 2. Database (MongoDB Atlas)

1. Create a cluster at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a database user and note the password.
3. Add your deployment server IP (or 0.0.0.0 for cloud IPs) to the network access list, or use VPC peering if applicable.
4. Get the connection string and set it as **MONGODB_URI** (include username, password, and database name).
5. Enable backups and consider indexes for `users.role`, `users.email`, `resources.uploadedBy`, `inquiries.askedBy`, `sessionrequests.instructor` / `student` for better performance.

## 3. File uploads in production

For a single server you can keep using local disk and serve files via Express (e.g. `/uploads`). For multiple instances or better scalability:

- Use **AWS S3** or **Cloudinary** (or similar).
- In the backend, after `multer` (or equivalent) receives the file, upload it to the cloud and store the returned **URL** in `Resource.fileUrl`.
- Serve files via that URL (or through a CDN). Remove dependency on local `UPLOAD_DIR` for production.

## 4. Backend deployment (Node.js + Express)

### Option A — PaaS (Render, Railway, Heroku, etc.)

1. Connect your repo to the platform.
2. Set **root** or **start command** to the backend (e.g. `cd backend && npm install && npm start`), or deploy the backend as a separate service.
3. Set all environment variables (see section 1).
4. Set **PORT** if the platform provides it (e.g. Render sets `PORT` automatically).
5. Use the generated URL (e.g. `https://your-api.onrender.com`) as the API base for the frontend.

### Option B — VPS (e.g. Ubuntu + PM2)

1. Install Node.js and PM2: `npm install -g pm2`.
2. Clone the repo and run `cd backend && npm ci --omit=dev`.
3. Create a `.env` with production values.
4. Start with PM2: `pm2 start server.js --name connect-easily-api`.
5. Use a reverse proxy (Nginx) in front: proxy `/api` and `/uploads` to `http://localhost:5000`.
6. Enable HTTPS with Let’s Encrypt (e.g. Certbot).

### Scalability

- Run multiple instances of the API behind a **load balancer** (e.g. AWS ALB, Nginx).
- Keep the API **stateless**; store files in S3/Cloudinary and sessions in JWT (or optional Redis for blacklist/rate limiting).

## 5. Frontend deployment

1. Build: `cd frontend && npm ci && npm run build`.
2. Set the API base URL at build time (e.g. Vite `VITE_API_URL=https://your-api.example.com`) and use it in `src/services/api.js` for `baseURL` if you don’t use relative `/api` behind the same host.
3. Deploy the contents of `frontend/dist`:
   - **Vercel / Netlify:** Connect the repo, set build command `npm run build` and publish directory `frontend/dist` (or set root to `frontend`).
   - **Same server as API:** Configure Nginx to serve `frontend/dist` for `/` and proxy `/api` and `/uploads` to the Node backend.

### Nginx example (API + frontend on same server)

```nginx
server {
  listen 80;
  server_name yourapp.com;
  root /var/www/connect-easily/frontend/dist;
  index index.html;
  location / {
    try_files $uri $uri/ /index.html;
  }
  location /api {
    proxy_pass http://localhost:5000;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
  location /uploads {
    proxy_pass http://localhost:5000;
  }
}
```

## 6. Post-deployment checklist

- [ ] HTTPS everywhere (redirect HTTP → HTTPS).
- [ ] CORS limited to your frontend origin.
- [ ] JWT_SECRET and MongoDB credentials are not in the repo.
- [ ] MongoDB network access and user permissions are correct.
- [ ] File uploads use cloud storage if you run more than one API instance.
- [ ] Health check: `GET /api/health` returns 200.
- [ ] Smoke test: login, load resources, create inquiry, request session (per role).

## 7. Monitoring and maintenance

- Use the platform’s logging and error tracking (e.g. Sentry, Logtail).
- Monitor API response times and MongoDB slow queries; add indexes as needed.
- Plan for backups (MongoDB Atlas backups, DB dumps).
- Keep Node and dependencies updated for security patches.
