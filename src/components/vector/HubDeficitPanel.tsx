import { TrendingUp, Zap } from "lucide-react"
import type { MotifVector, InnovationGradientEntry } from "@/types/analysis"
import { HUB_MOTIFS, compositesUsing } from "@/data/compositionGraph"
import { MOTIF_BY_ID, motifName } from "@/data/motifs"
import { PRESENT_THRESHOLD } from "@/lib/motifMath"
import { MotifBadge } from "@/components/shared/MotifBadge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function HubDeficitPanel({ vector }: { vector: MotifVector }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm">
          <Zap className="h-4 w-4 text-amber-400" />
          Hub Motif Deficits
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {HUB_MOTIFS.map((id) => {
          const v = vector.values[id] ?? 0
          const ok = v >= PRESENT_THRESHOLD
          const blocked = compositesUsing(id).map((r) => r.composite)
          return (
            <div
              key={id}
              className="flex items-start justify-between gap-2 rounded-md border border-border/60 p-2"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <MotifBadge id={id} status={ok ? "present" : "absent"} />
                  <span className="text-[10px] text-muted-foreground">
                    {compositesUsing(id).length} composites
                  </span>
                </div>
                <p className="mt-1 text-[10px] leading-snug text-muted-foreground">
                  {ok
                    ? `Strong — unlocks ${blocked.map(motifName).join(", ")}.`
                    : `Deficit removes access to: ${blocked
                        .map(motifName)
                        .join(", ")}.`}
                </p>
              </div>
              <div
                className={
                  "shrink-0 text-sm font-bold " +
                  (ok ? "text-emerald-400" : "text-red-400")
                }
              >
                {v.toFixed(2)}
              </div>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}

export function InnovationGradientPanel({
  gradient,
}: {
  gradient: InnovationGradientEntry[]
}) {
  const top = gradient.filter((g) => g.unlockedComposites.length > 0).slice(0, 6)
  const fallback = gradient.slice(0, 5)
  const show = top.length > 0 ? top : fallback
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm">
          <TrendingUp className="h-4 w-4 text-primary" />
          Innovation Gradient
        </CardTitle>
        <p className="text-[11px] text-muted-foreground">
          Absent motifs ranked by the composite structure their addition unlocks
          (hub-leverage principle).
        </p>
      </CardHeader>
      <CardContent className="space-y-2">
        {show.map((g, i) => (
          <div
            key={g.motifId}
            className="rounded-md border border-border/60 p-2"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-muted-foreground">
                  #{i + 1}
                </span>
                <MotifBadge id={g.motifId} hub={MOTIF_BY_ID[g.motifId].isHub} />
              </div>
              <span className="rounded bg-primary/15 px-1.5 py-0.5 text-[10px] font-bold text-primary">
                {g.score.toFixed(1)}
              </span>
            </div>
            {g.unlockedComposites.length > 0 && (
              <div className="mt-1.5 flex flex-wrap items-center gap-1">
                <span className="text-[9px] uppercase text-muted-foreground">
                  unlocks
                </span>
                {g.unlockedComposites.map((c) => (
                  <MotifBadge key={c} id={c} status="present" />
                ))}
              </div>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
