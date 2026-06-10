import { useState } from "react"
import { Activity, Hexagon, KeyRound, Sparkles } from "lucide-react"
import { useAnalysisStore } from "@/store/analysisStore"
import { loadConfig } from "@/services/deepseek"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { SettingsPanel } from "@/components/settings/SettingsPanel"
import { cn } from "@/lib/utils"

export function TopBar() {
  const current = useAnalysisStore((s) => s.current)
  const isRunning = useAnalysisStore((s) => s.isRunning)
  const [open, setOpen] = useState(false)
  const hasKey = !!loadConfig().apiKey

  return (
    <header className="relative z-20 flex h-12 shrink-0 items-center gap-3 border-b border-border/60 glass-strong px-4">
      <div className="flex items-center gap-2.5">
        <div className="relative grid h-7 w-7 place-items-center">
          <Hexagon className="absolute h-7 w-7 text-primary/30" />
          <Hexagon className="absolute h-5 w-5 text-primary" />
          <span className="absolute h-1.5 w-1.5 rounded-full bg-primary" />
        </div>
        <div className="leading-none">
          <div className="flex items-center gap-1.5 text-sm font-semibold tracking-tight">
            Motif Atlas
            <span className="text-gradient font-bold">Workbench</span>
          </div>
          <div className="mt-0.5 text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            Structural MRI for systems
          </div>
        </div>
      </div>

      <div className="ml-2 hidden items-center gap-1.5 rounded-full border border-border/60 bg-muted/30 px-2.5 py-1 md:flex">
        <Sparkles className="h-3 w-3 text-primary" />
        <span className="text-[10px] font-medium text-muted-foreground">
          32-motif compiler · DeepSeek
        </span>
      </div>

      <div className="flex-1" />

      {current && (
        <div className="hidden items-center gap-2 text-[11px] text-muted-foreground sm:flex">
          <span className="max-w-[220px] truncate font-medium text-foreground/80">
            {current.title}
          </span>
          <span className="text-border">·</span>
          <span>{current.ast.nodes.length} scopes</span>
          <span className="text-border">·</span>
          <span className="text-red-300/80">
            {current.diagnostics.filter((d) => d.severity === "critical").length}{" "}
            critical
          </span>
        </div>
      )}

      <div
        className={cn(
          "flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-medium",
          isRunning
            ? "border-primary/40 bg-primary/10 text-primary"
            : hasKey
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
              : "border-amber-500/30 bg-amber-500/10 text-amber-300"
        )}
      >
        <Activity className={cn("h-3 w-3", isRunning && "animate-pulse")} />
        {isRunning ? "Compiling" : hasKey ? "API ready" : "No API key"}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <button className="grid h-8 w-8 place-items-center rounded-md border border-border/60 text-muted-foreground transition hover:bg-accent hover:text-foreground">
            <KeyRound className="h-4 w-4" />
          </button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Settings</DialogTitle>
          </DialogHeader>
          <SettingsPanel onClose={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </header>
  )
}
