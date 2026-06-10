import {
  Clock,
  FilePlus2,
  Library,
  Trash2,
} from "lucide-react"
import { useAnalysisStore } from "@/store/analysisStore"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"

export function Sidebar() {
  const saved = useAnalysisStore((s) => s.saved)
  const current = useAnalysisStore((s) => s.current)
  const loadAnalysis = useAnalysisStore((s) => s.loadAnalysis)
  const deleteAnalysis = useAnalysisStore((s) => s.deleteAnalysis)
  const setTab = useAnalysisStore((s) => s.setActiveTab)
  const select = useAnalysisStore((s) => s.select)

  const newAnalysis = () => {
    select(null, null)
    useAnalysisStore.setState({ current: null, activeTab: "overview" })
  }

  return (
    <aside className="flex w-60 shrink-0 flex-col border-r border-border/60 glass">
      <div className="p-2.5">
        <Button
          size="sm"
          className="w-full justify-start gap-2 glow-primary"
          onClick={newAnalysis}
        >
          <FilePlus2 className="h-4 w-4" />
          New analysis
        </Button>
      </div>

      <button
        onClick={() => {
          select(null, null)
          setTab("patterns")
        }}
        className="mx-2.5 mb-1 flex items-center gap-2 rounded-md px-2.5 py-2 text-sm text-muted-foreground transition hover:bg-accent hover:text-foreground"
      >
        <Library className="h-4 w-4" />
        Pattern library
        <span className="ml-auto rounded-full bg-violet-500/15 px-1.5 text-[10px] font-medium text-violet-300">
          12
        </span>
      </button>

      <div className="mt-2 flex items-center gap-1.5 px-4 pb-1.5 pt-1 text-[10px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
        <Clock className="h-3 w-3" />
        Saved
      </div>
      <ScrollArea className="flex-1">
        <div className="space-y-0.5 p-2 pt-0">
          {saved.length === 0 && (
            <p className="px-2 py-3 text-[11px] leading-relaxed text-muted-foreground">
              No saved analyses yet. Compile an artifact and it lands here
              automatically.
            </p>
          )}
          {saved.map((a) => {
            const crit = a.diagnostics.filter(
              (d) => d.severity === "critical"
            ).length
            const active = current?.id === a.id
            return (
              <div
                key={a.id}
                className={cn(
                  "group relative flex items-center gap-1 rounded-lg px-2.5 py-2 transition",
                  active
                    ? "bg-primary/10 ring-1 ring-primary/30"
                    : "hover:bg-accent/60"
                )}
              >
                {active && (
                  <span className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-primary" />
                )}
                <button
                  onClick={() => loadAnalysis(a.id)}
                  className="min-w-0 flex-1 text-left"
                >
                  <div className="truncate text-xs font-medium">{a.title}</div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-[9px] text-muted-foreground">
                    <span className="capitalize">
                      {a.inputType.replace(/_/g, " ")}
                    </span>
                    {crit > 0 && (
                      <span className="text-red-300/80">· {crit} critical</span>
                    )}
                  </div>
                </button>
                <button
                  onClick={() => deleteAnalysis(a.id)}
                  className="opacity-0 transition group-hover:opacity-100"
                  title="Delete"
                >
                  <Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-red-400" />
                </button>
              </div>
            )
          })}
        </div>
      </ScrollArea>

      <div className="border-t border-border/60 p-3 text-[10px] leading-relaxed text-muted-foreground">
        Compiler pipeline ·{" "}
        <span className="text-foreground/70">
          summarize → lex → parse → diagnose → vectorize → graft
        </span>
      </div>
    </aside>
  )
}
