# StockFlow Inventory & Order Management

StockFlow is a containerized inventory console for managing products, customers, and orders. It uses FastAPI, SQLAlchemy, PostgreSQL, React, Tailwind CSS, and Nginx.

## Run With Docker Compose

Create a local environment file and start all three services:

```bash
cp .env.example .env
docker-compose up --build
```

On PowerShell, use:

```powershell
Copy-Item .env.example .env
docker-compose up --build
```

Change `POSTGRES_PASSWORD` and the matching password in `DATABASE_URL` before using the system outside local development.

Open:

- Frontend: http://localhost:3000
- FastAPI docs: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc
- Health check: http://localhost:8000/health

The backend creates its tables on startup and seeds sample products and customers when the database is empty.

## Services

| Service | Purpose | Port |
| --- | --- | --- |
| `db` | PostgreSQL 15 database with persistent volume | internal only |
| `backend` | FastAPI JSON API | `8000` |
| `frontend` | React application served by Nginx | `3000` |

Nginx proxies frontend requests from `/api/*` to the backend service.

## API Summary

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST`, `GET` | `/products` | Create or list products |
| `GET`, `PUT`, `DELETE` | `/products/{id}` | Read, update, or delete a product |
| `POST`, `GET` | `/customers` | Create or list customers |
| `GET`, `DELETE` | `/customers/{id}` | Read or delete a customer |
| `POST`, `GET` | `/orders` | Create or list orders |
| `GET`, `DELETE` | `/orders/{id}` | Read or cancel an order |
| `GET` | `/dashboard/summary` | Dashboard counts, low stock products, and recent orders |

Creating an order deducts stock atomically. Cancelling an order restores it. Duplicate SKUs and emails, invalid quantities, and insufficient stock are rejected.

## Environment Variables

| Variable | Description |
| --- | --- |
| `POSTGRES_DB` | PostgreSQL database name |
| `POSTGRES_USER` | PostgreSQL user |
| `POSTGRES_PASSWORD` | PostgreSQL password |
| `DATABASE_URL` | SQLAlchemy PostgreSQL connection URL used by FastAPI |
| `FRONTEND_ORIGIN` | Allowed CORS origin, normally `http://localhost:3000` |
| `SEED_DATA` | Set to `false` to disable first-run sample data |

For local backend-only development, the API falls back to a SQLite file when `DATABASE_URL` is not set.

## Deployment

The repository includes `render.yaml` for deploying the API and PostgreSQL database on Render, and `frontend/vercel.json` for deploying the React frontend on Vercel.

Production deployments must configure:

| Variable | Service | Description |
| --- | --- | --- |
| `FRONTEND_ORIGIN` | Backend | Allowed frontend origin for CORS |
| `DATABASE_URL` | Backend | PostgreSQL connection string |
| `VITE_API_BASE_URL` | Frontend | Public backend API URL |

## Local Development

Backend:

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```
