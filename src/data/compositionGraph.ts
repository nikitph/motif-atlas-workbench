import type { CompositeRecipe, MotifId } from "@/types/motifs"

/**
 * The composition graph from the paper (Section 4). ⊗ denotes functional
 * co-requirement: a composite exists only when its ingredients jointly
 * instantiate the higher-order concern.
 */
export const COMPOSITE_RECIPES: CompositeRecipe[] = [
  { composite: "terminal_state", ingredients: ["state", "invariant"], arity: 2 },
  { composite: "storage", ingredients: ["state", "boundary"], arity: 2 },
  { composite: "addressing", ingredients: ["identity", "representation"], arity: 2 },
  { composite: "replication", ingredients: ["storage", "communication"], arity: 2 },
  { composite: "synchronization", ingredients: ["replication", "feedback", "invariant"], arity: 3 },
  { composite: "reconciliation", ingredients: ["communication", "invariant", "authority"], arity: 3 },
  { composite: "prediction", ingredients: ["representation", "feedback"], arity: 2 },
  { composite: "optimization", ingredients: ["prediction", "search", "scarcity"], arity: 3 },
  { composite: "explore_exploit", ingredients: ["search", "prediction", "scarcity"], arity: 3 },
  { composite: "model", ingredients: ["representation", "prediction", "boundary"], arity: 3 },
  { composite: "compression", ingredients: ["representation", "scarcity"], arity: 2 },
  { composite: "queue", ingredients: ["scarcity", "composition"], arity: 2 },
  { composite: "scheduling", ingredients: ["queue", "authority"], arity: 2 },
  { composite: "hierarchy", ingredients: ["composition", "authority"], arity: 2 },
  { composite: "modularity", ingredients: ["boundary", "composition"], arity: 2 },
  { composite: "abstraction", ingredients: ["boundary", "representation"], arity: 2 },
  { composite: "emergence", ingredients: ["composition", "feedback"], arity: 2 },
  { composite: "negotiation", ingredients: ["communication", "scarcity", "authority"], arity: 3 },
]

export const RECIPE_BY_COMPOSITE: Partial<Record<MotifId, CompositeRecipe>> =
  Object.fromEntries(COMPOSITE_RECIPES.map((r) => [r.composite, r]))

/** How many recipes each motif participates in as an ingredient. */
export function participationCount(id: MotifId): number {
  return COMPOSITE_RECIPES.filter((r) => r.ingredients.includes(id)).length
}

/** Recipes that use the given motif as an ingredient. */
export function compositesUsing(id: MotifId): CompositeRecipe[] {
  return COMPOSITE_RECIPES.filter((r) => r.ingredients.includes(id))
}

/** The six load-bearing hubs named in the paper. */
export const HUB_MOTIFS: MotifId[] = [
  "representation",
  "scarcity",
  "boundary",
  "authority",
  "feedback",
  "composition",
]

/**
 * Motif collisions: combinations that impose structurally incompatible or
 * dangerous demands (paper §7.3 plus the spec's semantic-analysis list).
 */
export interface CollisionRule {
  id: string
  /** all of these present (>= weak)... */
  present: MotifId[]
  /** ...while all of these are absent/weak */
  absent: MotifId[]
  title: string
  detail: string
  predictedFailure: string
  severity: "warning" | "critical"
}

export const COLLISION_RULES: CollisionRule[] = [
  {
    id: "halting",
    present: ["prediction", "self_reference", "terminal_state"],
    absent: [],
    title: "Prediction ⊗ Self-Reference ⊗ Terminal State",
    detail:
      "The system is asked to predict terminality for processes that may include representations of the predictor itself. This is the halting-problem collision; it is structural, not an implementation bug.",
    predictedFailure:
      "Undecidable self-evaluation: the system cannot reliably decide when its own processes are done.",
    severity: "warning",
  },
  {
    id: "optimization_no_invariant",
    present: ["optimization"],
    absent: ["invariant"],
    title: "Optimization without Invariant",
    detail:
      "Directed improvement with nothing that must remain true after change. The optimizer is free to consume the system's identity as fuel.",
    predictedFailure:
      "Goodharting, reward hacking, gaming of metrics, loss of system identity.",
    severity: "critical",
  },
  {
    id: "replication_no_reconciliation",
    present: ["replication"],
    absent: ["reconciliation"],
    title: "Replication without Reconciliation",
    detail:
      "Multiple copies exist but divergent states have no mechanism for constrained convergence.",
    predictedFailure:
      "Silent divergence, split truth, contradictions accumulating until the system breaks.",
    severity: "critical",
  },
  {
    id: "authority_no_feedback",
    present: ["authority"],
    absent: ["feedback"],
    title: "Authority without Feedback",
    detail:
      "Decisions are made but their consequences never influence future decisions.",
    predictedFailure:
      "Unaccountable decision-making; persistent errors institutionalized; authority drift.",
    severity: "critical",
  },
  {
    id: "boundary_no_communication",
    present: ["boundary"],
    absent: ["communication"],
    title: "Boundary without Communication",
    detail:
      "An enclosure with no channel across it. The inside cannot coordinate with the outside.",
    predictedFailure: "Silos, isolation, starvation of the enclosed scope.",
    severity: "warning",
  },
  {
    id: "search_no_terminal",
    present: ["search"],
    absent: ["terminal_state"],
    title: "Search without Terminal State",
    detail: "Path-finding with no operational definition of done.",
    predictedFailure:
      "Endless exploration, resource leaks, analysis paralysis, processes that never close.",
    severity: "warning",
  },
  {
    id: "compression_no_feedback",
    present: ["compression"],
    absent: ["feedback"],
    title: "Compression without Feedback",
    detail:
      "Reality is summarized but the summary's predictive failures never correct the encoding.",
    predictedFailure:
      "Stale abstractions, theory detached from observation, confident wrongness.",
    severity: "warning",
  },
]

/** FEP minimal viability condition (paper §6). */
export const VIABILITY_MOTIFS: MotifId[] = [
  "state",
  "boundary",
  "transition",
  "feedback",
]
