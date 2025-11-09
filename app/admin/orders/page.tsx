"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { getOrders, updateOrderStatus } from "@/lib/services/order-service"
import { ArrowLeft, ChevronRight, Clock, CheckCircle2, AlertCircle, DollarSign } from "lucide-react"
import Link from "next/link"

interface OrderItem {
  id: string
  orderId: string
  productId: string
  quantity: number
  unitPrice: number
  subtotal: number
}

interface Order {
  id: string
  orderNumber: string
  status: "pending" | "preparing" | "ready" | "completed" | "cancelled"
  totalAmount: number
  customerName?: string
  notes?: string
  createdAt: Date
  completedAt?: Date
  order_items?: OrderItem[]
}

const STATUS_COLORS: Record<Order["status"], string> = {
  pending: "bg-yellow-500/20 text-yellow-700 border-yellow-200",
  preparing: "bg-blue-500/20 text-blue-700 border-blue-200",
  ready: "bg-green-500/20 text-green-700 border-green-200",
  completed: "bg-gray-500/20 text-gray-700 border-gray-200",
  cancelled: "bg-red-500/20 text-red-700 border-red-200",
}

const STATUS_ICONS: Record<Order["status"], React.ReactNode> = {
  pending: <Clock className="h-4 w-4" />,
  preparing: <AlertCircle className="h-4 w-4" />,
  ready: <CheckCircle2 className="h-4 w-4" />,
  completed: <CheckCircle2 className="h-4 w-4" />,
  cancelled: <AlertCircle className="h-4 w-4" />,
}

const STATUS_ORDER = ["pending", "preparing", "ready", "completed", "cancelled"]

export default function OrdersDashboard() {
  const [orders, setOrders] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedStatus, setSelectedStatus] = useState<Order["status"] | "all">("all")
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)

  useEffect(() => {
    loadOrders()
  }, [])

  const loadOrders = async () => {
    try {
      const allOrders = await getOrders(100)
      setOrders(
        allOrders.map((o: any) => ({
          id: o.id,
          orderNumber: o.orderNumber,
          status: o.status,
          totalAmount: o.totalAmount,
          customerName: o.customerName,
          notes: o.notes,
          createdAt: new Date(o.createdAt),
          completedAt: o.completedAt ? new Date(o.completedAt) : undefined,
          order_items: o.order_items,
        })),
      )
    } catch (error) {
      console.error("Failed to load orders:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleStatusChange = async (orderId: string, newStatus: Order["status"]) => {
    try {
      await updateOrderStatus(orderId, newStatus)
      await loadOrders()
      setSelectedOrder(null)
      setIsDetailOpen(false)
    } catch (error) {
      console.error("Failed to update order status:", error)
    }
  }

  const filteredOrders = selectedStatus === "all" ? orders : orders.filter((o) => o.status === selectedStatus)

  // Calculate statistics
  const stats = {
    total: orders.length,
    pending: orders.filter((o) => o.status === "pending").length,
    preparing: orders.filter((o) => o.status === "preparing").length,
    ready: orders.filter((o) => o.status === "ready").length,
    completed: orders.filter((o) => o.status === "completed").length,
    revenue: orders.filter((o) => o.status === "completed").reduce((sum, o) => sum + o.totalAmount, 0),
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-muted-foreground">Loading orders...</p>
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
            <h1 className="text-xl font-bold">Order Management</h1>
          </div>
          <Button onClick={loadOrders} variant="outline">
            Refresh
          </Button>
        </div>
      </header>

      <div className="p-4 max-w-7xl mx-auto space-y-6">
        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <Card className="p-4 bg-card border-border">
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground uppercase font-semibold">Total Orders</p>
              <p className="text-2xl font-bold">{stats.total}</p>
            </div>
          </Card>

          <Card className="p-4 bg-yellow-500/10 border-yellow-200">
            <div className="space-y-2">
              <p className="text-xs text-yellow-700 uppercase font-semibold">Pending</p>
              <p className="text-2xl font-bold text-yellow-700">{stats.pending}</p>
            </div>
          </Card>

          <Card className="p-4 bg-blue-500/10 border-blue-200">
            <div className="space-y-2">
              <p className="text-xs text-blue-700 uppercase font-semibold">Preparing</p>
              <p className="text-2xl font-bold text-blue-700">{stats.preparing}</p>
            </div>
          </Card>

          <Card className="p-4 bg-green-500/10 border-green-200">
            <div className="space-y-2">
              <p className="text-xs text-green-700 uppercase font-semibold">Ready</p>
              <p className="text-2xl font-bold text-green-700">{stats.ready}</p>
            </div>
          </Card>

          <Card className="p-4 bg-card border-border">
            <div className="space-y-2">
              <div className="flex items-center gap-1">
                <DollarSign className="h-3 w-3 text-primary" />
                <p className="text-xs text-muted-foreground uppercase font-semibold">Revenue</p>
              </div>
              <p className="text-2xl font-bold">${stats.revenue.toFixed(2)}</p>
            </div>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          <Button
            variant={selectedStatus === "all" ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedStatus("all")}
          >
            All ({orders.length})
          </Button>
          {(["pending", "preparing", "ready", "completed", "cancelled"] as const).map((status) => {
            const count = orders.filter((o) => o.status === status).length
            return (
              <Button
                key={status}
                variant={selectedStatus === status ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedStatus(status)}
                className="capitalize"
              >
                {status} ({count})
              </Button>
            )
          })}
        </div>

        {/* Orders Table */}
        <Card className="overflow-hidden">
          {filteredOrders.length === 0 ? (
            <div className="flex items-center justify-center py-12 text-muted-foreground">
              <p>No orders in this status.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order #</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Time</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.map((order) => (
                  <TableRow key={order.id} className="cursor-pointer hover:bg-secondary/50">
                    <TableCell className="font-mono font-semibold">{order.orderNumber}</TableCell>
                    <TableCell>{order.customerName || "—"}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`${STATUS_COLORS[order.status]}`}>
                        {STATUS_ICONS[order.status]}
                        <span className="ml-1 capitalize">{order.status}</span>
                      </Badge>
                    </TableCell>
                    <TableCell className="font-semibold">${order.totalAmount.toFixed(2)}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(order.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSelectedOrder(order)
                          setIsDetailOpen(true)
                        }}
                        className="gap-1"
                      >
                        View
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </Card>
      </div>

      {/* Order Detail Modal */}
      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Order Details</DialogTitle>
          </DialogHeader>

          {selectedOrder && (
            <div className="space-y-4">
              {/* Order Header */}
              <div className="border-b pb-3">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-mono font-bold">{selectedOrder.orderNumber}</h3>
                  <Badge variant="outline" className={`${STATUS_COLORS[selectedOrder.status]}`}>
                    {STATUS_ICONS[selectedOrder.status]}
                    <span className="ml-1 capitalize">{selectedOrder.status}</span>
                  </Badge>
                </div>
                {selectedOrder.customerName && (
                  <p className="text-sm text-muted-foreground">Customer: {selectedOrder.customerName}</p>
                )}
                <p className="text-xs text-muted-foreground">{new Date(selectedOrder.createdAt).toLocaleString()}</p>
              </div>

              {/* Order Items */}
              {selectedOrder.order_items && selectedOrder.order_items.length > 0 && (
                <div className="space-y-2 border-b pb-3">
                  <h4 className="text-sm font-semibold">Items</h4>
                  <div className="space-y-1 text-sm">
                    {selectedOrder.order_items.map((item, idx) => (
                      <div key={idx} className="flex justify-between">
                        <span>
                          {item.quantity}x ${item.unitPrice.toFixed(2)}
                        </span>
                        <span className="font-semibold">${item.subtotal.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Notes */}
              {selectedOrder.notes && (
                <div className="border-b pb-3">
                  <p className="text-xs text-muted-foreground mb-1">Notes</p>
                  <p className="text-sm bg-secondary/50 p-2 rounded">{selectedOrder.notes}</p>
                </div>
              )}

              {/* Total */}
              <div className="flex justify-between font-bold text-base">
                <span>Total:</span>
                <span className="text-primary">${selectedOrder.totalAmount.toFixed(2)}</span>
              </div>

              {/* Status Actions */}
              <div className="space-y-2 pt-3 border-t">
                {selectedOrder.status !== "completed" && selectedOrder.status !== "cancelled" && (
                  <div className="space-y-2">
                    {selectedOrder.status !== "preparing" && (
                      <Button
                        onClick={() => handleStatusChange(selectedOrder.id, "preparing")}
                        className="w-full"
                        variant="outline"
                      >
                        Move to Preparing
                      </Button>
                    )}
                    {selectedOrder.status !== "ready" && (
                      <Button
                        onClick={() => handleStatusChange(selectedOrder.id, "ready")}
                        className="w-full"
                        variant="outline"
                      >
                        Mark as Ready
                      </Button>
                    )}
                    <Button onClick={() => handleStatusChange(selectedOrder.id, "completed")} className="w-full">
                      Complete Order
                    </Button>
                  </div>
                )}

                {selectedOrder.status !== "cancelled" && selectedOrder.status !== "completed" && (
                  <Button
                    onClick={() => handleStatusChange(selectedOrder.id, "cancelled")}
                    variant="destructive"
                    className="w-full"
                  >
                    Cancel Order
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </main>
  )
}
