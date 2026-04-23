"use client"

import { useState, Suspense, useEffect } from "react"
import { Button } from "@/components/ui/button"
import GenerationPanel from "@/components/generation-panel"
import ViewerPanel from "@/components/viewer-panel"
import HistoryPanel from "@/components/history-panel"
import LibraryButton from "@/components/library-button"
import { Cable as Cube, Menu, X, Github, Sparkles } from "lucide-react"

export default function Home() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [historyCount, setHistoryCount] = useState(0)
  const [generatedAsset, setGeneratedAsset] = useState<{
    url: string
    name: string
    prompt: string
    id: string
  } | null>(null)

  useEffect(() => {
    // Update history count
    const history = JSON.parse(localStorage.getItem("modelforge-history") || "[]")
    setHistoryCount(history.length)
  }, [])

  const handleAssetGenerated = (asset: any) => {
    setGeneratedAsset(asset)
    const history = JSON.parse(localStorage.getItem("modelforge-history") || "[]")
    setHistoryCount(history.length + 1)
  }

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Sidebar */}
      <div
        className={`${sidebarOpen ? "w-96" : "w-0"} border-r border-border transition-all duration-300 overflow-hidden flex flex-col bg-card`}
      >
        <div className="p-6 border-b border-border">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center shadow-lg">
              <Cube className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-bold text-lg text-foreground">ModelForge</h1>
              <p className="text-xs text-muted-foreground">AI 3D Generation</p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          <GenerationPanel onGenerated={handleAssetGenerated} />
        </div>

        <div className="border-t border-border p-4 space-y-2">
          <div className="text-xs text-muted-foreground space-y-1">
            <p>
              <strong>Export Formats:</strong>
            </p>
            <p>• GLB — Binary optimized</p>
            <p>• GLTF — JSON + assets</p>
            <p>• FBX — Game engines</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="h-16 border-b border-border bg-card flex items-center justify-between px-6 shadow-sm">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="text-foreground hover:bg-muted"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
            <div>
              <div className="text-sm font-medium text-foreground">
                {generatedAsset ? `Viewing: ${generatedAsset.name}` : "Ready to generate"}
              </div>
              <p className="text-xs text-muted-foreground">
                {generatedAsset
                  ? "Use the viewer controls to inspect and export"
                  : "Describe a 3D model to get started"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <LibraryButton onSelectAsset={setGeneratedAsset} itemCount={historyCount} />
            <Button
              variant="ghost"
              size="icon"
              asChild
              className="text-foreground hover:bg-muted"
              title="View source on GitHub"
            >
              <a href="#" target="_blank" rel="noopener noreferrer">
                <Github className="w-5 h-5" />
              </a>
            </Button>
          </div>
        </div>

        {/* Viewer Area */}
        <div className="flex-1 overflow-hidden">
          <Suspense
            fallback={
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-950">
                <div className="text-center space-y-3">
                  <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
                  <p className="text-muted-foreground">Loading viewer...</p>
                </div>
              </div>
            }
          >
            {generatedAsset ? (
              <ViewerPanel asset={generatedAsset} />
            ) : (
              <div className="w-full h-full flex items-center justify-center flex-col gap-4 bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-950">
                <div className="text-center space-y-4">
                  <Cube className="w-20 h-20 text-muted-foreground/50 mx-auto" />
                  <div>
                    <h2 className="text-2xl font-bold text-foreground mb-2">Welcome to ModelForge</h2>
                    <p className="text-muted-foreground max-w-md">
                      Generate production-ready 3D models from text prompts. Export to GLTF, GLB, or FBX for use in game
                      engines.
                    </p>
                  </div>
                  <div className="flex justify-center gap-2 pt-4">
                    <Button
                      onClick={() => setSidebarOpen(true)}
                      className="bg-primary text-primary-foreground hover:bg-primary/90"
                    >
                      <Sparkles className="w-4 h-4 mr-2" />
                      Start Creating
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </Suspense>
        </div>

        {/* Footer with History */}
        {historyCount > 0 && (
          <div className="h-32 border-t border-border bg-card overflow-x-auto p-4 shadow-lg">
            <HistoryPanel onSelectAsset={setGeneratedAsset} />
          </div>
        )}
      </div>
    </div>
  )
}
