import { MOTIFS, GROUP_LABELS, MOTIF_BY_ID } from "@/data/motifs"
import type { MotifDef, MotifGroup } from "@/types/motifs"
import type { MotifVector } from "@/types/analysis"
import { useAnalysisStore } from "@/store/analysisStore"

function valueColor(v: number): string {
  if (v >= 0.75) return "rgb(16 185 129)" // emerald
  if (v >= 0.5) return "rgb(249 115 22)" // orange (impoverished)
  if (v > 0) return "rgb(245 158 11)" // amber (weak)
  return "rgb(127 29 29 / 0.5)" // dark red (absent)
}

export function MotifHeatmap({ vector }: { vector: MotifVector }) {
  const select = useAnalysisStore((s) => s.select)
  const setTab = useAnalysisStore((s) => s.setActiveTab)

  const groups = Array.from(
    new Set(MOTIFS.map((m) => m.group))
  ) as MotifGroup[]

  return (
    <div className="space-y-3">
      {groups.map((g) => {
        const items = MOTIFS.filter((m: MotifDef) => m.group === g)
        return (
          <div key={g}>
            <div className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              {GROUP_LABELS[g]}
            </div>
            <div className="grid grid-cols-2 gap-1 sm:grid-cols-3 lg:grid-cols-4">
              {items.map((m) => {
                const v = vector.values[m.id] ?? 0
                const conf = vector.confidence[m.id] ?? 0
                return (
                  <button
                    key={m.id}
                    onClick={() => {
                      select("node", null)
                      setTab("ast")
                    }}
                    title={`${m.name}: ${v.toFixed(2)} (confidence ${conf.toFixed(
                      2
                    )})\n${MOTIF_BY_ID[m.id].question}`}
                    className="flex items-center gap-2 rounded border border-border/60 bg-card px-2 py-1.5 text-left transition hover:border-primary/50"
                  >
                    <span
                      className="h-6 w-1.5 shrink-0 rounded-full"
                      style={{ background: valueColor(v) }}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1 truncate text-[11px] font-medium">
                        {m.name}
                        {m.isHub && (
                          <span className="text-[8px] text-primary">HUB</span>
                        )}
                      </span>
                      <span className="text-[9px] text-muted-foreground">
                        {v === 0
                          ? "absent"
                          : v < 0.5
                            ? "weak"
                            : v < 0.75
                              ? "impoverished"
                              : "strong"}
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
