"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Card } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Sparkles, Loader2, AlertCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface GenerationPanelProps {
  onGenerated: (asset: { url: string; name: string; prompt: string; id: string }) => void
}

const SAMPLE_PROMPTS = [
  "Futuristic sci-fi spaceship with glowing engines",
  "Cyberpunk neon city with skyscrapers and street lights",
  "Photorealistic red Ferrari supercar",
  "Underwater alien bioluminescent creature",
  "Downtown urban cityscape intersection at night",
  "Steampunk mechanical robot",
  "Bustling cyberpunk street market alleyway",
]

export default function GenerationPanel({ onGenerated }: GenerationPanelProps) {
  const [prompt, setPrompt] = useState("")
  const [loading, setLoading] = useState(false)
  const [quality, setQuality] = useState("medium")
  const [error, setError] = useState<string | null>(null)
  const { toast } = useToast()

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError("Please enter a prompt")
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await fetch("/api/generate-3d", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, quality }),
      })

      if (!response.ok) {
        throw new Error("Generation failed")
      }

      const data = await response.json()

      const mockAsset = {
        url: data.model_url,
        name: prompt.substring(0, 30).trim(),
        prompt: prompt,
        id: Date.now().toString(),
      }

      onGenerated(mockAsset)

      // Save to history
      const history = JSON.parse(localStorage.getItem("modelforge-history") || "[]")
      history.unshift(mockAsset)
      localStorage.setItem("modelforge-history", JSON.stringify(history.slice(0, 20)))

      setPrompt("")
      toast({
        title: "Success",
        description: "3D model generated successfully!",
      })
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Generation failed"
      setError(errorMessage)
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* Prompt Input */}
      <div className="space-y-3">
        <Label className="text-sm font-medium text-foreground">Describe Your 3D Model</Label>
        <Textarea
          placeholder="E.g., A sleek sci-fi spaceship with glowing blue engine pods, sharp angular design, metallic materials..."
          value={prompt}
          onChange={(e) => {
            setPrompt(e.target.value)
            setError(null)
          }}
          className="min-h-24 resize-none bg-input border-border text-foreground placeholder:text-muted-foreground"
          disabled={loading}
        />
        <p className="text-xs text-muted-foreground">{prompt.length}/500 characters</p>
      </div>

      {/* Quality Selector */}
      <div className="space-y-3">
        <Label className="text-sm font-medium text-foreground">Model Quality</Label>
        <div className="grid grid-cols-3 gap-2">
          {["low", "medium", "high"].map((q) => (
            <Button
              key={q}
              variant={quality === q ? "default" : "outline"}
              className={
                quality === q
                  ? "bg-primary text-primary-foreground border-primary"
                  : "border-border text-foreground hover:border-primary"
              }
              onClick={() => setQuality(q)}
              disabled={loading}
              size="sm"
            >
              {q.charAt(0).toUpperCase() + q.slice(1)}
            </Button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">Higher quality = longer processing time</p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-3 rounded-md bg-destructive/10 border border-destructive/20 flex gap-2">
          <AlertCircle className="w-4 h-4 text-destructive flex-shrink-0 mt-0.5" />
          <p className="text-sm text-destructive">{error}</p>
        </div>
      )}

      {/* Generate Button */}
      <Button
        onClick={handleGenerate}
        disabled={!prompt.trim() || loading}
        className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-medium h-11"
        size="lg"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Generating Model...
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4 mr-2" />
            Generate 3D Model
          </>
        )}
      </Button>

      {/* Sample Prompts */}
      <div className="space-y-3 pt-6 border-t border-border">
        <p className="text-xs font-medium text-muted-foreground uppercase">Sample Prompts</p>
        <div className="space-y-2">
          {SAMPLE_PROMPTS.map((sample, i) => (
            <button
              key={i}
              onClick={() => {
                setPrompt(sample)
                setError(null)
              }}
              disabled={loading}
              className="w-full text-left px-3 py-2 rounded-md text-sm bg-muted hover:bg-accent/20 text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
            >
              {sample}
            </button>
          ))}
        </div>
      </div>

      {/* Info Card */}
      <Card className="bg-muted/50 border-border p-4 space-y-2">
        <p className="text-xs font-medium text-foreground">Pro Tips:</p>
        <ul className="text-xs text-muted-foreground space-y-1 list-disc list-inside">
          <li>Include materials (metallic, glossy, matte)</li>
          <li>Specify style (sci-fi, fantasy, modern)</li>
          <li>Add lighting details (neon, bioluminescent)</li>
          <li>More detail = better results</li>
        </ul>
      </Card>
    </div>
  )
}
