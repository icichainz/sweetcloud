SweetCloud is a lightweight cloud deployment and management platform built on top of Caddy Docker Proxy, Docker, Docker Compose, and scripts.

## Apps

- `frontend/`: Next.js dashboard
- `backend/`: Go API server using GORM with SQLite or PostgreSQL

## Local backend

```bash
cd backend
go run ./cmd/sweetcloudd
```

## Docker Compose

SQLite default:

```bash
docker compose up -d --build
```

PostgreSQL option:

```bash
cp .env.example .env
# set SWEETCLOUD_DB_DRIVER=postgres and configure SWEETCLOUD_DB_DSN
docker compose --profile postgres up -d --build
```

Managed app containers should join the external `sweetcloud_apps` network and use Caddy labels. See `examples/app-compose.yml`.
