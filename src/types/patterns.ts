import type { MotifId } from "./motifs"
import type { MotifEdgeType } from "./analysis"

export type Domain =
  | "computing"
  | "biology"
  | "economics"
  | "governance"
  | "organizations"
  | "psychology"
  | "mathematics"
  | "science"

export interface PatternNode {
  id: string
  label: string
  description: string
  motifs: MotifId[]
}

export interface PatternEdge {
  id: string
  source: string
  target: string
  type: MotifEdgeType
  label: string
}

export interface MotifPattern {
  id: string
  name: string
  sourceDomain: Domain
  summary: string
  problemSolved: string
  /** Motifs the graft point must already possess */
  inputValence: MotifId[]
  /** Motifs the pattern contributes once grafted */
  outputValence: MotifId[]
  /** Motifs that must exist somewhere in the enclosing system */
  requiredContext: MotifId[]
  nodes: PatternNode[]
  edges: PatternEdge[]
  failureModes: string[]
  transferNotes: string[]
  exampleInstances: string[]
  /** 0..1 — how surprising it is to see this pattern outside its home domain */
  noveltyScore: number
  /** 0..1 — inherent risk of false analogy when transferring */
  riskScore: number
}

export interface DomainExemplar {
  id: string
  name: string
  domain: Domain
  signature: Partial<Record<MotifId, number>>
  note: string
}
