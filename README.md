# Motif Atlas Workbench

A structural MRI for systems. Paste any artifact — a research paper, company, product
architecture, biological/economic/governance system, or abstract concept — and the
workbench **compiles it into three representations** grounded in the 32 Universal System
Motifs:

1. **AST** — a hierarchical, motif-typed system tree (React Flow) for diagnosis and modification.
2. **Vector** — a 32-dimensional motif signature for similarity search, gap scoring, and the innovation gradient.
3. **Pattern** — substrate-independent cross-domain templates that can be grafted back into the target system.

It implements the theory from *Universal System Motifs: A Substrate-Independent Theory of
Structural Recurrence, Diagnosis, and Transfer*.

## Quick start

```bash
npm install
npm run dev      # http://localhost:5173
```

Open the app and either:

- **Load sample analysis** — a fully worked example (no API key needed), or
- Add a **DeepSeek API key** in Settings (gear icon, bottom-left) and compile your own artifact.

You can also set the key via env: copy `.env.example` to `.env` and fill `VITE_DEEPSEEK_API_KEY`.
In dev, requests are proxied through `/api/deepseek` (see `vite.config.ts`) to avoid CORS.

```bash
npm run build    # typecheck + production build
```

## The compiler pipeline

```
artifact → summarize → lex → parse → semantic analysis → diagnostic pass
        → vectorize → pattern retrieval → recommendations → visual output
```

Stages 1–4 and 8 are **DeepSeek LLM calls**, each returning strict JSON validated by Zod
(with one automatic retry that feeds validation errors back to the model). Stages 5–7 are
**deterministic** — collision detection, FEP viability checks, hub-deficit analysis,
32-D vectorization, the innovation gradient, and valence-aware pattern scoring all run in
TypeScript so the structural conclusions don't depend on the model.

All LLM calls are centralized in `src/services/deepseek.ts` via:

```ts
callDeepSeekJson<T>({ system, user, schemaName, zodSchema }): Promise<T>
```

## What you get per analysis

- Motif **recipe** in `⊗` notation
- Present / missing / weak / impoverished motifs
- **Collisions** (e.g. *Optimization without Invariant*, *Replication without Reconciliation*)
- **FEP viability** failures (autonomous scopes lacking State ⊗ Boundary ⊗ Transition ⊗ Feedback)
- **Hub-motif deficits** and the composites they block
- **Innovation gradient** — the absent motif whose addition unlocks the most composite structure
- **Nearest structural analogies** across domains (hub-weighted distance)
- **Pattern grafts** ranked by gap coverage, input-valence compatibility, hub restoration, novelty, and risk
- Deep, root-cause **recommendations** that borrow a compatible cross-domain pattern
- Fully inspectable **raw JSON** (per stage, copyable and downloadable)

## Architecture

```
src/
  types/        motifs · analysis · patterns   (domain types)
  data/         motifs.ts (32 motifs) · compositionGraph.ts (recipes, collisions, hubs)
                patternLibrary.ts (12 patterns + domain exemplars) · sampleAnalysis.ts
  schemas/      Zod schemas mirroring every LLM output
  services/     deepseek.ts · prompts.ts · llmPipeline.ts   (centralized LLM layer)
  lib/          motifMath.ts (vectorize, diagnostics, gradient) · scoring.ts (pattern
                retrieval) · layout.ts · reactFlowAdapters.ts
  store/        analysisStore.ts   (Zustand; localStorage persistence)
  components/   input · flow (AST + Pattern, custom nodes/edges) · vector (radar, heatmap,
                hub deficit, composition unlock, nearest analogies) · recommendations ·
                inspector · overview · json · settings · ui (shadcn primitives)
  app/          App · Layout · Sidebar · MainPanel
```

## Design invariants (from the spec)

- AST, Vector, and Pattern are **separate representations**, never collapsed into one graph.
- Recommendations are only produced when grounded in diagnostics.
- A pattern is only suggested where its **input valence** is compatible with the target node.
- Raw JSON is always inspectable — this is a research tool.
- The app is a **compiler for structural motifs**; the visuals are downstream of the compiler.

## Stack

Vite · React · TypeScript · Tailwind · shadcn/ui primitives · React Flow (@xyflow/react) ·
Zustand · Zod · DeepSeek.
