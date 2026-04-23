"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Download, Loader2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface BatchExportProps {
  models: Array<{ id: string; name: string; url: string }>
  onClose: () => void
}

export default function BatchExport({ models, onClose }: BatchExportProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set(models.map((m) => m.id)))
  const [format, setFormat] = useState<"glb" | "fbx">("glb")
  const [exporting, setExporting] = useState(false)
  const { toast } = useToast()

  const handleToggle = (id: string) => {
    const newSelected = new Set(selected)
    if (newSelected.has(id)) {
      newSelected.delete(id)
    } else {
      newSelected.add(id)
    }
    setSelected(newSelected)
  }

  const handleExportAll = async () => {
    if (selected.size === 0) return

    setExporting(true)
    try {
      // In production, create ZIP file with all exports
      for (const id of selected) {
        const model = models.find((m) => m.id === id)
        if (!model) continue

        const response = await fetch("/api/export-model", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            modelUrl: model.url,
            format: format,
            filename: `${model.name}.${format}`,
          }),
        })

        if (!response.ok) throw new Error(`Failed to export ${model.name}`)

        const blob = await response.blob()
        const url = URL.createObjectURL(blob)
        const link = document.createElement("a")
        link.href = url
        link.download = `${model.name}.${format}`
        link.click()
        URL.revokeObjectURL(url)
      }

      toast({
        title: "Export Complete",
        description: `${selected.size} models exported as ${format.toUpperCase()}`,
      })
      onClose()
    } catch (error) {
      toast({
        title: "Export Failed",
        description: error instanceof Error ? error.message : "Batch export failed",
        variant: "destructive",
      })
    } finally {
      setExporting(false)
    }
  }

  return (
    <Card className="p-6 space-y-4">
      <h3 className="font-semibold text-foreground">Batch Export</h3>

      <div className="space-y-2 max-h-48 overflow-y-auto">
        {models.map((model) => (
          <label key={model.id} className="flex items-center gap-2 p-2 rounded hover:bg-muted cursor-pointer">
            <Checkbox checked={selected.has(model.id)} onChange={() => handleToggle(model.id)} />
            <span className="text-sm text-foreground flex-1 truncate">{model.name}</span>
          </label>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-2">
        {(["glb", "fbx"] as const).map((f) => (
          <Button
            key={f}
            variant={format === f ? "default" : "outline"}
            size="sm"
            onClick={() => setFormat(f)}
            className={format === f ? "bg-primary text-primary-foreground" : "border-border"}
          >
            {f.toUpperCase()}
          </Button>
        ))}
      </div>

      <Button
        onClick={handleExportAll}
        disabled={selected.size === 0 || exporting}
        className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
      >
        {exporting ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Exporting {selected.size}...
          </>
        ) : (
          <>
            <Download className="w-4 h-4 mr-2" />
            Export {selected.size} Models
          </>
        )}
      </Button>
    </Card>
  )
}
