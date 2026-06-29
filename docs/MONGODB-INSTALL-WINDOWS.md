# Installing MongoDB on Windows

You have **two options**: install MongoDB locally on your PC, or use **MongoDB Atlas** (cloud, no install).

---

## Option A: MongoDB Atlas (easiest — no install)

1. Go to **[https://www.mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)** and sign up (free).
2. Create a **free cluster** (e.g. M0).
3. Create a **database user**: Database Access → Add New User → set username and password (remember them).
4. **Network Access** → Add IP Address → allow `0.0.0.0/0` for development (or your current IP for more security).
5. Click **Connect** on your cluster → **Connect your application** → copy the connection string (looks like `mongodb+srv://<username>:<password>@cluster0.example.mongodb.net/`).
6. Replace `<password>` in that string with your database user password. Use it as `MONGODB_URI` in your backend `.env`:
   ```env
   MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.example.mongodb.net/connect-easily?retryWrites=true&w=majority
   ```
7. No local MongoDB install needed. Your Connect Easily backend will use this URL.

---

## Option B: Install MongoDB locally (Windows)

### 1. Download the installer

1. Open **[MongoDB Community Download](https://www.mongodb.com/try/download/community)**.
2. Choose:
   - **Version:** 8.0 (or latest)
   - **Platform:** Windows
   - **Package:** msi
3. Click **Download**.

### 2. Run the installer

1. Double-click the downloaded `.msi` file.
2. Accept the license.
3. Choose **Complete** setup (recommended).
4. On **Service Configuration**:
   - Check **Install MongoDB as a Service** (so it starts automatically).
   - Leave default **MongoDB** service name and **Network Service** user.
5. Optionally **uncheck** "Install MongoDB Compass" if you don’t need the GUI.
6. Click **Install** and finish the wizard.

### 3. Check that MongoDB is running

1. Press `Win + R`, type `services.msc`, press Enter.
2. Find **MongoDB** in the list — status should be **Running**.
3. If it’s stopped, right‑click → **Start**.

### 4. Use it in Connect Easily

In your backend `.env`:

```env
MONGODB_URI=mongodb://localhost:27017/connect-easily
```

### 5. (Optional) Install MongoDB Shell (mongosh)

The server installer does **not** include the shell. To use the command-line shell:

1. Go to **[mongosh install](https://www.mongodb.com/docs/mongodb-shell/install/)**.
2. Download the Windows installer and run it.
3. You can then run `mongosh` in a terminal to connect to `mongodb://localhost:27017`.

---

## After installation (either option)

1. In `backend`, ensure `.env` has the correct `MONGODB_URI`.
2. Start the backend: `cd backend && npm run dev`.
3. You should see: `MongoDB connected: ...`.

If the backend fails to connect:

- **Atlas:** Check username/password in the URL, IP allowlist, and that the cluster is running.
- **Local:** Check that the MongoDB service is running in `services.msc`.
