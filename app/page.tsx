"use client"

import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { motion } from "framer-motion"
import { BotStatus } from "@/components/dashboard/bot-status"
import { BotLogs } from "@/components/dashboard/bot-logs"
import { QuickActions } from "@/components/dashboard/quick-actions"
import { SystemMetrics } from "@/components/dashboard/system-metrics"
import { ScheduledTasks } from "@/components/dashboard/scheduled-tasks"

export default function Dashboard() {
  return (
    <DashboardLayout>
      <div className="p-8">
        <motion.div 
            className="mb-8"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <h1 className="text-xl font-medium">控制台</h1>
            <p className="text-sm text-muted-foreground">管理和监控你的机器人</p>
          </motion.div>
          
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.1 }}
              >
                <BotStatus />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.2 }}
              >
                <BotLogs />
              </motion.div>
            </div>
            <div className="space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.15 }}
              >
                <QuickActions />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.2 }}
              >
                <SystemMetrics />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.25 }}
              >
                <ScheduledTasks />
              </motion.div>
            </div>
          </div>
        </div>
    </DashboardLayout>
  )
}
