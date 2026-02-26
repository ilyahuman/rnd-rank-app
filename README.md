# R&D PoC Idea Ranking Tool

AI-powered tool for R&D teams to upload PoC ideas, rank them using LLMs, and auto-generate execution plans with experiment cards.

## Key Features

- **Idea Management** — Upload CSV/JSON or add manually, with category and data readiness tracking
- **AI Scoring & Ranking** — GPT-4o-mini scores ideas on impact, effort, risk, and data readiness with configurable weights
- **30-60-90 Day Plans** — AI-generated phased execution plans with go/no-go gates
- **Experiment Cards** — Structured hypothesis, dataset, methodology, success metrics, and go/no-go criteria
- **RAG Pipeline** — R&D best-practices playbook embedded in Neo4j vector store, injected into AI prompts
- **Knowledge Graph** — Entities (datasets, technologies, people, risks) auto-extracted and linked in Neo4j
- **Graph Memory** — 2-hop Cypher traversal provides cross-idea context to AI scoring
- **Guided Tours** — Per-page tutorial cards and interactive step-by-step tours (driver.js)

## Architecture

```
┌─────────────────────────────────────────────────┐
│                 Next.js App (App Router)         │
│  ┌──────────┐  ┌──────────┐  ┌───────────────┐  │
│  │ Ideas    │  │ Ranking  │  │ Plan & Cards  │  │
│  │ Upload   │→ │ AI Score │→ │ AI Generate   │  │
│  └──────────┘  └────┬─────┘  └───────┬───────┘  │
│                     │                │           │
│  ┌──────────────────┴────────────────┴────────┐  │
│  │           AI Orchestration Layer           │  │
│  │  • OpenAI GPT-4o-mini (scoring/gen)        │  │
│  │  • text-embedding-3-small (RAG)            │  │
│  │  • Entity extraction (fire-and-forget)     │  │
│  └──────────────────┬────────────────────────┘   │
│                     │                            │
│  ┌──────────────────┴────────────────────────┐   │
│  │        Neo4j (Graph + Vector DB)          │   │
│  │  • Playbook chunks + embeddings (RAG)     │   │
│  │  • Entity nodes + relationships (Graph)   │   │
│  │  • Combined graph+vector queries          │   │
│  └───────────────────────────────────────────┘   │
└─────────────────────────────────────────────────┘
```

## Tech Stack

| Component | Choice |
|-----------|--------|
| Framework | Next.js 15 (App Router) |
| UI | Shadcn/ui + Tailwind CSS 4 |
| LLM | OpenAI GPT-4o-mini via Vercel AI SDK |
| Embeddings | text-embedding-3-small (1536d) |
| Graph + Vector DB | Neo4j 5+ ([Aura Free](https://neo4j.com/product/auradb/) or self-hosted) |
| State | Zustand (persisted) |
| Charts | Recharts |
| Graph Viz | react-force-graph-2d |
| Tours | driver.js |
| Validation | Zod |

## Quick Start

### Option A: Docker Compose (recommended for demos)

One command starts the full app with a real Neo4j knowledge graph:

```bash
docker compose up --build
```

| Service | URL | Credentials |
|---------|-----|-------------|
| **App** | http://localhost:3000 | — |
| **Neo4j Browser** | http://localhost:7474 | `neo4j` / `devpassword123` |

Runs in **hybrid mode**: mock AI responses (no OpenAI key needed) + real Neo4j graph. After ranking, the Memory page shows a fully populated knowledge graph with 100+ nodes.

```bash
docker compose down   # Clean shutdown
```

### Option B: Local development (no Docker)

```bash
git clone <repo-url> && cd rnd_rank_app
npm install
npm run dev           # http://localhost:3000
```

With `MOCK_AI=true` (default), all AI features work with deterministic mock data — no OpenAI key or Neo4j needed.

### Option C: Full AI mode (OpenAI + Neo4j)

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:
```
MOCK_AI=false
OPENAI_API_KEY=sk-...
NEO4J_URI=neo4j+s://xxx.databases.neo4j.io   # Neo4j Aura Free or any Neo4j 5+ instance
NEO4J_USERNAME=neo4j
NEO4J_PASSWORD=your-password
```

Then navigate to the **Memory** page and click **Seed Playbook** to load the R&D best-practices playbook into Neo4j's vector store.

## Demo Walkthrough

1. **Ideas** — Click "Load Sample Data" to import 25 demo ideas, or "Load Full Demo" for pre-ranked data
2. **Constraints** — Adjust budget ($100K), team (5), timeline (12 weeks), weights
3. **Ranking** — Click "Run AI Ranking" — watch streaming scores, radar chart, tier badges
4. **Plan** — Click "Generate Plan" — get 30-60-90 day phased plan with milestones
5. **Cards** — Click "Generate Card" on any idea — see hypothesis, metrics, go/no-go
6. **Memory** — Explore the auto-populated knowledge graph, seed the playbook

Each page includes an expandable **tutorial card** explaining the features and a **guided tour** that highlights key UI elements.

## Project Structure

```
docker-compose.yml        # Neo4j + Next.js app (one-command demo)
Dockerfile                # Multi-stage build (deps → builder → runner)
.dockerignore             # Excludes node_modules, .next, .git, .env.local
src/
├── app/                  # Next.js pages + API routes
│   ├── ideas/            # Step 1: Upload & manage ideas + constraints
│   ├── ranking/          # Step 2: AI scoring results
│   ├── plan/             # Step 3: 30-60-90 day plan + experiment cards
│   ├── memory/           # Step 4: Graph memory explorer
│   └── api/              # API routes for all operations
├── components/           # React components (Shadcn + custom)
│   ├── tutorial/         # Tutorial cards + guided tours (driver.js)
│   └── ui/               # Shadcn/ui components
├── lib/
│   ├── ai/               # OpenAI integration, scoring, generation
│   ├── neo4j/            # Driver, graph store, vector store, RAG
│   ├── schemas/          # Zod schemas (shared validation)
│   └── store/            # Zustand state management
└── data/                 # R&D playbook for RAG
```
