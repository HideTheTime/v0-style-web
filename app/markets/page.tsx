"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { TrendingUp } from "lucide-react"

import { MarketChart } from "@/components/dashboard/market-chart"
import { Sidebar } from "@/components/dashboard/sidebar"

export default function MarketsPage() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      <main
        className={`flex-1 transition-all duration-300 ${
          sidebarCollapsed ? "ml-16" : "ml-60"
        }`}
      >
        <div className="space-y-6 p-6 md:p-8">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between"
          >
            <div>
              <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-cyan-500/20 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
                <TrendingUp className="h-3.5 w-3.5" />
                实时走势图
              </div>
              <h1 className="text-2xl font-semibold tracking-tight">行情分析</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                查看实时 K 线，叠加挂单与画线，并直接在图表里做分析操作。
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
          >
            <MarketChart initialSymbol="BNBUSDC" />
          </motion.div>
        </div>
      </main>
    </div>
  )
}
