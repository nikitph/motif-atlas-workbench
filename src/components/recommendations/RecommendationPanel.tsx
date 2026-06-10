import {
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  ShieldAlert,
  Wrench,
} from "lucide-react"
import { useAnalysisStore } from "@/store/analysisStore"
import { PATTERN_BY_ID } from "@/data/patternLibrary"
import { MOTIF_IDS } from "@/types/motifs"
import type { MotifId } from "@/types/motifs"
import { MotifBadge } from "@/components/shared/MotifBadge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

const isMotifId = (s: string): s is MotifId =>
  (MOTIF_IDS as readonly string[]).includes(s)

export function RecommendationPanel() {
  const current = useAnalysisStore((s) => s.current)
  const select = useAnalysisStore((s) => s.select)
  const setTab = useAnalysisStore((s) => s.setActiveTab)
  if (!current) return null

  const { recommendations } = current

  return (
    <ScrollArea className="h-full">
      <div className="mx-auto max-w-3xl space-y-4 p-4">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <Lightbulb className="h-5 w-5 text-primary" />
            Recommendations
          </h2>
          <p className="text-xs text-muted-foreground">
            Grounded in diagnostics. Each borrows a cross-domain pattern whose
            input valence is compatible with the target scope.
          </p>
        </div>

        {recommendations.length === 0 && (
          <Card>
            <CardContent className="p-6 text-center text-sm text-muted-foreground">
              No recommendations generated.
            </CardContent>
          </Card>
        )}

        {recommendations.map((rec, i) => {
          const pattern = PATTERN_BY_ID[rec.borrowedPatternId]
          return (
            <Card key={rec.id} className="overflow-hidden">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-3">
                  <CardTitle className="flex items-start gap-2 text-base">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/20 text-xs font-bold text-primary">
                      {i + 1}
                    </span>
                    {rec.title}
                  </CardTitle>
                  <Badge
                    variant={rec.confidence >= 0.7 ? "success" : "warning"}
                    className="shrink-0"
                  >
                    {(rec.confidence * 100).toFixed(0)}% conf
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <div className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Diagnosis (root cause)
                  </div>
                  <p className="text-sm leading-relaxed">{rec.diagnosis}</p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] uppercase text-muted-foreground">
                    motifs
                  </span>
                  {rec.missingOrWeakMotifs.filter(isMotifId).map((m) => (
                    <MotifBadge key={m} id={m} status="absent" />
                  ))}
                </div>

                <div className="flex items-center gap-2 rounded-md border border-primary/30 bg-primary/5 p-2">
                  <Badge variant="secondary" className="text-[10px]">
                    {rec.sourceDomain}
                  </Badge>
                  <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                  {pattern ? (
                    <button
                      onClick={() => {
                        select("pattern", pattern.id)
                        setTab("patterns")
                      }}
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      {pattern.name}
                    </button>
                  ) : (
                    <span className="text-xs text-muted-foreground">
                      {rec.borrowedPatternId}
                    </span>
                  )}
                </div>

                <div>
                  <div className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Proposed design
                  </div>
                  <p className="text-sm leading-relaxed">
                    {rec.proposedDesign}
                  </p>
                </div>

                <Accordion type="single" collapsible>
                  <AccordionItem value="steps" className="border-b-0">
                    <AccordionTrigger className="py-2 text-xs">
                      <span className="flex items-center gap-1.5">
                        <Wrench className="h-3.5 w-3.5" />
                        Implementation steps ({rec.implementationSteps.length})
                      </span>
                    </AccordionTrigger>
                    <AccordionContent>
                      <ol className="space-y-1.5">
                        {rec.implementationSteps.map((step, j) => (
                          <li
                            key={j}
                            className="flex gap-2 text-xs text-muted-foreground"
                          >
                            <span className="font-mono text-primary">
                              {j + 1}.
                            </span>
                            {step}
                          </li>
                        ))}
                      </ol>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>

                <Separator />
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <div className="rounded-md bg-emerald-500/5 p-2">
                    <div className="mb-0.5 flex items-center gap-1 text-[10px] font-semibold uppercase text-emerald-400">
                      <CheckCircle2 className="h-3 w-3" /> Expected effect
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      {rec.expectedEffect}
                    </p>
                  </div>
                  <div className="rounded-md bg-amber-500/5 p-2">
                    <div className="mb-0.5 flex items-center gap-1 text-[10px] font-semibold uppercase text-amber-400">
                      <ShieldAlert className="h-3 w-3" /> Risk
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      {rec.risk}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </ScrollArea>
  )
}
