import { z } from "zod"
import {
  diagnosticSchema,
  evidenceSpanSchema,
  invariantSchema,
  motifIdArraySchema,
  motifIdSchema,
  motifPresenceSchema,
  motifRecord,
  transitionSchema,
} from "./motifSchemas"

export const summarySchema = z.object({
  title: z.string(),
  domain: z.string(),
  artifactType: z.string(),
  summary: z.string(),
  systemBoundary: z.string().default(""),
  primaryEntities: z.array(z.string()).default([]),
  stateVariables: z.array(z.string()).default([]),
  transitions: z.array(z.string()).default([]),
  invariants: z.array(z.string()).default([]),
  resources: z.array(z.string()).default([]),
  agents: z.array(z.string()).default([]),
  goals: z.array(z.string()).default([]),
  failureModes: z.array(z.string()).default([]),
  evidence: z.array(evidenceSpanSchema).default([]),
})

export const motifTokenSchema = z.object({
  motifId: motifIdSchema,
  motifName: z.string().default(""),
  textSpan: z.string().default(""),
  interpretedAs: z.string().default(""),
  confidence: z.coerce.number().min(0).max(1).catch(0.5),
  scopeHint: z.string().default(""),
})

export const lexerOutputSchema = z.object({
  // Drop any token whose motifId can't be resolved instead of failing.
  tokens: z.preprocess(
    (val) => (Array.isArray(val) ? val : []),
    z.array(motifTokenSchema.nullable().catch(null))
  ).transform((arr) => arr.filter((t): t is NonNullable<typeof t> => t !== null)),
})

export const motifNodeSchema = z.object({
  id: z.string(),
  label: z.string().default("Untitled scope"),
  description: z.string().default(""),
  domain: z.string().default(""),
  level: z.coerce.number().int().min(0).catch(0),
  parentId: z.string().optional(),
  motifSignature: motifRecord(motifPresenceSchema).default({}),
  invariants: z.array(invariantSchema).default([]),
  transitions: z.array(transitionSchema).default([]),
  evidence: z.array(evidenceSpanSchema).default([]),
  diagnostics: z.array(diagnosticSchema).default([]),
})

export const motifEdgeSchema = z.object({
  id: z.string(),
  source: z.string(),
  target: z.string(),
  type: z
    .enum([
      "containment",
      "communication",
      "authority",
      "feedback",
      "transition",
      "reconciliation",
      "resource_flow",
    ])
    .catch("communication"),
  motifs: motifIdArraySchema.default([]),
  label: z.string().default(""),
  evidence: z.array(evidenceSpanSchema).default([]),
})

export const parserOutputSchema = z.object({
  nodes: z.array(motifNodeSchema).min(1),
  edges: z.array(motifEdgeSchema).default([]),
  rootNodeId: z.string(),
})

export const semanticOutputSchema = z.object({
  diagnostics: z.array(diagnosticSchema).default([]),
  nodeUpdates: z
    .array(
      z.object({
        id: z.string().default(""),
        motifSignature: motifRecord(motifPresenceSchema).optional(),
        invariants: z.array(invariantSchema).optional(),
      })
    )
    .default([]),
})

export const recommendationSchema = z.object({
  id: z.string().default(""),
  title: z.string(),
  diagnosis: z.string().default(""),
  missingOrWeakMotifs: motifIdArraySchema.default([]),
  sourceDomain: z.string().default(""),
  borrowedPatternId: z.string().default(""),
  proposedDesign: z.string().default(""),
  implementationSteps: z.array(z.string()).default([]),
  expectedEffect: z.string().default(""),
  risk: z.string().default(""),
  confidence: z.coerce.number().min(0).max(1).catch(0.6),
})

export const recommendationOutputSchema = z.object({
  recommendations: z.array(recommendationSchema).default([]),
})
