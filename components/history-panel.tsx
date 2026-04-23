"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight } from "lucide-react"

interface HistoryPanelProps {
  onSelectAsset: (asset: { url: string; name: string; prompt: string; id: string }) => void
}

export default function HistoryPanel({ onSelectAsset }: HistoryPanelProps) {
  const [history, setHistory] = useState<Array<{ url: string; name: string; prompt: string; id: string }>>([])
  const [scrollPosition, setScrollPosition] = useState(0)

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("modelforge-history") || "[]")
    setHistory(stored)
  }, [])

  const scroll = (direction: "left" | "right") => {
    const container = document.getElementById("history-scroll")
    if (container) {
      const scrollAmount = 300
      const newPosition =
        direction === "left" ? Math.max(0, scrollPosition - scrollAmount) : scrollPosition + scrollAmount

      container.scrollTo({
        left: newPosition,
        behavior: "smooth",
      })

      setScrollPosition(newPosition)
    }
  }

  if (history.length === 0) return null

  return (
    <div className="flex items-center gap-3 h-full">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => scroll("left")}
        className="text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="w-4 h-4" />
      </Button>

      <div
        id="history-scroll"
        className="flex-1 overflow-x-auto gap-2 flex scroll-smooth"
        style={{ scrollBehavior: "smooth" }}
      >
        {history.map((item) => (
          <button
            key={item.id}
            onClick={() => onSelectAsset(item)}
            className="flex-shrink-0 px-4 py-2 bg-muted hover:bg-accent/20 rounded-md text-sm text-muted-foreground hover:text-foreground transition-colors whitespace-nowrap"
            title={item.prompt}
          >
            {item.name}
          </button>
        ))}
      </div>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => scroll("right")}
        className="text-muted-foreground hover:text-foreground"
      >
        <ChevronRight className="w-4 h-4" />
      </Button>
    </div>
  )
}
