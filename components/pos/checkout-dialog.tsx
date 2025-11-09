"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { DollarSign, CreditCard, Wallet } from "lucide-react"

interface CheckoutDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  subtotal: number
  tax: number
  total: number
  onConfirm: (data: CheckoutData) => void
  isProcessing?: boolean
}

export interface CheckoutData {
  customerName: string
  notes: string
  paymentMethod: "cash" | "card" | "other"
  discountAmount: number
}

export function CheckoutDialog({
  isOpen,
  onOpenChange,
  subtotal,
  tax,
  total,
  onConfirm,
  isProcessing = false,
}: CheckoutDialogProps) {
  const [customerName, setCustomerName] = useState("")
  const [notes, setNotes] = useState("")
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "card" | "other">("cash")
  const [discountAmount, setDiscountAmount] = useState("")
  const [discountPercent, setDiscountPercent] = useState("")

  const discount = discountAmount
    ? Number.parseFloat(discountAmount)
    : discountPercent
      ? (subtotal * Number.parseFloat(discountPercent)) / 100
      : 0
  const finalTotal = Math.max(0, subtotal + tax - discount)

  const handleConfirm = () => {
    onConfirm({
      customerName,
      notes,
      paymentMethod,
      discountAmount: discount,
    })
    // Reset form
    setCustomerName("")
    setNotes("")
    setPaymentMethod("cash")
    setDiscountAmount("")
    setDiscountPercent("")
  }

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      // Reset form when closing
      setCustomerName("")
      setNotes("")
      setPaymentMethod("cash")
      setDiscountAmount("")
      setDiscountPercent("")
    }
    onOpenChange(open)
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Complete Order</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Customer Info */}
          <div>
            <Label htmlFor="customer-name" className="text-sm font-medium">
              Customer Name (optional)
            </Label>
            <Input
              id="customer-name"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="John Doe"
            />
          </div>

          {/* Notes */}
          <div>
            <Label htmlFor="notes" className="text-sm font-medium">
              Order Notes (optional)
            </Label>
            <Input
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="No onions, extra sauce..."
            />
          </div>

          {/* Discount Section */}
          <Card className="bg-secondary/50 p-3">
            <Label className="text-sm font-medium mb-2 block">Discount (optional)</Label>
            <div className="space-y-2">
              <Input
                type="number"
                step="0.01"
                value={discountAmount}
                onChange={(e) => {
                  setDiscountAmount(e.target.value)
                  setDiscountPercent("")
                }}
                placeholder="Amount ($)"
              />
              <div className="text-xs text-muted-foreground text-center">or</div>
              <Input
                type="number"
                step="0.1"
                value={discountPercent}
                onChange={(e) => {
                  setDiscountPercent(e.target.value)
                  setDiscountAmount("")
                }}
                placeholder="Percent (%)"
              />
            </div>
          </Card>

          {/* Payment Method */}
          <Card className="bg-secondary/50 p-3">
            <Label className="text-sm font-medium mb-2 block">Payment Method</Label>
            <RadioGroup value={paymentMethod} onValueChange={(val) => setPaymentMethod(val as any)}>
              <div className="flex items-center space-x-2 p-2 rounded hover:bg-secondary">
                <RadioGroupItem value="cash" id="cash" />
                <Label htmlFor="cash" className="flex items-center gap-2 cursor-pointer flex-1">
                  <DollarSign className="h-4 w-4" />
                  <span className="text-sm">Cash</span>
                </Label>
              </div>
              <div className="flex items-center space-x-2 p-2 rounded hover:bg-secondary">
                <RadioGroupItem value="card" id="card" />
                <Label htmlFor="card" className="flex items-center gap-2 cursor-pointer flex-1">
                  <CreditCard className="h-4 w-4" />
                  <span className="text-sm">Card</span>
                </Label>
              </div>
              <div className="flex items-center space-x-2 p-2 rounded hover:bg-secondary">
                <RadioGroupItem value="other" id="other" />
                <Label htmlFor="other" className="flex items-center gap-2 cursor-pointer flex-1">
                  <Wallet className="h-4 w-4" />
                  <span className="text-sm">Other</span>
                </Label>
              </div>
            </RadioGroup>
          </Card>

          {/* Order Summary */}
          <Card className="bg-card border-primary/20 p-3">
            <div className="space-y-1 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal:</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Tax:</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount:</span>
                  <span>-${discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-border pt-1 font-semibold text-base">
                <span>Total:</span>
                <span className="text-primary">${finalTotal.toFixed(2)}</span>
              </div>
            </div>
          </Card>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleConfirm} disabled={isProcessing} className="gap-2">
            {isProcessing ? "Processing..." : "Confirm Payment"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
