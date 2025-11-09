"use server"

import { orders, orderItems, syncQueue } from "@/lib/db/schema"
import { eq, sql } from "drizzle-orm"
import { db } from "../db"
// Ensure db is properly typed and initialized to include 'query.orders'

export async function createOrder(data: {
  customerName?: string
  notes?: string
  items: Array<{ productId: string; quantity: number; unitPrice: number }>
}) {
  try {
    const orderId = crypto.randomUUID()
    const orderNumber = `ORD-${Date.now()}`

    const totalAmount = data.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)

    // Create order
    db.insert(orders).values({
      id: orderId,
      orderNumber,
      totalAmount,
      customerName: data.customerName,
      notes: data.notes,
      createdAt: new Date(),
    })

    // Create order items
    data.items.forEach((item) => {
      const subtotal = item.unitPrice * item.quantity
      db.insert(orderItems).values({
        id: crypto.randomUUID(),
        orderId,
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        subtotal,
      })
    })

    // Add to sync queue
    db.insert(syncQueue).values({
      id: crypto.randomUUID(),
      entityType: "order",
      entityId: orderId,
      action: "create",
      data: JSON.stringify({ ...data, orderNumber, totalAmount }),
    })

    return { orderId, orderNumber, totalAmount }
  } catch (error) {
    console.error("[OrderService] Error creating order:", error)
    throw error
  }
}

export async function updateOrderStatus(
  orderId: string,
  status: "pending" | "preparing" | "ready" | "completed" | "cancelled",
) {
  try {

    const completedAt = status === "completed" ? new Date() : null

    db.update(orders).set({ status, completedAt }).where(eq(orders.id, orderId))

    // Add to sync queue
    db.insert(syncQueue).values({
      id: crypto.randomUUID(),
      entityType: "order",
      entityId: orderId,
      action: "update",
      data: JSON.stringify({ status, completedAt }),
    })
  } catch (error) {
    console.error("[OrderService] Error updating order status:", error)
    throw error
  }
}
export async function getOrders(limit = 50) {
  try {
    const result = await db.select()
      .from(orders)
      .limit(limit)
      .orderBy(sql`${orders.createdAt} DESC`);
    // If you need to include order_items, join them here as needed
    return result
  } catch (error) {
    console.error("[OrderService] Error fetching orders:", error)
    return []
  }
}


export async function getOrderById(orderId: string) {
  try {
    const result = await db
      .select()
      .from(orders)
      .where(eq(orders.id, orderId))
      .limit(1);

    // If you need to include order_items, join them here as needed
    return result[0] || null
  } catch (error) {
    console.error("[OrderService] Error fetching order:", error)
    return null
  }
}
