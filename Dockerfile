# Reproducible build for demo-with-harness (Lecture 02: Environment pillar).
# Node version is pinned to match .nvmrc — keep the two in sync.
# Multi-stage: deps -> build -> (dev | production). Same base everywhere.

# ---- base -------------------------------------------------------------------
FROM node:24.18.0-alpine AS base
WORKDIR /app
ENV NODE_ENV=production

# ---- deps: install ALL deps from the lockfile (needed to build & test) ------
FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci

# ---- build: compile TypeScript to dist/ -------------------------------------
FROM deps AS build
COPY . .
RUN npm run build

# ---- dev: full toolchain, live reload (used by docker compose) --------------
FROM deps AS dev
ENV NODE_ENV=development
COPY . .
EXPOSE 3000
CMD ["npm", "run", "start:dev"]

# ---- production: prod deps only + compiled output ---------------------------
FROM base AS production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY --from=build /app/dist ./dist
EXPOSE 3000
CMD ["node", "dist/main"]
