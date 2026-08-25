# Feature List

_The single source of truth for what needs to be done._ Source: Lectures 07, 08.
When this list and the conversation disagree, **this list wins**.

## Rules

- Each feature carries the **triple**: behavior + verification command + state
  (+ evidence once passing).
- States: `not_started` → `active` → `passing` (or `blocked`).
- **Exactly one** feature may be `active` at a time (WIP = 1).
- A feature becomes `passing` **only** when its verification command actually runs
  green. Do not self-promote on the basis that the code looks right.
- Granularity = completable and verifiable in one session. Too broad
  ("implement users") and too narrow ("add a field") are both wrong; aim for
  "a user-visible behavior with a command that proves it."
- Found new work mid-task? Add it here as `not_started`; don't expand the active one.

## Features

| ID  | Behavior                                              | Verification                                  | State       | Evidence |
| --- | ----------------------------------------------------- | --------------------------------------------- | ----------- | -------- |
| F0  | App boots (incl. Postgres connection) and `GET /` returns `Hello World!` | `docker compose up -d db && npm run test:e2e` | passing | `test/app.e2e-spec.ts` (baseline) |
| F1  | Login API: `POST /auth/register` creates a user (bcrypt-hashed password); `POST /auth/login` returns a JWT for valid credentials, 401 otherwise; duplicate email → 409; bad input → 400 | `docker compose up -d db && npm run migration:run && npm run test:e2e` | passing | `test/auth.e2e-spec.ts` (6 cases green); unit `src/auth/auth.service.spec.ts`, `src/users/users.service.spec.ts` |
| F2  | Seed admin user (`admin@example.com` / `Admin@123`, bcrypt-hashed) via migration; the seeded account can log in | `docker compose up -d db && npm run migration:run && npm run test:e2e` | passing | `src/migrations/1756100000000-SeedAdminUser.ts`; `test/admin-seed.e2e-spec.ts` (login 200 / wrong-pw 401) |

> F0 is the scaffold baseline. Add real features as F1, F2, … Keep the table
> ordered by intended work sequence.
