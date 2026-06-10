import { create } from "zustand"
import type {
  Analysis,
  InputType,
  PipelineStageId,
  PipelineStageState,
  StageStatus,
} from "@/types/analysis"
import { runPipeline } from "@/services/llmPipeline"
import { SAMPLE_ANALYSIS } from "@/data/sampleAnalysis"

const STAGE_LABELS: Record<PipelineStageId, string> = {
  summarize: "Artifact Summarizer",
  lex: "Motif Lexer",
  parse: "Motif Parser",
  semantic: "Semantic Analyzer",
  diagnose: "Diagnostic Pass",
  vectorize: "Vectorizer",
  retrieve: "Pattern Retriever",
  recommend: "Recommendation Generator",
}

const STAGE_ORDER: PipelineStageId[] = [
  "summarize",
  "lex",
  "parse",
  "semantic",
  "diagnose",
  "vectorize",
  "retrieve",
  "recommend",
]

function freshStages(): PipelineStageState[] {
  return STAGE_ORDER.map((id) => ({
    id,
    label: STAGE_LABELS[id],
    status: "idle" as StageStatus,
  }))
}

export type SelectedKind = "node" | "edge" | "pattern" | "recommendation" | null

export interface Selection {
  kind: SelectedKind
  id: string | null
}

const SAVED_KEY = "motif-atlas:analyses"

function loadSaved(): Analysis[] {
  try {
    const raw = localStorage.getItem(SAVED_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    /* ignore */
  }
  return []
}

function persistSaved(list: Analysis[]) {
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(list))
  } catch {
    /* quota — ignore */
  }
}

interface AnalysisState {
  current: Analysis | null
  saved: Analysis[]
  stages: PipelineStageState[]
  isRunning: boolean
  error: string | null
  selection: Selection
  activeTab: string

  setActiveTab: (tab: string) => void
  select: (kind: SelectedKind, id: string | null) => void
  loadSample: () => void
  loadAnalysis: (id: string) => void
  deleteAnalysis: (id: string) => void
  compile: (text: string, type: InputType) => Promise<void>
  clearError: () => void
}

export const useAnalysisStore = create<AnalysisState>((set, get) => ({
  current: null,
  saved: loadSaved(),
  stages: freshStages(),
  isRunning: false,
  error: null,
  selection: { kind: null, id: null },
  activeTab: "overview",

  setActiveTab: (tab) => set({ activeTab: tab }),
  select: (kind, id) => set({ selection: { kind, id } }),

  loadSample: () =>
    set({
      current: SAMPLE_ANALYSIS,
      selection: { kind: "node", id: SAMPLE_ANALYSIS.ast.rootNodeId },
      activeTab: "overview",
      error: null,
    }),

  loadAnalysis: (id) => {
    const a = get().saved.find((x) => x.id === id)
    if (a)
      set({
        current: a,
        selection: { kind: "node", id: a.ast.rootNodeId },
        activeTab: "overview",
        error: null,
      })
  },

  deleteAnalysis: (id) => {
    const saved = get().saved.filter((a) => a.id !== id)
    persistSaved(saved)
    set((s) => ({
      saved,
      current: s.current?.id === id ? null : s.current,
    }))
  },

  clearError: () => set({ error: null }),

  compile: async (text, type) => {
    set({
      isRunning: true,
      error: null,
      stages: freshStages(),
      activeTab: "overview",
    })
    const setStage = (
      id: PipelineStageId,
      status: "running" | "done" | "error",
      err?: string
    ) =>
      set((s) => ({
        stages: s.stages.map((st) =>
          st.id === id ? { ...st, status, error: err } : st
        ),
      }))

    try {
      const analysis = await runPipeline(text, type, { onStage: setStage })
      const saved = [analysis, ...get().saved].slice(0, 50)
      persistSaved(saved)
      set({
        current: analysis,
        saved,
        isRunning: false,
        selection: { kind: "node", id: analysis.ast.rootNodeId },
      })
    } catch (e) {
      set({ isRunning: false, error: (e as Error).message })
    }
  },
}))
