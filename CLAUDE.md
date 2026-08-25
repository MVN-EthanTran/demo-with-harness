# CLAUDE.md

Entry point for AI coding agents working in **demo-with-harness**. This file is a
**router, not an encyclopedia** — it stays short on purpose. Detailed context lives
in focused docs under `docs/` (Lecture 04: *Split Instructions Across Files*).

This repo is itself meant to be a worked example of a good harness for a NestJS app.

## What This Project Is

`demo-with-harness` is a **NestJS 11 + TypeScript** server-side application backed
by **Postgres via TypeORM** (the Nest CLI starter, built out feature by feature).
It is the "with a harness" counterpart in the Harness Engineering course.

- HTTP layer: NestJS controllers over Express (`@nestjs/platform-express`).
- Data layer: TypeORM 1.x + Postgres (`@nestjs/typeorm`, `pg`); config via `@nestjs/config`.
- Language: TypeScript 5.7, `target` ES2023, `strictNullChecks` on.
- Tests: Jest (unit `*.spec.ts` under `src/`) + Supertest E2E (`test/`).

## Start Here (every session)

1. **Clock in** — read [`PROGRESS.md`](PROGRESS.md) (where we are) and
   [`DECISIONS.md`](DECISIONS.md) (why things are the way they are).
2. Read [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — layers, module layout, boundaries.
3. Read [`docs/CONVENTIONS.md`](docs/CONVENTIONS.md) **before writing code**.
4. Read [`docs/TESTING.md`](docs/TESTING.md) before adding or changing tests.
5. Check [`docs/features.md`](docs/features.md) — the feature list is the single
   source of truth for what to work on next.
6. Confirm a clean baseline: `npm ci && npm run build && npm test`.

## Commands

| Task                 | Command                    |
| -------------------- | -------------------------- |
| Init env (one-shot)  | `scripts/init.sh`          |
| Teardown env         | `scripts/teardown.sh`      |
| Install (locked)     | `npm ci`                   |
| Dev server (watch)   | `npm run start:dev`        |
| Type-check + build   | `npm run build`            |
| Lint (autofix)       | `npm run lint`             |
| Unit tests           | `npm test`                 |
| E2E tests            | `npm run test:e2e`         |
| Format               | `npm run format`           |
| Start Postgres only  | `docker compose up -d db`  |
| Run migrations       | `npm run migration:run`    |
| Reproducible dev     | `docker compose up --build` |

**Full check (run before declaring done):**

```
npm run lint && npm run build && npm test && npm run test:e2e
```

Node 24 / npm 11. There is no separate typecheck script — `npm run build`
(`nest build`) runs `tsc` and fails on type errors.

## Hard Rules (non-negotiable)

Keep this list short. New detailed rules belong in the right `docs/` file, not here.

- **MUST verify before declaring done.** Run the Full Check above and report its
  real output. Never claim a success you did not observe (Lecture 09).
- **MUST work one feature at a time (WIP = 1).** Finish and verify the active
  feature end-to-end before starting the next. No incidental refactors mid-task
  (Lecture 07). See *Work Rules* below.
- **MUST NOT self-promote a feature to `passing`.** A feature reaches `passing`
  only when its verification command actually runs green (Lecture 08).
- **MUST respect layer boundaries:** controller → service → provider/repository.
  Controllers hold no business logic; services do no HTTP concerns
  ([`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)).
- **MUST leave a clean handoff.** Satisfy the Session Exit Checklist below before
  ending a session (Lecture 12).
- **MUST keep the repo the source of truth.** If you learned something a fresh
  session would need, write it into the repo (docs / `PROGRESS.md` / `DECISIONS.md`),
  not just the chat (Lecture 03).
- **MUST NOT commit** unless the user asks. When you do, one atomic change per
  commit; message says *what* and *why*.

## Work Rules (Lecture 07 + 08)

- Exactly **one** feature in `active` state at a time in [`docs/features.md`](docs/features.md).
- Every feature entry carries a **verification command**. "Looks correct" is not
  evidence — a green command is.
- Do not expand scope beyond the active feature. Spot a needed refactor or bug?
  Add it to `docs/features.md` as `not_started`; don't do it now.

## Definition of Done (Lecture 09 + 10)

Advance the gates **in order**; do not skip ahead:

1. **Static** — `npm run lint` (0 errors) and `npm run build` (no type errors).
2. **Runtime** — `npm test` passes, and the app boots (`npm run start:dev` reaches
   "Nest application successfully started").
3. **System** — `npm run test:e2e` passes. **Required for any change that crosses a
   component boundary** (controller ↔ service, new route, new module).
   E2E boots the real app and connects to Postgres, so start it first:
   `docker compose up -d db`.

Details and rationale: [`docs/VERIFICATION.md`](docs/VERIFICATION.md).

## Session Exit Checklist (Lecture 12)

Before you stop, all five must hold:

- [ ] `npm run build` passes.
- [ ] `npm test` **and** `npm run test:e2e` pass (E2E with `docker compose up -d db`).
- [ ] [`PROGRESS.md`](PROGRESS.md) and [`docs/features.md`](docs/features.md) updated.
- [ ] No stray artifacts: no debug `console.log`, temp files, commented-out code,
      or orphan TODOs.
- [ ] Standard startup path works: `npm ci && npm run start:dev`.

## Topic Docs (read on demand)

| Read this…                                | …when                                            |
| ----------------------------------------- | ------------------------------------------------ |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | Adding modules/routes, or unsure where code goes |
| [`docs/CONVENTIONS.md`](docs/CONVENTIONS.md)   | Writing any code (DTOs, validation, errors, style) |
| [`docs/DATABASE.md`](docs/DATABASE.md)         | Touching entities, queries, or migrations        |
| [`docs/TESTING.md`](docs/TESTING.md)           | Writing or changing tests                        |
| [`docs/VERIFICATION.md`](docs/VERIFICATION.md) | You need the full gating rationale / DoD detail  |
| [`docs/ENVIRONMENT.md`](docs/ENVIRONMENT.md)   | Setting up, using Docker/devcontainer, or a version mismatch appears |
| [`docs/features.md`](docs/features.md)         | Deciding what to build next; tracking state      |
