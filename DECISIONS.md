# DECISIONS

Durable record of *why* the project is shaped the way it is, so future sessions
don't re-litigate or contradict past choices. Newest first. Source: Lecture 05.

| Date       | Decision                                              | Reason                                                        | Rejected alternative                          |
| ---------- | ----------------------------------------------------- | ------------------------------------------------------------- | --------------------------------------------- |
| 2026-08-25 | Seed the admin user via a checked-in migration        | Data-changes go through migrations like schema (DATABASE.md); auto-applied by `migration:run`/`init.sh`; idempotent via `ON CONFLICT` | Seed script run by hand; `synchronize`-style bootstrap |
| 2026-08-25 | No `role`/authorization column for the admin seed     | The app has no roles/guards yet; adding an unused column would be speculative (WIP=1, don't expand scope) | Add a `role` enum column now |
| 2026-08-24 | Login API = register + login, stateless JWT (`@nestjs/jwt`) | Login needs users to exist; JWT is the idiomatic Nest default and keeps the server stateless | Login-only (no way to create users); session cookies |
| 2026-08-24 | `bcryptjs` (pure JS) for password hashing, not `bcrypt` | Native `bcrypt` build is unreliable on the Alpine/musl Docker base (needs toolchain / musl prebuilds); pure JS keeps Docker+CI reproducible | `bcrypt` (native); argon2 (also native) |
| 2026-08-24 | UUID PK default `gen_random_uuid()` in the migration | Built into Postgres 16 core — no `uuid-ossp` extension dependency to install | `uuid_generate_v4()` (needs `uuid-ossp`); serial int PK |
| 2026-08-24 | Global `ValidationPipe` via `APP_PIPE` (not `main.ts`) | One registration covers runtime **and** E2E identically; DTO validation can't silently differ between them | `app.useGlobalPipes` in `main.ts` (E2E bypasses it) |
| 2026-08-24 | Test-only `JWT_SECRET` in `test/setup-e2e.ts` | App fails fast without the secret; one setup file keeps every E2E spec bootable without per-spec env writes | Hardcode a fallback secret in code; set env per spec |
| 2026-08-24 | Adopt a router `CLAUDE.md` + split `docs/`            | One giant instruction file rots and loses the middle (L04)    | Single monolithic instructions file           |
| 2026-08-24 | Feature list (`docs/features.md`) is source of truth  | Scheduler/verifier/handoff all depend on one structure (L08)  | Tracking scope only in conversation           |
| 2026-08-24 | E2E required for cross-boundary changes               | Unit tests are blind to boundary defects (L10)                | Trusting unit tests alone                      |
| 2026-08-24 | Enforce controller → service → provider layering      | Establish boundaries early so generated code stays consistent (L10) | Free-form module structure              |
| 2026-08-24 | Keep the Nest CLI scaffold as the initialization base | Start from a template, not an empty dir (L06)                 | Hand-rolling bootstrap/config                  |
| 2026-08-24 | Pin runtime: `.nvmrc` 24.18.0 + `engines` + Docker base | Self-describing, reproducible environment; no guessing versions (L02) | Relying on whatever Node the host has  |
| 2026-08-24 | Multi-stage Dockerfile + compose serve dev & prod     | One env definition for local/editor/CI/prod (L02, L06)        | Separate ad-hoc setup per surface              |
| 2026-08-24 | Data layer = TypeORM 1.x + Postgres 16 (`@nestjs/typeorm`) | Stated project stack; `1.1.0` is current `latest` (0.3.x now `legacy`) | Prisma; raw `pg`; TypeORM 0.3.x        |
| 2026-08-24 | `synchronize: false` — schema only via checked-in migrations | Auto-sync drifts/​drops schema silently (L03 consistency)     | `synchronize: true` in dev                     |
| 2026-08-24 | Single env-driven `data-source.ts` for app **and** CLI | One source of truth for the connection; no duplicated config   | Separate ormconfig for the CLI                 |
| 2026-08-24 | Add `@nestjs/config` alongside the 3 named stack pieces | Idiomatic `.env` loading so local dev isn't half-wired         | Manual `dotenv` require in `main.ts`           |
| 2026-08-24 | E2E requires a running Postgres; unit tests stay DB-free | Real components catch boundary defects (L10); keep units fast  | Mock the DB in E2E too                          |

## Constraints (things that must not silently change)

- Commit only when the user asks; one atomic change per commit.
- Lint must stay at 0 errors; the single scaffold warning must not multiply.
- No secrets or hardcoded ports/URLs in source — read from the environment.
