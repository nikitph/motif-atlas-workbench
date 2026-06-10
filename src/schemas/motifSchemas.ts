import { z } from "zod"
import { MOTIF_IDS, type MotifId } from "@/types/motifs"

const MOTIF_SET = new Set<string>(MOTIF_IDS)

/**
 * LLMs frequently emit motif ids in near-canonical forms: "self-reference",
 * "Self Reference", "explore/exploit", "terminal state". Normalize to the
 * canonical snake_case id so a spelling variant never fails the whole run.
 */
function normalizeMotifId(value: unknown): unknown {
  if (typeof value !== "string") return value
  let v = value
    .trim()
    .toLowerCase()
    .replace(/[\s/\\-]+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_|_$/g, "")
  const ALIASES: Record<string, MotifId> = {
    selfreference: "self_reference",
    self_ref: "self_reference",
    exploreexploit: "explore_exploit",
    explore_vs_exploit: "explore_exploit",
    terminalstate: "terminal_state",
    terminal: "terminal_state",
    memory: "storage",
    persistence: "storage",
    address: "addressing",
    sync: "synchronization",
    repr: "representation",
    comms: "communication",
    communications: "communication",
    feedbacks: "feedback",
    invariants: "invariant",
    boundaries: "boundary",
    transitions: "transition",
  }
  if (ALIASES[v]) return ALIASES[v]
  return v
}

/** Single motif id, tolerant of spelling/format variants. */
export const motifIdSchema = z.preprocess(
  normalizeMotifId,
  z.enum(MOTIF_IDS as unknown as [string, ...string[]])
)

/**
 * Array of motif ids that silently drops anything that can't be normalized to
 * a canonical id, rather than failing the enclosing object. Used for the
 * many `motifs: MotifId[]` fields the model fills in.
 */
export const motifIdArraySchema = z.preprocess(
  (val) =>
    Array.isArray(val)
      ? val.map(normalizeMotifId).filter((v) => MOTIF_SET.has(v as string))
      : val,
  z.array(motifIdSchema)
)

/** Record keyed by motif id, normalizing keys before validation. */
export function motifRecord<T extends z.ZodTypeAny>(value: T) {
  return z.preprocess((val) => {
    if (!val || typeof val !== "object" || Array.isArray(val)) return val
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      const nk = normalizeMotifId(k)
      if (MOTIF_SET.has(nk as string)) out[nk as string] = v
    }
    return out
  }, z.record(motifIdSchema, value))
}

export const motifStatusSchema = z.preprocess((v) => {
  if (typeof v !== "string") return v
  const s = v.trim().toLowerCase()
  if (s === "strong" || s === "rich" || s === "mature") return "present"
  if (s === "partial" || s === "thin") return "impoverished"
  if (s === "missing" || s === "none") return "absent"
  return s
}, z.enum(["present", "absent", "weak", "impoverished", "unknown"]))

export const motifPresenceSchema = z.preprocess(
  // A bare status string ("present") is upgraded to a full presence object.
  (v) => (typeof v === "string" ? { status: v } : v),
  z.object({
    status: motifStatusSchema,
    confidence: z.coerce.number().min(0).max(1).catch(0.5),
    evidence: z.array(z.string()).default([]),
    notes: z.string().default(""),
  })
)

export const evidenceSpanSchema = z.preprocess(
  (v) => (typeof v === "string" ? { text: v } : v),
  z.object({
    text: z.string(),
    location: z.string().optional(),
  })
)

/** Invariants are often emitted as plain strings — wrap them into objects. */
export const invariantSchema = z.preprocess(
  (v) => (typeof v === "string" ? { statement: v } : v),
  z.object({
    statement: z.string(),
    scope: z.string().optional(),
  })
)

/** Transitions are sometimes plain strings — wrap into a named object. */
export const transitionSchema = z.preprocess(
  (v) => (typeof v === "string" ? { name: v } : v),
  z.object({
    name: z.string(),
    trigger: z.string().optional(),
    from: z.string().optional(),
    to: z.string().optional(),
  })
)

export const diagnosticSchema = z.object({
  id: z.string().default(""),
  kind: z
    .enum([
      "absence",
      "poverty",
      "collision",
      "viability",
      "prerequisite",
      "invariant_propagation",
      "hub_deficit",
    ])
    .catch("absence"),
  severity: z.enum(["info", "warning", "critical"]).catch("warning"),
  nodeId: z.string().optional(),
  motifs: motifIdArraySchema.default([]),
  title: z.string(),
  detail: z.string(),
  predictedFailure: z.string().optional(),
})
