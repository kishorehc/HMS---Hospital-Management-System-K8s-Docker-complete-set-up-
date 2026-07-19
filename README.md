# Hospital Management System - CHECK OUT K8S FILE IN MY REPO FOR DOCUMANTATION

Full-stack hospital management system: React + Tailwind frontend, Node/Express + MongoDB backend, JWT authentication, role-based access control.

Implemented modules: Auth (login/profile/change password), Patients, Doctors, Rooms, Diagnoses, Medications, Billing (with payments), Admin dashboard (stats, revenue, room occupancy, overdue bills), User management.

## Prerequisites
- Node.js 18+
- MongoDB (local install or Docker)
- npm

## Option A — Run locally (recommended for development)

### 1. Start MongoDB
If you don't already have MongoDB running:
```bash
docker run -d -p 27017:27017 --name hospital-mongodb mongo:latest
```
Or install MongoDB locally and run `mongod`.

### 2. Backend setup
```bash
cd backend
cp .env.example .env
npm install
npm run seed     # creates default admin + sample doctors/rooms
npm run dev       # starts on http://localhost:5000
```

### 3. Frontend setup (in a new terminal)
```bash
cd frontend
cp .env.example .env
npm install
npm start          # starts on http://localhost:3000
```

### 4. Log in
Open http://localhost:3000 and log in with:
```
Email: admin@hospital.com
Password: Admin@123
```

## Option B — Run with Docker Compose

```bash
docker compose up --build -d
```
This starts MongoDB, the backend (port 5000), and frontend (port 3000, served via nginx).

After containers are up, seed the database once:
```bash
docker compose exec backend npm run seed
```

Then open http://localhost:3000 and log in with the admin credentials above.

To stop:
```bash
docker compose down        # add -v to also wipe the database volume
```

## Project structure
```
hospital-management-system/
├── backend/        Express API (models, controllers, routes, middleware)
├── frontend/        React app (pages, components, context, services)
└── docker-compose.yml
```

## API overview
- `POST /api/auth/login` — login, returns JWT
- `GET/POST/PUT/DELETE /api/patients` — patient CRUD
- `GET/POST/PUT/DELETE /api/doctors` — doctor CRUD
- `GET/POST/PUT/DELETE /api/rooms` — room CRUD (+ `/api/rooms/available`)
- `GET/POST/PUT/DELETE /api/diagnoses` — diagnosis CRUD
- `GET/POST/PUT/DELETE /api/medications` — medication CRUD
- `GET/POST/PUT/DELETE /api/billing` — billing CRUD (+ `/api/billing/:id/pay`)
- `GET /api/admin/dashboard` — aggregate stats
- `GET/POST/PUT/DELETE /api/users` — user management (admin only)

All endpoints except `/auth/login` and `/auth/register`(admin-protected) require a `Authorization: Bearer <token>` header.

## Notes / what's intentionally simplified
This is a working foundation covering the core CRUD/auth/billing/dashboard flows from the spec. Not included out of the box (left as extension points): PDF invoice generation, email/SMS notifications, appointment scheduling, lab/inventory modules, audit logs, multi-language support, and automated tests. The codebase is structured (models/controllers/routes separated, reusable CRUD factory, reusable React components) so these are straightforward to add.

## Default credentials
```
Admin — admin@hospital.com / Admin@123
```
Create additional staff users (Doctor/Nurse/Receptionist/Lab Technician roles) via the `/api/auth/register` endpoint (admin token required) or the Users API.
