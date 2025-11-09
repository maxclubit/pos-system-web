"use client"

import { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Trash2, Minus, Plus, ShoppingCart } from "lucide-react"
import { CheckoutDialog, type CheckoutData } from "./checkout-dialog"

interface CartItem {
  id: string
  name: string
  price: number
  quantity: number
  subtotal: number
}

interface CartPanelProps {
  items: CartItem[]
  onItemQuantityChange: (itemId: string, quantity: number) => void
  onItemRemove: (itemId: string) => void
  onCheckout: (customerName: string, notes: string, paymentMethod: string, discount: number) => void
  isProcessing?: boolean
}

export function CartPanel({
  items,
  onItemQuantityChange,
  onItemRemove,
  onCheckout,
  isProcessing = false,
}: CartPanelProps) {
  const [isCheckoutDialogOpen, setIsCheckoutDialogOpen] = useState(false)

  const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0)
  const tax = subtotal * 0.1 // 10% tax
  const total = subtotal + tax

  const handleCheckoutClick = useCallback(() => {
    if (items.length === 0) return
    setIsCheckoutDialogOpen(true)
  }, [items.length])

  const handleCheckoutConfirm = useCallback(
    (data: CheckoutData) => {
      onCheckout(data.customerName, data.notes, data.paymentMethod, data.discountAmount)
      setIsCheckoutDialogOpen(false)
    },
    [onCheckout],
  )

  return (
    <>
      <div className="flex flex-col gap-4 bg-card rounded-lg border border-border p-4">
        {/* Cart Header */}
        <div className="flex items-center gap-2">
          <ShoppingCart className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">Order</h2>
          {items.length > 0 && (
            <Badge variant="secondary" className="ml-auto">
              {items.length} items
            </Badge>
          )}
        </div>

        {/* Cart Items */}
        <div className="flex-1 space-y-2 max-h-80 overflow-y-auto">
          {items.length === 0 ? (
            <div className="flex items-center justify-center py-8 text-muted-foreground text-sm">
              Your cart is empty
            </div>
          ) : (
            items.map((item,ind) => (
              <Card key={ind} className="flex items-center gap-2 bg-secondary p-2">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{item.name}</p>
                  <p className="text-xs text-muted-foreground">
                    ${item.price.toFixed(2)} × {item.quantity}
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-6 w-6 p-0"
                    onClick={() => onItemQuantityChange(item.id, item.quantity - 1)}
                  >
                    <Minus className="h-3 w-3" />
                  </Button>
                  <span className="w-6 text-center text-xs font-semibold">{item.quantity}</span>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-6 w-6 p-0"
                    onClick={() => onItemQuantityChange(item.id, item.quantity + 1)}
                  >
                    <Plus className="h-3 w-3" />
                  </Button>
                </div>

                <div className="text-right">
                  <p className="text-sm font-semibold">${item.subtotal.toFixed(2)}</p>
                </div>

                <Button
                  size="sm"
                  variant="ghost"
                  className="h-6 w-6 p-0 text-destructive hover:bg-destructive/20"
                  onClick={() => onItemRemove(item.id)}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </Card>
            ))
          )}
        </div>

        {/* Divider */}
        {items.length > 0 && <div className="h-px bg-border" />}

        {/* Totals */}
        {items.length > 0 && (
          <div className="space-y-1 text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>Subtotal:</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>Tax (10%):</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between border-t border-border pt-1 font-semibold text-base">
              <span>Total:</span>
              <span className="text-primary">${total.toFixed(2)}</span>
            </div>
          </div>
        )}

        {/* Checkout Button */}
        <Button
          onClick={handleCheckoutClick}
          disabled={items.length === 0 || isProcessing}
          className="w-full h-10 text-base font-semibold"
        >
          {isProcessing ? "Processing..." : `Complete Order (${items.length})`}
        </Button>
      </div>

      {/* Checkout Dialog Modal */}
      <CheckoutDialog
        isOpen={isCheckoutDialogOpen}
        onOpenChange={setIsCheckoutDialogOpen}
        subtotal={subtotal}
        tax={tax}
        total={total}
        onConfirm={handleCheckoutConfirm}
        isProcessing={isProcessing}
      />
    </>
  )
}
