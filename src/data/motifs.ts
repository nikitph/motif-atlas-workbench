import type { MotifDef, MotifId } from "@/types/motifs"
import {
  HUB_MOTIFS,
  RECIPE_BY_COMPOSITE,
  participationCount,
} from "./compositionGraph"

interface MotifSeed {
  id: MotifId
  index: number
  name: string
  group: MotifDef["group"]
  question: string
  definition: string
  absencePrediction: string
  crossDomainInstances: string[]
}

const SEEDS: MotifSeed[] = [
  {
    id: "state",
    index: 1,
    name: "State",
    group: "foundation",
    question: "What currently exists?",
    definition:
      "A distinguishable configuration of the system that persists long enough to be inspected and reasoned about.",
    absencePrediction:
      "Uninspectable behavior; no reproducibility; no stable object of reasoning.",
    crossDomainInstances: [
      "Process memory and database rows (computing)",
      "Gene expression profile of a cell (biology)",
      "Balance sheet (economics)",
      "Current org chart and headcount (organizations)",
    ],
  },
  {
    id: "transition",
    index: 2,
    name: "Transition",
    group: "foundation",
    question: "How does it change?",
    definition:
      "A rule or mechanism by which one state becomes another over time.",
    absencePrediction: "Inert or frozen system; no adaptation or computation.",
    crossDomainInstances: [
      "State machine transitions (computing)",
      "Metabolic reactions (biology)",
      "Trades and price moves (economics)",
      "Policy changes (governance)",
    ],
  },
  {
    id: "invariant",
    index: 3,
    name: "Invariant",
    group: "foundation",
    question: "What must remain true after change?",
    definition:
      "A constraint that every legal transition must preserve; the system's identity expressed as law.",
    absencePrediction:
      "Ungoverned transitions; exploitation, gaming, and loss of system identity.",
    crossDomainInstances: [
      "Database constraints and type systems (computing)",
      "Homeostatic setpoints (biology)",
      "Double-entry accounting identity (economics)",
      "Constitutional rights (governance)",
    ],
  },
  {
    id: "identity",
    index: 4,
    name: "Identity",
    group: "foundation",
    question: "What makes each thing uniquely itself?",
    definition:
      "The property that lets a thing be tracked as the same thing across time and copies.",
    absencePrediction:
      "Duplicates, false merges, and inability to track continuity.",
    crossDomainInstances: [
      "Primary keys and content hashes (computing)",
      "Self vs non-self recognition by the immune system (biology)",
      "Legal personhood and titles (governance)",
      "Brand identity (organizations)",
    ],
  },
  {
    id: "boundary",
    index: 5,
    name: "Boundary",
    group: "foundation",
    question: "What separates inside from outside?",
    definition:
      "A demarcation that distinguishes system state from environment and gates what crosses.",
    absencePrediction:
      "Leakage, security failure, no modularity, no agency.",
    crossDomainInstances: [
      "Firewalls and process isolation (computing)",
      "Cell membranes (biology)",
      "National borders and jurisdictions (governance)",
      "Team and department boundaries (organizations)",
    ],
  },
  {
    id: "terminal_state",
    index: 6,
    name: "Terminal State",
    group: "foundation",
    question: "When is it done?",
    definition:
      "A state from which no further transitions are required; an operational definition of completion.",
    absencePrediction: "Infinite processes, resource leaks, no closure.",
    crossDomainInstances: [
      "Process exit codes (computing)",
      "Apoptosis (biology)",
      "Contract settlement (economics)",
      "Case law finality, res judicata (governance)",
    ],
  },
  {
    id: "decay",
    index: 7,
    name: "Decay",
    group: "foundation",
    question: "What degrades without maintenance?",
    definition:
      "The default drift of structure toward disorder when no energy is spent maintaining it.",
    absencePrediction:
      "Invisible rot, technical debt, institutional drift, signal degradation.",
    crossDomainInstances: [
      "Bit rot and dependency drift (computing)",
      "Protein turnover and aging (biology)",
      "Inflation and capital depreciation (economics)",
      "Norm erosion (governance)",
    ],
  },
  {
    id: "storage",
    index: 8,
    name: "Storage",
    group: "memory",
    question: "Where does information persist?",
    definition:
      "State held inside a boundary so it survives beyond the transition that produced it.",
    absencePrediction:
      "No memory, no accumulation, repeated starting from zero.",
    crossDomainInstances: [
      "Disks and databases (computing)",
      "DNA and long-term potentiation (biology)",
      "Ledgers and archives (economics)",
      "Institutional records (organizations)",
    ],
  },
  {
    id: "addressing",
    index: 9,
    name: "Addressing",
    group: "memory",
    question: "How is stored information found?",
    definition:
      "A scheme that maps identities to locations so stored state can be retrieved without linear search.",
    absencePrediction:
      "Knowledge exists but is inaccessible or only linearly searchable.",
    crossDomainInstances: [
      "URLs, pointers, indexes (computing)",
      "Receptor binding sites (biology)",
      "Postal addresses and tickers (economics)",
      "Citation systems (science)",
    ],
  },
  {
    id: "replication",
    index: 10,
    name: "Replication",
    group: "memory",
    question: "Can multiple copies exist?",
    definition:
      "The ability to produce and maintain multiple instances of stored state across boundaries.",
    absencePrediction:
      "Single points of failure; poor availability and resilience.",
    crossDomainInstances: [
      "Database replicas, CDNs (computing)",
      "DNA replication, redundant organs (biology)",
      "Franchises and branch offices (organizations)",
      "Cultural transmission (civilization)",
    ],
  },
  {
    id: "synchronization",
    index: 11,
    name: "Synchronization",
    group: "memory",
    question: "How do copies stay consistent?",
    definition:
      "Feedback-driven maintenance of an invariant of agreement across replicas.",
    absencePrediction:
      "Silent divergence, split truth, corruption propagation.",
    crossDomainInstances: [
      "Cache coherence, consensus protocols (computing)",
      "Circadian entrainment (biology)",
      "Market price discovery (economics)",
      "Standards bodies (governance)",
    ],
  },
  {
    id: "representation",
    index: 12,
    name: "Representation",
    group: "intelligence",
    question: "How is reality encoded?",
    definition:
      "An internal encoding of external structure that supports manipulation, abstraction, and transfer.",
    absencePrediction:
      "No abstraction, no transfer, low ceiling on intelligence.",
    crossDomainInstances: [
      "Data models and embeddings (computing)",
      "Neural codes (biology)",
      "Prices as information (economics)",
      "Maps, language, notation (civilization)",
    ],
  },
  {
    id: "feedback",
    index: 13,
    name: "Feedback",
    group: "intelligence",
    question: "How do outcomes influence future transitions?",
    definition:
      "A loop that carries the consequences of transitions back into the rules that produce them.",
    absencePrediction: "No learning, no correction, persistent errors.",
    crossDomainInstances: [
      "Loss gradients, monitoring/alerting (computing)",
      "Hormonal regulation, natural selection (biology)",
      "Arbitrage and bankruptcy (economics)",
      "Elections, peer review (governance/science)",
    ],
  },
  {
    id: "prediction",
    index: 14,
    name: "Prediction",
    group: "intelligence",
    question: "What happens next?",
    definition:
      "Use of representation plus feedback history to anticipate future states before they occur.",
    absencePrediction: "Pure reactivity; no anticipation or planning.",
    crossDomainInstances: [
      "Branch predictors, forecasting models (computing)",
      "Predictive coding in cortex (biology)",
      "Futures markets (economics)",
      "Weather services, intelligence agencies (governance)",
    ],
  },
  {
    id: "search",
    index: 15,
    name: "Search",
    group: "intelligence",
    question: "How is a valid path found?",
    definition:
      "Systematic exploration of a space of possibilities for configurations satisfying a goal.",
    absencePrediction:
      "No discovery; fixed behavior; local-optimum lock-in.",
    crossDomainInstances: [
      "Graph search, gradient descent (computing)",
      "Evolutionary variation, immune repertoire search (biology)",
      "Entrepreneurial discovery (economics)",
      "Scientific experimentation (science)",
    ],
  },
  {
    id: "model",
    index: 16,
    name: "Model",
    group: "intelligence",
    question: "What internal simulation exists?",
    definition:
      "A bounded internal representation rich enough to run counterfactuals without acting in the world.",
    absencePrediction: "No counterfactual reasoning; no what-if analysis.",
    crossDomainInstances: [
      "Digital twins, simulations (computing)",
      "Mental models and dreaming (psychology)",
      "Econometric models (economics)",
      "War-gaming (governance)",
    ],
  },
  {
    id: "compression",
    index: 17,
    name: "Compression",
    group: "intelligence",
    question: "How can less describe more?",
    definition:
      "Exploiting regularity so a smaller representation carries the same usable information.",
    absencePrediction: "Drowning in data; no generalization or theory.",
    crossDomainInstances: [
      "Codecs, learned embeddings (computing)",
      "Genetic encoding of body plans (biology)",
      "Price as a compression of dispersed knowledge (economics)",
      "Scientific laws (science)",
    ],
  },
  {
    id: "optimization",
    index: 18,
    name: "Optimization",
    group: "intelligence",
    question: "What should improve?",
    definition:
      "Directed search under scarcity toward configurations that score better on an objective.",
    absencePrediction: "No directed improvement; stagnation.",
    crossDomainInstances: [
      "Compilers and training loops (computing)",
      "Natural selection (biology)",
      "Profit maximization (economics)",
      "Continuous improvement programs (organizations)",
    ],
  },
  {
    id: "explore_exploit",
    index: 19,
    name: "Explore/Exploit",
    group: "intelligence",
    question: "Learn or use?",
    definition:
      "The allocation of scarce resources between gathering new information and exploiting what is known.",
    absencePrediction:
      "Endless research without shipping, or brittle exploitation without learning.",
    crossDomainInstances: [
      "Bandit algorithms, A/B tests (computing)",
      "Foraging strategies, mutation rates (biology)",
      "R&D vs operations budgets (economics)",
      "Pilot programs (governance)",
    ],
  },
  {
    id: "self_reference",
    index: 20,
    name: "Self-Reference",
    group: "intelligence",
    question: "When does a system reference itself?",
    definition:
      "The system containing or operating on a representation of itself.",
    absencePrediction:
      "No self-diagnosis or self-improvement; or, when uncontrolled, paradox and runaway.",
    crossDomainInstances: [
      "Reflection, quines, meta-circular interpreters (computing)",
      "Self-models and introspection (psychology)",
      "Constitutional amendment clauses (governance)",
      "Gödelian sentences (mathematics)",
    ],
  },
  {
    id: "composition",
    index: 21,
    name: "Composition",
    group: "architecture",
    question: "How do pieces combine?",
    definition:
      "Rules by which smaller units assemble into larger structures with combined behavior.",
    absencePrediction: "Monoliths, no reuse, no larger structure.",
    crossDomainInstances: [
      "Function composition, microservices (computing)",
      "Protein complexes, multicellularity (biology)",
      "Supply chains (economics)",
      "Coalitions (governance)",
    ],
  },
  {
    id: "hierarchy",
    index: 22,
    name: "Hierarchy",
    group: "architecture",
    question: "How do small things form larger things under direction?",
    definition:
      "Composition organized by authority so coordination cost grows logarithmically instead of quadratically.",
    absencePrediction: "Quadratic coordination and flat incoherence.",
    crossDomainInstances: [
      "Directory trees, org-level supervision trees (computing)",
      "Body → organ → tissue → cell (biology)",
      "Corporate management layers (organizations)",
      "Federal structure (governance)",
    ],
  },
  {
    id: "modularity",
    index: 23,
    name: "Modularity",
    group: "architecture",
    question: "What can change independently?",
    definition:
      "Boundaries drawn through composition so parts can evolve without cascading change.",
    absencePrediction:
      "Cascading change, tight coupling, brittle evolution.",
    crossDomainInstances: [
      "Packages and stable interfaces (computing)",
      "Organ systems, gene regulatory modules (biology)",
      "Divisional org structure (organizations)",
      "Separation of powers (governance)",
    ],
  },
  {
    id: "abstraction",
    index: 24,
    name: "Abstraction",
    group: "architecture",
    question: "What can be hidden?",
    definition:
      "A representation exposed at a boundary that hides internal detail while preserving usable behavior.",
    absencePrediction:
      "Full-stack cognitive burden; unmanaged complexity.",
    crossDomainInstances: [
      "APIs and type interfaces (computing)",
      "Hormonal signaling as an interface (biology)",
      "Money as abstract value (economics)",
      "Law as abstracted norms (governance)",
    ],
  },
  {
    id: "emergence",
    index: 25,
    name: "Emergence",
    group: "architecture",
    question: "How do micro-behaviors produce macro-properties?",
    definition:
      "Macro-level structure arising from composed micro-interactions with feedback, not from central design.",
    absencePrediction:
      "Macro behavior appears mysterious or ungovernable.",
    crossDomainInstances: [
      "Distributed systems behavior, cellular automata (computing)",
      "Flocking, morphogenesis (biology)",
      "Market prices and business cycles (economics)",
      "Culture and norms (civilization)",
    ],
  },
  {
    id: "scarcity",
    index: 26,
    name: "Scarcity",
    group: "resources",
    question: "What is limited?",
    definition:
      "Explicit acknowledgment that resources (time, energy, attention, capital) are finite and contested.",
    absencePrediction:
      "Infinite-resource assumptions; poor scaling and waste.",
    crossDomainInstances: [
      "CPU, memory, bandwidth budgets (computing)",
      "ATP and metabolic budgets (biology)",
      "Capital and labor (economics)",
      "Attention and political capital (psychology/governance)",
    ],
  },
  {
    id: "queue",
    index: 27,
    name: "Queue",
    group: "resources",
    question: "Who waits?",
    definition:
      "An explicit structure holding demands that exceed current capacity, making latency visible.",
    absencePrediction: "Latency and backlog become invisible.",
    crossDomainInstances: [
      "Message queues, run queues (computing)",
      "Substrate queues in metabolic pathways (biology)",
      "Order books and waiting lists (economics)",
      "Court dockets (governance)",
    ],
  },
  {
    id: "scheduling",
    index: 28,
    name: "Scheduling",
    group: "resources",
    question: "Who gets resources next?",
    definition:
      "An authority-bearing policy that orders the queue and allocates capacity.",
    absencePrediction:
      "Implicit allocation, priority inversion, unfairness.",
    crossDomainInstances: [
      "OS schedulers, load balancers (computing)",
      "Cell-cycle checkpoints (biology)",
      "Auctions and rationing (economics)",
      "Legislative calendars, triage (governance)",
    ],
  },
  {
    id: "communication",
    index: 29,
    name: "Communication",
    group: "coordination",
    question: "How does information move?",
    definition:
      "Channels by which information crosses boundaries between components or agents.",
    absencePrediction: "Silos, uncoordinated components, isolation.",
    crossDomainInstances: [
      "Network protocols, message buses (computing)",
      "Synapses, hormones, pheromones (biology)",
      "Price signals, advertising (economics)",
      "Press, diplomacy (governance)",
    ],
  },
  {
    id: "authority",
    index: 30,
    name: "Authority",
    group: "coordination",
    question: "Who decides?",
    definition:
      "A designated locus that resolves disputes and binds the system to one outcome.",
    absencePrediction:
      "Disputes unresolved; accountability absent; force or default decides.",
    crossDomainInstances: [
      "Leader election, root permissions (computing)",
      "Apical dominance, neural executive control (biology)",
      "Central banks, regulators (economics)",
      "Courts and executives (governance)",
    ],
  },
  {
    id: "reconciliation",
    index: 31,
    name: "Reconciliation",
    group: "coordination",
    question: "How do divergent states converge?",
    definition:
      "Communication plus invariants plus authority applied to detect divergence and force constrained convergence.",
    absencePrediction:
      "Contradictions accumulate until the system breaks.",
    crossDomainInstances: [
      "Git merge, CRDTs, 2-phase commit (computing)",
      "DNA repair and immune tolerance (biology)",
      "Bank clearing and settlement (economics)",
      "Truth-and-reconciliation processes (governance)",
    ],
  },
  {
    id: "negotiation",
    index: 32,
    name: "Negotiation",
    group: "coordination",
    question: "How do agents with competing interests reach agreement?",
    definition:
      "Communication under scarcity with an authority backstop, producing agreement among self-interested agents.",
    absencePrediction:
      "Conflict, unilateral action, or domination by loudest actor.",
    crossDomainInstances: [
      "Protocol handshakes, resource bidding (computing)",
      "Mate selection signaling, symbiosis (biology)",
      "Markets and contracts (economics)",
      "Treaties and collective bargaining (governance)",
    ],
  },
]

export const MOTIFS: MotifDef[] = SEEDS.map((s) => {
  const recipe = RECIPE_BY_COMPOSITE[s.id]
  const hubScore = participationCount(s.id)
  return {
    ...s,
    prerequisiteMotifs: recipe ? recipe.ingredients : [],
    compositeRecipe: recipe?.ingredients,
    hubScore,
    isHub: HUB_MOTIFS.includes(s.id),
    // Hubs carry more diagnostic weight: losing one removes a whole region
    // of composite space, not just the motif itself.
    diagnosticWeight: 1 + hubScore * 0.25,
  }
})

export const MOTIF_BY_ID: Record<MotifId, MotifDef> = Object.fromEntries(
  MOTIFS.map((m) => [m.id, m])
) as Record<MotifId, MotifDef>

export const GROUP_LABELS: Record<MotifDef["group"], string> = {
  foundation: "Foundation",
  memory: "Memory",
  intelligence: "Intelligence",
  architecture: "Architecture",
  resources: "Resources",
  coordination: "Coordination",
}

export const GROUP_COLORS: Record<MotifDef["group"], string> = {
  foundation: "#60a5fa",
  memory: "#a78bfa",
  intelligence: "#34d399",
  architecture: "#fbbf24",
  resources: "#f87171",
  coordination: "#22d3ee",
}

export function motifName(id: MotifId): string {
  return MOTIF_BY_ID[id]?.name ?? id
}
