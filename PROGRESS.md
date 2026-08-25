# PROGRESS

Cross-session state. **Read this first (clock in), update it last (clock out).**
Goal: a fresh session reaches an executable state in ~3 minutes. Source: Lecture 05.

## Current state

- **Latest checkpoint:** F2 admin seed user (`admin@example.com` / `Admin@123`,
  via migration) complete and verified. Not yet committed (commit only when asked).
- **Build:** `npm run build` passing.
- **Lint:** 0 errors, 1 warning (`no-floating-promises` in `src/main.ts` — Nest default).
- **Unit tests:** 8/8 passing (no DB needed) — app + `AuthService` + `UsersService`.
- **E2E tests:** 9/9 passing (baseline `/` + 6 auth + 2 admin-seed), verified against
  Dockerized `postgres:16`. DB torn down after; no containers left running.
- **Dev scripts:** `scripts/init.sh` (env up + migrate) and `scripts/teardown.sh`.

> **Env note (this session only):** the sibling project's Postgres was holding
> host port 5432, so F1 was verified with `DB_PORT=5433` (e.g.
> `export DB_PORT=5433` before the DB/migration/E2E commands). On a free host the
> documented commands work as-is on 5432.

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
- **F1 Login API:** `src/users/` (User entity, service, module) + `src/auth/`
  (service, controller, module, register/login DTOs). `POST /auth/register`
  (bcrypt hash, 201, 409 on duplicate) and `POST /auth/login` (JWT via
  `@nestjs/jwt`, 200 / 401). Global `ValidationPipe` via `APP_PIPE` in `AppModule`
  (400 on bad input). Migration `1756000000000-CreateUsers`. JWT config env-driven
  (`JWT_SECRET`, `JWT_EXPIRES_IN`) in `.env.example` + compose. Test env secret via
  `test/setup-e2e.ts`.

- **F2 admin seed:** migration `1756100000000-SeedAdminUser` inserts
  `admin@example.com` (bcrypt hash of `Admin@123`, cost 10) with
  `ON CONFLICT DO NOTHING`; applied by `migration:run` / `scripts/init.sh`.

## In progress

- _(nothing active — WIP = 1 slot is free)_

## Known issues

- `src/main.ts` emits one `no-floating-promises` lint warning (scaffold default).
- `bcryptjs` (pure JS) is used instead of `bcrypt` — the native `bcrypt` build is
  unreliable on the Alpine/musl Docker base (see `DECISIONS.md`).
- The admin seed uses **well-known demo credentials** — do not apply it to a real
  production database (rotate/remove there). Flagged in the migration.

## Next steps

1. Pick the next feature from [`docs/features.md`](docs/features.md); set it `active`.
2. Implement it within the layer boundaries (`docs/ARCHITECTURE.md`).
3. Run the Full Check; move the feature to `passing` only when its command is green.
4. Update this file and run the Session Exit Checklist before stopping.
