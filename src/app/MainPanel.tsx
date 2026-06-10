import {
  Boxes,
  GitGraph,
  LayoutDashboard,
  Lightbulb,
  Code2,
  Radar,
} from "lucide-react"
import { useAnalysisStore } from "@/store/analysisStore"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { AnalysisInput } from "@/components/input/AnalysisInput"
import { OverviewPanel } from "@/components/overview/OverviewPanel"
import { ASTFlowView } from "@/components/flow/ASTFlowView"
import { VectorDashboard } from "@/components/vector/VectorDashboard"
import { PatternFlowView } from "@/components/flow/PatternFlowView"
import { RecommendationPanel } from "@/components/recommendations/RecommendationPanel"
import { RawJsonViewer } from "@/components/json/RawJsonViewer"

const TABS = [
  { value: "overview", label: "Overview", icon: LayoutDashboard },
  { value: "ast", label: "AST", icon: Boxes },
  { value: "vector", label: "Motif Vector", icon: Radar },
  { value: "patterns", label: "Pattern Library", icon: GitGraph },
  { value: "recommendations", label: "Recommendations", icon: Lightbulb },
  { value: "json", label: "Raw JSON", icon: Code2 },
]

export function MainPanel() {
  const current = useAnalysisStore((s) => s.current)
  const activeTab = useAnalysisStore((s) => s.activeTab)
  const setActiveTab = useAnalysisStore((s) => s.setActiveTab)

  // No analysis yet: input is the main panel, but pattern library is still
  // browsable via the sidebar shortcut (which sets tab to "patterns").
  if (!current) {
    if (activeTab === "patterns") {
      return (
        <div className="flex h-full flex-col">
          <div className="flex h-11 items-center gap-2 border-b border-border/60 glass px-4">
            <GitGraph className="h-4 w-4 text-violet-300" />
            <h2 className="text-sm font-semibold">Pattern Library</h2>
            <span className="text-[11px] text-muted-foreground">
              12 substrate-independent cross-domain templates
            </span>
          </div>
          <div className="min-h-0 flex-1">
            <PatternFlowView />
          </div>
        </div>
      )
    }
    return <AnalysisInput />
  }

  return (
    <Tabs
      value={activeTab}
      onValueChange={setActiveTab}
      className="flex h-full flex-col"
    >
      <div className="border-b border-border/60 glass px-3 py-1.5">
        <TabsList className="bg-transparent">
          {TABS.map((t) => (
            <TabsTrigger
              key={t.value}
              value={t.value}
              className="gap-1.5 data-[state=active]:bg-primary/15 data-[state=active]:text-primary data-[state=active]:shadow-none"
            >
              <t.icon className="h-3.5 w-3.5" />
              {t.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>

      <div className="min-h-0 flex-1">
        <TabsContent value="overview" className="h-full">
          <OverviewPanel />
        </TabsContent>
        <TabsContent value="ast" className="h-full">
          <ASTFlowView />
        </TabsContent>
        <TabsContent value="vector" className="h-full">
          <VectorDashboard />
        </TabsContent>
        <TabsContent value="patterns" className="h-full">
          <PatternFlowView />
        </TabsContent>
        <TabsContent value="recommendations" className="h-full">
          <RecommendationPanel />
        </TabsContent>
        <TabsContent value="json" className="h-full">
          <RawJsonViewer />
        </TabsContent>
      </div>
    </Tabs>
  )
}
