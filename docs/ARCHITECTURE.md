# Architecture

_Read when adding modules or routes, or when unsure where a piece of code belongs._
Source: Lectures 02, 03, 10 (boundaries established early; enforced mechanically).

## Tech stack

| Concern        | Choice                                   |
| -------------- | ---------------------------------------- |
| Framework      | NestJS 11 (`@nestjs/core`, `@nestjs/common`) |
| HTTP platform  | Express (`@nestjs/platform-express`)     |
| Database       | Postgres 16 via TypeORM 1.x (`@nestjs/typeorm`, `pg`) |
| Config         | `@nestjs/config` (env → `process.env`)   |
| Language       | TypeScript 5.7 (ES2023, `strictNullChecks`) |
| Runtime        | Node 24, npm 11                          |
| Testing        | Jest 30 + `@nestjs/testing` + Supertest  |
| Lint / format  | ESLint 9 (typed) + Prettier              |

## Layout

```
src/
  main.ts              # bootstrap: NestFactory.create(AppModule).listen(PORT ?? 3000)
  app.module.ts        # root module — ConfigModule + DatabaseModule + feature modules
  app.controller.ts    # HTTP layer
  app.service.ts       # business logic
  config/
    data-source.ts     # single source of truth for the Postgres connection (+ CLI DataSource)
  database/
    database.module.ts # wires TypeORM into Nest DI (autoLoadEntities)
  migrations/          # checked-in TypeORM migrations (created as needed)
  *.spec.ts            # unit tests, colocated with the code they cover
test/
  app.e2e-spec.ts      # end-to-end tests (boot real app + real Postgres, hit real routes)
  jest-e2e.json        # E2E Jest config
```

Each new domain gets its own module directory (e.g. `src/users/`) containing its
module, controller, service, DTOs, and specs. Register the module in the nearest
parent module's `imports`.

## Layer boundaries (enforced)

The dependency direction is one-way:

```
Controller  →  Service  →  Provider / Repository
 (HTTP)        (logic)      (data / external I/O)
```

- **Controllers** (`@Controller`): parse/validate the request, delegate to a
  service, shape the response. **No business logic.** No direct DB/external calls.
- **Services** (`@Injectable`): all business logic. **No HTTP concepts** — no
  `Request`/`Response`, no status codes; throw Nest `HttpException` subclasses
  and let the framework map them.
- **Providers/Repositories**: data access and external I/O, injected into services.
  Persistence goes through TypeORM repositories injected with
  `@InjectRepository(Entity)`. Controllers never touch a repository or the
  `DataSource` directly — see [`DATABASE.md`](DATABASE.md).

Dependencies flow inward only. A service must not import a controller; a provider
must not import a service.

## Adding a feature (checklist)

1. Add/extend a module under `src/<domain>/`.
2. Controller exposes the route; service holds the logic.
3. Inject dependencies via the constructor (Nest DI) — never `new` a service.
4. Add a unit spec for the service and an E2E spec for the route.
5. Register the module in `AppModule` (or its parent).

## Why these boundaries

Agents copy whatever patterns already exist — good or bad (Lecture 10). Setting a
clear controller/service/provider split now keeps later, autonomously-generated
code consistent. Cross-boundary defects (interface mismatch, wrong status
propagation) are exactly what unit tests miss and E2E catches — hence the
E2E requirement in the Definition of Done.
