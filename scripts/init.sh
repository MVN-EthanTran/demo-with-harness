#!/usr/bin/env bash
#
# scripts/init.sh — bring the app to an executable state.
# Source: Lecture 05 (a fresh session reaches an executable state fast) and
# Lecture 06 (initialization). Encodes the documented "Local setup" flow from
# docs/ENVIRONMENT.md so nobody has to remember the order.
#
# Steps: ensure .env -> install deps -> start Postgres -> wait healthy -> migrate.
# Idempotent: safe to re-run. Honors DB_*/PORT from .env or the shell.
#
# Usage: scripts/init.sh [--no-install]
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

log() { printf '\033[1;34m[init]\033[0m %s\n' "$*"; }
err() { printf '\033[1;31m[init] error:\033[0m %s\n' "$*" >&2; }

skip_install=0
for arg in "$@"; do
  case "$arg" in
    --no-install) skip_install=1 ;;
    -h | --help)
      cat <<'USAGE'
Usage: scripts/init.sh [--no-install]

Brings the app to a runnable state: creates .env (first run), installs deps,
starts Postgres via docker compose, waits for it to be healthy, runs migrations.

Options:
  --no-install   Skip `npm ci` (use when dependencies are already installed).
  -h, --help     Show this help.

Environment:
  Reads .env if present and honors DB_HOST/DB_PORT/DB_USERNAME/DB_PASSWORD/
  DB_DATABASE (e.g. set DB_PORT=5433 in .env if 5432 is taken).
USAGE
      exit 0
      ;;
    *)
      err "unknown option: $arg (try --help)"
      exit 2
      ;;
  esac
done

# 1) .env — create from the example on first run, then load it so the TypeORM
#    CLI (which reads process.env directly, not .env) sees the same DB_* values
#    the app uses. See docs/DATABASE.md.
if [ ! -f .env ]; then
  log "no .env found — creating it from .env.example"
  cp .env.example .env
fi
set -a
# shellcheck disable=SC1091
. ./.env
set +a

# 2) Dependencies — reproducible install from the lockfile (not `npm install`).
if [ "$skip_install" -eq 1 ]; then
  log "skipping dependency install (--no-install)"
else
  log "installing dependencies (npm ci)"
  npm ci
fi

# 3) Postgres.
log "starting Postgres (docker compose up -d db)"
docker compose up -d db

# 4) Wait for the healthcheck (docker-compose.yml defines one for db).
log "waiting for Postgres to become healthy"
cid="$(docker compose ps -q db)"
if [ -z "$cid" ]; then
  err "db container not found after 'compose up'"
  exit 1
fi
status="unknown"
for _ in $(seq 1 30); do
  status="$(docker inspect --format '{{.State.Health.Status}}' "$cid" 2>/dev/null || echo unknown)"
  [ "$status" = "healthy" ] && break
  sleep 1
done
if [ "$status" != "healthy" ]; then
  err "Postgres did not become healthy in time (last status: $status)"
  err "check logs with: docker compose logs db"
  exit 1
fi
log "Postgres is healthy"

# 5) Migrations — bring the schema up to date.
log "running migrations (npm run migration:run)"
npm run migration:run

log "ready. Start the app with:  npm run start:dev"
log "tear everything down with:  scripts/teardown.sh"
