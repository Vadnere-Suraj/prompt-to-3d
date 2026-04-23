"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Trash2, Star, Search } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface LibraryItem {
  url: string
  name: string
  prompt: string
  id: string
  timestamp: number
  favorite?: boolean
}

interface LibraryViewProps {
  onSelectAsset: (asset: LibraryItem) => void
  onClose: () => void
}

type SortOption = "recent" | "alphabetical" | "favorites"
type FilterOption = "all" | "favorites"

export default function LibraryView({ onSelectAsset, onClose }: LibraryViewProps) {
  const [library, setLibrary] = useState<LibraryItem[]>([])
  const [favorites, setFavorites] = useState<Set<string>>(new Set())
  const [searchTerm, setSearchTerm] = useState("")
  const [sortBy, setSortBy] = useState<SortOption>("recent")
  const [filterBy, setFilterBy] = useState<FilterOption>("all")
  const { toast } = useToast()

  useEffect(() => {
    const stored = localStorage.getItem("modelforge-history")
    const favStored = localStorage.getItem("modelforge-favorites")

    if (stored) setLibrary(JSON.parse(stored))
    if (favStored) setFavorites(new Set(JSON.parse(favStored)))
  }, [])

  const toggleFavorite = (id: string) => {
    const newFavorites = new Set(favorites)
    if (newFavorites.has(id)) {
      newFavorites.delete(id)
    } else {
      newFavorites.add(id)
    }
    setFavorites(newFavorites)
    localStorage.setItem("modelforge-favorites", JSON.stringify(Array.from(newFavorites)))
  }

  const deleteItem = (id: string) => {
    const updated = library.filter((item) => item.id !== id)
    setLibrary(updated)
    localStorage.setItem("modelforge-history", JSON.stringify(updated))

    const newFavorites = new Set(favorites)
    newFavorites.delete(id)
    setFavorites(newFavorites)
    localStorage.setItem("modelforge-favorites", JSON.stringify(Array.from(newFavorites)))
  }

  // Filter
  const filtered = library.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.prompt.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filterBy === "all" || favorites.has(item.id)
    return matchesSearch && matchesFilter
  })

  // Sort
  filtered.sort((a, b) => {
    if (sortBy === "recent") return b.timestamp - a.timestamp
    if (sortBy === "alphabetical") return a.name.localeCompare(b.name)
    if (sortBy === "favorites") {
      const aFav = favorites.has(a.id) ? 1 : 0
      const bFav = favorites.has(b.id) ? 1 : 0
      if (bFav !== aFav) return bFav - aFav
      return b.timestamp - a.timestamp
    }
    return 0
  })

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 p-4 flex items-center justify-center">
      <Card className="w-full max-w-4xl max-h-[90vh] bg-card border-border overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-border space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold text-foreground">Asset Library</h2>
            <Button onClick={onClose} variant="ghost" className="text-foreground">
              ×
            </Button>
          </div>

          {/* Search and Filters */}
          <div className="space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by name or prompt..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 bg-input border-border text-foreground"
              />
            </div>

            <div className="flex gap-2 flex-wrap">
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant={sortBy === "recent" ? "default" : "outline"}
                  onClick={() => setSortBy("recent")}
                  className={sortBy === "recent" ? "bg-primary text-primary-foreground" : "border-border"}
                >
                  Recent
                </Button>
                <Button
                  size="sm"
                  variant={sortBy === "alphabetical" ? "default" : "outline"}
                  onClick={() => setSortBy("alphabetical")}
                  className={sortBy === "alphabetical" ? "bg-primary text-primary-foreground" : "border-border"}
                >
                  A-Z
                </Button>
                <Button
                  size="sm"
                  variant={sortBy === "favorites" ? "default" : "outline"}
                  onClick={() => setSortBy("favorites")}
                  className={sortBy === "favorites" ? "bg-primary text-primary-foreground" : "border-border"}
                >
                  Favorites
                </Button>
              </div>

              <div className="ml-auto">
                <Button
                  size="sm"
                  variant={filterBy === "favorites" ? "default" : "outline"}
                  onClick={() => setFilterBy(filterBy === "favorites" ? "all" : "favorites")}
                  className={filterBy === "favorites" ? "bg-accent text-accent-foreground" : "border-border"}
                >
                  <Star className="w-3 h-3 mr-1" />
                  Show Only Favorites
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Library Grid */}
        <div className="flex-1 overflow-y-auto p-6">
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <p className="text-sm">No models found. Try adjusting your search or filters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((item) => (
                <Card
                  key={item.id}
                  className={`p-4 cursor-pointer transition-all group ${
                    favorites.has(item.id)
                      ? "bg-accent/10 border-accent/50 ring-1 ring-accent/30"
                      : "bg-muted/50 border-border hover:border-primary/50"
                  }`}
                  onClick={() => {
                    onSelectAsset(item)
                    onClose()
                  }}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-foreground truncate">{item.name}</p>
                        <p className="text-xs text-muted-foreground truncate">
                          {new Date(item.timestamp).toLocaleDateString()}
                        </p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          toggleFavorite(item.id)
                        }}
                        className="text-muted-foreground hover:text-accent transition-colors flex-shrink-0"
                      >
                        <Star className="w-4 h-4" fill={favorites.has(item.id) ? "currentColor" : "none"} />
                      </button>
                    </div>

                    <p className="text-xs text-muted-foreground line-clamp-2">{item.prompt}</p>

                    <div className="flex gap-1 pt-2 border-t border-border/50">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={(e) => {
                          e.stopPropagation()
                          deleteItem(item.id)
                        }}
                        className="flex-1 h-7 text-xs text-destructive hover:text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="w-3 h-3 mr-1" />
                        Delete
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="border-t border-border bg-muted/50 px-6 py-3 text-xs text-muted-foreground flex justify-between">
          <span>Total: {library.length} models</span>
          <span>Showing: {filtered.length} models</span>
          <span>Favorites: {favorites.size}</span>
        </div>
      </Card>
    </div>
  )
}
