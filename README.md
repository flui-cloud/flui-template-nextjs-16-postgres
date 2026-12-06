# Flui Template — Next.js 16 + PostgreSQL

A demo application built with **Next.js 16** (App Router) and its own **PostgreSQL** database, ready to deploy on [Flui](https://flui.cloud). Flui installs the database with the application: nothing to set up by hand.

Includes:

- Next.js 16 with the App Router and Turbopack
- A PostgreSQL database declared in `flui.yaml` and installed by Flui next to the application
- A home page with a form: items are saved in the database and survive restarts and redeploys
- `/api/health` endpoint, with the database's reachability
- Full CRUD on `/api/items`, stored in PostgreSQL
- OpenAPI 3.1 spec at `/api/openapi`
- Swagger UI at `/docs`
- Multi-stage `#flui-managed` Dockerfile
- Standalone build for a minimal runtime image

## Local development

Start a PostgreSQL, then the app:

```bash
docker run -d --name flui-demo-db -p 5432:5432 \
  -e POSTGRES_USER=app -e POSTGRES_PASSWORD=app -e POSTGRES_DB=app postgres:17-alpine
cp .env.example .env.local
npm install
npm run dev
```

The table and two sample items are created on the first request.

App runs on http://localhost:3000

## Build with Docker

```bash
docker build -t flui-demo-nextjs-postgres .
docker run -p 3000:3000 \
  -e DATABASE_URL=postgres://app:app@host.docker.internal:5432/app \
  flui-demo-nextjs-postgres
```

Then visit:

- http://localhost:3000 — homepage
- http://localhost:3000/api/health — health check
- http://localhost:3000/api/items — items API
- http://localhost:3000/docs — Swagger UI

## Environment variables

See [.env.example](.env.example) for available variables. On Flui, `DATABASE_URL` is set for you.

| Variable | Default | Description |
|----------|---------|-------------|
| `DATABASE_URL` | — | PostgreSQL connection string. On Flui it comes from the `db` service in `flui.yaml` |
| `DATABASE_POOL_SIZE` | `5` | Connections each copy of the app keeps open |
| `APP_NAME` | `Flui Demo Next.js + PostgreSQL` | Application name shown in UI/health |
| `APP_VERSION` | `1.0.0` | Application version |
| `LOG_LEVEL` | `info` | Logging verbosity |
| `PORT` | `3000` | HTTP server port |

## Deploy with Flui

This repo ships with a [`flui.yaml`](./flui.yaml) manifest describing the build strategy, port, healthcheck and resource profile, and the database the application needs:

```yaml
deploy:
  services:
    - name: db
      block: postgresql
      env:
        - name: DATABASE_URL
          fromService: url
```

On the first deploy Flui installs a PostgreSQL from its catalog, waits until it is running, and gives the application its address in `DATABASE_URL`. The password never appears in the manifest. Later deploys reuse the same database.

The address goes through a connection pooler in transaction mode. The app is written for it: each statement or transaction stands on its own, and the schema is created inside one transaction.

From the CLI, with `flui` installed and authenticated against your cluster:

```bash
flui deploy ./flui.yaml
```

The CLI reads the manifest, triggers a build via GitHub Actions and rolls out the workload.

From the UI:

1. Click **Use this template** on GitHub.
2. Connect the new repository to Flui.
3. Click **Deploy**.

Built for [Flui](https://github.com/flui-cloud/flui-core) — see the main repo for cluster setup and CLI installation.

## Project structure

```
.
├── app/                    # Next.js App Router
│   ├── api/
│   │   ├── health/        # GET /api/health
│   │   ├── items/         # GET, POST /api/items + GET, DELETE /api/items/:id
│   │   └── openapi/       # GET /api/openapi (OpenAPI 3.1 spec)
│   ├── docs/              # GET /docs (Swagger UI)
│   ├── layout.tsx
│   ├── actions.ts         # Server actions behind the form
│   ├── page.tsx           # Homepage with the form and the items
│   └── globals.css
├── lib/
│   ├── db.ts              # Connection pool and schema
│   ├── item-input.ts      # Validation shared by the API and the form
│   ├── store.ts           # Items in PostgreSQL
│   └── openapi.ts         # OpenAPI spec definition
├── Dockerfile             # #flui-managed multi-stage build
├── next.config.js
└── package.json
```

## License

MIT
