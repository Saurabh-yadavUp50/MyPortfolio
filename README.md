# Saurabh Portfolio — MERN Stack CMS

A dynamic personal portfolio website with a private Admin CMS built with MongoDB, Express.js, React.js (Vite + Tailwind CSS + Framer Motion), and Node.js.

## Folder Structure

- `frontend/` — Public portfolio (`Home`, `About`, `Education`, `Skills`, `Projects`, `Contact`, Dark/Light mode) and private Admin Dashboard (`/admin/login`, `/admin/dashboard`)
- `backend/` — REST API, Mongoose models, JWT + HttpOnly cookie auth, bcrypt hashing, Cloudinary/local upload handling, email notifications, and one-time admin seed script

## Quick Local Setup

### 1. Configure MongoDB Connection

Open `backend/.env` and paste your MongoDB Atlas (or local MongoDB) connection string into `MONGODB_URI`:

```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/saurabh-portfolio?retryWrites=true&w=majority
```

### 2. Install Dependencies (if needed)

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 3. Seed Admin Account & Initial Placeholder Portfolio Data

From inside `backend/`:

```bash
npm run seed:admin
npm run seed:data
```

### 4. Run Backend & Frontend

In terminal 1 (`backend/`):
```bash
npm run dev
```

In terminal 2 (`frontend/`):
```bash
npm run dev
```

- Public Portfolio: `http://localhost:5173`
- Private Admin Login: `http://localhost:5173/admin/login`

## Verification Commands

- Backend tests: `cd backend && npm test`
- Frontend production build: `cd frontend && npm run build`
- Frontend lint: `cd frontend && npm run lint`
