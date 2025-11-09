"use client"

import { useEffect, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Cloud, CloudOff, Loader2, Check } from "lucide-react"
import { getSyncStatus, processSyncQueue } from "@/lib/services/sync-service"

export function SyncIndicator() {
  const [isOnline, setIsOnline] = useState(true)
  const [pendingCount, setPendingCount] = useState(0)
  const [isSyncing, setIsSyncing] = useState(false)
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null)

  useEffect(() => {
    const updateStatus = async () => {
      const status = await getSyncStatus()
      setIsOnline(status.isOnline || navigator.onLine)
      setPendingCount(status.pendingSyncCount || 0)
      if (status.lastSyncedAt) {
        setLastSyncedAt(new Date(status.lastSyncedAt))
      }

      // Auto-sync if online with pending items
      if ((status.isOnline || navigator.onLine) && (status.pendingSyncCount ?? 0) > 0) {
        await autoSync()
      }
    }

    updateStatus()

    const handleOnline = () => {
      setIsOnline(true)
      updateStatus() // Trigger sync when coming online
    }
    const handleOffline = () => setIsOnline(false)

    window.addEventListener("online", handleOnline)
    window.addEventListener("offline", handleOffline)

    const interval = setInterval(updateStatus, 5000)

    return () => {
      window.removeEventListener("online", handleOnline)
      window.removeEventListener("offline", handleOffline)
      clearInterval(interval)
    }
  }, [])

  const autoSync = async () => {
    // Only auto-sync if not already syncing
    if (isSyncing) return

    setIsSyncing(true)
    try {
      await processSyncQueue()
      const status = await getSyncStatus()
      setPendingCount(status.pendingSyncCount || 0)
      setLastSyncedAt(new Date())
    } catch (error) {
      console.error("Auto-sync failed:", error)
    } finally {
      setIsSyncing(false)
    }
  }

  const handleManualSync = async () => {
    setIsSyncing(true)
    try {
      await processSyncQueue()
      const status = await getSyncStatus()
      setPendingCount(status.pendingSyncCount || 0)
      setLastSyncedAt(new Date())
    } catch (error) {
      console.error("Manual sync failed:", error)
    } finally {
      setIsSyncing(false)
    }
  }

  return (
    <div className="flex items-center gap-2">
      <Badge variant={isOnline ? "default" : "secondary"} className="gap-1">
        {isOnline ? (
          <>
            <Cloud className="h-3 w-3" />
            Online
          </>
        ) : (
          <>
            <CloudOff className="h-3 w-3" />
            Offline
          </>
        )}
      </Badge>

      {pendingCount > 0 && (
        <Badge variant="outline" className="gap-1">
          {pendingCount} pending
        </Badge>
      )}

      {isOnline && pendingCount > 0 && (
        <Button
          size="sm"
          variant="outline"
          onClick={handleManualSync}
          disabled={isSyncing}
          className="h-7 gap-1 bg-transparent"
        >
          {isSyncing ? (
            <>
              <Loader2 className="h-3 w-3 animate-spin" />
              Syncing...
            </>
          ) : (
            <>
              <Check className="h-3 w-3" />
              Sync
            </>
          )}
        </Button>
      )}

      {lastSyncedAt && <span className="text-xs text-muted-foreground">Last: {lastSyncedAt.toLocaleTimeString()}</span>}
    </div>
  )
}
