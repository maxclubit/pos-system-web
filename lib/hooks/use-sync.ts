"use client"

import { useEffect, useState, useCallback } from "react"
import { getSyncStatus, processSyncQueue } from "@/lib/services/sync-service"

export interface SyncState {
  isOnline: boolean
  pendingCount: number
  lastSyncedAt: Date | null
  isSyncing: boolean
}

export function useSync() {
  const [state, setState] = useState<SyncState>({
    isOnline: typeof window !== "undefined" ? navigator.onLine : true,
    pendingCount: 0,
    lastSyncedAt: null,
    isSyncing: false,
  })

  useEffect(() => {
    const updateStatus = async () => {
      const status = await getSyncStatus()
      setState((prev) => ({
        ...prev,
        isOnline: status.isOnline || navigator.onLine,
        pendingCount: status.pendingSyncCount || 0,
        lastSyncedAt: status.lastSyncedAt || null,
      }))
    }

    updateStatus()

    const handleOnline = () => {
      setState((prev) => ({ ...prev, isOnline: true }))
      updateStatus()
    }
    const handleOffline = () => setState((prev) => ({ ...prev, isOnline: false }))

    window.addEventListener("online", handleOnline)
    window.addEventListener("offline", handleOffline)

    const interval = setInterval(updateStatus, 5000)

    return () => {
      window.removeEventListener("online", handleOnline)
      window.removeEventListener("offline", handleOffline)
      clearInterval(interval)
    }
  }, [])

  const triggerSync = useCallback(async () => {
    setState((prev) => ({ ...prev, isSyncing: true }))
    try {
      await processSyncQueue()
      const status = await getSyncStatus()
      setState((prev) => ({
        ...prev,
        pendingCount: status.pendingSyncCount || 0,
        lastSyncedAt: new Date(),
        isSyncing: false,
      }))
    } catch (error) {
      console.error("Sync failed:", error)
      setState((prev) => ({ ...prev, isSyncing: false }))
    }
  }, [])

  return { ...state, triggerSync }
}
