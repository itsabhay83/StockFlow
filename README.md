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

## Deploy: Render API and Vercel Frontend

Push this repository to GitHub, GitLab, or Bitbucket before deploying.

### 1. Deploy the API and database on Render

1. In Render, select **New > Blueprint** and connect the repository.
2. Render reads the root `render.yaml` file and creates `stockflow-api` and `stockflow-db`.
3. When prompted for `FRONTEND_ORIGIN`, enter the temporary value `http://localhost:3000`.
4. Apply the Blueprint and wait for the API deployment to finish.
5. Open `https://<your-render-service>.onrender.com/health` and confirm it returns `{"status":"ok"}`.

Render injects the private PostgreSQL connection string into `DATABASE_URL`. Do not copy database credentials into the repository.

The included Blueprint uses Render's Free instance types for an assignment/demo deployment. A Free API sleeps after 15 idle minutes, and a Free Render Postgres database expires after 30 days. Upgrade the plans before treating the deployment as persistent production infrastructure.

### 2. Deploy the frontend on Vercel

1. In Vercel, import the same repository as a new project.
2. Set the **Root Directory** to `frontend`.
3. Keep the detected Vite defaults: build command `npm run build` and output directory `dist`.
4. Add the environment variable `VITE_API_BASE_URL=https://<your-render-service>.onrender.com`.
5. Deploy and copy the generated Vercel URL.

### 3. Allow the Vercel origin on Render

1. Open the `stockflow-api` service in Render.
2. Update `FRONTEND_ORIGIN` to your Vercel URL, for example `https://stockflow.example.vercel.app`.
3. Save and redeploy the service.

For multiple allowed origins, provide a comma-separated value:

```text
https://stockflow.example.vercel.app,http://localhost:3000
```

Vite embeds `VITE_API_BASE_URL` during its build. Redeploy the Vercel project after changing that value.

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
