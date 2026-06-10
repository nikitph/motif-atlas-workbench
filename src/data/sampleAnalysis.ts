import type { Analysis, MotifAst } from "@/types/analysis"
import {
  deterministicDiagnostics,
  innovationGradient,
  nodeToVector,
  systemVector,
} from "@/lib/motifMath"
import { retrievePatterns } from "@/lib/scoring"
import { PATTERN_LIBRARY } from "@/data/patternLibrary"

/**
 * A hand-authored worked example: an LLM-product startup that ships fast but
 * has Optimization without Invariant and Feedback without Authority. Used as
 * the Phase-1 static workbench so the whole UI is explorable with no API key.
 */
const ast: MotifAst = {
  rootNodeId: "root",
  nodes: [
    {
      id: "root",
      label: "Helix — AI Writing Assistant Startup",
      description:
        "A venture-backed startup shipping an LLM writing assistant. Optimizes aggressively for engagement and growth, ships weekly, but has no constitutional constraints on what the optimizer may do and no authority that owns model-quality feedback.",
      domain: "company",
      level: 0,
      motifSignature: {
        state: { status: "present", confidence: 0.8, evidence: ["product metrics dashboard", "user accounts"], notes: "Well-instrumented state." },
        transition: { status: "present", confidence: 0.85, evidence: ["weekly releases"], notes: "Fast shipping cadence." },
        optimization: { status: "present", confidence: 0.9, evidence: ["growth team optimizes engagement and retention"], notes: "Aggressive metric optimization." },
        feedback: { status: "impoverished", confidence: 0.7, evidence: ["scalar engagement metric"], notes: "Feedback is a single engagement number; no quality or safety signal." },
        invariant: { status: "absent", confidence: 0.8, evidence: [], notes: "No hard constraints the optimizer may not cross." },
        authority: { status: "weak", confidence: 0.6, evidence: ["founders decide ad hoc"], notes: "No one owns model-quality decisions." },
        boundary: { status: "present", confidence: 0.7, evidence: ["API gateway", "auth"], notes: "" },
        representation: { status: "present", confidence: 0.75, evidence: ["prompt templates", "user model"], notes: "" },
        scarcity: { status: "present", confidence: 0.7, evidence: ["runway", "compute budget"], notes: "" },
        search: { status: "weak", confidence: 0.5, evidence: ["occasional A/B tests"], notes: "" },
        reconciliation: { status: "absent", confidence: 0.6, evidence: [], notes: "Conflicting user feedback never reconciled." },
      },
      invariants: [],
      transitions: [{ name: "Weekly release", trigger: "sprint end" }],
      evidence: [{ text: "ships weekly, optimizes for engagement" }],
      diagnostics: [],
    },
    {
      id: "growth",
      label: "Growth & Optimization Engine",
      description:
        "Continuously tunes the product to maximize engagement and retention. Powerful optimizer with no invariant guardrails.",
      domain: "company",
      level: 1,
      parentId: "root",
      motifSignature: {
        optimization: { status: "present", confidence: 0.9, evidence: ["engagement optimization"], notes: "" },
        search: { status: "weak", confidence: 0.5, evidence: ["A/B tests"], notes: "" },
        scarcity: { status: "present", confidence: 0.7, evidence: ["acquisition budget"], notes: "" },
        feedback: { status: "impoverished", confidence: 0.7, evidence: ["engagement scalar"], notes: "" },
        invariant: { status: "absent", confidence: 0.85, evidence: [], notes: "Nothing the optimizer must not do." },
        prediction: { status: "weak", confidence: 0.5, evidence: ["retention forecasts"], notes: "" },
      },
      invariants: [],
      transitions: [],
      evidence: [{ text: "growth team optimizes engagement and retention" }],
      diagnostics: [],
    },
    {
      id: "model",
      label: "Model Quality & Safety",
      description:
        "Owns LLM output quality. Receives only a scalar thumbs-up rate; no independent reviewer and no authority empowered to block releases.",
      domain: "company",
      level: 1,
      parentId: "root",
      motifSignature: {
        feedback: { status: "impoverished", confidence: 0.75, evidence: ["thumbs up/down rate"], notes: "Scalar feedback only." },
        authority: { status: "absent", confidence: 0.8, evidence: [], notes: "No one can block a release on quality grounds." },
        invariant: { status: "absent", confidence: 0.7, evidence: [], notes: "No quality/safety invariants." },
        representation: { status: "present", confidence: 0.6, evidence: ["eval prompts"], notes: "" },
        boundary: { status: "weak", confidence: 0.5, evidence: [], notes: "Quality team not independent of growth." },
      },
      invariants: [],
      transitions: [],
      evidence: [{ text: "model quality measured by thumbs-up rate" }],
      diagnostics: [],
    },
    {
      id: "users",
      label: "User Base",
      description:
        "Users generate engagement signal and conflicting feedback that is never reconciled into a coherent product direction.",
      domain: "company",
      level: 1,
      parentId: "root",
      motifSignature: {
        communication: { status: "present", confidence: 0.7, evidence: ["support tickets", "reviews"], notes: "" },
        feedback: { status: "weak", confidence: 0.6, evidence: ["reviews"], notes: "" },
        reconciliation: { status: "absent", confidence: 0.65, evidence: [], notes: "Conflicting feedback not reconciled." },
        identity: { status: "present", confidence: 0.7, evidence: ["user accounts"], notes: "" },
      },
      invariants: [],
      transitions: [],
      evidence: [{ text: "conflicting user feedback" }],
      diagnostics: [],
    },
  ],
  edges: [
    { id: "c1", source: "root", target: "growth", type: "containment", motifs: [], label: "contains", evidence: [] },
    { id: "c2", source: "root", target: "model", type: "containment", motifs: [], label: "contains", evidence: [] },
    { id: "c3", source: "root", target: "users", type: "containment", motifs: [], label: "contains", evidence: [] },
    { id: "f1", source: "users", target: "growth", type: "feedback", motifs: ["feedback"], label: "engagement signal", evidence: [] },
    { id: "a1", source: "growth", target: "model", type: "authority", motifs: ["authority"], label: "growth overrides quality", evidence: [] },
    { id: "co1", source: "model", target: "users", type: "communication", motifs: ["communication"], label: "ships outputs", evidence: [] },
  ],
}

function buildSample(): Analysis {
  const diagnostics = deterministicDiagnostics(ast)
  const withDiags: MotifAst = {
    ...ast,
    nodes: ast.nodes.map((n) => ({
      ...n,
      diagnostics: diagnostics.filter((d) => d.nodeId === n.id),
    })),
  }
  const sysVec = systemVector(withDiags)
  const patternMatches = retrievePatterns(withDiags, sysVec, PATTERN_LIBRARY)
  return {
    id: "sample-helix",
    createdAt: "2026-06-01T00:00:00.000Z",
    title: "Helix — AI Writing Assistant Startup (sample)",
    inputType: "company",
    inputText:
      "Helix is a venture-backed startup building an AI writing assistant. The growth team aggressively optimizes the product for engagement and retention, shipping weekly. Model quality is measured by a thumbs-up rate. Founders decide priorities ad hoc. Users leave conflicting feedback. There are no hard constraints on what the optimizer may change, and no one is empowered to block a release on quality or safety grounds.",
    summary: {
      title: "Helix — AI Writing Assistant Startup",
      domain: "company / software",
      artifactType: "company",
      summary:
        "An LLM-product startup that optimizes aggressively for engagement with impoverished feedback and no invariants or authority over quality.",
      systemBoundary: "The company and its product, bounded by its API and org chart.",
      primaryEntities: ["Growth engine", "Model quality team", "User base", "Founders"],
      stateVariables: ["engagement", "retention", "thumbs-up rate", "runway"],
      transitions: ["weekly release", "A/B test", "pricing change"],
      invariants: [],
      resources: ["runway", "compute budget", "engineering time"],
      agents: ["growth team", "quality team", "users", "founders"],
      goals: ["grow engagement", "extend runway", "raise next round"],
      failureModes: ["engagement optimized at expense of quality", "no one can stop a harmful release", "conflicting user feedback ignored"],
      evidence: [{ text: "optimizes for engagement", location: "description" }],
    },
    tokens: [
      { motifId: "optimization", motifName: "Optimization", textSpan: "optimizes the product for engagement", interpretedAs: "directed improvement toward a metric", confidence: 0.9, scopeHint: "growth" },
      { motifId: "feedback", motifName: "Feedback", textSpan: "thumbs-up rate", interpretedAs: "scalar feedback signal", confidence: 0.7, scopeHint: "model" },
      { motifId: "invariant", motifName: "Invariant", textSpan: "no hard constraints", interpretedAs: "absence of invariants", confidence: 0.8, scopeHint: "root" },
      { motifId: "authority", motifName: "Authority", textSpan: "no one is empowered to block a release", interpretedAs: "missing authority", confidence: 0.8, scopeHint: "model" },
      { motifId: "reconciliation", motifName: "Reconciliation", textSpan: "conflicting feedback", interpretedAs: "unreconciled divergence", confidence: 0.65, scopeHint: "users" },
    ],
    ast: withDiags,
    diagnostics,
    systemVector: sysVec,
    nodeVectors: withDiags.nodes.map(nodeToVector),
    patternMatches,
    innovationGradient: innovationGradient(sysVec),
    recommendations: [
      {
        id: "rec-1",
        title: "Add a Constitutional Invariant layer above the optimizer",
        diagnosis:
          "Helix is not failing for lack of optimization — it is failing because it has Optimization without Invariant. The growth engine can consume product quality and user trust as fuel because nothing is declared off-limits.",
        missingOrWeakMotifs: ["invariant", "authority"],
        sourceDomain: "governance",
        borrowedPatternId: "constitutional-invariant",
        proposedDesign:
          "Introduce a small set of entrenched product invariants (e.g. 'we never optimize a metric that degrades measured output quality below threshold X') enforced by a review authority that can void releases, with a deliberately costly path to change the invariants.",
        implementationSteps: [
          "Write 3-5 hard product invariants tied to measurable quality/safety thresholds.",
          "Empower a quality owner who can block releases that violate them.",
          "Make changing an invariant require founder + quality sign-off, logged.",
          "Wire the engagement optimizer to treat invariants as hard constraints, not soft penalties.",
        ],
        expectedEffect:
          "The optimizer keeps its speed but can no longer cannibalize quality; identity-eroding changes become structurally impossible rather than discouraged.",
        risk:
          "Over-rigid invariants could slow legitimate experiments; mitigate with the costly-but-possible amendment path.",
        confidence: 0.82,
      },
      {
        id: "rec-2",
        title: "Give Model Quality independent feedback authority (immune memory)",
        diagnosis:
          "Feedback without Authority: the quality team senses problems via a scalar thumbs-up rate but cannot act on them, and the signal is too thin to detect novel failure modes. This is structurally an immune system with no memory and no power to respond.",
        missingOrWeakMotifs: ["feedback", "authority", "boundary"],
        sourceDomain: "biology",
        borrowedPatternId: "immune-memory",
        proposedDesign:
          "Build a richer, boundary-independent quality detection loop: a diverse panel of evals plus human red-teaming that retains memory of past failure modes and can escalate to block releases — an immune memory for model quality.",
        implementationSteps: [
          "Replace the scalar thumbs-up with a diverse eval suite + red-team sampling.",
          "Store recognized failure modes as 'memory cells' that gate future releases.",
          "Make the quality boundary independent of the growth org.",
          "Grant escalation authority to halt releases on detected regressions.",
        ],
        expectedEffect:
          "Novel quality regressions are detected and remembered; the system stops re-shipping known failures.",
        risk:
          "Autoimmunity analogue — overzealous gating blocking good releases; tune thresholds with feedback.",
        confidence: 0.76,
      },
    ],
  }
}

export const SAMPLE_ANALYSIS = buildSample()
