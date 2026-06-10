import { MOTIF_IDS, type MotifId } from "@/types/motifs"
import type {
  Diagnostic,
  InnovationGradientEntry,
  MotifAst,
  MotifNode,
  MotifStatus,
  MotifVector,
} from "@/types/analysis"
import {
  COLLISION_RULES,
  COMPOSITE_RECIPES,
  HUB_MOTIFS,
  RECIPE_BY_COMPOSITE,
  VIABILITY_MOTIFS,
  compositesUsing,
} from "@/data/compositionGraph"
import { MOTIF_BY_ID, motifName } from "@/data/motifs"
import { uid } from "./utils"

/** Spec mapping: absent 0, weak 0.25, impoverished 0.5, present 1, unknown 0. */
export const STATUS_VALUES: Record<MotifStatus, number> = {
  absent: 0,
  unknown: 0,
  weak: 0.25,
  impoverished: 0.5,
  present: 1,
}

/** A motif counts as operationally available above this threshold. */
export const PRESENT_THRESHOLD = 0.5

export function emptyVectorValues(fill = 0): Record<MotifId, number> {
  return Object.fromEntries(MOTIF_IDS.map((m) => [m, fill])) as Record<
    MotifId,
    number
  >
}

export function nodeToVector(node: MotifNode): MotifVector {
  const values = emptyVectorValues()
  const confidence = emptyVectorValues()
  for (const id of MOTIF_IDS) {
    const p = node.motifSignature[id]
    if (!p) continue
    values[id] = STATUS_VALUES[p.status] ?? 0
    confidence[id] = p.status === "unknown" ? 0 : p.confidence
  }
  return { entityId: node.id, values, confidence }
}

/**
 * System-level vector: per motif, the strongest instantiation found anywhere
 * in the AST (a motif present in any scope is available to the system),
 * carrying the confidence of the node that supplied it.
 */
export function systemVector(ast: MotifAst): MotifVector {
  const values = emptyVectorValues()
  const confidence = emptyVectorValues()
  for (const node of ast.nodes) {
    const v = nodeToVector(node)
    for (const id of MOTIF_IDS) {
      if (v.values[id] > values[id]) {
        values[id] = v.values[id]
        confidence[id] = v.confidence[id]
      }
    }
  }
  return { entityId: ast.rootNodeId, values, confidence }
}

export function distance(a: MotifVector, b: MotifVector): number {
  let sum = 0
  for (const id of MOTIF_IDS) {
    const d = a.values[id] - b.values[id]
    sum += d * d
  }
  return Math.sqrt(sum)
}

export function weightedDistance(
  a: Record<MotifId, number>,
  b: Partial<Record<MotifId, number>>,
  weights?: Partial<Record<MotifId, number>>
): number {
  let sum = 0
  for (const id of MOTIF_IDS) {
    const w = weights?.[id] ?? 1
    const d = a[id] - (b[id] ?? 0)
    sum += w * d * d
  }
  return Math.sqrt(sum)
}

export function classifyMotifs(vec: MotifVector) {
  const missing: MotifId[] = []
  const weak: MotifId[] = []
  const impoverished: MotifId[] = []
  const present: MotifId[] = []
  for (const id of MOTIF_IDS) {
    const v = vec.values[id]
    if (v >= 0.75) present.push(id)
    else if (v >= 0.5) impoverished.push(id)
    else if (v > 0) weak.push(id)
    else missing.push(id)
  }
  return { missing, weak, impoverished, present }
}

export function hubDeficits(vec: MotifVector): MotifId[] {
  return HUB_MOTIFS.filter((id) => vec.values[id] < PRESENT_THRESHOLD)
}

/** Composites whose recipe is not satisfied by the current vector. */
export function blockedComposites(vec: MotifVector) {
  return COMPOSITE_RECIPES.filter((r) =>
    r.ingredients.some((i) => vec.values[i] < PRESENT_THRESHOLD)
  ).map((r) => ({
    recipe: r,
    missingIngredients: r.ingredients.filter(
      (i) => vec.values[i] < PRESENT_THRESHOLD
    ),
  }))
}

/**
 * Innovation gradient: for every absent/weak motif, which blocked composites
 * would become reachable if exactly this motif were raised to "present"?
 * Scored by the diagnostic weight of the unlocked composites (hub leverage
 * principle) plus the motif's own weight.
 */
export function innovationGradient(
  vec: MotifVector
): InnovationGradientEntry[] {
  const entries: InnovationGradientEntry[] = []
  for (const id of MOTIF_IDS) {
    if (vec.values[id] >= PRESENT_THRESHOLD) continue
    const unlocked = compositesUsing(id)
      .filter((r) =>
        r.ingredients.every(
          (i) => i === id || vec.values[i] >= PRESENT_THRESHOLD
        )
      )
      .map((r) => r.composite)
    const def = MOTIF_BY_ID[id]
    const score =
      def.diagnosticWeight +
      unlocked.reduce((s, c) => s + MOTIF_BY_ID[c].diagnosticWeight, 0)
    entries.push({
      motifId: id,
      unlockedComposites: unlocked,
      score: Number(score.toFixed(2)),
      rationale:
        unlocked.length > 0
          ? `Adding ${def.name} immediately unlocks ${unlocked
              .map((c) => motifName(c))
              .join(", ")} — all other ingredients are already present.`
          : `${def.name} is missing; no composites unlock yet because other ingredients are also absent.`,
    })
  }
  return entries.sort((a, b) => b.score - a.score)
}

/* ------------------------------------------------------------------ */
/* Deterministic semantic checks (run after the LLM semantic pass)     */
/* ------------------------------------------------------------------ */

const has = (vec: MotifVector, id: MotifId) =>
  vec.values[id] >= PRESENT_THRESHOLD
const lacks = (vec: MotifVector, id: MotifId) =>
  vec.values[id] < PRESENT_THRESHOLD

export function detectCollisions(
  vec: MotifVector,
  nodeId?: string
): Diagnostic[] {
  const out: Diagnostic[] = []
  for (const rule of COLLISION_RULES) {
    const fires =
      rule.present.every((m) => has(vec, m)) &&
      rule.absent.every((m) => lacks(vec, m))
    if (!fires) continue
    out.push({
      id: uid("diag"),
      kind: "collision",
      severity: rule.severity,
      nodeId,
      motifs: [...rule.present, ...rule.absent],
      title: rule.title,
      detail: rule.detail,
      predictedFailure: rule.predictedFailure,
    })
  }
  return out
}

export function checkViability(node: MotifNode): Diagnostic | null {
  // FEP viability applies to scopes that act autonomously; we treat the
  // root and its direct children as autonomous-by-default.
  if (node.level > 1) return null
  const vec = nodeToVector(node)
  const missing = VIABILITY_MOTIFS.filter((m) => lacks(vec, m))
  if (missing.length === 0) return null
  return {
    id: uid("diag"),
    kind: "viability",
    severity: "critical",
    nodeId: node.id,
    motifs: missing,
    title: `Viability failure in "${node.label}"`,
    detail: `Minimal viability requires State ⊗ Boundary ⊗ Transition ⊗ Feedback. Missing or weak here: ${missing
      .map(motifName)
      .join(", ")}. Without them this scope cannot autonomously sense and correct its own decay.`,
    predictedFailure:
      "The scope persists only by accident or external maintenance; decay goes unsensed and uncorrected.",
  }
}

export function checkPrerequisites(node: MotifNode): Diagnostic[] {
  const out: Diagnostic[] = []
  const vec = nodeToVector(node)
  for (const id of Object.keys(node.motifSignature) as MotifId[]) {
    const recipe = RECIPE_BY_COMPOSITE[id]
    if (!recipe || !has(vec, id)) continue
    const missing = recipe.ingredients.filter((i) => lacks(vec, i))
    if (missing.length === 0) continue
    out.push({
      id: uid("diag"),
      kind: "prerequisite",
      severity: "warning",
      nodeId: node.id,
      motifs: [id, ...missing],
      title: `${motifName(id)} claimed without its recipe in "${node.label}"`,
      detail: `${motifName(id)} = ${recipe.ingredients
        .map(motifName)
        .join(" ⊗ ")}, but ${missing
        .map(motifName)
        .join(", ")} ${missing.length === 1 ? "is" : "are"} absent or weak in this scope. The composite is likely thinner than it appears.`,
      predictedFailure: `${motifName(
        id
      )} degrades to a label rather than a mechanism; expect it to fail under load.`,
    })
  }
  return out
}

export function checkHubDeficits(vec: MotifVector): Diagnostic[] {
  return hubDeficits(vec).map((id) => {
    const blocked = compositesUsing(id).map((r) => motifName(r.composite))
    return {
      id: uid("diag"),
      kind: "hub_deficit",
      severity: "critical",
      motifs: [id],
      title: `Hub motif deficit: ${motifName(id)}`,
      detail: `${motifName(
        id
      )} is a load-bearing hub participating in ${blocked.length} composites (${blocked.join(
        ", "
      )}). Its absence removes not just one concern but a connected region of composite structure.`,
      predictedFailure: MOTIF_BY_ID[id].absencePrediction,
    } satisfies Diagnostic
  })
}

/** Full deterministic diagnostic pass over an AST (augments LLM diagnostics). */
export function deterministicDiagnostics(ast: MotifAst): Diagnostic[] {
  const out: Diagnostic[] = []
  const sysVec = systemVector(ast)
  out.push(...detectCollisions(sysVec))
  out.push(...checkHubDeficits(sysVec))
  for (const node of ast.nodes) {
    const v = checkViability(node)
    if (v) out.push(v)
    out.push(...checkPrerequisites(node))
  }
  // Dedup by (kind, nodeId, motif set, title)
  const seen = new Set<string>()
  return out.filter((d) => {
    const key = `${d.kind}|${d.nodeId ?? ""}|${d.title}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

/** Motif recipe string for an entity, e.g. "State ⊗ Feedback ⊗ Authority". */
export function motifRecipe(vec: MotifVector, max = 8): string {
  const present = MOTIF_IDS.filter((id) => vec.values[id] >= 0.75)
    .sort((a, b) => vec.values[b] - vec.values[a])
    .slice(0, max)
  return present.map(motifName).join(" ⊗ ") || "∅"
}
