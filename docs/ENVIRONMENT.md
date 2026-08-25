# Environment

_Read when setting up, or when a "works on my machine" difference appears._
Source: Lecture 02 (*Environment* pillar) and Lecture 06 (initialization).

The environment is **self-describing and reproducible**: the runtime is pinned,
dependencies are locked, and one container definition serves local dev, the
editor, and production. An agent should never have to guess versions.

## Pinned runtime

| What      | Pin                                   | Where                                  |
| --------- | ------------------------------------- | -------------------------------------- |
| Node      | `24.18.0`                             | `.nvmrc`, `Dockerfile` base image      |
| Node range| `>=24.0.0 <25.0.0`                    | `package.json` → `engines`             |
| npm       | `>=11`                                | `package.json` → `engines`             |
| Postgres  | `16-alpine`                           | `docker-compose.yml` → `db` service    |
| Deps      | exact tree                            | `package-lock.json` (install with `npm ci`) |

Keep `.nvmrc`, the `Dockerfile` `FROM` tag, and `engines.node` **in sync**. If you
bump Node, change all three and record it in `DECISIONS.md`.

## Local setup (host)

```bash
nvm use                    # picks up .nvmrc (24.18.0)
npm ci                     # reproducible install from the lockfile — not `npm install`
cp .env.example .env
docker compose up -d db    # Postgres on :5432 (the app needs a DB to boot)
npm run migration:run      # apply migrations (once there are any)
npm run start:dev          # http://localhost:3000
```

Use `npm ci` (not `npm install`) so the lockfile is the source of truth and the
tree can't drift. The app opens a Postgres connection at startup, so `db` must be
up (or point the `DB_*` vars at another Postgres).

**Shortcut:** `scripts/init.sh` runs the whole sequence above (create `.env`,
`npm ci`, start Postgres, wait for healthy, run migrations); `scripts/teardown.sh`
stops and removes the containers (`--volumes` also drops the DB data). Both honor
`DB_*` from `.env` and are safe to re-run.

## Reproducible dev (Docker)

```bash
docker compose up --build                 # live-reload dev server on :3000
docker compose run --rm app npm test      # unit suite, same runtime as CI
docker compose run --rm app npm run test:e2e
```

The compose service builds the `Dockerfile` `dev` stage. A named
`node_modules` volume shadows the host mount so the in-container install is used.

## Production image

```bash
docker build --target production -t demo-with-harness .
docker run -p 3000:3000 --env-file .env demo-with-harness
```

The `production` stage installs prod-only deps (`npm ci --omit=dev`) and runs the
compiled output (`node dist/main`). Build and runtime share the same base image.

## Devcontainer

`.devcontainer/devcontainer.json` reuses the `Dockerfile` `dev` stage, so VS Code
/ Codespaces run the **same** Node runtime as CLI and CI — one environment, three
entry points.

## Configuration

- All runtime config comes from environment variables, documented in
  `.env.example` and loaded by `@nestjs/config`. `PORT`/`NODE_ENV` drive the HTTP
  server; `DB_*` drive the Postgres connection (`src/config/data-source.ts`).
- `.env` is git-ignored — never commit real values. Commit `.env.example` only.
- No secrets, ports, or URLs hardcoded in source (see `docs/CONVENTIONS.md`).
- Database specifics (migrations, entities, test strategy): `docs/DATABASE.md`.

## Files that define the environment

| File                              | Role                                          |
| --------------------------------- | --------------------------------------------- |
| `.nvmrc`                          | Pins the Node version for `nvm`               |
| `package.json` → `engines`        | Enforces Node/npm range on install            |
| `package-lock.json`               | Locks the exact dependency tree               |
| `Dockerfile`                      | Multi-stage build: deps → build → dev / production |
| `docker-compose.yml`              | One-command reproducible dev environment      |
| `.dockerignore`                   | Keeps the build context clean & reproducible  |
| `.devcontainer/devcontainer.json` | Editor environment matching the container     |
| `.env.example`                    | Documents every environment variable          |
| `src/config/data-source.ts`       | Env-driven Postgres connection (app + CLI)     |
