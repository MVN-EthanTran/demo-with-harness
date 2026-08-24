import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { buildDataSourceOptions } from '../config/data-source';

/**
 * Wires the Postgres connection into Nest DI.
 *
 * `autoLoadEntities` picks up every entity registered via
 * `TypeOrmModule.forFeature([...])` in a feature module, so this module never
 * needs editing when a new entity is added. Connection settings come from
 * `buildDataSourceOptions()` (env-driven) — see docs/DATABASE.md.
 */
@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: () => ({
        ...buildDataSourceOptions(),
        autoLoadEntities: true,
        // Bounded so a missing DB fails fast rather than hanging the app/tests.
        retryAttempts: Number(process.env.DB_RETRY_ATTEMPTS ?? 3),
        retryDelay: 1000,
      }),
    }),
  ],
})
export class DatabaseModule {}
