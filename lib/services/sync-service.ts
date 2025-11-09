"use server"

import { syncQueue, syncStatus, products, orders, orderItems } from "@/lib/db/schema"
import { eq } from "drizzle-orm"
import { db } from "../db"


export interface SyncItem {
  id: string
  entityType: string
  entityId: string
  action: string
  data: string
  retryCount: number
  createdAt: Date
}

export interface SyncStatusData {
  isOnline: boolean
  lastSyncedAt: Date | null
  pendingSyncCount: number
}

export async function getPendingSyncItems(): Promise<SyncItem[]> {
  try {
    const items = await db.select().from(syncQueue)
    return items as SyncItem[]
  } catch (error) {
    console.error("[SyncService] Error getting pending sync items:", error)
    return []
  }
}

export async function markSyncItemAsProcessed(syncItemId: string) {
  try {
    await db.delete(syncQueue).where(eq(syncQueue.id, syncItemId))
  } catch (error) {
    console.error("[SyncService] Error marking sync item as processed:", error)
  }
}

export async function incrementSyncRetry(syncItemId: string) {
  try {
    const [item] = await db.select().from(syncQueue).where(eq(syncQueue.id, syncItemId)).limit(1)

    if (item) {
      await db.update(syncQueue)
        .set({ retryCount: (item.retryCount || 0) + 1 })
        .where(eq(syncQueue.id, syncItemId))
    }
  } catch (error) {
    console.error("[SyncService] Error incrementing retry count:", error)
  }
}

export async function updateSyncStatus(data: {
  isOnline?: boolean
  lastSyncedAt?: Date
  pendingSyncCount?: number
}) {
  try {
    const [existing] = await db.select().from(syncStatus).limit(1)
    if (!existing) {
      await db.insert(syncStatus).values({
        id: "sync_status",
        isOnline: data.isOnline ?? false,
        lastSyncedAt: data.lastSyncedAt,
        pendingSyncCount: data.pendingSyncCount ?? 0,
      })
    } else {
      await db.update(syncStatus).set(data).where(eq(syncStatus.id, "sync_status"))
    }
  } catch (error) {
    console.error("[SyncService] Error updating sync status:", error)
  }
}

export async function getSyncStatus(): Promise<SyncStatusData> {
  try {
    const [status] = await db.select().from(syncStatus).limit(1)
    const pendingItems = await db.select().from(syncQueue)

    return {
      isOnline: status?.isOnline ?? false,
      lastSyncedAt: status?.lastSyncedAt ?? null,
      pendingSyncCount: pendingItems?.length ?? 0,
    }
  } catch (error) {
    console.error("[SyncService] Error getting sync status:", error)
    return { isOnline: false, pendingSyncCount: 0, lastSyncedAt: null }
  }
}

export async function resolveSyncConflict(
  entityType: string,
  entityId: string,
  localData: any,
  remoteData: any,
): Promise<any> {
  // Simple conflict resolution: use the most recent version
  const localTime = localData?.updatedAt ? new Date(localData.updatedAt).getTime() : 0
  const remoteTime = remoteData?.updatedAt ? new Date(remoteData.updatedAt).getTime() : 0

  return remoteTime > localTime ? remoteData : localData
}

export async function processSyncQueue(maxRetries = 3): Promise<number> {
  try {
    const items = await db.select().from(syncQueue)

    let processedCount = 0

    for (const item of items) {
      // Skip items that have exceeded max retries
      if ((item.retryCount ?? 0) >= maxRetries) {
        console.warn(`[SyncService] Max retries exceeded for sync item: ${item.id}`)
        continue
      }

      try {
        // Parse the data
        const data = JSON.parse(item.data)

        // Process based on entity type and action
        switch (`${item.entityType}:${item.action}`) {
          case "product:create":
          case "product:update":
            await db.insert(products)
              .values({
                id: item.entityId,
                ...data,
              })
              .onConflictDoUpdate({
                target: products.id,
                set: data,
              })
            break

          case "order:create":
          case "order:update":
            await db.insert(orders)
              .values({
                id: item.entityId,
                ...data,
              })
              .onConflictDoUpdate({
                target: orders.id,
                set: data,
              })
            break

          case "orderItem:create":
            await db.insert(orderItems)
              .values({
                id: item.entityId,
                ...data,
              })
              .onConflictDoUpdate({
                target: orderItems.id,
                set: data,
              })
            break
        }

        // Mark as processed
        await markSyncItemAsProcessed(item.id)
        processedCount++
      } catch (error) {
        console.error(`[SyncService] Error processing sync item ${item.id}:`, error)
        await incrementSyncRetry(item.id)
      }
    }

    // Update sync status
    await updateSyncStatus({
      lastSyncedAt: new Date(),
      pendingSyncCount: Math.max(0, items.length - processedCount),
    })

    return processedCount
  } catch (error) {
    console.error("[SyncService] Error processing sync queue:", error)
    return 0
  }
}

export async function syncWithCloud(data: any): Promise<boolean> {
  try {
    // This is a placeholder for actual cloud sync
    // In production, this would call your backend API
    console.log("[SyncService] Syncing with cloud:", data)
    return true
  } catch (error) {
    console.error("[SyncService] Error syncing with cloud:", error)
    return false
  }
}
