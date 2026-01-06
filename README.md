# MedConnect

Monorepo layout:
- `apps/api`: NestJS backend
- `apps/mobile`: Expo React Native app
- `packages/shared`: shared TypeScript types/schemas (later)

## Prereqs
- Node.js LTS
- Docker Desktop (for local Postgres)

## Quick start
1. Install dependencies:
   - `npm install`
2. Start Postgres:
   - `docker compose up -d`
3. Run API:
   - `npm run dev:api`
4. Run Mobile:
   - `npm run dev:mobile`

