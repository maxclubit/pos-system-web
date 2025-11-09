"use client"

import { Button } from "@/components/ui/button"
import { Settings } from "lucide-react"
import Link from "next/link"

export function MenuManagementLink() {
  return (
    <Link href="/admin/menu">
      <Button variant="ghost" size="icon" title="Menu Management">
        <Settings className="h-4 w-4" />
      </Button>
    </Link>
  )
}
