"use client"

import { useCallback, useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ShoppingCart } from "lucide-react"

interface MenuItem {
  id: string
  name: string
  price: number
  category: string
  image?: string
  description?: string
}

interface MenuGridProps {
  items: MenuItem[]
  onItemSelect: (item: MenuItem, quantity: number) => void
  categories: string[]
}

export function MenuGrid({ items, onItemSelect, categories }: MenuGridProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>(categories[0] || "all")
  const [quantities, setQuantities] = useState<Record<string, number>>({})

  const filteredItems = useMemo(() => {
    if (selectedCategory === "all") return items
    return items.filter((item) => item.category === selectedCategory)
  }, [items, selectedCategory])

  const handleQuantityChange = useCallback((itemId: string, quantity: number) => {
    setQuantities((prev) => ({
      ...prev,
      [itemId]: Math.max(0, quantity),
    }))
  }, [])

  const handleAddToCart = useCallback(
    (item: MenuItem) => {
      const quantity = quantities[item.id] || 1
      onItemSelect(item, quantity)
      setQuantities((prev) => ({
        ...prev,
        [item.id]: 0,
      }))
    },
    [quantities, onItemSelect],
  )

  return (
    <div className="flex flex-col gap-4">
      {/* Category Filter */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        <Button
          variant={selectedCategory === "all" ? "default" : "outline"}
          size="sm"
          onClick={() => setSelectedCategory("all")}
          className="shrink-0"
        >
          All Items
        </Button>
        {categories.map((category) => (
          <Button
            key={category}
            variant={selectedCategory === category ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedCategory(category)}
            className="shrink-0"
          >
            {category}
          </Button>
        ))}
      </div>

      {/* Menu Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {filteredItems.map((item, ind) => (
          <Card key={ind} className="flex flex-col overflow-hidden bg-card hover:border-primary transition-colors">
            {/* Item Image */}
            {item.image && (
              <div className="aspect-square overflow-hidden bg-muted">
                <img src={item.image || "/placeholder.svg"} alt={item.name} className="h-full w-full object-cover" />
              </div>
            )}
            <div className="flex flex-1 flex-col justify-between gap-2 p-2">
              {/* Item Info */}
              <div>
                <h3 className="text-xs font-semibold sm:text-sm line-clamp-2">{item.name}</h3>
                {item.description && <p className="text-xs text-muted-foreground line-clamp-1">{item.description}</p>}
              </div>

              {/* Price & Quantity */}
              <div className="flex flex-col gap-2">
                <Badge variant="secondary" className="w-fit">
                  ${item.price.toFixed(2)}
                </Badge>
                <div className="flex items-center gap-1">
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-6 w-6 p-0 bg-transparent"
                    onClick={() => handleQuantityChange(item.id, (quantities[item.id] || 0) - 1)}
                  >
                    −
                  </Button>
                  <span className="w-6 text-center text-xs font-semibold">{quantities[item.id] || 0}</span>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-6 w-6 p-0 bg-transparent"
                    onClick={() => handleQuantityChange(item.id, (quantities[item.id] || 0) + 1)}
                  >
                    +
                  </Button>
                </div>
                <Button
                  size="sm"
                  onClick={() => handleAddToCart(item)}
                  disabled={(quantities[item.id] || 0) === 0}
                  className="h-7 w-full gap-1"
                >
                  <ShoppingCart className="h-3 w-3" />
                  <span className="text-xs">Add</span>
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {filteredItems.length === 0 && (
        <div className="flex items-center justify-center py-8 text-muted-foreground">No items in this category</div>
      )}
    </div>
  )
}
