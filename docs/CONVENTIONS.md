# Conventions

_Read before writing any code._ Source: Lectures 03, 04, 12 (knowledge next to
code; encode golden rules as mechanical checks; prevent drift).

## Formatting & lint (mechanical — let the tools decide)

- Prettier config (`.prettierrc`): **single quotes**, **trailing commas: all**.
  Run `npm run format`; do not hand-format.
- ESLint runs with `--fix`. Code must pass with **0 errors**. Warnings should be
  driven to zero when you touch the file (see the `no-floating-promises` note below).
- Do not disable a lint rule inline to make an error go away. If a rule is wrong
  for this repo, change `eslint.config.mjs` and record it in `DECISIONS.md`.

## TypeScript

- `strictNullChecks` is on — handle `null`/`undefined` explicitly.
- Prefer explicit return types on controller handlers and public service methods.
- `@typescript-eslint/no-explicit-any` is off, but avoid `any` — prefer real types
  or `unknown` + narrowing. Never guess a data shape; define an interface/DTO for it.
- `await` your promises. `no-floating-promises` is a warning; a fire-and-forget
  call must be explicitly `void`-ed (see `src/main.ts`'s `bootstrap()` call).

## NestJS patterns

- **Dependency injection**: inject via the constructor with `private readonly`.
  Never instantiate services/providers directly.
- **DTOs**: represent request/response bodies as classes in the module's
  `dto/` folder. When validation is needed, use `class-validator` decorators with
  a `ValidationPipe`, not ad-hoc `if` checks in controllers.
- **Errors**: throw Nest `HttpException` subclasses (`NotFoundException`,
  `BadRequestException`, …) from services. Let Nest map them to responses — do not
  build error responses by hand in controllers.
- **Config**: read runtime config from the environment via `@nestjs/config`
  (`ConfigModule` is global). Do not hardcode ports, URLs, credentials, or secrets.
- **Persistence**: use TypeORM repositories from services; follow the rules in
  [`DATABASE.md`](DATABASE.md) (migrations only, no `synchronize`, repository layer).

## Golden rules (drift control — Lecture 12)

- **Reuse before rebuild.** Prefer an existing service/util over a new ad-hoc
  helper. Duplicated logic is a refactor task, not a copy-paste.
- **Validate at boundaries.** Untrusted input is validated at the controller edge;
  internal layers may then trust their typed inputs.
- **Colocate knowledge.** Non-obvious behavior gets a short comment or a note in
  the module — matching the surrounding comment density, not more.
- **No stray artifacts.** No `console.log` debugging, no commented-out blocks, no
  orphan TODOs left behind (they fail the Session Exit Checklist).

## Where instructions live

Global, always-true rules → `CLAUDE.md` Hard Rules. Everything topic-specific →
the relevant doc here. Before adding a rule anywhere, tag it mentally with *why*
it was added and *when* it could be removed; delete rules that no longer apply.
