"use server"
import { products, syncQueue } from "@/lib/db/schema"
import { eq } from "drizzle-orm"
import { db } from "../db"

export async function getAllProducts() {
  try {
    const result = await db.select().from(products).where(eq(products.isActive, true))
    return result
  } catch (error) {
    console.error("[ProductService] Error fetching products:", error)
    return []
  }
}

export async function createProduct(data: {
  name: string
  description?: string
  price: number
  category: string
  image?: string
}) {
  try {
    const productId = crypto.randomUUID()

    db.insert(products).values({
      id: productId,
      ...data,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    // Add to sync queue
    db.insert(syncQueue).values({
      id: crypto.randomUUID(),
      entityType: "product",
      entityId: productId,
      action: "create",
      data: JSON.stringify(data),
    })

    return productId
  } catch (error) {
    console.error("[ProductService] Error creating product:", error)
    throw error
  }
}

export async function updateProduct(id: string, data: Partial<typeof products.$inferInsert>) {
  try {

    db.update(products)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(products.id, id))

    // Add to sync queue
    db.insert(syncQueue).values({
      id: crypto.randomUUID(),
      entityType: "product",
      entityId: id,
      action: "update",
      data: JSON.stringify(data),
    })
  } catch (error) {
    console.error("[ProductService] Error updating product:", error)
    throw error
  }
}
