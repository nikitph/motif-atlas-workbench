import { MOTIFS } from "@/data/motifs"
import { COMPOSITE_RECIPES, COLLISION_RULES } from "@/data/compositionGraph"
import { PATTERN_LIBRARY } from "@/data/patternLibrary"
import { motifName } from "@/data/motifs"

export const GLOBAL_SYSTEM_PROMPT = `You are a Motif Atlas compiler. You translate domain-specific descriptions into substrate-independent structural representations. You output STRICT JSON matching the requested schema exactly — no prose, no markdown fences, no comments.

Hard output rules (these are contract, not suggestions):
- Every motif reference MUST be one of the 32 canonical snake_case ids given to you (e.g. "self_reference", "terminal_state", "explore_exploit"). NEVER use hyphens, spaces, slashes, capitalization, or the human-readable name. "Self-Reference" is INVALID; "self_reference" is correct.
- "invariants" is ALWAYS an array of OBJECTS: [{"statement": "..."}], never an array of strings.
- "transitions" inside AST nodes is ALWAYS an array of OBJECTS: [{"name": "..."}], never strings.
- A motifSignature value is ALWAYS an OBJECT {"status": ..., "confidence": 0..1, "evidence": [], "notes": ""}, never a bare status string.
- status ∈ {"present","absent","weak","impoverished","unknown"}. confidence is a number 0..1.
- Be evidence-grounded; do not invent evidence. If uncertain, lower the confidence — do not omit required fields.`

/** Compact motif reference injected so the model uses canonical ids. */
const MOTIF_REFERENCE = MOTIFS.map(
  (m) =>
    `${m.index}. ${m.id} (${m.name}) — ${m.question}${
      m.isHub ? " [HUB]" : ""
    }`
).join("\n")

const COMPOSITE_REFERENCE = COMPOSITE_RECIPES.map(
  (r) =>
    `${r.composite} = ${r.ingredients.map(motifName).join(" ⊗ ")}`
).join("\n")

const COLLISION_REFERENCE = COLLISION_RULES.map(
  (r) => `- ${r.title}: ${r.detail}`
).join("\n")

const VALID_IDS = `Valid motifId values — use EXACTLY these 32 snake_case ids and NOTHING else:\n${MOTIFS.map(
  (m) => m.id
).join(", ")}`

const DIAGNOSTIC_SHAPE = `A diagnostic is an object:
{ "id": string, "kind": "absence"|"poverty"|"collision"|"viability"|"prerequisite"|"invariant_propagation"|"hub_deficit", "severity": "info"|"warning"|"critical", "nodeId": string (optional), "motifs": motifId[], "title": string, "detail": string, "predictedFailure": string }
Remember: every entry in "motifs" must be a canonical snake_case id from the list.`

const NODE_SHAPE = `An AST node is an object:
{ "id": string, "label": string, "description": string, "domain": string, "level": number, "parentId": string (optional),
  "motifSignature": { "<motifId>": { "status": "present"|"absent"|"weak"|"impoverished"|"unknown", "confidence": 0..1, "evidence": string[], "notes": string } },
  "invariants": [ { "statement": string, "scope": string (optional) } ],
  "transitions": [ { "name": string, "trigger": string (optional) } ],
  "evidence": [ { "text": string } ], "diagnostics": [] }
Keys of motifSignature are canonical snake_case motif ids.`

export const summarizerPrompt = (artifact: string, inputType: string) => ({
  system: GLOBAL_SYSTEM_PROMPT,
  user: `Summarize this ${inputType} artifact structurally. Extract the system boundary, domain, primary entities, state variables, transitions, invariants, resources, agents, goals, and failure modes. Ground each in the text.

Return JSON with exactly these keys: title, domain, artifactType, summary, systemBoundary, primaryEntities (string[]), stateVariables (string[]), transitions (string[]), invariants (string[]), resources (string[]), agents (string[]), goals (string[]), failureModes (string[]), evidence (array of {text, location?}).

ARTIFACT:
"""
${artifact}
"""`,
})

export const lexerPrompt = (artifact: string, summaryJson: string) => ({
  system: GLOBAL_SYSTEM_PROMPT,
  user: `Lex this artifact into MOTIF TOKENS. For each phrase that realizes a structural motif, emit a token. A URL/memory address/postal address all realize "addressing"; a firewall/membrane/border all realize "boundary". Map surface vocabulary to the canonical motif basis.

${MOTIF_REFERENCE}

${VALID_IDS}

Return JSON: { "tokens": [ { "motifId", "motifName", "textSpan" (the literal phrase), "interpretedAs" (why it is this motif), "confidence" (0..1), "scopeHint" (which sub-system it belongs to) } ] }. Emit 10-30 tokens. Do not invent text spans; quote the artifact.

SUMMARY:
${summaryJson}

ARTIFACT:
"""
${artifact}
"""`,
})

export const parserPrompt = (summaryJson: string, tokensJson: string) => ({
  system: GLOBAL_SYSTEM_PROMPT,
  user: `Build a hierarchical motif AST from the summary and tokens. Boundary is the brace structure of reality: each bounded scope is a node. Create a single root node for the whole system, then child nodes for major sub-systems/scopes (aim for 4-9 nodes total, nested where appropriate via parentId and level).

For each node set motifSignature: a map from motifId to { status: present|absent|weak|impoverished|unknown, confidence 0..1, evidence: string[], notes }. Only include motifs you have a basis to judge; mark clearly absent-but-expected motifs with status "absent". Include invariants and transitions where evident.

Create typed edges between nodes:
- containment: parent boundary encloses child
- communication: information crosses sibling/parent-child boundaries
- authority: constraints/decisions flow downward or across
- feedback: outcomes loop back to influence transitions
- transition: state-change flow
- reconciliation: convergence of divergent states
- resource_flow: scarce resources move

${VALID_IDS}

${NODE_SHAPE}

Return JSON: { "nodes": <node>[], "edges": <edge>[], "rootNodeId": string }. Every node needs a unique id; rootNodeId must match one node. An edge is { "id": string, "source": string, "target": string, "type": "containment"|"communication"|"authority"|"feedback"|"transition"|"reconciliation"|"resource_flow", "motifs": motifId[], "label": string }. source/target must reference existing node ids. Set each node's "diagnostics" to [].

SUMMARY:
${summaryJson}

TOKENS:
${tokensJson}`,
})

export const semanticPrompt = (astJson: string) => ({
  system: GLOBAL_SYSTEM_PROMPT,
  user: `Run semantic analysis on this motif AST. Validate motif structure and emit diagnostics.

Composite recipes (a composite is thin if its ingredients are absent/weak in the same scope):
${COMPOSITE_REFERENCE}

Known motif collisions to detect:
${COLLISION_REFERENCE}

FEP viability: autonomous nodes (root and top-level scopes) must have State, Boundary, Transition, Feedback. Flag any that don't.

Also check: invariant propagation into child scopes, prerequisites of claimed composites, and motifs that exist only in an impoverished form (present in name but architecturally thin).

Prefer a few deep structural findings over many shallow ones.

${VALID_IDS}

${DIAGNOSTIC_SHAPE}

You may also refine node motif signatures in nodeUpdates when the AST under- or over-stated a motif. Each nodeUpdate is { "id": string (an existing node id), "motifSignature": { "<motifId>": { "status", "confidence", "evidence", "notes" } } (optional), "invariants": [ { "statement": string } ] (optional) }. invariants are OBJECTS, never strings.

Return JSON: { "diagnostics": <diagnostic>[], "nodeUpdates": <nodeUpdate>[] }.

AST:
${astJson}`,
})

export const recommendationPrompt = (
  astSummaryJson: string,
  diagnosticsJson: string,
  vectorJson: string,
  patternMatchesJson: string
) => {
  const patternCatalog = PATTERN_LIBRARY.map(
    (p) =>
      `- ${p.id} (${p.name}, source: ${p.sourceDomain}): solves "${p.problemSolved}". inputValence=[${p.inputValence.join(
        ", "
      )}] outputValence=[${p.outputValence.join(", ")}]`
  ).join("\n")

  return {
    system: GLOBAL_SYSTEM_PROMPT,
    user: `Generate ranked structural recommendations. Each must be grounded in the diagnostics and must borrow a pattern from the catalog whose input valence is compatible with the target. Prefer ONE or TWO deep structural insights over a shallow list.

A good recommendation reads like: "This system is not failing because it lacks optimization. It is failing because it has Optimization without Invariant and Feedback without Authority. Biology solves this through immune memory; governance solves it through constitutional constraint. The transferable design is X."

PATTERN CATALOG (only borrow borrowedPatternId from these ids):
${patternCatalog}

PRE-COMPUTED PATTERN MATCHES (already valence-checked, ranked):
${patternMatchesJson}

DIAGNOSTICS:
${diagnosticsJson}

SYSTEM MOTIF VECTOR (0 absent .. 1 strong):
${vectorJson}

AST SUMMARY:
${astSummaryJson}

Return JSON: { "recommendations": [ { id, title, diagnosis (collapse symptoms to root cause), missingOrWeakMotifs (motifId[]), sourceDomain, borrowedPatternId (must be a catalog id), proposedDesign, implementationSteps (string[]), expectedEffect, risk, confidence (0..1) } ] }. Return 2-5 recommendations, best first.`,
  }
}
