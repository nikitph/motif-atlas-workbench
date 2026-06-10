export const MOTIF_IDS = [
  "state",
  "transition",
  "invariant",
  "identity",
  "boundary",
  "terminal_state",
  "decay",
  "storage",
  "addressing",
  "replication",
  "synchronization",
  "representation",
  "feedback",
  "prediction",
  "search",
  "model",
  "compression",
  "optimization",
  "explore_exploit",
  "self_reference",
  "composition",
  "hierarchy",
  "modularity",
  "abstraction",
  "emergence",
  "scarcity",
  "queue",
  "scheduling",
  "communication",
  "authority",
  "reconciliation",
  "negotiation",
] as const

export type MotifId = (typeof MOTIF_IDS)[number]

export type MotifGroup =
  | "foundation"
  | "memory"
  | "intelligence"
  | "architecture"
  | "resources"
  | "coordination"

export interface MotifDef {
  id: MotifId
  /** 1-based index matching the paper's table */
  index: number
  name: string
  group: MotifGroup
  question: string
  definition: string
  absencePrediction: string
  crossDomainInstances: string[]
  prerequisiteMotifs: MotifId[]
  /** Present iff the motif is a named composite (recipe of simpler motifs) */
  compositeRecipe?: MotifId[]
  /** Number of composite recipes this motif participates in as an ingredient */
  hubScore: number
  /** Whether the paper names this motif as a load-bearing hub */
  isHub: boolean
  diagnosticWeight: number
}

export interface CompositeRecipe {
  composite: MotifId
  ingredients: MotifId[]
  arity: number
}
