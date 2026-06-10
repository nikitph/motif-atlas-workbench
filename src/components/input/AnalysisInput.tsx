import { useState } from "react"
import {
  ArrowRight,
  Boxes,
  Circle,
  CheckCircle2,
  Loader2,
  Radar,
  ScanLine,
  XCircle,
  GitGraph,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { useAnalysisStore } from "@/store/analysisStore"
import type { InputType } from "@/types/analysis"
import { loadConfig } from "@/services/deepseek"
import { AlertTriangle } from "lucide-react"
import { cn } from "@/lib/utils"

const INPUT_TYPES: { value: InputType; label: string }[] = [
  { value: "research_paper", label: "Research paper" },
  { value: "company", label: "Company / startup" },
  { value: "product_system", label: "Product / system architecture" },
  { value: "concept", label: "Concept" },
  { value: "organization", label: "Organization" },
  { value: "biological_system", label: "Biological system" },
  { value: "economic_system", label: "Economic system" },
  { value: "governance_process", label: "Governance process" },
  { value: "psychological_pattern", label: "Psychological pattern" },
  { value: "other", label: "Other" },
]

const EXAMPLES: { label: string; type: InputType; text: string }[] = [
  {
    label: "AI startup",
    type: "company",
    text: `Helix is a venture-backed startup building an AI writing assistant. The growth team aggressively optimizes the product for engagement and retention, shipping weekly. Model quality is measured only by a thumbs-up rate. Founders decide priorities ad hoc. Users leave conflicting feedback that is never reconciled. There are no hard constraints on what the optimizer may change, and no one is empowered to block a release on quality or safety grounds.`,
  },
  {
    label: "Microservice platform",
    type: "product_system",
    text: `A payments platform built from ~40 microservices. Each service owns its own database. Services communicate over a message bus, but there is no schema registry and no central place that defines what a valid transaction looks like. Teams deploy independently many times a day. There is no distributed tracing; when money goes missing, engineers reconcile ledgers by hand. Caches are invalidated on a best-effort basis.`,
  },
  {
    label: "Open-source project",
    type: "organization",
    text: `A popular open-source library maintained by three volunteers. Thousands of forks exist. Pull requests pile up because no one has authority to decide what gets merged. There is no roadmap, no automated test gate, and no way to deprecate old APIs. Contributors duplicate each other's work because there is no shared view of what is in progress.`,
  },
]

export function AnalysisInput() {
  const compile = useAnalysisStore((s) => s.compile)
  const loadSample = useAnalysisStore((s) => s.loadSample)
  const isRunning = useAnalysisStore((s) => s.isRunning)
  const error = useAnalysisStore((s) => s.error)

  const [text, setText] = useState("")
  const [type, setType] = useState<InputType>("company")

  const hasKey = !!loadConfig().apiKey

  if (isRunning) return <CompileProgress />

  return (
    <div className="grid-backdrop relative h-full overflow-auto">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-primary/5 to-transparent" />
      <div className="relative mx-auto flex min-h-full max-w-3xl flex-col justify-center gap-6 px-6 py-10">
        <div className="animate-in-up">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-border/60 bg-muted/30 px-3 py-1 text-[11px] text-muted-foreground">
            <ScanLine className="h-3.5 w-3.5 text-primary" />
            Compile any system into its structural motifs
          </div>
          <h1 className="text-4xl font-bold leading-tight tracking-tight">
            Diagnose any system as{" "}
            <span className="text-gradient">motif structure</span>.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Paste a paper, company, architecture, biological or economic
            system. The workbench compiles it into an AST, a 32-dimensional
            motif vector, and the cross-domain patterns that can repair it —
            grounded in the Universal System Motifs theory.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 animate-in-up" style={{ animationDelay: "60ms" }}>
          {[
            { icon: Boxes, label: "AST", sub: "surgical bed" },
            { icon: Radar, label: "Vector", sub: "32-D fingerprint" },
            { icon: GitGraph, label: "Patterns", sub: "transferable fixes" },
          ].map((f) => (
            <div
              key={f.label}
              className="glass rounded-xl p-3 transition hover:border-primary/40"
            >
              <f.icon className="h-4 w-4 text-primary" />
              <div className="mt-2 text-sm font-semibold">{f.label}</div>
              <div className="text-[10px] text-muted-foreground">{f.sub}</div>
            </div>
          ))}
        </div>

        {!hasKey && (
          <Alert variant="warning" className="animate-in-up glass">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>No DeepSeek API key</AlertTitle>
            <AlertDescription>
              Add a key via the{" "}
              <span className="font-medium text-amber-200">key icon</span> in
              the top bar to run live analysis, or explore the bundled sample
              with full AST, vector, and pattern views.
            </AlertDescription>
          </Alert>
        )}

        <div
          className="glass-strong rounded-2xl p-4 shadow-2xl animate-in-up"
          style={{ animationDelay: "120ms" }}
        >
          <div className="mb-3 flex items-center gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Try
            </span>
            {EXAMPLES.map((ex) => (
              <button
                key={ex.label}
                onClick={() => {
                  setText(ex.text)
                  setType(ex.type)
                }}
                disabled={isRunning}
                className="rounded-full border border-border/60 bg-muted/30 px-2.5 py-1 text-[11px] font-medium text-muted-foreground transition hover:border-primary/40 hover:text-foreground"
              >
                {ex.label}
              </button>
            ))}
          </div>

          <div className="relative">
            <Textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste a system description, paper abstract, company overview, architecture…"
              className="min-h-[200px] resize-none border-border/60 bg-background/40 font-mono text-xs leading-relaxed focus-visible:ring-primary/40"
            />
            <div className="pointer-events-none absolute bottom-2 right-3 text-[10px] text-muted-foreground">
              {text.trim().length} chars
            </div>
          </div>

          {error && (
            <Alert variant="destructive" className="mt-3">
              <XCircle className="h-4 w-4" />
              <AlertTitle>Compilation failed</AlertTitle>
              <AlertDescription className="break-words font-mono text-xs">
                {error}
              </AlertDescription>
            </Alert>
          )}

          <div className="mt-3 flex items-center gap-2">
            <div className="w-56">
              <Select value={type} onValueChange={(v) => setType(v as InputType)}>
                <SelectTrigger className="border-border/60 bg-background/40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {INPUT_TYPES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1" />
            <Button
              variant="ghost"
              onClick={loadSample}
              className="text-muted-foreground"
            >
              Load sample
            </Button>
            <Button
              onClick={() => compile(text, type)}
              disabled={text.trim().length < 20}
              className="gap-2 glow-primary"
            >
              Compile to motifs
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

function CompileProgress() {
  const stages = useAnalysisStore((s) => s.stages)
  const done = stages.filter((s) => s.status === "done").length
  const pct = Math.round((done / stages.length) * 100)
  const running = stages.find((s) => s.status === "running")

  return (
    <div className="grid-backdrop relative flex h-full items-center justify-center px-6">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent" />
      <div className="relative w-full max-w-md">
        <div className="mb-6 text-center">
          <div className="relative mx-auto mb-4 grid h-16 w-16 place-items-center">
            <div className="absolute inset-0 rounded-full border border-primary/30 pulse-ring" />
            <ScanLine className="h-7 w-7 animate-pulse text-primary" />
          </div>
          <h2 className="text-lg font-semibold">Compiling system structure</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {running ? running.label : "Finalizing"} · {pct}%
          </p>
        </div>

        <div className="glass-strong rounded-2xl p-4">
          <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary to-violet-400 transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="space-y-0.5">
            {stages.map((s) => (
              <div
                key={s.id}
                className={cn(
                  "flex items-center gap-2.5 rounded-md px-2 py-1.5 text-xs transition",
                  s.status === "running" && "bg-primary/10 text-primary",
                  s.status === "done" && "text-emerald-300/90",
                  s.status === "error" && "bg-red-500/10 text-red-300",
                  s.status === "idle" && "text-muted-foreground"
                )}
              >
                {s.status === "done" ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : s.status === "running" ? (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                ) : s.status === "error" ? (
                  <XCircle className="h-4 w-4 shrink-0" />
                ) : (
                  <Circle className="h-4 w-4 shrink-0 opacity-30" />
                )}
                <span className="flex-1">{s.label}</span>
                {s.status === "done" && (
                  <span className="text-[10px] text-emerald-400/60">ok</span>
                )}
              </div>
            ))}
          </div>
          {stages.some((s) => s.status === "error") && (
            <p className="mt-2 px-2 text-[10px] text-red-300/80">
              A stage failed — returning to input.
            </p>
          )}
        </div>
        <p className="mt-3 text-center text-[10px] text-muted-foreground">
          5 sequential DeepSeek calls · strict JSON · Zod-validated
        </p>
      </div>
    </div>
  )
}
