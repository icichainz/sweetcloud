# SweetCloud Backend

Go API for the SweetCloud MVP.

## Run

```bash
go run ./cmd/sweetcloudd
```

The API listens on `:8080` by default. Override it with:

```bash
SWEETCLOUD_API_ADDR=:8081 go run ./cmd/sweetcloudd
```

## Database

The backend uses GORM.

SQLite is the default:

```bash
SWEETCLOUD_DB_DRIVER=sqlite \
SWEETCLOUD_DB_DSN=data/sweetcloud.db \
go run ./cmd/sweetcloudd
```

PostgreSQL is supported:

```bash
SWEETCLOUD_DB_DRIVER=postgres \
SWEETCLOUD_DB_DSN="host=localhost user=sweetcloud password=sweetcloud dbname=sweetcloud port=5432 sslmode=disable TimeZone=UTC" \
go run ./cmd/sweetcloudd
```

The server runs `AutoMigrate` on startup and seeds MVP data when the database is empty.

## Docker Compose

From the repository root:

```bash
docker compose up -d --build
```

To run with PostgreSQL:

```bash
cp .env.example .env
# edit SWEETCLOUD_DB_DRIVER and SWEETCLOUD_DB_DSN for postgres
docker compose --profile postgres up -d --build
```

The compose stack creates:

- `sweetcloud_control` for SweetCloud control-plane services
- `sweetcloud_apps` for Caddy and managed app containers
- Docker socket mounts for Docker API access and Caddy Docker Proxy discovery

Managed app containers should join the external `sweetcloud_apps` network and expose Caddy labels. See `../examples/app-compose.yml`.

## Initial Endpoints

- `GET /healthz`
- `GET /api/v1/projects`
- `POST /api/v1/projects`
- `GET /api/v1/projects/{slug}`
- `GET /api/v1/applications`
- `POST /api/v1/applications`
- `GET /api/v1/applications/{name}`
- `POST /api/v1/applications/{name}/deploy`
- `GET /api/v1/applications/{name}/logs`
- `GET /api/v1/deployments`
- `GET /api/v1/deployments/{id}`
- `GET /api/v1/domains`
- `GET /api/v1/secrets`
- `GET /api/v1/volumes`
- `GET /api/v1/services`
- `GET /api/v1/registries`
- `GET /api/v1/backups`
- `GET /api/v1/activity`

Most collection endpoints accept `?project={slug}`.

## Management CLI

The backend also ships `sweetcloudctl`, a Django-style management command.

Examples:

```bash
go run ./cmd/sweetcloudctl --help
go run ./cmd/sweetcloudctl db migrate
go run ./cmd/sweetcloudctl db stats

go run ./cmd/sweetcloudctl users create \
  --email admin@example.com \
  --name "Admin User" \
  --password "change-me" \
  --role admin

go run ./cmd/sweetcloudctl users list
go run ./cmd/sweetcloudctl users disable --email admin@example.com

go run ./cmd/sweetcloudctl projects create \
  --slug commerce \
  --name Commerce \
  --owner platform \
  --environment production

go run ./cmd/sweetcloudctl apps create \
  --name demo-web \
  --project commerce \
  --image nginx:alpine \
  --domain demo.sweetcloud.local \
  --port 80

go run ./cmd/sweetcloudctl apps deploy --name demo-web
go run ./cmd/sweetcloudctl apps logs --name demo-web --tail 200

go run ./cmd/sweetcloudctl list domains --project commerce
go run ./cmd/sweetcloudctl list activity --format json
```

Inside the API container:

```bash
docker compose exec api sweetcloudctl db stats
docker compose exec api sweetcloudctl users list
docker compose exec api sweetcloudctl apps deploy --name demo-web
```
