"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { 
  Terminal,
  Trash2,
  Download,
  Filter
} from "lucide-react"

interface LogEntry {
  id: string
  timestamp: string
  level: "info" | "warn" | "error" | "debug"
  bot: string
  message: string
}

const logs: LogEntry[] = [
  { id: "1", timestamp: "14:23:45", level: "info", bot: "Trading Bot", message: "订单执行成功 BTC/USDT 买入 0.05" },
  { id: "2", timestamp: "14:23:44", level: "debug", bot: "Data Collector", message: "获取市场数据 latency: 45ms" },
  { id: "3", timestamp: "14:23:42", level: "warn", bot: "Alert Bot", message: "API 响应延迟超过阈值" },
  { id: "4", timestamp: "14:23:40", level: "error", bot: "Backup Service", message: "连接数据库失败，正在重试..." },
  { id: "5", timestamp: "14:23:38", level: "info", bot: "Trading Bot", message: "策略信号触发 RSI < 30" },
  { id: "6", timestamp: "14:23:35", level: "info", bot: "Data Collector", message: "WebSocket 连接已建立" },
  { id: "7", timestamp: "14:23:30", level: "debug", bot: "Trading Bot", message: "计算仓位大小 risk: 2%" },
  { id: "8", timestamp: "14:23:28", level: "info", bot: "Alert Bot", message: "价格预警已更新 BTC > 65000" },
  { id: "9", timestamp: "14:23:25", level: "warn", bot: "Data Collector", message: "数据源切换到备用节点" },
  { id: "10", timestamp: "14:23:20", level: "info", bot: "Trading Bot", message: "初始化完成，开始监控" },
]

const levelConfig = {
  info: "text-emerald-500 dark:text-emerald-400",
  warn: "text-amber-500 dark:text-amber-400",
  error: "text-rose-500 dark:text-rose-400",
  debug: "text-muted-foreground",
}

export function BotLogs() {
  const [filter, setFilter] = useState<string | null>(null)

  const filteredLogs = filter 
    ? logs.filter(log => log.level === filter)
    : logs

  return (
    <Card className="border-border">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-muted-foreground" />
            <CardTitle className="text-base font-medium">实时终端</CardTitle>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" className="h-8 text-xs">
              <Filter className="mr-1.5 h-3 w-3" />
              筛选
            </Button>
            <Button variant="ghost" size="sm" className="h-8 text-xs">
              <Download className="mr-1.5 h-3 w-3" />
              导出
            </Button>
            <Button variant="ghost" size="sm" className="h-8 text-xs">
              <Trash2 className="mr-1.5 h-3 w-3" />
              清空
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[320px] rounded-lg border border-border bg-card/50 font-mono text-xs">
          <div className="p-3">
            {filteredLogs.map((log) => (
              <div 
                key={log.id}
                className="flex items-start gap-3 py-1.5 hover:bg-black/5 dark:hover:bg-white/5 px-2 rounded-md transition-colors"
              >
                <span className="text-muted-foreground/40 shrink-0 select-none">{log.timestamp}</span>
                <div className={`${levelConfig[log.level]} tracking-tight leading-relaxed break-all`}>
                  <span className="opacity-40 mr-2 select-none">[{log.bot.replace(' Bot', '').replace(' ', '_').toLowerCase()}]</span>
                  {log.message}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
