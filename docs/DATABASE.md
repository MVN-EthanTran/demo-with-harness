# Database Rules (TypeORM + Postgres)

_Read before touching entities, queries, or migrations._ Source: Lectures 03, 10
(consistency as an invariant; enforce boundaries mechanically).

## Stack

- **Postgres** (dev/CI via the `db` service in `docker-compose.yml`, image
  `postgres:16-alpine`).
- **TypeORM 1.x** via `@nestjs/typeorm`. Connection config is env-driven and lives
  in one place: `src/config/data-source.ts` (`buildDataSourceOptions()`).
- `src/database/database.module.ts` wires it into Nest with `autoLoadEntities`.

## Hard rules

- **`synchronize` MUST stay `false`.** Every schema change goes through a checked-in
  migration. Never let TypeORM auto-sync a schema — it silently drifts and can drop
  columns.
- **The repository layer owns data access.** Inject repositories into services with
  `@InjectRepository(Entity)`; controllers never touch a repository or `DataSource`
  directly (see `docs/ARCHITECTURE.md`).
- **No raw connection settings in code.** Host/credentials/database come from the
  environment (`.env.example`). Change them there, not in source.
- **Wrap multi-write operations in a transaction** (`dataSource.transaction(...)` or
  a `QueryRunner`) so a failure rolls back cleanly — no half-written state.

## Entities

- Name files `*.entity.ts`, colocated in the owning module (e.g.
  `src/users/user.entity.ts`). The runtime glob and `autoLoadEntities` pick them up.
- Register per-module with `TypeOrmModule.forFeature([User])` in that module.

## Migrations

`src/migrations/*.ts`, driven by the TypeORM CLI through npm scripts:

```bash
npm run migration:generate -- src/migrations/AddUsers   # diff entities -> new migration
npm run migration:run                                   # apply pending migrations
npm run migration:revert                                # roll back the last one
```

These need a reachable Postgres. Locally: `docker compose up -d db` first, with DB
env vars set (see `.env.example`). Generated migrations are **reviewed and committed**
— they are part of the source of truth, not disposable output.

## Testing against the database

- **Unit tests** mock the repository — no DB required (keeps `npm test` fast and
  hermetic).
- **E2E tests** boot the real `AppModule`, which opens a real connection. They need
  Postgres running: `docker compose up -d db`, then `npm run test:e2e`. This is the
  layer that catches connection/entity/migration mismatches (Lecture 10).

`DB_RETRY_ATTEMPTS` (default 3) bounds startup retries so a missing DB fails fast
instead of hanging tests.
