import type { MotifId } from "@/types/motifs"
import type { MotifStatus } from "@/types/analysis"
import { MOTIF_BY_ID, GROUP_COLORS } from "@/data/motifs"
import { cn } from "@/lib/utils"

const STATUS_STYLE: Record<MotifStatus, string> = {
  present: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
  absent: "border-red-500/40 bg-red-500/10 text-red-300 line-through decoration-red-500/50",
  weak: "border-amber-500/40 bg-amber-500/10 text-amber-300",
  impoverished: "border-orange-500/40 bg-orange-500/10 text-orange-300",
  unknown: "border-border bg-muted/40 text-muted-foreground",
}

export function MotifBadge({
  id,
  status,
  hub,
  onClick,
  className,
}: {
  id: MotifId
  status?: MotifStatus
  hub?: boolean
  onClick?: () => void
  className?: string
}) {
  const def = MOTIF_BY_ID[id]
  if (!def) return null
  return (
    <span
      onClick={onClick}
      title={`${def.name} — ${def.question}${status ? ` (${status})` : ""}`}
      className={cn(
        "inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[11px] font-medium",
        status ? STATUS_STYLE[status] : "border-border bg-secondary/60 text-foreground/80",
        onClick && "cursor-pointer hover:brightness-125",
        className
      )}
    >
      {(hub ?? def.isHub) && (
        <span
          className="h-1.5 w-1.5 rounded-full"
          style={{ background: GROUP_COLORS[def.group] }}
        />
      )}
      {def.name}
    </span>
  )
}
