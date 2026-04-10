"use client"

import { useState } from "react"
import { Sidebar } from "@/components/dashboard/sidebar"
import GridBotsManager from "@/components/dashboard/grid-bot-manager"

export default function BotsPage() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
      
      <main className={`flex-1 transition-all duration-300 ${sidebarCollapsed ? "ml-16" : "ml-60"}`}>
        <div className="p-8">
          <GridBotsManager />
        </div>
      </main>
    </div>
  )
}
