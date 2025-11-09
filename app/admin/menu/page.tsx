"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Plus, Edit2, Trash2, ArrowLeft } from "lucide-react"
import { getAllProducts, createProduct, updateProduct } from "@/lib/services/product-service"
import Link from "next/link"

interface MenuItem {
  id: string
  name: string
  price: number
  category: string
  image?: string
  description?: string
  isActive?: boolean
}

interface FormData {
  name: string
  price: string
  category: string
  description: string
  image: string
}

const CATEGORIES = ["Pizza", "Burgers", "Sandwiches", "Salads", "Beverages", "Desserts", "Appetizers"]

export default function MenuManagementPage() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState<FormData>({
    name: "",
    price: "",
    category: CATEGORIES[0],
    description: "",
    image: "",
  })

  useEffect(() => {
    loadMenuItems()
  }, [])

  const loadMenuItems = async () => {
    try {
      const products = await getAllProducts()
      setMenuItems(products as MenuItem[])
    } catch (error) {
      console.error("Failed to load menu items:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleOpenDialog = (item?: MenuItem) => {
    if (item) {
      setEditingId(item.id)
      setFormData({
        name: item.name,
        price: item.price.toString(),
        category: item.category,
        description: item.description || "",
        image: item.image || "",
      })
    } else {
      setEditingId(null)
      setFormData({
        name: "",
        price: "",
        category: CATEGORIES[0],
        description: "",
        image: "",
      })
    }
    setIsDialogOpen(true)
  }

  const handleCloseDialog = () => {
    setIsDialogOpen(false)
    setEditingId(null)
  }

  const handleSubmit = async () => {
    if (!formData.name || !formData.price || !formData.category) {
      alert("Please fill in all required fields")
      return
    }

    try {
      const price = Number.parseFloat(formData.price)
      if (isNaN(price) || price < 0) {
        alert("Please enter a valid price")
        return
      }

      if (editingId) {
        await updateProduct(editingId, {
          name: formData.name,
          price,
          category: formData.category,
          description: formData.description,
          image: formData.image,
        })
      } else {
        await createProduct({
          name: formData.name,
          price,
          category: formData.category,
          description: formData.description,
          image: formData.image,
        })
      }

      await loadMenuItems()
      handleCloseDialog()
    } catch (error) {
      console.error("Failed to save menu item:", error)
      alert("Failed to save menu item")
    }
  }

  const handleFormChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-muted-foreground">Loading menu...</p>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-50">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <Link href="/">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <h1 className="text-xl font-bold">Menu Management</h1>
          </div>
          <Button onClick={() => handleOpenDialog()} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Item
          </Button>
        </div>
      </header>

      {/* Content */}
      <div className="p-4 max-w-6xl mx-auto">
        <Card className="overflow-hidden">
          {menuItems.length === 0 ? (
            <div className="flex items-center justify-center py-12 text-muted-foreground">
              <p>No menu items yet. Click "Add Item" to get started.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {menuItems.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-semibold">{item.name}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{item.category}</Badge>
                    </TableCell>
                    <TableCell>${item.price.toFixed(2)}</TableCell>
                    <TableCell className="max-w-xs truncate text-sm text-muted-foreground">
                      {item.description}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="sm" onClick={() => handleOpenDialog(item)} className="gap-1">
                          <Edit2 className="h-4 w-4" />
                          Edit
                        </Button>
                        <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive gap-1">
                          <Trash2 className="h-4 w-4" />
                          Delete
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </Card>
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Menu Item" : "Add New Menu Item"}</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {/* Item Name */}
            <div>
              <label className="text-sm font-medium">Item Name *</label>
              <Input
                value={formData.name}
                onChange={(e) => handleFormChange("name", e.target.value)}
                placeholder="e.g., Margherita Pizza"
              />
            </div>

            {/* Price */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Price *</label>
                <Input
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => handleFormChange("price", e.target.value)}
                  placeholder="0.00"
                />
              </div>

              {/* Category */}
              <div>
                <label className="text-sm font-medium">Category *</label>
                <select
                  value={formData.category}
                  onChange={(e) => handleFormChange("category", e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-input bg-background text-sm"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="text-sm font-medium">Description</label>
              <Textarea
                value={formData.description}
                onChange={(e) => handleFormChange("description", e.target.value)}
                placeholder="Describe the item..."
                rows={3}
              />
            </div>

            {/* Image URL */}
            <div>
              <label className="text-sm font-medium">Image URL</label>
              <Input
                value={formData.image}
                onChange={(e) => handleFormChange("image", e.target.value)}
                placeholder="https://example.com/image.jpg"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={handleCloseDialog}>
              Cancel
            </Button>
            <Button onClick={handleSubmit}>{editingId ? "Update" : "Create"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  )
}
