import { Sidebar } from "./Sidebar"
import { MainPanel } from "./MainPanel"
import { InspectorPanel } from "@/components/inspector/InspectorPanel"
import { TopBar } from "./TopBar"
import { useAnalysisStore } from "@/store/analysisStore"

export function Layout() {
  const current = useAnalysisStore((s) => s.current)
  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden">
      <TopBar />
      <div className="flex min-h-0 flex-1">
        <Sidebar />
        <main className="min-w-0 flex-1">
          <MainPanel />
        </main>
        {current && (
          <aside className="hidden w-80 shrink-0 border-l border-border/60 glass xl:block">
            <div className="flex h-11 items-center gap-2 border-b border-border/60 px-4">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Inspector
              </h2>
            </div>
            <div className="h-[calc(100%-2.75rem)]">
              <InspectorPanel />
            </div>
          </aside>
        )}
      </div>
    </div>
  )
}
