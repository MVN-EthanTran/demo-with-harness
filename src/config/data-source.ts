import { DataSource, DataSourceOptions } from 'typeorm';

/**
 * Single source of truth for the Postgres connection.
 *
 * Used two ways:
 *  - Nest runtime: `DatabaseModule` spreads these options into
 *    `TypeOrmModule.forRootAsync` (with `autoLoadEntities`).
 *  - TypeORM CLI: the default export below is what `npm run migration:*` drives.
 *
 * All values come from the environment (see `.env.example`) — never hardcode
 * credentials or hosts (docs/CONVENTIONS.md).
 */
export function buildDataSourceOptions(): DataSourceOptions {
  return {
    type: 'postgres',
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 5432),
    username: process.env.DB_USERNAME ?? 'postgres',
    password: process.env.DB_PASSWORD ?? 'postgres',
    database: process.env.DB_DATABASE ?? 'demo',
    // Entities are discovered per-module via TypeOrmModule.forFeature at runtime
    // (autoLoadEntities). The CLI needs an explicit glob, set below.
    entities: [__dirname + '/../**/*.entity.{ts,js}'],
    migrations: [__dirname + '/../migrations/*.{ts,js}'],
    // NEVER true — schema changes go through checked-in migrations only.
    synchronize: false,
    // Fail fast in tests/CI instead of retrying a missing DB for a minute.
    logging: process.env.DB_LOGGING === 'true',
  };
}

/** Default export consumed by the TypeORM CLI for migrations. */
export default new DataSource(buildDataSourceOptions());
