"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { X, Download, CheckCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface ExportModalProps {
  modelUrl: string
  modelName: string
  onClose: () => void
}

const EXPORT_PRESETS = {
  unity: {
    name: "Unity Engine",
    formats: ["fbx", "glb"],
    description: "Optimized for Unity 2020+",
    recommended: "fbx",
  },
  unreal: {
    name: "Unreal Engine",
    formats: ["fbx", "glb"],
    description: "Optimized for Unreal Engine 4+",
    recommended: "fbx",
  },
  web: {
    name: "Web/Three.js",
    formats: ["glb", "gltf"],
    description: "Optimized for web viewers",
    recommended: "glb",
  },
}

export default function ExportModal({ modelUrl, modelName, onClose }: ExportModalProps) {
  const [selectedFormat, setSelectedFormat] = useState<"glb" | "gltf" | "fbx">("glb")
  const [downloading, setDownloading] = useState(false)
  const [customName, setCustomName] = useState(modelName)
  const { toast } = useToast()

  const handleExport = async () => {
    setDownloading(true)
    try {
      const response = await fetch("/api/export-model", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          modelUrl,
          format: selectedFormat,
          filename: `${customName}.${selectedFormat}`,
        }),
      })

      if (!response.ok) {
        throw new Error("Export failed")
      }

      // Trigger download
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `${customName}.${selectedFormat}`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)

      toast({
        title: "Export Successful",
        description: `Model exported as ${selectedFormat.toUpperCase()}`,
      })

      onClose()
    } catch (error) {
      toast({
        title: "Export Failed",
        description: error instanceof Error ? error.message : "Could not export model",
        variant: "destructive",
      })
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md bg-card border-border p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">Export Model</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Custom Name */}
        <div className="space-y-2">
          <Label className="text-sm font-medium text-foreground">Filename</Label>
          <Input
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
            placeholder="Model name"
            className="bg-input border-border text-foreground"
          />
        </div>

        {/* Format Selection */}
        <div className="space-y-3">
          <Label className="text-sm font-medium text-foreground">Export Format</Label>
          <div className="grid grid-cols-1 gap-2">
            {(["glb", "gltf", "fbx"] as const).map((fmt) => (
              <button
                key={fmt}
                onClick={() => setSelectedFormat(fmt)}
                className={`p-3 rounded-lg border-2 transition-all text-left ${
                  selectedFormat === fmt
                    ? "border-primary bg-primary/10"
                    : "border-border hover:border-primary/50 bg-muted/50"
                }`}
              >
                <div className="font-medium text-foreground">{fmt.toUpperCase()}</div>
                <div className="text-xs text-muted-foreground mt-1">
                  {fmt === "glb" && "Binary format, compact & optimized"}
                  {fmt === "gltf" && "Standard JSON format with separate assets"}
                  {fmt === "fbx" && "Game engine compatible format"}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Engine Presets */}
        <div className="space-y-3">
          <p className="text-xs font-medium text-muted-foreground uppercase">Quick Presets</p>
          <div className="grid grid-cols-3 gap-2">
            {Object.entries(EXPORT_PRESETS).map(([key, preset]) => (
              <button
                key={key}
                onClick={() => setSelectedFormat(preset.recommended as any)}
                className="p-2 rounded-lg border border-border hover:border-primary/50 bg-muted/50 hover:bg-muted text-center transition-colors"
                title={preset.description}
              >
                <div className="text-xs font-medium text-foreground">{preset.name}</div>
                <div className="text-xs text-muted-foreground mt-1">{preset.recommended.toUpperCase()}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Export Info */}
        <div className="bg-muted/50 border border-border rounded-lg p-3 space-y-2">
          <div className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
            <div className="text-xs text-muted-foreground">
              <strong>Optimized for export:</strong> All assets included, ready for game engines
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-4 border-t border-border">
          <Button
            onClick={onClose}
            variant="outline"
            className="flex-1 border-border text-foreground hover:bg-muted bg-transparent"
          >
            Cancel
          </Button>
          <Button
            onClick={handleExport}
            disabled={downloading || !customName}
            className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {downloading ? (
              <>
                <div className="w-4 h-4 mr-2 border-b-2 border-primary-foreground rounded-full animate-spin" />
                Exporting...
              </>
            ) : (
              <>
                <Download className="w-4 h-4 mr-2" />
                Export {selectedFormat.toUpperCase()}
              </>
            )}
          </Button>
        </div>
      </Card>
    </div>
  )
}
