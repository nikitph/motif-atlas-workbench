import { useState } from "react"
import { Check, KeyRound } from "lucide-react"
import { loadConfig, saveConfig } from "@/services/deepseek"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export function SettingsPanel({ onClose }: { onClose?: () => void }) {
  const initial = loadConfig()
  const [apiKey, setApiKey] = useState(initial.apiKey)
  const [model, setModel] = useState(initial.model)
  const [temperature, setTemperature] = useState(String(initial.temperature))
  const [saved, setSaved] = useState(false)

  const save = () => {
    saveConfig({
      apiKey: apiKey.trim(),
      model,
      temperature: Number(temperature) || 0.2,
    })
    setSaved(true)
    setTimeout(() => {
      setSaved(false)
      onClose?.()
    }, 800)
  }

  return (
    <Card className="border-0 shadow-none">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base">
          <KeyRound className="h-4 w-4" />
          DeepSeek Settings
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="api-key">API key</Label>
          <Input
            id="api-key"
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="sk-…"
            className="mt-1 font-mono"
          />
          <p className="mt-1 text-[11px] text-muted-foreground">
            Stored in your browser's localStorage. In dev, requests are proxied
            through <code className="text-primary">/api/deepseek</code> to avoid
            CORS. You can also set{" "}
            <code className="text-primary">VITE_DEEPSEEK_API_KEY</code>.
          </p>
        </div>

        <div>
          <Label htmlFor="model">Model</Label>
          <Select value={model} onValueChange={setModel}>
            <SelectTrigger id="model" className="mt-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="deepseek-chat">deepseek-chat (V3)</SelectItem>
              <SelectItem value="deepseek-reasoner">
                deepseek-reasoner (R1)
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="temp">Temperature</Label>
          <Input
            id="temp"
            type="number"
            min="0"
            max="1"
            step="0.1"
            value={temperature}
            onChange={(e) => setTemperature(e.target.value)}
            className="mt-1"
          />
          <p className="mt-1 text-[11px] text-muted-foreground">
            Lower is more deterministic. 0.2 recommended for structured JSON.
          </p>
        </div>

        <Button onClick={save} className="w-full">
          {saved ? <Check className="h-4 w-4" /> : null}
          {saved ? "Saved" : "Save settings"}
        </Button>
      </CardContent>
    </Card>
  )
}
