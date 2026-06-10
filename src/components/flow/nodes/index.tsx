import { Handle, Position, type NodeProps } from "@xyflow/react"
import {
  AlertTriangle,
  Box,
  CircleSlash,
  Lightbulb,
  Puzzle,
  ShieldAlert,
} from "lucide-react"
import type { MotifId } from "@/types/motifs"
import type { MotifNode } from "@/types/analysis"
import { MOTIF_BY_ID } from "@/data/motifs"
import { cn } from "@/lib/utils"

export interface SystemNodeData {
  node: MotifNode
  selected: boolean
  presentMotifs: MotifId[]
  missingHubs: MotifId[]
  weakMotifs: MotifId[]
  critical: number
  isRoot: boolean
  [key: string]: unknown
}

function SystemNode({ data }: NodeProps) {
  const d = data as SystemNodeData
  const n = d.node
  return (
    <div
      className={cn(
        "w-[264px] rounded-xl p-3 transition-all duration-200",
        "glass-strong",
        d.selected
          ? "ring-2 ring-primary glow-primary"
          : d.critical > 0
            ? "ring-1 ring-red-500/50 glow-danger"
            : "hover:ring-1 hover:ring-border"
      )}
    >
      <Handle type="target" position={Position.Top} />
      {d.isRoot && (
        <div className="absolute -top-2 left-3 rounded-full bg-primary px-2 py-0.5 text-[8px] font-bold uppercase tracking-wider text-primary-foreground">
          root
        </div>
      )}
      <div className="mb-1 flex items-center gap-2">
        <div
          className={cn(
            "grid h-6 w-6 shrink-0 place-items-center rounded-md",
            d.isRoot ? "bg-primary/15 text-primary" : "bg-muted/50 text-muted-foreground"
          )}
        >
          {d.isRoot ? (
            <Box className="h-3.5 w-3.5" />
          ) : (
            <Puzzle className="h-3.5 w-3.5" />
          )}
        </div>
        <div className="truncate text-sm font-semibold">{n.label}</div>
      </div>
      <p className="mb-2 line-clamp-2 text-[11px] leading-snug text-muted-foreground">
        {n.description}
      </p>
      <div className="flex flex-wrap gap-1">
        {d.presentMotifs.slice(0, 5).map((m) => (
          <span
            key={m}
            className="rounded-md border border-emerald-500/25 bg-emerald-500/10 px-1.5 py-0.5 text-[9px] font-medium text-emerald-300"
          >
            {MOTIF_BY_ID[m]?.name}
          </span>
        ))}
        {d.presentMotifs.length > 5 && (
          <span className="px-1 py-0.5 text-[9px] text-muted-foreground">
            +{d.presentMotifs.length - 5}
          </span>
        )}
      </div>
      {(d.missingHubs.length > 0 || d.weakMotifs.length > 0) && (
        <div className="mt-1.5 flex flex-wrap gap-1">
          {d.missingHubs.map((m) => (
            <span
              key={m}
              className="flex items-center gap-0.5 rounded-md border border-red-500/40 bg-red-500/10 px-1.5 py-0.5 text-[9px] font-medium text-red-300"
            >
              <CircleSlash className="h-2.5 w-2.5" />
              {MOTIF_BY_ID[m]?.name}
            </span>
          ))}
          {d.weakMotifs.slice(0, 3).map((m) => (
            <span
              key={m}
              className="rounded-md border border-amber-500/40 bg-amber-500/10 px-1.5 py-0.5 text-[9px] text-amber-300"
            >
              {MOTIF_BY_ID[m]?.name}?
            </span>
          ))}
        </div>
      )}
      {d.critical > 0 && (
        <div className="mt-2 flex items-center gap-1 border-t border-red-500/20 pt-1.5 text-[10px] font-medium text-red-400">
          <AlertTriangle className="h-3 w-3" />
          {d.critical} critical diagnostic{d.critical > 1 ? "s" : ""}
        </div>
      )}
      <Handle type="source" position={Position.Bottom} />
    </div>
  )
}

export interface PatternNodeData {
  label: string
  description: string
  motifs: MotifId[]
  [key: string]: unknown
}

function PatternFlowNode({ data }: NodeProps) {
  const d = data as PatternNodeData
  return (
    <div className="w-[200px] rounded-xl border border-violet-500/40 bg-violet-500/[0.07] p-2.5 backdrop-blur-md shadow-lg shadow-violet-950/40">
      <Handle type="target" position={Position.Left} />
      <div className="mb-1 text-xs font-semibold text-violet-200">
        {d.label}
      </div>
      <p className="mb-1.5 text-[10px] leading-snug text-muted-foreground">
        {d.description}
      </p>
      <div className="flex flex-wrap gap-1">
        {d.motifs.map((m) => (
          <span
            key={m}
            className="rounded-md border border-violet-500/30 bg-violet-500/10 px-1.5 py-0.5 text-[9px] text-violet-300"
          >
            {MOTIF_BY_ID[m]?.name ?? m}
          </span>
        ))}
      </div>
      <Handle type="source" position={Position.Right} />
    </div>
  )
}

export interface MissingMotifNodeData {
  motifId: MotifId
  [key: string]: unknown
}

function MissingMotifNode({ data }: NodeProps) {
  const d = data as MissingMotifNodeData
  const def = MOTIF_BY_ID[d.motifId]
  return (
    <div className="w-[184px] rounded-xl border-2 border-dashed border-red-500/50 bg-red-500/[0.06] p-2.5 backdrop-blur-sm">
      <Handle type="target" position={Position.Top} />
      <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-red-300">
        <ShieldAlert className="h-3.5 w-3.5" />
        Missing: {def?.name}
      </div>
      <p className="text-[10px] leading-snug text-muted-foreground">
        {def?.absencePrediction}
      </p>
      <Handle type="source" position={Position.Bottom} />
    </div>
  )
}

export interface RecommendationNodeData {
  title: string
  patternName: string
  [key: string]: unknown
}

function RecommendationNode({ data }: NodeProps) {
  const d = data as RecommendationNodeData
  return (
    <div className="w-[200px] rounded-xl border border-primary/50 bg-primary/[0.07] p-2.5 backdrop-blur-md shadow-lg">
      <Handle type="target" position={Position.Left} />
      <div className="flex items-center gap-1.5 text-xs font-semibold text-primary">
        <Lightbulb className="h-3.5 w-3.5" />
        {d.title}
      </div>
      <p className="mt-1 text-[10px] text-muted-foreground">
        graft: {d.patternName}
      </p>
      <Handle type="source" position={Position.Right} />
    </div>
  )
}

export const astNodeTypes = {
  systemNode: SystemNode,
  motifNode: SystemNode,
  boundaryNode: SystemNode,
  missingMotifNode: MissingMotifNode,
  recommendationNode: RecommendationNode,
}

export const patternNodeTypes = {
  patternNode: PatternFlowNode,
}
