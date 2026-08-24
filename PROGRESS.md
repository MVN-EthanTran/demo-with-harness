# PROGRESS

Cross-session state. **Read this first (clock in), update it last (clock out).**
Goal: a fresh session reaches an executable state in ~3 minutes. Source: Lecture 05.

## Current state

- **Latest checkpoint:** initialization — Nest starter + harness docs + TypeORM/Postgres
  stack wired in. Not yet committed (commit only when the user asks).
- **Build:** `npm run build` passing.
- **Lint:** 0 errors, 1 warning (`no-floating-promises` in `src/main.ts` — Nest default).
- **Unit tests:** 1/1 passing (no DB needed).
- **E2E tests:** 1/1 passing, verified against Dockerized `postgres:16`
  (`docker compose up -d db`). DB torn down after; no containers left running.

## Completed

- Nest starter scaffold in place (`src/`, `test/`).
- Harness instructions authored: `CLAUDE.md`, `docs/` (ARCHITECTURE, CONVENTIONS,
  TESTING, VERIFICATION, ENVIRONMENT, features), `PROGRESS.md`, `DECISIONS.md`.
- Reproducible environment authored: `.nvmrc`, `package.json` `engines`,
  multi-stage `Dockerfile`, `docker-compose.yml`, `.dockerignore`, `.env.example`,
  `.devcontainer/`. `docker compose config` validates.
- TypeORM + Postgres stack integrated: deps (`@nestjs/typeorm`, `typeorm`, `pg`,
  `@nestjs/config`), `src/config/data-source.ts`, `src/database/database.module.ts`,
  `ConfigModule`+`DatabaseModule` in `AppModule`, migration scripts, `db` service in
  compose, `docs/DATABASE.md`. Verified: build + unit + E2E (against real Postgres).

## In progress

- _(nothing active — WIP = 1 slot is free)_

## Known issues

- `src/main.ts` emits one `no-floating-promises` lint warning (scaffold default).

## Next steps

1. Pick the next feature from [`docs/features.md`](docs/features.md); set it `active`.
2. Implement it within the layer boundaries (`docs/ARCHITECTURE.md`).
3. Run the Full Check; move the feature to `passing` only when its command is green.
4. Update this file and run the Session Exit Checklist before stopping.
