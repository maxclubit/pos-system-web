"use client"

import { useEffect, useState } from "react"

export interface DbState {
  isInitialized: boolean
  isOnline: boolean
  pendingSyncCount: number
  lastSyncedAt: Date | null
}

export function useLocalDb() {
  const [state, setState] = useState<DbState>({
    isInitialized: false,
    isOnline: navigator.onLine,
    pendingSyncCount: 0,
    lastSyncedAt: null,
  })

  useEffect(() => {
    const handleOnline = () => setState((prev) => ({ ...prev, isOnline: true }))
    const handleOffline = () => setState((prev) => ({ ...prev, isOnline: false }))

    window.addEventListener("online", handleOnline)
    window.addEventListener("offline", handleOffline)

    return () => {
      window.removeEventListener("online", handleOnline)
      window.removeEventListener("offline", handleOffline)
    }
  }, [])

  return state
}
