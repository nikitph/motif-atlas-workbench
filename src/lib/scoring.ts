import type { MotifId } from "@/types/motifs"
import type {
  MotifAst,
  MotifVector,
  PatternMatch,
} from "@/types/analysis"
import type { MotifPattern } from "@/types/patterns"
import { HUB_MOTIFS } from "@/data/compositionGraph"
import { MOTIF_BY_ID } from "@/data/motifs"
import {
  PRESENT_THRESHOLD,
  classifyMotifs,
  nodeToVector,
} from "./motifMath"

/**
 * Deterministic pattern retrieval (spec Phase 3): rank library patterns
 * against a target node by gap coverage, input-valence compatibility,
 * hub restoration, novelty, and risk.
 */
export function scorePatternForNode(
  pattern: MotifPattern,
  nodeVector: MotifVector,
  systemVec: MotifVector
): Omit<PatternMatch, "patternId" | "targetNodeId"> {
  const { missing, weak, impoverished } = classifyMotifs(nodeVector)
  const gaps = new Set<MotifId>([...missing, ...weak, ...impoverished])

  const covered = pattern.outputValence.filter((m) => gaps.has(m))
  const gapCoverage = gaps.size === 0 ? 0 : covered.length / gaps.size

  // Input valence: the graft point must already have these motifs.
  const satisfiedInputs = pattern.inputValence.filter(
    (m) => nodeVector.values[m] >= PRESENT_THRESHOLD
  )
  const valenceCompatibility =
    pattern.inputValence.length === 0
      ? 1
      : satisfiedInputs.length / pattern.inputValence.length

  // Required context must exist somewhere in the system.
  const missingContext = pattern.requiredContext.filter(
    (m) => systemVec.values[m] < PRESENT_THRESHOLD
  )
  const missingInputs = pattern.inputValence.filter(
    (m) => nodeVector.values[m] < PRESENT_THRESHOLD
  )

  const restoredHubs = covered.filter((m) => HUB_MOTIFS.includes(m))
  const hubRestoration =
    restoredHubs.reduce((s, m) => s + MOTIF_BY_ID[m].hubScore, 0) / 10

  const risk =
    pattern.riskScore +
    missingInputs.length * 0.1 +
    missingContext.length * 0.05

  const score =
    0.4 * gapCoverage +
    0.25 * valenceCompatibility +
    0.2 * Math.min(1, hubRestoration) +
    0.1 * pattern.noveltyScore -
    0.15 * Math.min(1, risk)

  return {
    score: Number(score.toFixed(3)),
    gapCoverage: Number(gapCoverage.toFixed(3)),
    valenceCompatibility: Number(valenceCompatibility.toFixed(3)),
    hubRestoration: Number(Math.min(1, hubRestoration).toFixed(3)),
    novelty: pattern.noveltyScore,
    risk: Number(Math.min(1, risk).toFixed(3)),
    coveredMotifs: covered,
    missingPrerequisites: [...missingInputs, ...missingContext],
  }
}

/**
 * Retrieve top pattern matches across the whole AST. A pattern is only
 * recommended where its input valence is at least half satisfied — the
 * spec's "no incompatible grafts" constraint.
 */
export function retrievePatterns(
  ast: MotifAst,
  systemVec: MotifVector,
  library: MotifPattern[],
  limit = 12
): PatternMatch[] {
  const matches: PatternMatch[] = []
  for (const node of ast.nodes) {
    const nodeVec = nodeToVector(node)
    for (const pattern of library) {
      const s = scorePatternForNode(pattern, nodeVec, systemVec)
      if (s.gapCoverage <= 0) continue
      if (s.valenceCompatibility < 0.5) continue
      matches.push({ patternId: pattern.id, targetNodeId: node.id, ...s })
    }
  }
  // Keep the best target node per pattern, then rank.
  const bestPerPattern = new Map<string, PatternMatch>()
  for (const m of matches) {
    const prev = bestPerPattern.get(m.patternId)
    if (!prev || m.score > prev.score) bestPerPattern.set(m.patternId, m)
  }
  return [...bestPerPattern.values()]
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
}
