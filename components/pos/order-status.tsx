"use client"

import type React from "react"

import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Clock, CheckCircle2, AlertCircle } from "lucide-react"

interface Order {
  id: string
  orderNumber: string
  status: "pending" | "preparing" | "ready" | "completed" | "cancelled"
  totalAmount: number
  customerName?: string
  createdAt: Date
  completedAt?: Date
}

interface OrderStatusProps {
  orders: Order[]
  onStatusChange: (orderId: string, newStatus: Order["status"]) => void
}

const STATUS_COLORS: Record<Order["status"], string> = {
  pending: "bg-yellow-500/20 text-yellow-700",
  preparing: "bg-blue-500/20 text-blue-700",
  ready: "bg-green-500/20 text-green-700",
  completed: "bg-gray-500/20 text-gray-700",
  cancelled: "bg-red-500/20 text-red-700",
}

const STATUS_ICONS: Record<Order["status"], React.ReactNode> = {
  pending: <Clock className="h-4 w-4" />,
  preparing: <AlertCircle className="h-4 w-4" />,
  ready: <CheckCircle2 className="h-4 w-4" />,
  completed: <CheckCircle2 className="h-4 w-4" />,
  cancelled: <AlertCircle className="h-4 w-4" />,
}

export function OrderStatus({ orders, onStatusChange }: OrderStatusProps) {
  const pendingOrders = orders.filter((o) => o.status !== "completed" && o.status !== "cancelled")

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold">Active Orders</h3>

      {pendingOrders.length === 0 ? (
        <Card className="p-4 text-center text-muted-foreground text-sm">No active orders</Card>
      ) : (
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {pendingOrders.map((order) => (
            <Card key={order.id} className="p-3 bg-secondary">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm">{order.orderNumber}</span>
                    <Badge variant="secondary" className={`text-xs ${STATUS_COLORS[order.status]}`}>
                      {STATUS_ICONS[order.status]}
                      <span className="ml-1">{order.status}</span>
                    </Badge>
                  </div>
                  {order.customerName && <p className="text-xs text-muted-foreground">{order.customerName}</p>}
                  <p className="text-xs text-muted-foreground mt-1">${order.totalAmount.toFixed(2)}</p>
                </div>

                <div className="flex gap-1">
                  {order.status !== "ready" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onStatusChange(order.id, "ready")}
                      className="h-7 text-xs"
                    >
                      Ready
                    </Button>
                  )}
                  {order.status !== "completed" && (
                    <Button size="sm" onClick={() => onStatusChange(order.id, "completed")} className="h-7 text-xs">
                      Done
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
