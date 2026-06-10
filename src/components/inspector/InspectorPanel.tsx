import { useMemo } from "react"
import {
  AlertTriangle,
  FileText,
  GitGraph,
  Lightbulb,
  MousePointerClick,
  Network,
} from "lucide-react"
import { useAnalysisStore } from "@/store/analysisStore"
import type { MotifId } from "@/types/motifs"
import { MOTIF_IDS } from "@/types/motifs"
import { MOTIF_BY_ID } from "@/data/motifs"
import { PATTERN_BY_ID } from "@/data/patternLibrary"
import {
  classifyMotifs,
  innovationGradient,
  nodeToVector,
} from "@/lib/motifMath"
import { scorePatternForNode } from "@/lib/scoring"
import { PATTERN_LIBRARY } from "@/data/patternLibrary"
import { MotifBadge } from "@/components/shared/MotifBadge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import type { MotifPresence, MotifStatus } from "@/types/analysis"

const isMotifId = (s: string): s is MotifId =>
  (MOTIF_IDS as readonly string[]).includes(s)

export function InspectorPanel() {
  const current = useAnalysisStore((s) => s.current)
  const selection = useAnalysisStore((s) => s.selection)
  const select = useAnalysisStore((s) => s.select)
  const setTab = useAnalysisStore((s) => s.setActiveTab)

  if (!current) {
    return (
      <Empty
        icon={<FileText className="h-8 w-8" />}
        text="Compile or load an analysis to inspect its structure."
      />
    )
  }

  if (selection.kind === "node" && selection.id) {
    const node = current.ast.nodes.find((n) => n.id === selection.id)
    if (!node) return <Empty text="Node not found." />
    const vec = nodeToVector(node)
    const { present, weak, impoverished, missing } = classifyMotifs(vec)
    const grad = innovationGradient(vec)
      .filter((g) => g.unlockedComposites.length > 0)
      .slice(0, 4)

    const sysVec = current.systemVector
    const grafts = PATTERN_LIBRARY.map((p) => ({
      p,
      s: scorePatternForNode(p, vec, sysVec),
    }))
      .filter((x) => x.s.gapCoverage > 0 && x.s.valenceCompatibility >= 0.5)
      .sort((a, b) => b.s.score - a.s.score)
      .slice(0, 3)

    const sig = node.motifSignature

    return (
      <ScrollArea className="h-full">
        <div className="space-y-4 p-4">
          <Header
            icon={<Network className="h-4 w-4" />}
            kind={node.id === current.ast.rootNodeId ? "Root scope" : "Scope"}
            title={node.label}
          />
          <p className="text-xs leading-relaxed text-muted-foreground">
            {node.description}
          </p>
          <div className="flex flex-wrap gap-1">
            <Badge variant="secondary" className="text-[10px]">
              {node.domain || current.summary.domain}
            </Badge>
            <Badge variant="outline" className="text-[10px]">
              level {node.level}
            </Badge>
          </div>

          <Section title="Motif signature">
            <div className="space-y-1">
              {(Object.keys(sig) as MotifId[])
                .filter(isMotifId)
                .sort(
                  (a, b) =>
                    (vec.values[b] ?? 0) - (vec.values[a] ?? 0)
                )
                .map((m) => {
                  const p = sig[m] as MotifPresence
                  return (
                    <div
                      key={m}
                      className="flex items-start justify-between gap-2 rounded border border-border/50 px-2 py-1"
                    >
                      <div className="min-w-0">
                        <MotifBadge id={m} status={p.status} />
                        {p.notes && (
                          <p className="mt-0.5 text-[10px] text-muted-foreground">
                            {p.notes}
                          </p>
                        )}
                      </div>
                      <span className="shrink-0 text-[10px] text-muted-foreground">
                        {(p.confidence * 100).toFixed(0)}%
                      </span>
                    </div>
                  )
                })}
            </div>
          </Section>

          {missing.length > 0 && (
            <Section title="Missing motifs (expected, absent)">
              <div className="flex flex-wrap gap-1">
                {missing
                  .filter((m) => MOTIF_BY_ID[m].isHub)
                  .map((m) => (
                    <MotifBadge key={m} id={m} status="absent" />
                  ))}
                {missing.filter((m) => MOTIF_BY_ID[m].isHub).length === 0 && (
                  <span className="text-[11px] text-muted-foreground">
                    No hub motifs missing in this scope.
                  </span>
                )}
              </div>
            </Section>
          )}

          {node.invariants.length > 0 && (
            <Section title="Invariants">
              <ul className="space-y-1">
                {node.invariants.map((inv, i) => (
                  <li key={i} className="text-[11px] text-muted-foreground">
                    • {inv.statement}
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {node.diagnostics.length > 0 && (
            <Section title="Predicted failures">
              <div className="space-y-2">
                {node.diagnostics.map((d) => (
                  <div
                    key={d.id}
                    className="rounded-md border border-border/60 p-2"
                  >
                    <div className="flex items-center gap-1.5">
                      <AlertTriangle
                        className={
                          "h-3 w-3 " +
                          (d.severity === "critical"
                            ? "text-red-400"
                            : "text-amber-400")
                        }
                      />
                      <span className="text-[11px] font-medium">
                        {d.title}
                      </span>
                    </div>
                    <p className="mt-1 text-[10px] text-muted-foreground">
                      {d.detail}
                    </p>
                    {d.predictedFailure && (
                      <p className="mt-1 text-[10px] text-red-300">
                        → {d.predictedFailure}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </Section>
          )}

          {grad.length > 0 && (
            <Section title="Local innovation gradient">
              <div className="space-y-1">
                {grad.map((g) => (
                  <div
                    key={g.motifId}
                    className="flex items-center gap-2 rounded border border-border/50 px-2 py-1"
                  >
                    <MotifBadge id={g.motifId} />
                    <span className="text-[9px] text-muted-foreground">
                      unlocks
                    </span>
                    {g.unlockedComposites.map((c) => (
                      <MotifBadge key={c} id={c} status="present" />
                    ))}
                  </div>
                ))}
              </div>
            </Section>
          )}

          {grafts.length > 0 && (
            <Section title="Suggested grafts">
              <div className="space-y-1.5">
                {grafts.map(({ p, s }) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      select("pattern", p.id)
                      setTab("patterns")
                    }}
                    className="w-full rounded-md border border-border/60 p-2 text-left transition hover:border-primary/50"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-medium">{p.name}</span>
                      <Badge variant="default" className="text-[9px]">
                        {(s.score * 100).toFixed(0)}
                      </Badge>
                    </div>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {s.coveredMotifs.map((m) => (
                        <MotifBadge key={m} id={m} status="present" />
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            </Section>
          )}

          <div className="text-[10px] text-muted-foreground">
            present: {present.length} · weak: {weak.length} · impoverished:{" "}
            {impoverished.length}
          </div>
        </div>
      </ScrollArea>
    )
  }

  if (selection.kind === "pattern" && selection.id) {
    const p = PATTERN_BY_ID[selection.id]
    if (!p) return <Empty text="Pattern not found." />
    return (
      <ScrollArea className="h-full">
        <div className="space-y-4 p-4">
          <Header
            icon={<GitGraph className="h-4 w-4" />}
            kind="Pattern"
            title={p.name}
          />
          <Badge variant="secondary">{p.sourceDomain}</Badge>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {p.summary}
          </p>
          <Section title="Problem solved">
            <p className="text-[11px] text-muted-foreground">
              {p.problemSolved}
            </p>
          </Section>
          <Section title="Input valence (graft point needs)">
            <div className="flex flex-wrap gap-1">
              {p.inputValence.map((m) => (
                <MotifBadge key={m} id={m} />
              ))}
            </div>
          </Section>
          <Section title="Output valence (contributes)">
            <div className="flex flex-wrap gap-1">
              {p.outputValence.map((m) => (
                <MotifBadge key={m} id={m} status="present" />
              ))}
            </div>
          </Section>
          <Section title="Required context">
            <div className="flex flex-wrap gap-1">
              {p.requiredContext.map((m) => (
                <MotifBadge key={m} id={m} />
              ))}
            </div>
          </Section>
          <Section title="Transfer notes">
            <ul className="space-y-1">
              {p.transferNotes.map((t, i) => (
                <li key={i} className="text-[11px] text-muted-foreground">
                  • {t}
                </li>
              ))}
            </ul>
          </Section>
          <Section title="Failure modes (risk of false analogy)">
            <ul className="space-y-1">
              {p.failureModes.map((f, i) => (
                <li key={i} className="text-[11px] text-amber-300/80">
                  • {f}
                </li>
              ))}
            </ul>
          </Section>
          <Section title="Example instances">
            <div className="flex flex-wrap gap-1">
              {p.exampleInstances.map((e) => (
                <Badge key={e} variant="outline" className="text-[10px]">
                  {e}
                </Badge>
              ))}
            </div>
          </Section>
        </div>
      </ScrollArea>
    )
  }

  return <PatternMatchSummary />
}

function PatternMatchSummary() {
  const current = useAnalysisStore((s) => s.current)!
  const select = useAnalysisStore((s) => s.select)
  const setTab = useAnalysisStore((s) => s.setActiveTab)
  const matches = useMemo(
    () => current.patternMatches.slice(0, 6),
    [current]
  )
  return (
    <ScrollArea className="h-full">
      <div className="space-y-3 p-4">
        <Header
          icon={<MousePointerClick className="h-4 w-4" />}
          kind="Inspector"
          title="Select a node, edge, or pattern"
        />
        <p className="text-xs text-muted-foreground">
          Top valence-compatible pattern grafts for this system:
        </p>
        {matches.map((m) => {
          const p = PATTERN_BY_ID[m.patternId]
          const node = current.ast.nodes.find((n) => n.id === m.targetNodeId)
          if (!p) return null
          return (
            <button
              key={m.patternId}
              onClick={() => {
                select("pattern", p.id)
                setTab("patterns")
              }}
              className="w-full rounded-md border border-border/60 p-2 text-left transition hover:border-primary/50"
            >
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-medium">
                  <Lightbulb className="h-3.5 w-3.5 text-primary" />
                  {p.name}
                </span>
                <Badge variant="default" className="text-[9px]">
                  {(m.score * 100).toFixed(0)}
                </Badge>
              </div>
              <p className="mt-1 text-[10px] text-muted-foreground">
                → graft onto {node?.label ?? m.targetNodeId}
              </p>
              <div className="mt-1 flex flex-wrap gap-1">
                {m.coveredMotifs.map((c) => (
                  <MotifBadge key={c} id={c} status="present" />
                ))}
              </div>
            </button>
          )
        })}
      </div>
    </ScrollArea>
  )
}

function Header({
  icon,
  kind,
  title,
}: {
  icon: React.ReactNode
  kind: string
  title: string
}) {
  return (
    <div>
      <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
        {icon}
        {kind}
      </div>
      <h3 className="mt-1 text-base font-semibold leading-tight">{title}</h3>
    </div>
  )
}

function Section({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <div>
      <Separator className="mb-2" />
      <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
        {title}
      </div>
      {children}
    </div>
  )
}

function Empty({
  icon,
  text,
}: {
  icon?: React.ReactNode
  text: string
}) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center text-muted-foreground">
      {icon}
      <p className="text-xs">{text}</p>
    </div>
  )
}

// status type referenced for clarity in signature rendering
export type { MotifStatus }
