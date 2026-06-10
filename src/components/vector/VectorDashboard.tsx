import { useMemo, useState } from "react"
import { useAnalysisStore } from "@/store/analysisStore"
import { MotifRadar } from "./MotifRadar"
import { MotifHeatmap } from "./MotifHeatmap"
import {
  HubDeficitPanel,
  InnovationGradientPanel,
} from "./HubDeficitPanel"
import { CompositionUnlockPanel } from "./CompositionUnlockPanel"
import { NearestAnalogies } from "./NearestAnalogies"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { motifRecipe } from "@/lib/motifMath"

export function VectorDashboard() {
  const current = useAnalysisStore((s) => s.current)
  const [scope, setScope] = useState<string>("__system__")

  const vector = useMemo(() => {
    if (!current) return null
    if (scope === "__system__") return current.systemVector
    return (
      current.nodeVectors.find((v) => v.entityId === scope) ??
      current.systemVector
    )
  }, [current, scope])

  if (!current || !vector) return null

  const scopeLabel =
    scope === "__system__"
      ? "Whole system"
      : current.ast.nodes.find((n) => n.id === scope)?.label ?? scope

  return (
    <ScrollArea className="h-full">
      <div className="space-y-4 p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">Motif Vector</h2>
            <p className="text-xs text-muted-foreground">
              The 32-dimensional structural fingerprint — searchable, not the
              full system.
            </p>
          </div>
          <Select value={scope} onValueChange={setScope}>
            <SelectTrigger className="w-56">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__system__">Whole system</SelectItem>
              {current.ast.nodes.map((n) => (
                <SelectItem key={n.id} value={n.id}>
                  {n.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-0">
              <CardTitle className="text-sm">
                Signature radar · {scopeLabel}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <MotifRadar vector={vector} />
              <div className="mt-2 rounded-md bg-muted/40 p-2 text-center">
                <span className="text-[10px] uppercase text-muted-foreground">
                  recipe
                </span>
                <div className="font-mono text-xs text-primary">
                  {motifRecipe(vector)}
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <HubDeficitPanel vector={vector} />
            <InnovationGradientPanel gradient={current.innovationGradient} />
          </div>
        </div>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Motif Heatmap</CardTitle>
          </CardHeader>
          <CardContent>
            <MotifHeatmap vector={vector} />
          </CardContent>
        </Card>

        <div className="grid gap-4 lg:grid-cols-2">
          <CompositionUnlockPanel vector={vector} />
          <NearestAnalogies vector={vector} />
        </div>
      </div>
    </ScrollArea>
  )
}
