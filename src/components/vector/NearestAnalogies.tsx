import { useMemo } from "react"
import { Compass } from "lucide-react"
import type { MotifVector } from "@/types/analysis"
import { DOMAIN_EXEMPLARS } from "@/data/patternLibrary"
import { weightedDistance } from "@/lib/motifMath"
import { HUB_MOTIFS } from "@/data/compositionGraph"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export function NearestAnalogies({ vector }: { vector: MotifVector }) {
  const ranked = useMemo(() => {
    // Hub motifs weighted 2x — structural similarity prioritizes hubs.
    const weights = Object.fromEntries(
      HUB_MOTIFS.map((id) => [id, 2])
    ) as Record<string, number>
    return DOMAIN_EXEMPLARS.map((ex) => ({
      ex,
      dist: weightedDistance(vector.values, ex.signature, weights),
    }))
      .sort((a, b) => a.dist - b.dist)
      .slice(0, 6)
  }, [vector])

  const maxDist = Math.max(...ranked.map((r) => r.dist), 1)

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm">
          <Compass className="h-4 w-4 text-cyan-400" />
          Nearest Structural Analogies
        </CardTitle>
        <p className="text-[11px] text-muted-foreground">
          Closest canonical systems in motif space (hub-weighted). Distant in
          vocabulary, near in structure.
        </p>
      </CardHeader>
      <CardContent className="space-y-2">
        {ranked.map(({ ex, dist }) => {
          const similarity = 1 - dist / (maxDist * 1.3)
          return (
            <div
              key={ex.id}
              className="rounded-md border border-border/60 p-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium">{ex.name}</span>
                <Badge variant="secondary" className="text-[9px]">
                  {ex.domain}
                </Badge>
              </div>
              <p className="mt-0.5 text-[10px] text-muted-foreground">
                {ex.note}
              </p>
              <div className="mt-1 flex items-center gap-2">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary">
                  <div
                    className="h-full bg-cyan-400"
                    style={{ width: `${Math.max(8, similarity * 100)}%` }}
                  />
                </div>
                <span className="text-[9px] text-muted-foreground">
                  d={dist.toFixed(2)}
                </span>
              </div>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
