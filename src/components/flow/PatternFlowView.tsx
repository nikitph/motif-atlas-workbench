import { useMemo, useState } from "react"
import { Background, Controls, ReactFlow } from "@xyflow/react"
import { PATTERN_LIBRARY } from "@/data/patternLibrary"
import { patternToFlow } from "@/lib/reactFlowAdapters"
import { patternNodeTypes } from "./nodes"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { MotifBadge } from "@/components/shared/MotifBadge"
import { useAnalysisStore } from "@/store/analysisStore"
import { cn } from "@/lib/utils"
import type { MotifId } from "@/types/motifs"
import { nodeToVector, classifyMotifs } from "@/lib/motifMath"

export function PatternFlowView() {
  const current = useAnalysisStore((s) => s.current)
  const selection = useAnalysisStore((s) => s.selection)
  const select = useAnalysisStore((s) => s.select)

  const [localId, setLocalId] = useState(PATTERN_LIBRARY[0].id)
  const activeId =
    selection.kind === "pattern" && selection.id ? selection.id : localId
  const pattern =
    PATTERN_LIBRARY.find((p) => p.id === activeId) ?? PATTERN_LIBRARY[0]

  const { nodes, edges } = useMemo(() => patternToFlow(pattern), [pattern])

  // Gap motifs from the current system, to highlight what each pattern covers.
  const gaps = useMemo<Set<MotifId>>(() => {
    if (!current) return new Set()
    const node = current.ast.nodes.find(
      (n) => n.id === current.ast.rootNodeId
    )
    if (!node) return new Set()
    const { missing, weak, impoverished } = classifyMotifs(nodeToVector(node))
    return new Set<MotifId>([...missing, ...weak, ...impoverished])
  }, [current])

  const select_ = (id: string) => {
    setLocalId(id)
    select("pattern", id)
  }

  return (
    <div className="flex h-full">
      <div className="w-64 shrink-0 border-r border-border">
        <ScrollArea className="h-full">
          <div className="p-2">
            <div className="mb-2 px-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Pattern Library · {PATTERN_LIBRARY.length}
            </div>
            {PATTERN_LIBRARY.map((p) => {
              const covered = p.outputValence.filter((m) => gaps.has(m))
              return (
                <button
                  key={p.id}
                  onClick={() => select_(p.id)}
                  className={cn(
                    "mb-1 w-full rounded-md border p-2 text-left transition",
                    p.id === activeId
                      ? "border-primary bg-primary/10"
                      : "border-transparent hover:bg-accent"
                  )}
                >
                  <div className="text-xs font-medium">{p.name}</div>
                  <div className="mt-0.5 flex items-center gap-1">
                    <Badge variant="secondary" className="text-[9px]">
                      {p.sourceDomain}
                    </Badge>
                    {covered.length > 0 && (
                      <Badge variant="success" className="text-[9px]">
                        covers {covered.length} gap
                        {covered.length > 1 ? "s" : ""}
                      </Badge>
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        </ScrollArea>
      </div>

      <div className="relative flex-1">
        <div className="absolute left-4 top-4 z-10 max-w-md rounded-lg border border-border bg-card/90 p-3 backdrop-blur">
          <div className="text-sm font-semibold">{pattern.name}</div>
          <p className="mt-1 text-xs text-muted-foreground">
            {pattern.summary}
          </p>
          <div className="mt-2 space-y-1.5">
            <div>
              <span className="text-[10px] uppercase text-muted-foreground">
                Input valence (graft point needs)
              </span>
              <div className="mt-0.5 flex flex-wrap gap-1">
                {pattern.inputValence.map((m) => (
                  <MotifBadge key={m} id={m} />
                ))}
              </div>
            </div>
            <div>
              <span className="text-[10px] uppercase text-muted-foreground">
                Output valence (contributes)
              </span>
              <div className="mt-0.5 flex flex-wrap gap-1">
                {pattern.outputValence.map((m) => (
                  <MotifBadge
                    key={m}
                    id={m}
                    status={gaps.has(m) ? "present" : undefined}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={patternNodeTypes}
          fitView
          minZoom={0.3}
          proOptions={{ hideAttribution: true }}
        >
          <Background color="#1e293b" gap={20} />
          <Controls className="!bg-card !border-border [&>button]:!bg-card [&>button]:!border-border [&>button]:!text-foreground" />
        </ReactFlow>
      </div>
    </div>
  )
}
