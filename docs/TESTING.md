# Testing Standards

_Read before writing or changing tests._ Source: Lectures 09, 10 (only a full
pipeline run counts; separate the worker from the checker).

## The validation hierarchy

| Level | What                     | Command              | When required                       |
| ----- | ------------------------ | -------------------- | ----------------------------------- |
| 1     | Static (lint + types)    | `npm run lint`, `npm run build` | Always                    |
| 2     | Unit (`*.spec.ts`)       | `npm test`           | Always                              |
| 3     | E2E (Supertest)          | `npm run test:e2e`   | Any cross-component change          |

Skipping a required level means the task is **not** done. Advance in order — don't
run E2E to paper over a failing unit test.

E2E boots the real app and connects to Postgres: run `docker compose up -d db`
first. Unit tests must **not** depend on a database (mock the repository).

## Unit tests

- Colocate as `<name>.spec.ts` next to the code (Jest `rootDir` is `src/`,
  `testRegex` is `.*\.spec\.ts$`).
- Build the unit under test with `Test.createTestingModule(...)` from
  `@nestjs/testing`; provide/mock its dependencies.
- Test service logic directly. Keep controller unit tests thin — real HTTP
  behavior is E2E's job.

## E2E tests

- Live in `test/` and run with `npm run test:e2e` (`test/jest-e2e.json`).
- Boot the real app (`Test.createTestingModule({ imports: [AppModule] })` →
  `app.init()`), then drive it with Supertest against real routes.
- Assert on real HTTP status codes and response bodies — this is what catches
  boundary defects unit tests are blind to (Lecture 10).
- Close the app in `afterAll` (`await app.close()`); leave no open handles.

## Every feature needs executable evidence

A feature in [`features.md`](features.md) is `passing` only when a real command
proves it (a unit spec, an E2E request returning the expected status, etc.). The
verification command in the feature entry is that evidence. "The code looks right"
is never sufficient (Lecture 08, 09).

## Generator ≠ checker

When judging whether your own work is complete, be adversarial about it — or have
a separate reviewer/session check it. The model that wrote the code is
systematically overconfident about it (Lecture 09). Prefer running the command
over trusting the diff.
