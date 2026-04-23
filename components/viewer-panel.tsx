"use client"

import { Suspense, useState, useEffect, useRef } from "react"
import dynamic from "next/dynamic"
import { Button } from "@/components/ui/button"
import { Download, Copy, Maximize, Minimize } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Slider } from "@/components/ui/slider"

const Scene = dynamic(() => import("@/components/scene"), { ssr: false })

interface ViewerPanelProps {
  asset: {
    url: string
    name: string
    prompt: string
    id: string
  }
}

export default function ViewerPanel({ asset }: ViewerPanelProps) {
  const [copied, setCopied] = useState(false)
  const [downloading, setDownloading] = useState<string | null>(null)
  const [radius, setRadius] = useState<number>(3)
  const [radiusVersion, setRadiusVersion] = useState<number>(0)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const viewportRef = useRef<HTMLDivElement>(null)
  const { toast } = useToast()

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement)
    }
    document.addEventListener('fullscreenchange', handleFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange)
  }, [])

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      viewportRef.current?.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`)
      })
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen()
      }
    }
  }

  useEffect(() => {
    const v = Number(localStorage.getItem("modelforge-default-radius") || "")
    if (Number.isFinite(v) && v > 0) setRadius(v)
  }, [])

  useEffect(() => {
    localStorage.setItem("modelforge-default-radius", String(radius))
    setRadiusVersion((x) => x + 1)
  }, [radius])

  const handleDownload = async (format: "gltf" | "glb" | "fbx") => {
    setDownloading(format)
    try {
      const response = await fetch("/api/export-model", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          modelUrl: asset.url,
          format: format,
          filename: `${asset.name}.${format === "fbx" ? "fbx" : format === "glb" ? "glb" : "gltf"}`,
        }),
      })

      if (!response.ok) throw new Error("Download failed")

      const data = await response.json()

      // Trigger download
      const link = document.createElement("a")
      link.href = data.downloadUrl
      link.download = data.filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      toast({
        title: "Download Started",
        description: `Downloading ${format.toUpperCase()} format...`,
      })
    } catch (error) {
      toast({
        title: "Download Failed",
        description: `Could not download ${format} format`,
        variant: "destructive",
      })
    } finally {
      setDownloading(null)
    }
  }

  const copyPrompt = () => {
    navigator.clipboard.writeText(asset.prompt)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="w-full h-full flex flex-col bg-slate-900">
      {/* Viewer */}
      <div ref={viewportRef} className="flex-1 overflow-hidden relative bg-slate-900">
        <Button
          variant="secondary"
          size="icon"
          onClick={toggleFullscreen}
          className="absolute top-4 left-4 z-10 bg-black/50 hover:bg-black/70 text-white border border-white/20 backdrop-blur-sm"
          title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
        >
          {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
        </Button>
        <Suspense
          fallback={
            <div className="w-full h-full flex items-center justify-center bg-slate-950">
              <div className="text-center">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500 mb-3" />
                <p className="text-slate-300">Loading 3D model...</p>
              </div>
            </div>
          }
        >
          <Scene modelUrl={asset.url} radiusVersion={radiusVersion} />
        </Suspense>
      </div>

      {/* Bottom Controls */}
      <div className="border-t border-slate-700 bg-slate-800/80 backdrop-blur p-4 space-y-4">
        <div className="space-y-2">
          <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">Original Prompt</p>
          <div className="flex gap-2 items-center">
            <div className="flex-1 bg-slate-700/50 rounded px-3 py-2.5 text-sm text-slate-200 truncate font-mono border border-slate-600">
              {asset.prompt}
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={copyPrompt}
              className="border-slate-600 text-slate-300 hover:bg-slate-700 bg-transparent"
            >
              <Copy className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">Model Size</p>
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <Slider value={[radius]} min={1} max={10} step={0.25} onValueChange={(v) => setRadius(v[0])} />
            </div>
            <div className="w-12 text-right text-sm text-slate-300 tabular-nums">{radius.toFixed(2)}</div>
          </div>
        </div>

        {/* Download Formats */}
        <div className="space-y-2">
          <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">Export Format</p>
          <div className="grid grid-cols-3 gap-2">
            <Button
              onClick={() => handleDownload("glb")}
              disabled={downloading !== null}
              className="bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50"
              size="sm"
            >
              {downloading === "glb" ? (
                <>
                  <div className="w-3 h-3 mr-2 border-b-2 border-white rounded-full animate-spin" />
                  GLB
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 mr-1.5" />
                  GLB
                </>
              )}
            </Button>
            <Button
              onClick={() => handleDownload("gltf")}
              disabled={downloading !== null}
              variant="outline"
              className="border-slate-600 text-slate-300 hover:bg-slate-700 disabled:opacity-50"
              size="sm"
            >
              {downloading === "gltf" ? (
                <>
                  <div className="w-3 h-3 mr-2 border-b-2 border-slate-300 rounded-full animate-spin" />
                  GLTF
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 mr-1.5" />
                  GLTF
                </>
              )}
            </Button>
            <Button
              onClick={() => handleDownload("fbx")}
              disabled={downloading !== null}
              variant="outline"
              className="border-slate-600 text-slate-300 hover:bg-slate-700 disabled:opacity-50"
              size="sm"
            >
              {downloading === "fbx" ? (
                <>
                  <div className="w-3 h-3 mr-2 border-b-2 border-slate-300 rounded-full animate-spin" />
                  FBX
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 mr-1.5" />
                  FBX
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Format Info */}
        <div className="text-xs text-slate-400 space-y-1 pt-2 border-t border-slate-700">
          <p>
            <strong>GLB:</strong> Binary GLTF, optimized, includes textures
          </p>
          <p>
            <strong>GLTF:</strong> JSON format, separates mesh and assets
          </p>
          <p>
            <strong>FBX:</strong> Compatible with Unity, Unreal Engine
          </p>
        </div>
      </div>
    </div>
  )
}
