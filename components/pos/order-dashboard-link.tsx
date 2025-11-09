"use client"

import { Button } from "@/components/ui/button"
import { BarChart3 } from "lucide-react"
import Link from "next/link"

export function OrderDashboardLink() {
  return (
    <Link href="/admin/orders">
      <Button variant="ghost" size="icon" title="Order Dashboard">
        <BarChart3 className="h-4 w-4" />
      </Button>
    </Link>
  )
}
