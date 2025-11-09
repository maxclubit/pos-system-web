"use client"

import { Button } from "@/components/ui/button"
import { Settings } from "lucide-react"
import Link from "next/link"

export function AdminSettingsLink() {
  return (
    <Link href="/admin/settings">
      <Button variant="ghost" size="icon" title="Admin Settings">
        <Settings className="h-4 w-4" />
      </Button>
    </Link>
  )
}
