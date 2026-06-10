import { useMemo } from "react"
import {
  Background,
  Controls,
  MiniMap,
  ReactFlow,
  type Node,
} from "@xyflow/react"
import { useAnalysisStore } from "@/store/analysisStore"
import { astToFlow, EDGE_STYLES } from "@/lib/reactFlowAdapters"
import { astNodeTypes } from "./nodes"

const LEGEND: { label: string; key: keyof typeof EDGE_STYLES }[] = [
  { label: "Containment", key: "containment" },
  { label: "Communication", key: "communication" },
  { label: "Authority", key: "authority" },
  { label: "Feedback", key: "feedback" },
  { label: "Transition", key: "transition" },
  { label: "Reconciliation", key: "reconciliation" },
  { label: "Resource flow", key: "resource_flow" },
]

export function ASTFlowView() {
  const current = useAnalysisStore((s) => s.current)
  const selection = useAnalysisStore((s) => s.selection)
  const select = useAnalysisStore((s) => s.select)

  const { nodes, edges } = useMemo(() => {
    if (!current) return { nodes: [], edges: [] }
    return astToFlow(
      current.ast,
      selection.kind === "node" ? selection.id : null
    )
  }, [current, selection])

  if (!current) return null

  const onNodeClick = (_: unknown, node: Node) => {
    if (node.type === "missingMotifNode") return
    select("node", node.id)
  }

  return (
    <div className="relative h-full w-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={astNodeTypes}
        onNodeClick={onNodeClick}
        fitView
        minZoom={0.2}
        proOptions={{ hideAttribution: true }}
      >
        <Background color="#1e293b" gap={24} size={1.5} />
        <Controls className="!shadow-lg" />
        <MiniMap
          pannable
          zoomable
          className="!bg-card/80 !border-border"
          nodeColor="#1e293b"
          maskColor="rgba(2,6,23,0.6)"
        />
      </ReactFlow>
      <div className="pointer-events-none absolute bottom-4 left-4 z-10 rounded-lg glass-strong p-2.5">
        <div className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
          Edge types
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-0.5">
          {LEGEND.map((l) => (
            <div key={l.key} className="flex items-center gap-1.5">
              <span
                className="inline-block h-0.5 w-4"
                style={{
                  background: EDGE_STYLES[l.key].stroke,
                  borderTop: EDGE_STYLES[l.key].dashed
                    ? `2px dashed ${EDGE_STYLES[l.key].stroke}`
                    : undefined,
                }}
              />
              <span className="text-[10px] text-muted-foreground">
                {l.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
