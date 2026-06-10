import { Lock, Unlock } from "lucide-react"
import type { MotifVector } from "@/types/analysis"
import { COMPOSITE_RECIPES } from "@/data/compositionGraph"
import { PRESENT_THRESHOLD } from "@/lib/motifMath"
import { motifName } from "@/data/motifs"
import { MotifBadge } from "@/components/shared/MotifBadge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function CompositionUnlockPanel({ vector }: { vector: MotifVector }) {
  const rows = COMPOSITE_RECIPES.map((r) => {
    const missing = r.ingredients.filter(
      (i) => (vector.values[i] ?? 0) < PRESENT_THRESHOLD
    )
    return { recipe: r, missing, unlocked: missing.length === 0 }
  }).sort((a, b) => a.missing.length - b.missing.length)

  const unlockedCount = rows.filter((r) => r.unlocked).length

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm">
          Composite Availability
          <span className="ml-2 text-xs font-normal text-muted-foreground">
            {unlockedCount}/{rows.length} reachable
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-1.5">
        {rows.map(({ recipe, missing, unlocked }) => (
          <div
            key={recipe.composite}
            className="flex items-center gap-2 rounded-md border border-border/50 px-2 py-1.5"
          >
            {unlocked ? (
              <Unlock className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
            ) : (
              <Lock className="h-3.5 w-3.5 shrink-0 text-red-400" />
            )}
            <MotifBadge
              id={recipe.composite}
              status={unlocked ? "present" : "absent"}
            />
            <span className="text-[10px] text-muted-foreground">=</span>
            <div className="flex flex-1 flex-wrap items-center gap-1">
              {recipe.ingredients.map((ing) => (
                <span
                  key={ing}
                  className={
                    "text-[10px] " +
                    (missing.includes(ing)
                      ? "font-semibold text-red-400"
                      : "text-emerald-400")
                  }
                >
                  {motifName(ing)}
                </span>
              ))}
            </div>
            {!unlocked && (
              <span className="shrink-0 text-[9px] text-red-400">
                need {missing.length}
              </span>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
