# SweetCloud Deployment

This guide describes how to deploy the SweetCloud MVP control plane and how managed app containers are expected to interact with it.

## Requirements

- Docker Engine
- Docker Compose plugin
- Ports `80` and `443` available for Caddy, unless overridden
- Access to `/var/run/docker.sock`

SweetCloud uses Docker socket access to manage app containers. Treat the API container as host-admin privileged.

## Quick Start

```bash
cp .env.example .env
docker compose up -d --build
```

The default stack starts:

- `sweetcloud-api`
- `sweetcloud-caddy`
- `sweetcloud_control` network
- `sweetcloud_apps` network
- SQLite database volume
- Caddy data/config volumes

The API is exposed on:

```text
http://localhost:8080
```

Health check:

```bash
curl http://localhost:8080/healthz
```

## First Admin User

Create the first admin user with the management CLI:

```bash
docker compose exec api sweetcloudctl users create \
  --email admin@example.com \
  --name "Admin User" \
  --password "change-me" \
  --role admin
```

List users:

```bash
docker compose exec api sweetcloudctl users list
```

## Database Options

### SQLite

SQLite is the default.

```env
SWEETCLOUD_DB_DRIVER=sqlite
SWEETCLOUD_DB_DSN=/var/lib/sweetcloud/sweetcloud.db
```

### PostgreSQL

Enable the Postgres profile:

```bash
cp .env.example .env
```

Set:

```env
SWEETCLOUD_DB_DRIVER=postgres
SWEETCLOUD_DB_DSN=host=postgres user=sweetcloud password=sweetcloud dbname=sweetcloud port=5432 sslmode=disable TimeZone=UTC
POSTGRES_DB=sweetcloud
POSTGRES_USER=sweetcloud
POSTGRES_PASSWORD=sweetcloud
```

Start:

```bash
docker compose --profile postgres up -d --build
```

## Networks

SweetCloud creates two Docker networks:

```text
sweetcloud_control
sweetcloud_apps
```

Use `sweetcloud_control` for control-plane services like the API and database.

Use `sweetcloud_apps` for managed application containers that need Caddy routing.

Managed app Compose files should include:

```yaml
networks:
  sweetcloud_apps:
    external: true
```

## Caddy Docker Proxy

Caddy Docker Proxy watches Docker labels and configures HTTP routing automatically.

Example app service:

```yaml
services:
  demo-web:
    image: nginx:alpine
    restart: unless-stopped
    labels:
      caddy: demo.example.com
      caddy.reverse_proxy: "{{upstreams 80}}"
    networks:
      - sweetcloud_apps

networks:
  sweetcloud_apps:
    external: true
```

See:

```text
examples/app-compose.yml
```

## Deploying Apps

Create an app record:

```bash
docker compose exec api sweetcloudctl apps create \
  --name demo-web \
  --project commerce \
  --image nginx:alpine \
  --domain demo.example.com \
  --port 80 \
  --env NODE_ENV=production
```

Deploy it:

```bash
docker compose exec api sweetcloudctl apps deploy --name demo-web
```

SweetCloud writes generated files under:

```text
/var/lib/sweetcloud/apps/{project}/{app}/
```

Each app directory contains:

```text
.env
docker-compose.yml
```

View logs:

```bash
docker compose exec api sweetcloudctl apps logs --name demo-web --tail 200
```

## API Deployment Endpoint

Deploy through HTTP:

```bash
curl -X POST http://localhost:8080/api/v1/applications/demo-web/deploy \
  -H "Content-Type: application/json" \
  -d '{"pull":true}'
```

Read logs:

```bash
curl "http://localhost:8080/api/v1/applications/demo-web/logs?tail=200"
```

## Common Commands

Check API health:

```bash
curl http://localhost:8080/healthz
```

Show database stats:

```bash
docker compose exec api sweetcloudctl db stats
```

List projects:

```bash
docker compose exec api sweetcloudctl projects list
```

List apps:

```bash
docker compose exec api sweetcloudctl apps list
```

List project domains:

```bash
docker compose exec api sweetcloudctl list domains --project commerce
```

Restart the API:

```bash
docker compose restart api
```

View API logs:

```bash
docker compose logs -f api
```

View Caddy logs:

```bash
docker compose logs -f caddy
```

## Updating SweetCloud

```bash
docker compose pull
docker compose up -d --build
```

The API runs GORM migrations on startup.

## Stopping

Stop the stack:

```bash
docker compose down
```

Stop and remove volumes:

```bash
docker compose down -v
```

Only use `-v` when you intentionally want to delete SQLite data, Caddy certs, and Postgres data.

## Troubleshooting

If Caddy does not route to an app:

```bash
docker network inspect sweetcloud_apps
docker compose logs -f caddy
docker inspect <container-name>
```

Check that:

- the app container is attached to `sweetcloud_apps`
- the app has `caddy` labels
- the domain points to the host
- ports `80` and `443` are reachable

If deployment fails:

```bash
docker compose exec api sweetcloudctl apps logs --name <app>
docker compose exec api sweetcloudctl list deployments --project <project>
docker compose logs -f api
```

If using PostgreSQL, verify database health:

```bash
docker compose --profile postgres ps
docker compose --profile postgres logs -f postgres
```
