<<<<<<< HEAD
# Hospital Management System — Kubernetes Manifests

Yes — backend, frontend, and MongoDB each get their own Deployment/StatefulSet + Service. This is the standard pattern: each scales, updates, and restarts independently. Files are numbered for apply order.

## Files

| File | What it does |
|---|---|
| `00-namespace.yaml` | Creates the `hms` namespace — everything else lives in it |
| `01-secret.yaml` | Holds `JWT_SECRET` |
| `02-configmap.yaml` | Non-secret env vars (Mongo URI, ports, JWT expiry, client URL) |
| `03-mongodb.yaml` | MongoDB as a StatefulSet (stable storage) + headless Service |
| `04-backend.yaml` | Backend Deployment (2 replicas) + ClusterIP Service |
| `05-frontend.yaml` | Frontend Deployment (2 replicas) + LoadBalancer Service |
| `06-ingress.yaml` | Optional — single-hostname routing instead of LoadBalancer |
| `07-seed-job.yaml` | One-time Job to create the default admin user |

## Before you apply anything

1. **Edit `01-secret.yaml`** — set a real `JWT_SECRET` (long random string), not the placeholder.
2. **Edit `02-configmap.yaml`** — set `CLIENT_URL` to wherever your frontend will actually be reachable from (matters for CORS). For local testing with `minikube`/`kind`, `http://localhost` is fine to start.
3. Confirm the image names match what you pushed: `kishoredevops0909/hms-backend:latest` and `kishoredevops0909/hms-frountend:latest` (note the existing typo "frountend" — kept as-is since that's the real repo name).
4. If your images are on a **private** Docker Hub repo, you'll also need an `imagePullSecret` — let me know and I'll add that.

## Apply everything

```bash
kubectl apply -f 00-namespace.yaml
kubectl apply -f 01-secret.yaml
kubectl apply -f 02-configmap.yaml
kubectl apply -f 03-mongodb.yaml
kubectl apply -f 04-backend.yaml
kubectl apply -f 05-frontend.yaml
```

Or all at once (order is preserved by filename prefix):
```bash
kubectl apply -f .
```

## Check everything came up

```bash
kubectl get pods -n hms
kubectl get svc -n hms
```

Wait until backend and frontend pods show `Running` and `1/1` ready. If a backend pod is crash-looping, check:
```bash
kubectl logs -n hms deploy/hms-backend
```
(usually means it can't reach `mongodb` yet — give the StatefulSet a few seconds first, or check `kubectl get pods -n hms` for the mongodb pod status).

## Seed the default admin user (run once)

```bash
kubectl apply -f 07-seed-job.yaml
kubectl logs -n hms job/hms-seed
```
You should see `Default admin created: admin@hospital.com / Admin@123`.

## Access the app

**If using LoadBalancer** (cloud cluster — EKS/GKE/AKS):
```bash
kubectl get svc hms-frontend -n hms
```
Use the `EXTERNAL-IP` shown once it's assigned (can take a minute).

**If using minikube:**
```bash
minikube service hms-frontend -n hms
```

**If using kind or no LoadBalancer support**, switch the frontend Service `type` in `05-frontend.yaml` from `LoadBalancer` to `NodePort`, reapply, then:
```bash
kubectl get svc hms-frontend -n hms
# note the NodePort, e.g. 30080, then visit http://<node-ip>:30080
```

**If using the Ingress instead** (`06-ingress.yaml`):
- Install an ingress controller first if you don't have one: `kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/controller-v1.10.0/deploy/static/provider/cloud/deploy.yaml`
- Edit the `host:` field to your real domain (or remove it to match any host)
- `kubectl apply -f 06-ingress.yaml`
- You'd then also switch `05-frontend.yaml`'s Service `type` to `ClusterIP` since the Ingress handles external traffic instead.

## Updating to a new image version

After pushing a new image tag to Docker Hub:
```bash
kubectl set image deployment/hms-backend hms-backend=kishoredevops0909/hms-backend:1.0.1 -n hms
kubectl set image deployment/hms-frontend hms-frontend=kishoredevops0909/hms-frountend:1.0.1 -n hms
```
Kubernetes does a rolling update automatically — no downtime.

## Cleaning up

```bash
kubectl delete namespace hms
```
This deletes everything in one shot, including the MongoDB data volume (PersistentVolumeClaim) — only do this if you're okay losing the data, or back it up first.

## Notes

- `replicas: 2` on backend/frontend gives basic high availability; bump up or down in the Deployment specs as needed.
- MongoDB is a single replica StatefulSet here for simplicity — fine for dev/staging. For production HA, you'd want a proper Mongo replica set (3 nodes) or a managed MongoDB service (Atlas) instead, since a single-pod StatefulSet still has a single point of failure even with persistent storage.
- Resource `requests`/`limits` are set conservatively — adjust based on your cluster's actual capacity and observed usage (`kubectl top pods -n hms` after metrics-server is installed).
=======
# Hospital Management System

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
>>>>>>> origin/main
