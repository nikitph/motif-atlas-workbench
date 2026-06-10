import { MarkerType, type Edge, type Node } from "@xyflow/react"
import type { MotifAst, MotifEdgeType } from "@/types/analysis"
import type { MotifPattern } from "@/types/patterns"
import {
  classifyMotifs,
  hubDeficits,
  nodeToVector,
} from "./motifMath"
import { layoutAst, layoutPattern } from "./layout"
import type {
  MissingMotifNodeData,
  PatternNodeData,
  SystemNodeData,
} from "@/components/flow/nodes"

export const EDGE_STYLES: Record<
  MotifEdgeType,
  { stroke: string; animated: boolean; dashed: boolean; label: string }
> = {
  containment: { stroke: "#475569", animated: false, dashed: true, label: "contains" },
  communication: { stroke: "#22d3ee", animated: true, dashed: false, label: "comm" },
  authority: { stroke: "#fbbf24", animated: false, dashed: false, label: "authority" },
  feedback: { stroke: "#34d399", animated: true, dashed: false, label: "feedback" },
  transition: { stroke: "#a78bfa", animated: false, dashed: false, label: "transition" },
  reconciliation: { stroke: "#f472b6", animated: true, dashed: false, label: "reconcile" },
  resource_flow: { stroke: "#f87171", animated: true, dashed: true, label: "resource" },
}

export function astToFlow(
  ast: MotifAst,
  selectedId: string | null
): { nodes: Node[]; edges: Edge[] } {
  const positions = layoutAst(ast)
  const nodes: Node[] = ast.nodes.map((n) => {
    const vec = nodeToVector(n)
    const { present, weak, impoverished } = classifyMotifs(vec)
    const missingHubs = hubDeficits(vec)
    const critical = n.diagnostics.filter((d) => d.severity === "critical").length
    const data: SystemNodeData = {
      node: n,
      selected: selectedId === n.id,
      presentMotifs: present,
      missingHubs,
      weakMotifs: [...weak, ...impoverished],
      critical,
      isRoot: n.id === ast.rootNodeId,
    }
    return {
      id: n.id,
      type: "systemNode",
      position: positions[n.id] ?? { x: 0, y: 0 },
      data,
    }
  })

  // Inject "missing hub" satellite nodes for the root, so absences are visible.
  const rootVec = nodeToVector(
    ast.nodes.find((n) => n.id === ast.rootNodeId) ?? ast.nodes[0]
  )
  const rootMissing = hubDeficits(rootVec)
  const rootPos = positions[ast.rootNodeId] ?? { x: 0, y: 0 }
  rootMissing.forEach((m, i) => {
    const data: MissingMotifNodeData = { motifId: m }
    nodes.push({
      id: `missing-${m}`,
      type: "missingMotifNode",
      position: { x: rootPos.x + 320 + i * 200, y: rootPos.y - 40 },
      data,
    })
  })

  const edges: Edge[] = ast.edges.map((e) => {
    const style = EDGE_STYLES[e.type]
    return {
      id: e.id,
      source: e.source,
      target: e.target,
      label: e.label || style.label,
      animated: style.animated,
      style: {
        stroke: style.stroke,
        strokeWidth: 1.6,
        strokeDasharray: style.dashed ? "5 4" : undefined,
      },
      labelStyle: { fill: "#94a3b8", fontSize: 10 },
      labelBgStyle: { fill: "#0f172a", fillOpacity: 0.7 },
      markerEnd: { type: MarkerType.ArrowClosed, color: style.stroke },
      type: e.type === "feedback" || e.type === "reconciliation" ? "smoothstep" : "default",
    }
  })

  rootMissing.forEach((m) => {
    edges.push({
      id: `missing-edge-${m}`,
      source: ast.rootNodeId,
      target: `missing-${m}`,
      animated: false,
      style: { stroke: "#ef4444", strokeWidth: 1.4, strokeDasharray: "3 3" },
      markerEnd: { type: MarkerType.ArrowClosed, color: "#ef4444" },
    })
  })

  return { nodes, edges }
}

export function patternToFlow(pattern: MotifPattern): {
  nodes: Node[]
  edges: Edge[]
} {
  const positions = layoutPattern(
    pattern.nodes.map((n) => n.id),
    pattern.edges
  )
  const nodes: Node[] = pattern.nodes.map((n) => {
    const data: PatternNodeData = {
      label: n.label,
      description: n.description,
      motifs: n.motifs,
    }
    return {
      id: n.id,
      type: "patternNode",
      position: positions[n.id] ?? { x: 0, y: 0 },
      data,
    }
  })
  const edges: Edge[] = pattern.edges.map((e) => {
    const style = EDGE_STYLES[e.type]
    return {
      id: e.id,
      source: e.source,
      target: e.target,
      label: e.label,
      animated: style.animated,
      style: {
        stroke: style.stroke,
        strokeWidth: 1.6,
        strokeDasharray: style.dashed ? "5 4" : undefined,
      },
      labelStyle: { fill: "#94a3b8", fontSize: 10 },
      markerEnd: { type: MarkerType.ArrowClosed, color: style.stroke },
    }
  })
  return { nodes, edges }
}
