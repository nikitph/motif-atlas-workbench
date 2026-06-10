You are an expert full-stack TypeScript engineer and AI systems architect.

Build an end-to-end web application called Motif Atlas Workbench.

The app implements the theory from our Universal System Motifs paper. Its job is to take any input artifact — research paper, system description, startup/company, product architecture, economic structure, biological system, governance process, psychological pattern, or abstract concept — and compile it into three representations:

1. AST Representation — a hierarchical motif-typed system tree for diagnosis and modification.
2. Vector Representation — a 32-dimensional motif signature for similarity search, gap scoring, and innovation-gradient analysis.
3. Pattern Representation — substrate-independent cross-domain structural templates that can be transferred back into the target system.

The final product should let the user visually inspect these representations, compare them, and receive recommended fixes/designs from other domains.

Use the following stack:

- Vite
- React
- TypeScript
- shadcn/ui
- Tailwind
- React Flow / xyflow
- Zustand for client state
- Zod for schema validation
- DeepSeek API for all LLM calls
- Prefer structured JSON outputs from DeepSeek
- No backend initially unless absolutely necessary; use a clean service layer that can later be moved server-side

Core concept:

Treat the Motif Atlas as a compiler.

Input artifact → ingestion → motif lexer → motif parser → AST → semantic analysis → diagnostic pass → vectorization → pattern retrieval → pattern grafting → recommendations → visual output.

The app should feel like a structural MRI scanner for systems.

---

## 1. Domain Model

Define the canonical 32 motifs:

1. State
2. Transition
3. Invariant
4. Identity
5. Boundary
6. Terminal State
7. Decay
8. Storage
9. Addressing
10. Replication
11. Synchronization
12. Representation
13. Feedback
14. Prediction
15. Search
16. Model
17. Compression
18. Optimization
19. Explore/Exploit
20. Self-Reference
21. Composition
22. Hierarchy
23. Modularity
24. Abstraction
25. Emergence
26. Scarcity
27. Queue
28. Scheduling
29. Communication
30. Authority
31. Reconciliation
32. Negotiation

Each motif must have:

- id
- canonical name
- group
- question
- definition
- absence_prediction
- cross_domain_instances
- prerequisite_motifs
- composite_recipe if applicable
- hub_score
- diagnostic_weight

Represent the composition graph explicitly.

Examples:

Prediction = Representation + Feedback  
Model = Representation + Prediction + Boundary  
Optimization = Prediction + Search + Scarcity  
Reconciliation = Communication + Invariant + Authority  
Scheduling = Queue + Authority  
Modularity = Boundary + Composition  
Abstraction = Boundary + Representation  
Emergence = Composition + Feedback  

---

## 2. Three Required Representations

### 2.1 AST Representation

The AST is the diagnosis/modification representation.

It should model the analyzed system as nested scopes.

Each AST node should have:

ts type MotifNode = {   id: string   label: string   description: string   domain: string   level: number   parentId?: string   motifSignature: Partial<Record<MotifId, MotifPresence>>   invariants: Invariant[]   transitions: Transition[]   evidence: EvidenceSpan[]   diagnostics: Diagnostic[] } 

Motif presence:

ts type MotifPresence = {   status: "present" | "absent" | "weak" | "impoverished" | "unknown"   confidence: number   evidence: string[]   notes: string } 

Edges:

ts type MotifEdge = {   id: string   source: string   target: string   type: "containment" | "communication" | "authority" | "feedback" | "transition" | "reconciliation" | "resource_flow"   motifs: MotifId[]   label: string   evidence: EvidenceSpan[] } 

The AST view should use React Flow.

Visual requirements:

- Containment edges should show hierarchy.
- Communication edges should show lateral information flow.
- Authority edges should show downward constraint flow.
- Feedback edges should visually loop back.
- Weak/impoverished motifs should be visibly marked.
- Missing hub motifs should be highlighted strongly.
- Selecting a node opens an inspector panel with:
  - motif signature
  - evidence
  - missing motifs
  - predicted failures
  - suggested grafts
  - local innovation gradient

The AST is like the anatomical diagram of the system.

---

### 2.2 Vector Representation

The vector representation is for search and comparison.

Create a 32-dimensional vector for every analyzed system and every AST node.

Each motif dimension should be normalized:

ts type MotifVector = {   entityId: string   values: Record<MotifId, number> // 0 absent, 0.25 weak, 0.5 impoverished, 0.75 partial, 1 strong   confidence: Record<MotifId, number> } 

Show this visually as:

- motif radar chart
- motif heatmap
- hub motif deficit panel
- composition unlock panel
- nearest structural analogies

Calculate:

- missing motifs
- weak motifs
- impoverished motifs
- hub motif deficits
- composite motifs currently blocked
- innovation gradient: absent motif whose addition unlocks the most high-value composites
- distance to known domain patterns

The vector is not the full system. It is the structural fingerprint.

The UI should make this clear:

AST = surgical bed  
Vector = similarity/search coordinate  
Pattern = transferrable solution unit  

---

### 2.3 Pattern Representation

The pattern representation is for cross-domain transfer.

Define patterns as substrate-independent structural templates.

ts type MotifPattern = {   id: string   name: string   sourceDomain: Domain   summary: string   problemSolved: string   inputValence: MotifId[]   outputValence: MotifId[]   requiredContext: MotifId[]   nodes: PatternNode[]   edges: PatternEdge[]   failureModes: string[]   transferNotes: string[]   exampleInstances: string[] } 

Examples of patterns:

1. Immune System Feedback Pattern  
   - source: biology  
   - output: Feedback, Identity, Search, Memory, Reconciliation  
   - useful for: anomaly detection, institutional learning, security systems

2. Market Arbitrage Correction Pattern  
   - source: economics  
   - output: Feedback, Incentive-compatible correction, distributed search  
   - useful for: model evaluation, governance, quality control

3. Constitutional Constraint Pattern  
   - source: governance  
   - output: Invariant, Authority, Reconciliation, Boundary  
   - useful for: AI agent safety, organization design, compliance systems

4. Git Merge/Reconciliation Pattern  
   - source: computing  
   - output: Identity, Replication, Reconciliation, Conflict resolution  
   - useful for: distributed organizations, legal reconciliation, multi-agent systems

5. Apoptosis / Controlled Termination Pattern  
   - source: biology  
   - output: Terminal State, Authority, Invariant, Decay control  
   - useful for: project shutdown, process cleanup, resource release

The Pattern view should also use React Flow.

It should show:

- required input motifs
- provided output motifs
- graft compatibility with current AST node
- expected effects if grafted
- risk of false analogy
- missing prerequisites

---

## 3. Main User Workflow

The app should support this workflow:

### Step 1 — Input

User can enter:

- pasted text
- research paper abstract/full text
- company description
- system architecture
- concept
- uploaded markdown/text/PDF placeholder if easy

For now, support pasted text first.

The user chooses input type:

- research paper
- company
- product/system
- concept
- organization
- biological system
- economic system
- governance process
- psychological pattern
- other

### Step 2 — Compile

Run the following LLM pipeline using DeepSeek.

Important: every LLM call must return strict JSON validated by Zod.

Pipeline:

1. Artifact Summarizer
   - Extract system boundary, domain, entities, processes, goals, constraints, resources, failure modes.

2. Motif Lexer
   - Convert domain-specific language into motif candidates.
   - Detect possible State, Transition, Invariant, Boundary, Feedback, Authority, etc.
   - Return motif-token stream with evidence.

3. Motif Parser
   - Build hierarchical AST.
   - Identify scopes/boundaries.
   - Add containment, communication, authority, feedback, and transition edges.

4. Semantic Analyzer
   - Validate motif compositions.
   - Check whether composite motifs have prerequisites.
   - Check invariant propagation.
   - Check FEP viability:
     - autonomous nodes should have State, Boundary, Transition, Feedback
   - Detect motif collisions:
     - Prediction + Self-Reference + Terminal State
     - Optimization without Invariant
     - Replication without Reconciliation
     - Authority without Feedback
     - Boundary without Communication
     - Search without Terminal State
     - Compression without Feedback

5. Diagnostic Pass
   - Find absent, weak, and architecturally impoverished motifs.
   - Predict failures.
   - Collapse multiple symptoms into root structural causes.
   - Identify hub motif deficits.
   - Compute innovation gradient.

6. Vectorizer
   - Convert AST and each node into 32D vectors.

7. Pattern Retriever
   - Search static pattern library.
   - Match output valence to missing motifs.
   - Check input valence compatibility.
   - Rank patterns by:
     - gap coverage
     - hub motif restoration
     - graft compatibility
     - novelty
     - risk

8. Recommendation Generator
   - Recommend fixes/designs.
   - Explain:
     - what is missing
     - why it matters
     - what domain has solved it
     - what structural pattern can be transferred
     - how to instantiate it in the target system
     - what risks or prerequisites exist

### Step 3 — Visualize

Show tabs:

1. Overview
2. AST
3. Motif Vector
4. Pattern Library
5. Recommendations
6. Raw JSON

---

## 4. UI Requirements

Use a polished shadcn-style interface.

Layout:

- left sidebar:
  - new analysis
  - saved analyses
  - pattern library
  - settings

- main content:
  - input panel or visualization

- right inspector:
  - selected node/edge/pattern details

Main components:

txt App   Layout     Sidebar     MainPanel     InspectorPanel   AnalysisInput   CompileButton   AnalysisStatus   ASTFlowView   VectorDashboard   PatternFlowView   RecommendationPanel   RawJsonViewer   SettingsPanel 

Use shadcn components:

- Card
- Button
- Badge
- Tabs
- Sheet
- Dialog
- ScrollArea
- Accordion
- Tooltip
- Progress
- Separator
- Command
- Alert

React Flow requirements:

- custom node types:
  - systemNode
  - motifNode
  - missingMotifNode
  - patternNode
  - recommendationNode
  - boundaryNode

- custom edge types:
  - authorityEdge
  - communicationEdge
  - feedbackEdge
  - containmentEdge
  - graftEdge

Use layout helpers if needed.

Initial implementation can use a simple deterministic layout function.

---

## 5. DeepSeek Integration

Create a service layer:

ts src/services/deepseek.ts src/services/llmPipeline.ts src/services/prompts.ts src/services/schemaValidation.ts 

Environment variable:

txt VITE_DEEPSEEK_API_KEY= 

The app should call DeepSeek through a wrapper:

ts async function callDeepSeekJson<T>({   system,   user,   schemaName,   zodSchema }: {   system: string   user: string   schemaName: string   zodSchema: z.ZodSchema<T> }): Promise<T> 

The wrapper should:

- request JSON output mode
- parse JSON
- validate with Zod
- retry once with validation errors included
- return typed data
- show errors cleanly in UI

Do not scatter raw LLM calls across components.

All LLM calls must be centralized.

---

## 6. Prompt Templates

Create prompt templates for each stage.

### 6.1 System Prompt for All LLM Calls

Use this as the global system prompt:

“You are a Motif Atlas compiler. You translate domain-specific descriptions into substrate-independent structural representations. You do not write essays unless asked. You output strict JSON matching the requested schema. Your job is to identify motifs, boundaries, transitions, invariants, feedback loops, authority structures, resource constraints, missing motifs, and cross-domain transferable patterns. Be evidence-grounded. Do not invent evidence. If uncertain, mark confidence low.”

### 6.2 Summarizer Prompt

Input: raw artifact.

Output JSON:

ts {   title: string   domain: string   artifactType: string   summary: string   systemBoundary: string   primaryEntities: string[]   stateVariables: string[]   transitions: string[]   invariants: string[]   resources: string[]   agents: string[]   goals: string[]   failureModes: string[]   evidence: EvidenceSpan[] } 

### 6.3 Motif Lexer Prompt

Ask the LLM to emit motif tokens.

Each token:

ts {   motifId: MotifId   motifName: string   textSpan: string   interpretedAs: string   confidence: number   scopeHint: string } 

### 6.4 Parser Prompt

Ask the LLM to build AST nodes and typed edges from summary + tokens.

Must return:

ts {   nodes: MotifNode[]   edges: MotifEdge[]   rootNodeId: string } 

### 6.5 Semantic Analyzer Prompt

Ask the LLM to annotate the AST.

Must detect:

- missing prerequisites
- invalid composites
- weak motifs
- impoverished motifs
- collisions
- FEP viability failures
- invariant propagation issues

Return diagnostics:

ts {   diagnostics: Diagnostic[]   nodeUpdates: Partial<MotifNode>[]   edgeUpdates: Partial<MotifEdge>[] } 

### 6.6 Recommendation Prompt

Given AST + diagnostics + vector + patterns, generate ranked recommendations.

Each recommendation:

ts {   id: string   title: string   diagnosis: string   missingOrWeakMotifs: MotifId[]   sourceDomain: string   borrowedPatternId: string   proposedDesign: string   implementationSteps: string[]   expectedEffect: string   risk: string   confidence: number } 

---

## 7. Static Pattern Library

Seed the app with at least 12 patterns.

Required patterns:

1. Git Reconciliation Pattern
2. Immune System Memory Pattern
3. Market Arbitrage Feedback Pattern
4. Constitutional Invariant Pattern
5. Cell Membrane Boundary Pattern
6. Apoptosis Terminal State Pattern
7. Cache Coherence Synchronization Pattern
8. Scientific Peer Review Feedback Pattern
9. Bureaucratic Audit Pattern
10. Evolutionary Explore/Exploit Pattern
11. TCP/IP Communication Boundary Pattern
12. Double-Entry Accounting Invariant Pattern

Each pattern must include:

- name
- source domain
- problem solved
- input valence
- output valence
- graph nodes
- graph edges
- transfer notes
- known failure modes

---

## 8. Analysis Quality Requirements

The app should not merely list motifs.

It must produce structural insight.

For every analysis, show:

1. Motif recipe using ⊗ notation
2. Present motifs
3. Missing motifs
4. Weak/impoverished motifs
5. Predicted failures
6. Root-cause collapse
7. Cross-domain analogies
8. Recommended grafts
9. Expected effect of grafting
10. Remaining risks

The recommendation engine should prefer one or two deep structural insights over a shallow list of many observations.

A good result should feel like:

“This system is not failing because it lacks optimization. It is failing because it has Optimization without Invariant and Feedback without Authority. Biology solves this through immune memory; governance solves it through constitutional constraint. The transferable design is X.”

---

## 9. Acceptance Criteria

The implementation is complete when:

- The app runs locally with npm install and npm run dev.
- User can paste a system description and run analysis.
- DeepSeek is called through a centralized typed service.
- JSON outputs are validated with Zod.
- AST view renders in React Flow.
- Vector dashboard renders 32 motif dimensions.
- Pattern library renders pattern graphs.
- Recommendations are generated from diagnostics and patterns.
- Raw JSON can be inspected.
- Errors are visible and recoverable.
- The codebase is clean, modular, and typed.

---

## 10. File Structure

Use approximately this structure:

txt src/   app/     App.tsx     Layout.tsx   components/     input/       AnalysisInput.tsx     flow/       ASTFlowView.tsx       PatternFlowView.tsx       nodes/       edges/     vector/       VectorDashboard.tsx       MotifHeatmap.tsx       HubDeficitPanel.tsx     recommendations/       RecommendationPanel.tsx     inspector/       InspectorPanel.tsx     json/       RawJsonViewer.tsx     ui/   data/     motifs.ts     compositionGraph.ts     patternLibrary.ts   lib/     layout.ts     scoring.ts     motifMath.ts     reactFlowAdapters.ts   schemas/     motifSchemas.ts     analysisSchemas.ts     patternSchemas.ts   services/     deepseek.ts     llmPipeline.ts     prompts.ts     schemaValidation.ts   store/     analysisStore.ts   types/     motifs.ts     analysis.ts     patterns.ts 

---

## 11. Implementation Strategy

Build in phases.

### Phase 1 — Static Workbench

No LLM yet.

- Hardcode one sample analysis.
- Render AST view.
- Render vector view.
- Render pattern view.
- Render recommendation panel.

### Phase 2 — DeepSeek Pipeline

Add LLM calls.

- summarizer
- lexer
- parser
- semantic analyzer
- recommendation generator
- validation and retries

### Phase 3 — Pattern Matching

Add deterministic scoring.

- gap coverage
- input valence compatibility
- output valence match
- hub motif restoration
- novelty/risk score

### Phase 4 — Better Visualization

Improve React Flow layouts.

- grouping
- boundary nodes
- edge styling
- node inspector
- motif badges
- diagnostics overlays

### Phase 5 — Persistence

Add local storage for saved analyses.

---

## 12. Important Constraints

Do not build a generic mind-map app.

Do not flatten everything into one graph.

Do not let the LLM free-write prose without schema validation.

Do not collapse AST, vector, and pattern into the same representation.

Do not make recommendations unless they are grounded in diagnostics.

Do not recommend a cross-domain pattern unless its input valence is compatible with the target AST node.

Do not hide raw JSON; this is a research tool and must remain inspectable.

Do not optimize for visual beauty before structural correctness.

The core invariant:

The app is a compiler for structural motifs. Visuals are downstream of the compiler, not a substitute for it.