"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Printer } from "lucide-react"

interface ReceiptItem {
  name: string
  quantity: number
  unitPrice: number
  subtotal: number
}

interface ReceiptPrinterProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  orderNumber: string
  items: ReceiptItem[]
  subtotal: number
  tax: number
  discount: number
  total: number
  paymentMethod: string
  customerName?: string
  notes?: string
}

export function ReceiptPrinter({
  isOpen,
  onOpenChange,
  orderNumber,
  items,
  subtotal,
  tax,
  discount,
  total,
  paymentMethod,
  customerName,
  notes,
}: ReceiptPrinterProps) {
  const handlePrint = () => {
    window.print()
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Order Confirmed</DialogTitle>
        </DialogHeader>

        <Card className="bg-secondary/50 p-4 font-mono text-sm">
          <div className="space-y-2 border-b border-border pb-2 mb-2">
            <div className="text-center font-bold">RESTAURANT POS</div>
            <div className="text-center text-xs text-muted-foreground">Order #{orderNumber}</div>
            <div className="text-center text-xs text-muted-foreground">{new Date().toLocaleString()}</div>
          </div>

          <div className="space-y-1 border-b border-border pb-2 mb-2 text-xs">
            {items.map((item, idx) => (
              <div key={idx}>
                <div className="flex justify-between">
                  <span className="truncate">{item.name}</span>
                  <span className="ml-2">${item.subtotal.toFixed(2)}</span>
                </div>
                <div className="text-muted-foreground text-xs">
                  {item.quantity} × ${item.unitPrice.toFixed(2)}
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-1 text-xs border-b border-border pb-2 mb-2">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Tax (10%):</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Discount:</span>
                <span>-${discount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-base">
              <span>Total:</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>

          <div className="space-y-1 text-xs mb-2">
            <div className="flex justify-between">
              <span>Payment:</span>
              <span className="capitalize">{paymentMethod}</span>
            </div>
            {customerName && (
              <div className="flex justify-between">
                <span>Customer:</span>
                <span>{customerName}</span>
              </div>
            )}
            {notes && (
              <div className="text-muted-foreground">
                <div className="mb-1">Notes:</div>
                <div className="break-words">{notes}</div>
              </div>
            )}
          </div>

          <div className="text-center text-xs text-muted-foreground border-t border-border pt-2">
            <div>Thank you for your order!</div>
          </div>
        </Card>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          <Button onClick={handlePrint} className="gap-2">
            <Printer className="h-4 w-4" />
            Print Receipt
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
