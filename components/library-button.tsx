"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Library, X } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface LibraryButtonProps {
  onSelectAsset: (asset: { url: string; name: string; prompt: string; id: string }) => void
  itemCount: number
}

export default function LibraryButton({ onSelectAsset, itemCount }: LibraryButtonProps) {
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState<Array<{ url: string; name: string; prompt: string; id: string }>>([])
  const { toast } = useToast()

  const handleOpen = () => {
    const history = JSON.parse(localStorage.getItem("modelforge-history") || "[]")
    setItems(history)
    setOpen(true)
  }

  const handleSelect = (asset: any) => {
    onSelectAsset(asset)
    setOpen(false)
  }

  const handleDelete = (id: string) => {
    const history = JSON.parse(localStorage.getItem("modelforge-history") || "[]")
    const filtered = history.filter((item: any) => item.id !== id)
    localStorage.setItem("modelforge-history", JSON.stringify(filtered))
    setItems(filtered)
    toast({
      description: "Model deleted from history",
    })
  }

  const handleClearAll = () => {
    if (window.confirm("Clear all models from history?")) {
      localStorage.setItem("modelforge-history", "[]")
      setItems([])
      toast({
        description: "History cleared",
      })
    }
  }

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        onClick={handleOpen}
        className="text-foreground hover:bg-muted relative"
        title="View library"
      >
        <Library className="w-5 h-5" />
        {itemCount > 0 && (
          <span className="absolute top-1 right-1 w-5 h-5 bg-primary text-primary-foreground rounded-full text-xs flex items-center justify-center font-bold">
            {itemCount}
          </span>
        )}
      </Button>

      {/* Library Modal */}
      {open && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-card rounded-lg shadow-xl max-w-2xl w-full max-h-96 flex flex-col border border-border">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <h2 className="text-lg font-semibold text-foreground">Model Library</h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setOpen(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {items.length === 0 ? (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  <p>No models yet. Generate one to get started!</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 bg-muted rounded border border-border hover:bg-muted/80 cursor-pointer transition-colors flex items-start justify-between group"
                      onClick={() => handleSelect(item)}
                    >
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-foreground truncate">{item.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{item.prompt}</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleDelete(item.id)
                        }}
                        className="text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {items.length > 0 && (
              <div className="p-4 border-t border-border flex gap-2">
                <Button
                  variant="outline"
                  onClick={handleClearAll}
                  className="flex-1 text-destructive border-destructive/20 hover:bg-destructive/10 bg-transparent"
                >
                  Clear All
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}
