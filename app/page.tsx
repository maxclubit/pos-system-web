"use client"

import { useEffect, useState, useCallback } from "react"
import { MenuGrid } from "@/components/pos/menu-grid"
import { CartPanel } from "@/components/pos/cart-panel"
import { OrderStatus } from "@/components/pos/order-status"
import { SyncIndicator } from "@/components/sync/sync-indicator"
import { getAllProducts, createProduct } from "@/lib/services/product-service"
import { createOrder, getOrders, updateOrderStatus } from "@/lib/services/order-service"
import { Card } from "@/components/ui/card"
import { ChefHat } from "lucide-react"
import { MenuManagementLink } from "@/components/pos/menu-management-link"
import { OrderDashboardLink } from "@/components/pos/order-dashboard-link"
import { AdminSettingsLink } from "@/components/pos/admin-settings-link"

interface MenuItem {
  id: string
  name: string
  price: number
  category: string
  image?: string
  description?: string
}

interface CartItem extends MenuItem {
  quantity: number
  subtotal: number
}

interface Order {
  id: string
  orderNumber: string
  status: "pending" | "preparing" | "ready" | "completed" | "cancelled"
  totalAmount: number
  customerName?: string
  createdAt: Date
  completedAt?: Date
}

export default function POSPage() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([])
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isCheckingOut, setIsCheckingOut] = useState(false)

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      try {
        // Load products
        const products = await getAllProducts()
        if (products.length === 0) {
          // Seed default products
          const defaultProducts = [
            {
              name: "Margherita Pizza",
              description: "Classic tomato, mozzarella & basil",
              price: 12.99,
              category: "Pizza",
            },
            {
              name: "Pepperoni Pizza",
              description: "Tomato, mozzarella & pepperoni",
              price: 14.99,
              category: "Pizza",
            },
            {
              name: "Caesar Salad",
              description: "Romaine, croutons & parmesan",
              price: 8.99,
              category: "Salads",
            },
            {
              name: "Cheeseburger",
              description: "Classic burger with cheese",
              price: 10.99,
              category: "Burgers",
            },
            {
              name: "Chicken Sandwich",
              description: "Grilled chicken breast",
              price: 9.99,
              category: "Sandwiches",
            },
            {
              name: "Coca-Cola",
              description: "Cold soft drink",
              price: 2.99,
              category: "Beverages",
            },
          ]

          for (const product of defaultProducts) {
            await createProduct(product)
          }

          setMenuItems(defaultProducts)
        } else {
          setMenuItems(products as MenuItem[])
        }

        // Load orders
        const loadedOrders = await getOrders()
        setOrders(
          loadedOrders.map((o: any) => ({
            id: o.id,
            orderNumber: o.orderNumber,
            status: o.status,
            totalAmount: o.totalAmount,
            customerName: o.customerName,
            createdAt: new Date(o.createdAt),
            completedAt: o.completedAt ? new Date(o.completedAt) : undefined,
          })),
        )
      } catch (error) {
        console.error("Failed to initialize data:", error)
      } finally {
        setIsLoading(false)
      }
    }

    initializeData()
  }, [])

  const categories = Array.from(new Set(menuItems.map((item) => item.category))).sort()

  const handleItemSelect = useCallback((item: MenuItem, quantity: number) => {
    if (quantity <= 0) return

    setCartItems((prev) => {
      const existing = prev.find((ci) => ci.id === item.id)
      if (existing) {
        return prev.map((ci) =>
          ci.id === item.id
            ? {
                ...ci,
                quantity: ci.quantity + quantity,
                subtotal: (ci.quantity + quantity) * item.price,
              }
            : ci,
        )
      }
      return [
        ...prev,
        {
          ...item,
          quantity,
          subtotal: quantity * item.price,
        },
      ]
    })
  }, [])

  const handleCartQuantityChange = useCallback((itemId: string, quantity: number) => {
    if (quantity <= 0) {
      handleCartItemRemove(itemId)
    } else {
      setCartItems((prev) =>
        prev.map((item) =>
          item.id === itemId
            ? {
                ...item,
                quantity,
                subtotal: quantity * item.price,
              }
            : item,
        ),
      )
    }
  }, [])

  const handleCartItemRemove = useCallback((itemId: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== itemId))
  }, [])

  const handleCheckout = useCallback(
    async (customerName: string, notes: string, paymentMethod: string, discount: number) => {
      setIsCheckingOut(true)
      try {
        const totalAmount = cartItems.reduce((sum, item) => sum + item.subtotal, 0) * 1.1 - discount

        await createOrder({
          customerName: customerName || undefined,
          notes: notes ? `${notes} [Payment: ${paymentMethod}]` : `[Payment: ${paymentMethod}]`,
          items: cartItems.map((item) => ({
            productId: item.id,
            quantity: item.quantity,
            unitPrice: item.price,
          })),
        })

        // Reload orders
        const loadedOrders = await getOrders()
        setOrders(
          loadedOrders.map((o: any) => ({
            id: o.id,
            orderNumber: o.orderNumber,
            status: o.status,
            totalAmount: o.totalAmount,
            customerName: o.customerName,
            createdAt: new Date(o.createdAt),
            completedAt: o.completedAt ? new Date(o.completedAt) : undefined,
          })),
        )

        setCartItems([])
      } catch (error) {
        console.error("Checkout failed:", error)
      } finally {
        setIsCheckingOut(false)
      }
    },
    [cartItems],
  )

  const handleStatusChange = useCallback(async (orderId: string, newStatus: Order["status"]) => {
    await updateOrderStatus(orderId, newStatus)

    setOrders((prev) => prev.map((order) => (order.id === orderId ? { ...order, status: newStatus } : order)))
  }, [])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-center">
          <ChefHat className="h-12 w-12 mx-auto text-primary mb-4 animate-pulse" />
          <p className="text-muted-foreground">Loading POS System...</p>
        </div>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-50">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <ChefHat className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-bold">Restaurant POS</h1>
          </div>
          <div className="flex items-center gap-2">
            <AdminSettingsLink />
            <OrderDashboardLink />
            <MenuManagementLink />
            <SyncIndicator />
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 p-4">
        {/* Main POS Area */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="p-4 bg-card">
            <MenuGrid items={menuItems} onItemSelect={handleItemSelect} categories={["all", ...categories]} />
          </Card>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-4">
          {/* Cart Panel */}
          <CartPanel
            items={cartItems}
            onItemQuantityChange={handleCartQuantityChange}
            onItemRemove={handleCartItemRemove}
            onCheckout={handleCheckout}
            isProcessing={isCheckingOut}
          />

          {/* Order Status */}
          <OrderStatus orders={orders} onStatusChange={handleStatusChange} />
        </div>
      </div>
    </main>
  )
}
