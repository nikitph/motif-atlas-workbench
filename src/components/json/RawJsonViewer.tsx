import { useState } from "react"
import { Check, Copy, Download } from "lucide-react"
import { useAnalysisStore } from "@/store/analysisStore"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

type Section =
  | "full"
  | "summary"
  | "tokens"
  | "ast"
  | "diagnostics"
  | "systemVector"
  | "patternMatches"
  | "recommendations"
  | "innovationGradient"

const SECTIONS: { value: Section; label: string }[] = [
  { value: "full", label: "Full analysis" },
  { value: "summary", label: "Summary" },
  { value: "tokens", label: "Motif tokens" },
  { value: "ast", label: "AST" },
  { value: "diagnostics", label: "Diagnostics" },
  { value: "systemVector", label: "System vector" },
  { value: "patternMatches", label: "Pattern matches" },
  { value: "recommendations", label: "Recommendations" },
  { value: "innovationGradient", label: "Innovation gradient" },
]

export function RawJsonViewer() {
  const current = useAnalysisStore((s) => s.current)
  const [section, setSection] = useState<Section>("full")
  const [copied, setCopied] = useState(false)
  if (!current) return null

  const data = section === "full" ? current : (current[section] as unknown)
  const json = JSON.stringify(data, null, 2)

  const copy = async () => {
    await navigator.clipboard.writeText(json)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const download = () => {
    const blob = new Blob([JSON.stringify(current, null, 2)], {
      type: "application/json",
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `motif-analysis-${current.id}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 border-b border-border p-3">
        <Select value={section} onValueChange={(v) => setSection(v as Section)}>
          <SelectTrigger className="w-56">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SECTIONS.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex-1" />
        <Button variant="outline" size="sm" onClick={copy}>
          {copied ? (
            <Check className="h-3.5 w-3.5" />
          ) : (
            <Copy className="h-3.5 w-3.5" />
          )}
          {copied ? "Copied" : "Copy"}
        </Button>
        <Button variant="outline" size="sm" onClick={download}>
          <Download className="h-3.5 w-3.5" />
          Download
        </Button>
      </div>
      <ScrollArea className="flex-1">
        <pre className="scrollbar-thin p-4 font-mono text-[11px] leading-relaxed text-foreground/90">
          {json}
        </pre>
      </ScrollArea>
    </div>
  )
}
