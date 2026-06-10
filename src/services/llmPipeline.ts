import type {
  Analysis,
  ArtifactSummary,
  Diagnostic,
  InputType,
  MotifAst,
  MotifToken,
  PipelineStageId,
} from "@/types/analysis"
import {
  lexerOutputSchema,
  parserOutputSchema,
  recommendationOutputSchema,
  semanticOutputSchema,
  summarySchema,
} from "@/schemas/analysisSchemas"
import {
  lexerPrompt,
  parserPrompt,
  recommendationPrompt,
  semanticPrompt,
  summarizerPrompt,
} from "./prompts"
import { callDeepSeekJson, loadConfig, type DeepSeekConfig } from "./deepseek"
import {
  deterministicDiagnostics,
  innovationGradient,
  nodeToVector,
  systemVector,
} from "@/lib/motifMath"
import { retrievePatterns } from "@/lib/scoring"
import { PATTERN_LIBRARY } from "@/data/patternLibrary"
import { uid } from "@/lib/utils"

export interface PipelineCallbacks {
  onStage?: (
    id: PipelineStageId,
    status: "running" | "done" | "error",
    error?: string
  ) => void
}

function mergeNodeUpdates(
  ast: MotifAst,
  updates: { id: string; motifSignature?: any; invariants?: any }[]
): MotifAst {
  const byId = new Map(ast.nodes.map((n) => [n.id, n]))
  for (const u of updates) {
    const node = byId.get(u.id)
    if (!node) continue
    if (u.motifSignature) {
      node.motifSignature = { ...node.motifSignature, ...u.motifSignature }
    }
    if (u.invariants) node.invariants = u.invariants
  }
  return { ...ast, nodes: [...byId.values()] }
}

function attachDiagnosticsToNodes(
  ast: MotifAst,
  diagnostics: Diagnostic[]
): MotifAst {
  const byId = new Map(ast.nodes.map((n) => [n.id, { ...n, diagnostics: [] as Diagnostic[] }]))
  for (const d of diagnostics) {
    if (d.nodeId && byId.has(d.nodeId)) {
      byId.get(d.nodeId)!.diagnostics.push(d)
    }
  }
  return { ...ast, nodes: [...byId.values()] }
}

/** Compact AST projection for prompts that don't need full evidence. */
function astSummaryForPrompt(ast: MotifAst): string {
  return JSON.stringify(
    {
      rootNodeId: ast.rootNodeId,
      nodes: ast.nodes.map((n) => ({
        id: n.id,
        label: n.label,
        level: n.level,
        parentId: n.parentId,
        motifSignature: Object.fromEntries(
          Object.entries(n.motifSignature).map(([k, v]) => [k, v?.status])
        ),
      })),
      edges: ast.edges.map((e) => ({
        source: e.source,
        target: e.target,
        type: e.type,
      })),
    },
    null,
    0
  )
}

export async function runPipeline(
  inputText: string,
  inputType: InputType,
  cb: PipelineCallbacks = {},
  config: DeepSeekConfig = loadConfig()
): Promise<Analysis> {
  const stage = (
    id: PipelineStageId,
    status: "running" | "done" | "error",
    error?: string
  ) => cb.onStage?.(id, status, error)

  // 1. Summarize
  stage("summarize", "running")
  let summary: ArtifactSummary
  try {
    const p = summarizerPrompt(inputText, inputType)
    summary = (await callDeepSeekJson({
      ...p,
      schemaName: "ArtifactSummary",
      zodSchema: summarySchema,
      config,
    })) as ArtifactSummary
    stage("summarize", "done")
  } catch (e) {
    stage("summarize", "error", (e as Error).message)
    throw e
  }

  // 2. Lex
  stage("lex", "running")
  let tokens: MotifToken[]
  try {
    const p = lexerPrompt(inputText, JSON.stringify(summary))
    const out = await callDeepSeekJson({
      ...p,
      schemaName: "MotifTokens",
      zodSchema: lexerOutputSchema,
      config,
    })
    tokens = out.tokens as MotifToken[]
    stage("lex", "done")
  } catch (e) {
    stage("lex", "error", (e as Error).message)
    throw e
  }

  // 3. Parse
  stage("parse", "running")
  let ast: MotifAst
  try {
    const p = parserPrompt(JSON.stringify(summary), JSON.stringify(tokens))
    const out = await callDeepSeekJson({
      ...p,
      schemaName: "MotifAst",
      zodSchema: parserOutputSchema,
      config,
    })
    ast = out as MotifAst
    if (!ast.nodes.find((n) => n.id === ast.rootNodeId)) {
      ast.rootNodeId = ast.nodes[0].id
    }
    // Ensure diagnostics array exists.
    ast.nodes = ast.nodes.map((n) => ({ ...n, diagnostics: n.diagnostics ?? [] }))
    stage("parse", "done")
  } catch (e) {
    stage("parse", "error", (e as Error).message)
    throw e
  }

  // 4. Semantic analysis (LLM) + deterministic checks
  stage("semantic", "running")
  let llmDiagnostics: Diagnostic[] = []
  try {
    const p = semanticPrompt(JSON.stringify(ast))
    const out = await callDeepSeekJson({
      ...p,
      schemaName: "SemanticAnalysis",
      zodSchema: semanticOutputSchema,
      config,
    })
    ast = mergeNodeUpdates(ast, out.nodeUpdates as any[])
    llmDiagnostics = out.diagnostics as Diagnostic[]
    stage("semantic", "done")
  } catch (e) {
    stage("semantic", "error", (e as Error).message)
    throw e
  }

  // 5. Diagnostic pass — combine LLM + deterministic structural checks
  stage("diagnose", "running")
  const deterministic = deterministicDiagnostics(ast)
  const allDiagnostics = dedupeDiagnostics([...llmDiagnostics, ...deterministic])
  ast = attachDiagnosticsToNodes(ast, allDiagnostics)
  stage("diagnose", "done")

  // 6. Vectorize
  stage("vectorize", "running")
  const sysVec = systemVector(ast)
  const nodeVectors = ast.nodes.map(nodeToVector)
  const gradient = innovationGradient(sysVec)
  stage("vectorize", "done")

  // 7. Pattern retrieval (deterministic scoring)
  stage("retrieve", "running")
  const patternMatches = retrievePatterns(ast, sysVec, PATTERN_LIBRARY)
  stage("retrieve", "done")

  // 8. Recommendations
  stage("recommend", "running")
  let recommendations: Analysis["recommendations"] = []
  try {
    const p = recommendationPrompt(
      astSummaryForPrompt(ast),
      JSON.stringify(allDiagnostics),
      JSON.stringify(sysVec.values),
      JSON.stringify(
        patternMatches.map((m) => ({
          patternId: m.patternId,
          targetNodeId: m.targetNodeId,
          score: m.score,
          coveredMotifs: m.coveredMotifs,
          missingPrerequisites: m.missingPrerequisites,
        }))
      )
    )
    const out = await callDeepSeekJson({
      ...p,
      schemaName: "Recommendations",
      zodSchema: recommendationOutputSchema,
      config,
    })
    recommendations = out.recommendations as Analysis["recommendations"]
    stage("recommend", "done")
  } catch (e) {
    stage("recommend", "error", (e as Error).message)
    throw e
  }

  return {
    id: uid("analysis"),
    createdAt: new Date().toISOString(),
    title: summary.title || "Untitled analysis",
    inputType,
    inputText,
    summary,
    tokens,
    ast,
    diagnostics: allDiagnostics,
    systemVector: sysVec,
    nodeVectors,
    patternMatches,
    recommendations,
    innovationGradient: gradient,
  }
}

function dedupeDiagnostics(diags: Diagnostic[]): Diagnostic[] {
  const seen = new Set<string>()
  const out: Diagnostic[] = []
  for (const d of diags) {
    const key = `${d.kind}|${d.nodeId ?? ""}|${d.title.toLowerCase().slice(0, 40)}`
    if (seen.has(key)) continue
    seen.add(key)
    out.push({ ...d, id: d.id || uid("diag") })
  }
  // Order by severity then kind.
  const rank = { critical: 0, warning: 1, info: 2 }
  return out.sort((a, b) => rank[a.severity] - rank[b.severity])
}
