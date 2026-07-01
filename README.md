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
