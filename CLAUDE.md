# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Next.js dev server at http://localhost:3000
npm run build        # Production build (output: standalone)
npm run lint         # ESLint 9 (next/core-web-vitals + typescript)
npm start            # Start production server
```

No test framework is configured. There are no tests.

## Architecture

This is an AI-powered R&D PoC idea ranking tool. Next.js 15 App Router + Shadcn/ui + Tailwind CSS 4 + Zustand + Neo4j + OpenAI (Vercel AI SDK).

**4-page linear workflow:**
1. `/ideas` — Upload ideas (CSV/JSON/manual) + set constraints (budget, team, timeline, risk tolerance, priority weights)
2. `/ranking` — AI scores ideas on 4 axes (impact, effort, risk, data readiness), assigns tiers (Top Pick/Consider/Defer), shows playbook tips
3. `/plan` — Tab 1: 30-60-90 day plan with go/no-go gates. Tab 2: per-idea experiment cards (hypothesis, dataset, metrics, go/no-go)
4. `/memory` — Neo4j knowledge graph explorer showing entities extracted from ranked ideas

**Mock mode (`MOCK_AI=true` in .env.local):** All AI features work without OpenAI or Neo4j. Mock responses are deterministic (title-based hashing), use actual user input, and add simulated delays.

### State: Zustand with localStorage persistence

Single store at `src/lib/store/app-store.ts`. Key: `"rnd-rank-app-store"`. All pages read/write through this store. Data survives page refreshes. Staleness tracking: changing constraints after ranking sets a flag that shows an amber re-rank warning.

### Schemas: Zod as single source of truth

All schemas live in `src/lib/schemas/`. They serve triple duty: API request validation, LLM structured output constraints (via `generateObject()`), and TypeScript type generation (`z.infer<typeof schema>`). Each schema file exports the schema, inferred type, and label/enum maps for UI rendering.

### API routes: validation → mock/real branch → response

All routes in `src/app/api/`. Pattern: parse request with Zod → if `MOCK_AI=true` return mock after delay → else fetch Neo4j context (3s timeout, fallback to empty), call `generateObject()` with GPT-4o-mini, return result. Entity extraction after ranking is fire-and-forget (non-blocking).

### Neo4j: graph + vector store

Driver singleton at `src/lib/neo4j/driver.ts` uses `globalThis` to survive HMR. Two access patterns: `read<T>(cypher, params)` and `write<T>(cypher, params)`. Stores both graph nodes/edges (entities extracted from ideas) and vector embeddings (playbook chunks for RAG). All Neo4j calls use 3s timeouts with graceful fallback. For real AI mode, use [Neo4j Aura Free](https://neo4j.com/product/auradb/) (cloud-hosted, no Docker needed) or any Neo4j 5+ instance.

## Key Conventions

- **Imports**: Always use `@/` alias (`@/* → ./src/*`), never relative `../` paths
- **Files**: kebab-case (`idea-table.tsx`). Components: PascalCase (`IdeaTable`)
- **Pages**: All are `"use client"` components. API routes are server-only
- **UI components**: `src/components/ui/` is Shadcn (don't edit manually). Feature components in `src/components/(feature)/`
- **Icons**: Lucide React (`lucide-react`)
- **Toasts**: Sonner (`sonner`)
- **Charts**: Recharts for radar chart on ranking page
- **Graph viz**: react-force-graph-2d on memory page

## Environment Variables

- `MOCK_AI=true` — Mock mode (no external deps needed)
- `OPENAI_API_KEY` — Required for real AI mode
- `NEO4J_URI` — Bolt URI (e.g. `neo4j+s://xxx.databases.neo4j.io` for Aura, or `bolt://localhost:7687` for local)
- `NEO4J_USERNAME` / `NEO4J_PASSWORD` — Neo4j credentials

## Detailed Feature Documentation

See [APP_REFERENCE.md](./APP_REFERENCE.md) for per-feature business logic, implementation details, API contracts, data flow, and design patterns.
