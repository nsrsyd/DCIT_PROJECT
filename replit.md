# Roadmap Architect

## Overview

An AI-powered interactive learning roadmap generator. Users enter any topic and get a hierarchical roadmap displayed as an interactive node graph using React Flow. Clicking nodes reveals detailed content, resources, and summaries in a sidebar.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **AI**: OpenAI via Replit AI Integrations (gpt-5.4)
- **Frontend**: React + Vite, React Flow (reactflow), Space Grotesk / JetBrains Mono fonts
- **Routing**: wouter

## Artifacts

- `artifacts/api-server` — Express API server at `/api`
- `artifacts/roadmap-architect` — React frontend at `/`

## Key Files

- `lib/api-spec/openapi.yaml` — API contract (roadmaps CRUD + AI generation)
- `lib/db/src/schema/roadmaps.ts` — Drizzle schema for saved roadmaps
- `artifacts/api-server/src/routes/roadmaps.ts` — AI generation + CRUD routes
- `artifacts/roadmap-architect/src/pages/home.tsx` — Main page with canvas
- `artifacts/roadmap-architect/src/pages/roadmap-view.tsx` — Saved roadmap view
- `artifacts/roadmap-architect/src/components/roadmap/` — React Flow canvas, custom nodes, sidebar

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)

## Environment Variables

- `DATABASE_URL` — PostgreSQL connection string
- `AI_INTEGRATIONS_OPENAI_BASE_URL` — Replit AI proxy URL
- `AI_INTEGRATIONS_OPENAI_API_KEY` — Replit AI proxy key
