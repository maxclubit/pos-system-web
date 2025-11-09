"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { getSyncStatus, getPendingSyncItems, processSyncQueue } from "@/lib/services/sync-service"
import { getAllProducts } from "@/lib/services/product-service"
import { getOrders } from "@/lib/services/order-service"
import {
  ArrowLeft,
  Database,
  Package,
  ShoppingCart,
  RefreshCw,
  AlertCircle,
  Loader2,
  Download,
  Trash2,
} from "lucide-react"
import Link from "next/link"

interface SyncItem {
  id: string
  entityType: string
  entityId: string
  action: string
  retryCount: number
  createdAt: Date
}

interface SystemStats {
  products: number
  orders: number
  pendingSyncItems: number
  totalSyncRetries: number
  lastSyncTime: Date | null
  isOnline: boolean
  dbSize: string
}

export default function AdminSettingsPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [stats, setStats] = useState<SystemStats>({
    products: 0,
    orders: 0,
    pendingSyncItems: 0,
    totalSyncRetries: 0,
    lastSyncTime: null,
    isOnline: navigator.onLine,
    dbSize: "0 MB",
  })
  const [isSyncing, setIsSyncing] = useState(false)
  const [syncItems, setSyncItems] = useState<SyncItem[]>([])
  const [isExportDialogOpen, setIsExportDialogOpen] = useState(false)
  const [exportFormat, setExportFormat] = useState<"json" | "csv">("json")
  const [autoSyncEnabled, setAutoSyncEnabled] = useState(true)
  const [syncIntervalMinutes, setSyncIntervalMinutes] = useState(5)

  // Load stats on mount
  useEffect(() => {
    loadStats()
  }, [])

  // Auto-sync interval
  useEffect(() => {
    if (!autoSyncEnabled) return

    const interval = setInterval(
      async () => {
        if (navigator.onLine && stats.pendingSyncItems > 0) {
          await handleSync()
        }
      },
      syncIntervalMinutes * 60 * 1000,
    )

    return () => clearInterval(interval)
  }, [autoSyncEnabled, syncIntervalMinutes, stats.pendingSyncItems])

  const loadStats = async () => {
    try {
      setIsLoading(true)
      const syncStatus = await getSyncStatus()
      const products = await getAllProducts()
      const orders = await getOrders(100)
      const pendingItems = await getPendingSyncItems()

      const totalRetries = pendingItems.reduce((sum, item) => sum + (item.retryCount || 0), 0)

      setSyncItems(pendingItems as SyncItem[])
      setStats({
        products: products.length,
        orders: orders.length,
        pendingSyncItems: syncStatus.pendingSyncCount || 0,
        totalSyncRetries: totalRetries,
        lastSyncTime: syncStatus.lastSyncedAt,
        isOnline: syncStatus.isOnline || navigator.onLine,
        dbSize: "5 MB", // Placeholder - would calculate real size in production
      })
    } catch (error) {
      console.error("Failed to load stats:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSync = async () => {
    setIsSyncing(true)
    try {
      await processSyncQueue()
      await loadStats()
    } catch (error) {
      console.error("Sync failed:", error)
    } finally {
      setIsSyncing(false)
    }
  }

  const handleClearSyncQueue = async () => {
    if (!confirm("Are you sure? This will delete all pending sync items.")) return
    // In production, would call API to clear queue
    setSyncItems([])
    setStats((prev) => ({ ...prev, pendingSyncItems: 0 }))
  }

  const handleExport = async () => {
    try {
      const products = await getAllProducts()
      const orders = await getOrders(100)

      const data = {
        exportedAt: new Date().toISOString(),
        products,
        orders,
      }

      let content = ""
      let filename = ""

      if (exportFormat === "json") {
        content = JSON.stringify(data, null, 2)
        filename = `pos-export-${Date.now()}.json`
      } else {
        // CSV export
        const csvRows = [
          "Type,ID,Data",
          ...products.map((p: any) => `Product,${p.id},"${JSON.stringify(p).replace(/"/g, '""')}"`),
          ...orders.map((o: any) => `Order,${o.id},"${JSON.stringify(o).replace(/"/g, '""')}"`),
        ]
        content = csvRows.join("\n")
        filename = `pos-export-${Date.now()}.csv`
      }

      // Trigger download
      const blob = new Blob([content], { type: "text/plain" })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = filename
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)

      setIsExportDialogOpen(false)
    } catch (error) {
      console.error("Export failed:", error)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-muted-foreground">Loading settings...</p>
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
            <h1 className="text-xl font-bold">Admin Settings</h1>
          </div>
          <Button onClick={loadStats} variant="outline">
            Refresh
          </Button>
        </div>
      </header>

      <div className="p-4 max-w-6xl mx-auto space-y-6">
        {/* System Status */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <Card className="p-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground uppercase font-semibold">Connection</p>
                <Badge variant={stats.isOnline ? "default" : "secondary"}>
                  {stats.isOnline ? "Online" : "Offline"}
                </Badge>
              </div>
              <p className="text-2xl font-bold">{stats.isOnline ? "✓" : "✗"}</p>
            </div>
          </Card>

          <Card className="p-4">
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground uppercase font-semibold">Pending Sync</p>
              <p className="text-2xl font-bold">{stats.pendingSyncItems}</p>
              {stats.pendingSyncItems > 0 && (
                <p className="text-xs text-yellow-600">{stats.totalSyncRetries} retries</p>
              )}
            </div>
          </Card>

          <Card className="p-4">
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground uppercase font-semibold">Database</p>
              <p className="text-lg font-bold">{stats.products} products</p>
              <p className="text-xs text-muted-foreground">{stats.orders} orders</p>
            </div>
          </Card>

          <Card className="p-4">
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground uppercase font-semibold">Last Sync</p>
              <p className="text-sm font-mono">
                {stats.lastSyncTime ? new Date(stats.lastSyncTime).toLocaleTimeString() : "Never"}
              </p>
            </div>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="sync" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="sync">Sync</TabsTrigger>
            <TabsTrigger value="data">Data</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          {/* Sync Tab */}
          <TabsContent value="sync" className="space-y-4">
            {/* Sync Status */}
            <Card className="p-4">
              <h3 className="font-semibold mb-4">Sync Status</h3>
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  {stats.isOnline
                    ? "System is online and ready to sync."
                    : "System is offline. Changes will be synced when connection is restored."}
                </AlertDescription>
              </Alert>
            </Card>

            {/* Pending Items */}
            <Card className="p-4">
              <h3 className="font-semibold mb-4">Pending Sync Items ({stats.pendingSyncItems})</h3>
              {syncItems.length === 0 ? (
                <p className="text-sm text-muted-foreground">No pending items</p>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {syncItems.map((item) => (
                    <div key={item.id} className="flex items-center justify-between bg-secondary p-3 rounded">
                      <div className="flex-1">
                        <p className="text-sm font-medium capitalize">
                          {item.entityType} - {item.action}
                        </p>
                        <p className="text-xs text-muted-foreground font-mono">{item.entityId}</p>
                      </div>
                      <div className="text-right">
                        <Badge variant="outline" className="text-xs">
                          Retry: {item.retryCount}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            {/* Sync Actions */}
            <div className="flex gap-2">
              <Button onClick={handleSync} disabled={isSyncing || !stats.isOnline} className="gap-2">
                {isSyncing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Syncing...
                  </>
                ) : (
                  <>
                    <RefreshCw className="h-4 w-4" />
                    Sync Now
                  </>
                )}
              </Button>
              {stats.pendingSyncItems > 0 && (
                <Button onClick={handleClearSyncQueue} variant="destructive" disabled={isSyncing} className="gap-2">
                  <Trash2 className="h-4 w-4" />
                  Clear Queue
                </Button>
              )}
            </div>
          </TabsContent>

          {/* Data Tab */}
          <TabsContent value="data" className="space-y-4">
            {/* Database Info */}
            <Card className="p-4">
              <h3 className="font-semibold mb-4">Database Information</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Package className="h-4 w-4 text-primary" />
                    <span className="text-sm text-muted-foreground">Total Products</span>
                  </div>
                  <p className="text-2xl font-bold">{stats.products}</p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <ShoppingCart className="h-4 w-4 text-primary" />
                    <span className="text-sm text-muted-foreground">Total Orders</span>
                  </div>
                  <p className="text-2xl font-bold">{stats.orders}</p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Database className="h-4 w-4 text-primary" />
                    <span className="text-sm text-muted-foreground">Database Size</span>
                  </div>
                  <p className="text-2xl font-bold">{stats.dbSize}</p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <RefreshCw className="h-4 w-4 text-primary" />
                    <span className="text-sm text-muted-foreground">Last Sync</span>
                  </div>
                  <p className="text-sm font-mono">
                    {stats.lastSyncTime ? new Date(stats.lastSyncTime).toLocaleString() : "Never"}
                  </p>
                </div>
              </div>
            </Card>

            {/* Export Data */}
            <Card className="p-4">
              <h3 className="font-semibold mb-4">Export Data</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Download a backup of all products and orders in your preferred format.
              </p>
              <Button onClick={() => setIsExportDialogOpen(true)} className="gap-2">
                <Download className="h-4 w-4" />
                Export Data
              </Button>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-4">
            {/* Auto Sync Settings */}
            <Card className="p-4">
              <h3 className="font-semibold mb-4">Auto Sync Settings</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-secondary rounded">
                  <div>
                    <p className="text-sm font-medium">Enable Auto Sync</p>
                    <p className="text-xs text-muted-foreground">Automatically sync pending items when online</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={autoSyncEnabled}
                    onChange={(e) => setAutoSyncEnabled(e.target.checked)}
                    className="w-5 h-5 cursor-pointer"
                  />
                </div>

                {autoSyncEnabled && (
                  <div>
                    <label className="text-sm font-medium block mb-2">Sync Interval (minutes)</label>
                    <div className="flex gap-2">
                      <Input
                        type="number"
                        min="1"
                        max="60"
                        value={syncIntervalMinutes}
                        onChange={(e) => setSyncIntervalMinutes(Math.max(1, Number.parseInt(e.target.value) || 5))}
                        className="w-24"
                      />
                      <span className="text-sm text-muted-foreground pt-2">minutes</span>
                    </div>
                  </div>
                )}
              </div>
            </Card>

            {/* System Info */}
            <Card className="p-4">
              <h3 className="font-semibold mb-4">System Information</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">App Version</span>
                  <span className="font-mono">1.0.0</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">API Version</span>
                  <span className="font-mono">v1</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Database Version</span>
                  <span className="font-mono">SQLite 3.43</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Last Updated</span>
                  <span className="font-mono">{new Date().toLocaleDateString()}</span>
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Export Dialog */}
      <Dialog open={isExportDialogOpen} onOpenChange={setIsExportDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Export Data</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">Choose your preferred export format:</p>

            <div className="space-y-2">
              {(["json", "csv"] as const).map((format) => (
                <div
                  key={format}
                  className={`p-3 rounded border cursor-pointer transition-colors ${
                    exportFormat === format ? "border-primary bg-primary/5" : "border-border"
                  }`}
                  onClick={() => setExportFormat(format)}
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="format"
                      value={format}
                      checked={exportFormat === format}
                      onChange={() => setExportFormat(format)}
                      className="w-4 h-4"
                    />
                    <div>
                      <p className="font-medium capitalize">{format}</p>
                      <p className="text-xs text-muted-foreground">
                        {format === "json" ? "Structured data format" : "Spreadsheet compatible format"}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsExportDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleExport} className="gap-2">
              <Download className="h-4 w-4" />
              Export
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  )
}
