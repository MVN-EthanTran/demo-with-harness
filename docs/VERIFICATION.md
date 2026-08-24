# Verification & Definition of Done

_Read when you need the full rationale behind the Definition of Done._
Source: Lectures 09, 10, 11 (externalized, execution-based completion).

## The Full Check

```
docker compose up -d db   # E2E boots the app, which connects to Postgres
npm run lint && npm run build && npm test && npm run test:e2e
```

This is the single command sequence that decides "done." Report its **real
output**. Never summarize a run you didn't perform. Unit tests (`npm test`) need
no database; only `test:e2e` (and the app itself) require the `db` service.

## Gating order (no skipping)

1. **Static** — `npm run lint` returns **0 errors**; `npm run build` (`nest build`
   → `tsc`) compiles with no type errors.
2. **Runtime** — `npm test` green (no DB needed); app boots via `npm run start:dev`
   (with `db` up) and logs "Nest application successfully started".
3. **System** — `npm run test:e2e` green **with Postgres running**
   (`docker compose up -d db`). **Mandatory** whenever a change crosses a component
   boundary (new route, controller↔service change, new module, entity/migration).

A later gate never excuses an earlier failure. Fix Level 1 before looking at 2.

## Known current state (read this)

Baseline as of initialization (fresh Nest starter):

- `npm run build` — passes.
- `npm run lint` — **0 errors, 1 warning**: `no-floating-promises` on the
  `bootstrap()` call in `src/main.ts`. This is the Nest CLI default. Do not let it
  grow; when you touch `main.ts`, `void`-prefix the call to clear it.
- `npm test` — 1 suite / 1 test passing (`app.controller.spec.ts`), no DB required.
- `npm run test:e2e` — 1 suite / 1 test passing (`test/app.e2e-spec.ts`), **with
  `docker compose up -d db` running**. Verified end-to-end against `postgres:16`.

"Done" for your change means: the counts above only go up, and lint stays at
0 errors.

## Writing agent-friendly failures

When you add a check or throw an error meant to guide a future agent, state
**what** is wrong, **why**, and **how to fix it** — with the file path. A message
that only says "validation failed" wastes the next session's context (Lecture 10).

## Review Feedback Promotion

If the same problem gets flagged twice, don't just fix the instance — turn it into
a permanent automated check (a lint rule or a test) and note it in `DECISIONS.md`.
The harness should get stronger over time, not rely on memory (Lecture 10).
