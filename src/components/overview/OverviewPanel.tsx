import {
  AlertOctagon,
  AlertTriangle,
  Boxes,
  Info,
  Target,
} from "lucide-react"
import { useAnalysisStore } from "@/store/analysisStore"
import { MOTIF_IDS, type MotifId } from "@/types/motifs"
import { classifyMotifs, motifRecipe } from "@/lib/motifMath"
import { MotifBadge } from "@/components/shared/MotifBadge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

const isMotifId = (s: string): s is MotifId =>
  (MOTIF_IDS as readonly string[]).includes(s)

const SEV_ICON = {
  critical: <AlertOctagon className="h-3.5 w-3.5 text-red-400" />,
  warning: <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />,
  info: <Info className="h-3.5 w-3.5 text-cyan-400" />,
}

export function OverviewPanel() {
  const current = useAnalysisStore((s) => s.current)
  const select = useAnalysisStore((s) => s.select)
  const setTab = useAnalysisStore((s) => s.setActiveTab)
  if (!current) return null

  const { summary, systemVector, diagnostics } = current
  const { present, weak, impoverished, missing } =
    classifyMotifs(systemVector)
  const missingHubs = missing.filter((m) => isMotifId(m))
  const criticalDiags = diagnostics.filter((d) => d.severity === "critical")

  return (
    <ScrollArea className="h-full">
      <div className="mx-auto max-w-4xl space-y-4 p-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold">{summary.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {summary.summary}
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <Badge variant="secondary">{summary.domain}</Badge>
              <Badge variant="outline">{summary.artifactType}</Badge>
            </div>
          </div>
        </div>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <Target className="h-4 w-4 text-primary" />
              Motif recipe
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-md bg-muted/40 p-3 text-center font-mono text-sm text-primary">
              {motifRecipe(systemVector, 10)}
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Present motifs · {present.length}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-1">
              {present.map((m) => (
                <MotifBadge
                  key={m}
                  id={m}
                  status="present"
                  onClick={() => setTab("vector")}
                />
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm">
                <span className="text-red-400">Missing / weak structure</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {missingHubs.length > 0 && (
                <div>
                  <div className="mb-1 text-[10px] uppercase text-muted-foreground">
                    absent
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {missingHubs.map((m) => (
                      <MotifBadge key={m} id={m} status="absent" />
                    ))}
                  </div>
                </div>
              )}
              {(weak.length > 0 || impoverished.length > 0) && (
                <div>
                  <div className="mb-1 text-[10px] uppercase text-muted-foreground">
                    weak / impoverished
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {weak.map((m) => (
                      <MotifBadge key={m} id={m} status="weak" />
                    ))}
                    {impoverished.map((m) => (
                      <MotifBadge key={m} id={m} status="impoverished" />
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center justify-between text-sm">
              <span>Diagnostics · {diagnostics.length}</span>
              {criticalDiags.length > 0 && (
                <Badge variant="destructive">
                  {criticalDiags.length} critical
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {diagnostics.slice(0, 8).map((d) => (
              <div
                key={d.id}
                className="rounded-md border border-border/60 p-2"
              >
                <div className="flex items-center gap-1.5">
                  {SEV_ICON[d.severity]}
                  <span className="text-xs font-medium">{d.title}</span>
                  <Badge variant="outline" className="ml-auto text-[9px]">
                    {d.kind}
                  </Badge>
                </div>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  {d.detail}
                </p>
                {d.predictedFailure && (
                  <p className="mt-1 text-[11px] text-red-300">
                    → {d.predictedFailure}
                  </p>
                )}
                {d.motifs.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {d.motifs.filter(isMotifId).map((m) => (
                      <MotifBadge key={m} id={m} />
                    ))}
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Boxes className="h-4 w-4" />
                System scopes · {current.ast.nodes.length}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1">
              {current.ast.nodes.map((n) => (
                <button
                  key={n.id}
                  onClick={() => {
                    select("node", n.id)
                    setTab("ast")
                  }}
                  className="w-full rounded border border-border/50 px-2 py-1 text-left text-xs transition hover:border-primary/50"
                  style={{ marginLeft: n.level * 8 }}
                >
                  {n.label}
                </button>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Failure modes (stated)</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-1">
                {summary.failureModes.map((f, i) => (
                  <li key={i} className="text-[11px] text-muted-foreground">
                    • {f}
                  </li>
                ))}
                {summary.failureModes.length === 0 && (
                  <li className="text-[11px] text-muted-foreground">
                    None stated in the artifact.
                  </li>
                )}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </ScrollArea>
  )
}
