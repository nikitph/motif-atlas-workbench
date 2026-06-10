import { TooltipProvider } from "@/components/ui/tooltip"
import { Layout } from "./Layout"

export function App() {
  return (
    <TooltipProvider delayDuration={200}>
      <Layout />
    </TooltipProvider>
  )
}
