import { z } from "zod"

const DEFAULT_MODEL = "deepseek-chat"

export interface DeepSeekConfig {
  apiKey: string
  model: string
  /** Base URL. In dev we proxy through /api/deepseek to avoid CORS. */
  baseUrl: string
  temperature: number
}

const SETTINGS_KEY = "motif-atlas:settings"

export function loadConfig(): DeepSeekConfig {
  const fromEnv = (import.meta.env.VITE_DEEPSEEK_API_KEY as string) || ""
  let stored: Partial<DeepSeekConfig> = {}
  try {
    const raw = localStorage.getItem(SETTINGS_KEY)
    if (raw) stored = JSON.parse(raw)
  } catch {
    /* ignore */
  }
  return {
    apiKey: stored.apiKey || fromEnv,
    model: stored.model || DEFAULT_MODEL,
    baseUrl: stored.baseUrl || "/api/deepseek",
    temperature: stored.temperature ?? 0.2,
  }
}

export function saveConfig(config: Partial<DeepSeekConfig>) {
  const current = loadConfig()
  const next = { ...current, ...config }
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(next))
  return next
}

export class DeepSeekError extends Error {
  constructor(
    message: string,
    public stage?: string,
    public raw?: unknown
  ) {
    super(message)
    this.name = "DeepSeekError"
  }
}

interface ChatMessage {
  role: "system" | "user" | "assistant"
  content: string
}

async function rawChat(
  messages: ChatMessage[],
  config: DeepSeekConfig
): Promise<string> {
  if (!config.apiKey) {
    throw new DeepSeekError(
      "No DeepSeek API key configured. Add one in Settings (or set VITE_DEEPSEEK_API_KEY).",
      "config"
    )
  }

  const res = await fetch(`${config.baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      messages,
      temperature: config.temperature,
      response_format: { type: "json_object" },
      max_tokens: 8000,
    }),
  })

  if (!res.ok) {
    const text = await res.text().catch(() => "")
    throw new DeepSeekError(
      `DeepSeek API error ${res.status}: ${text || res.statusText}`,
      "http",
      text
    )
  }

  const data = await res.json()
  const content: string | undefined = data?.choices?.[0]?.message?.content
  if (!content) {
    throw new DeepSeekError("DeepSeek returned an empty response.", "empty", data)
  }
  return content
}

/** Strip ```json fences and grab the outermost JSON object if needed. */
function extractJson(text: string): string {
  let t = text.trim()
  const fence = t.match(/```(?:json)?\s*([\s\S]*?)```/i)
  if (fence) t = fence[1].trim()
  if (t.startsWith("{") || t.startsWith("[")) return t
  const start = t.indexOf("{")
  const end = t.lastIndexOf("}")
  if (start !== -1 && end > start) return t.slice(start, end + 1)
  return t
}

export interface CallOptions<T> {
  system: string
  user: string
  schemaName: string
  zodSchema: z.ZodSchema<T>
  config?: DeepSeekConfig
}

/**
 * Central typed wrapper: request JSON mode, parse, validate with Zod, and on
 * failure retry once with the validation/parse error fed back to the model.
 * Every LLM call in the app goes through here.
 */
export async function callDeepSeekJson<T>({
  system,
  user,
  schemaName,
  zodSchema,
  config = loadConfig(),
}: CallOptions<T>): Promise<T> {
  const messages: ChatMessage[] = [
    { role: "system", content: system },
    { role: "user", content: user },
  ]

  let lastError = ""
  for (let attempt = 0; attempt < 2; attempt++) {
    const content = await rawChat(messages, config)
    let parsed: unknown
    try {
      parsed = JSON.parse(extractJson(content))
    } catch (e) {
      lastError = `Response was not valid JSON: ${(e as Error).message}`
      messages.push({ role: "assistant", content })
      messages.push({
        role: "user",
        content: `That was not parseable JSON for "${schemaName}". ${lastError}. Return ONLY a single valid JSON object, no prose, no markdown fences.`,
      })
      continue
    }

    const result = zodSchema.safeParse(parsed)
    if (result.success) return result.data

    lastError = result.error.issues
      .slice(0, 12)
      .map((i) => `- ${i.path.join(".") || "(root)"}: ${i.message}`)
      .join("\n")
    messages.push({ role: "assistant", content })
    messages.push({
      role: "user",
      content: `Your JSON for "${schemaName}" failed schema validation:\n${lastError}\nReturn a corrected JSON object that fixes exactly these issues. Output only JSON.`,
    })
  }

  throw new DeepSeekError(
    `Schema validation failed for "${schemaName}" after retry:\n${lastError}`,
    schemaName
  )
}
