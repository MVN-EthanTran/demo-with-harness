#!/usr/bin/env bash
#
# scripts/teardown.sh — stop the app's services and leave a clean state.
# Source: Lecture 12 (leave a clean handoff — no containers left running).
# The inverse of scripts/init.sh.
#
# Default: stop and remove the docker compose containers, keeping the Postgres
# data volume so a later `init` keeps existing data. Pass --volumes to also drop
# the data volume for a from-scratch reset.
#
# Usage: scripts/teardown.sh [--volumes]
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

log() { printf '\033[1;34m[teardown]\033[0m %s\n' "$*"; }

remove_volumes=0
for arg in "$@"; do
  case "$arg" in
    -v | --volumes) remove_volumes=1 ;;
    -h | --help)
      cat <<'USAGE'
Usage: scripts/teardown.sh [--volumes]

Stops and removes the docker compose services (app, db).

Options:
  -v, --volumes   Also remove the Postgres data volume (DESTROYS DB data).
  -h, --help      Show this help.
USAGE
      exit 0
      ;;
    *)
      printf '[teardown] error: unknown option: %s (try --help)\n' "$arg" >&2
      exit 2
      ;;
  esac
done

# Load .env so compose resolves the same project variables (e.g. DB_PORT) it was
# started with; harmless if absent.
if [ -f .env ]; then
  set -a
  # shellcheck disable=SC1091
  . ./.env
  set +a
fi

if [ "$remove_volumes" -eq 1 ]; then
  log "stopping services and removing volumes (docker compose down -v)"
  docker compose down -v
else
  log "stopping services (docker compose down)"
  docker compose down
fi

log "done — no project containers left running."
