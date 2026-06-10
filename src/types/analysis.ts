import type { MotifId } from "./motifs"

export type MotifStatus =
  | "present"
  | "absent"
  | "weak"
  | "impoverished"
  | "unknown"

export interface MotifPresence {
  status: MotifStatus
  confidence: number
  evidence: string[]
  notes: string
}

export interface EvidenceSpan {
  text: string
  location?: string
}

export interface Invariant {
  statement: string
  scope?: string
}

export interface TransitionSpec {
  name: string
  trigger?: string
  from?: string
  to?: string
}

export type DiagnosticKind =
  | "absence"
  | "poverty"
  | "collision"
  | "viability"
  | "prerequisite"
  | "invariant_propagation"
  | "hub_deficit"

export type DiagnosticSeverity = "info" | "warning" | "critical"

export interface Diagnostic {
  id: string
  kind: DiagnosticKind
  severity: DiagnosticSeverity
  nodeId?: string
  motifs: MotifId[]
  title: string
  detail: string
  predictedFailure?: string
}

export interface MotifNode {
  id: string
  label: string
  description: string
  domain: string
  level: number
  parentId?: string
  motifSignature: Partial<Record<MotifId, MotifPresence>>
  invariants: Invariant[]
  transitions: TransitionSpec[]
  evidence: EvidenceSpan[]
  diagnostics: Diagnostic[]
}

export type MotifEdgeType =
  | "containment"
  | "communication"
  | "authority"
  | "feedback"
  | "transition"
  | "reconciliation"
  | "resource_flow"

export interface MotifEdge {
  id: string
  source: string
  target: string
  type: MotifEdgeType
  motifs: MotifId[]
  label: string
  evidence: EvidenceSpan[]
}

export interface MotifAst {
  nodes: MotifNode[]
  edges: MotifEdge[]
  rootNodeId: string
}

export interface MotifVector {
  entityId: string
  values: Record<MotifId, number>
  confidence: Record<MotifId, number>
}

export interface ArtifactSummary {
  title: string
  domain: string
  artifactType: string
  summary: string
  systemBoundary: string
  primaryEntities: string[]
  stateVariables: string[]
  transitions: string[]
  invariants: string[]
  resources: string[]
  agents: string[]
  goals: string[]
  failureModes: string[]
  evidence: EvidenceSpan[]
}

export interface MotifToken {
  motifId: MotifId
  motifName: string
  textSpan: string
  interpretedAs: string
  confidence: number
  scopeHint: string
}

export interface Recommendation {
  id: string
  title: string
  diagnosis: string
  missingOrWeakMotifs: MotifId[]
  sourceDomain: string
  borrowedPatternId: string
  proposedDesign: string
  implementationSteps: string[]
  expectedEffect: string
  risk: string
  confidence: number
}

export interface PatternMatch {
  patternId: string
  targetNodeId: string
  score: number
  gapCoverage: number
  valenceCompatibility: number
  hubRestoration: number
  novelty: number
  risk: number
  coveredMotifs: MotifId[]
  missingPrerequisites: MotifId[]
}

export interface InnovationGradientEntry {
  motifId: MotifId
  /** Composites that become reachable if this motif is added/strengthened */
  unlockedComposites: MotifId[]
  score: number
  rationale: string
}

export type InputType =
  | "research_paper"
  | "company"
  | "product_system"
  | "concept"
  | "organization"
  | "biological_system"
  | "economic_system"
  | "governance_process"
  | "psychological_pattern"
  | "other"

export interface Analysis {
  id: string
  createdAt: string
  title: string
  inputType: InputType
  inputText: string
  summary: ArtifactSummary
  tokens: MotifToken[]
  ast: MotifAst
  diagnostics: Diagnostic[]
  systemVector: MotifVector
  nodeVectors: MotifVector[]
  patternMatches: PatternMatch[]
  recommendations: Recommendation[]
  innovationGradient: InnovationGradientEntry[]
}

export type PipelineStageId =
  | "summarize"
  | "lex"
  | "parse"
  | "semantic"
  | "diagnose"
  | "vectorize"
  | "retrieve"
  | "recommend"

export type StageStatus = "idle" | "running" | "done" | "error"

export interface PipelineStageState {
  id: PipelineStageId
  label: string
  status: StageStatus
  error?: string
}
