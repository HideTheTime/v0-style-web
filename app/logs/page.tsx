"use client"

import { useState } from "react"
import { Sidebar } from "@/components/dashboard/sidebar"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { 
  Search, 
  Download, 
  Trash2, 
  RefreshCw,
  Circle
} from "lucide-react"

const logs = [
  { id: 1, time: "12:45:32", level: "info", bot: "BTC 网格策略", message: "订单成交: 买入 0.01 BTC @ 67,234.50 USDT" },
  { id: 2, time: "12:45:28", level: "info", bot: "ETH 马丁格尔", message: "价格触发，准备下单" },
  { id: 3, time: "12:44:55", level: "warn", bot: "SOL DCA", message: "API 响应超时，正在重试..." },
  { id: 4, time: "12:44:30", level: "error", bot: "ARB 套利机器人", message: "余额不足，无法执行交易" },
  { id: 5, time: "12:44:12", level: "info", bot: "BTC 网格策略", message: "挂单创建: 卖出 0.01 BTC @ 67,500.00 USDT" },
  { id: 6, time: "12:43:58", level: "debug", bot: "System", message: "WebSocket 心跳检测正常" },
  { id: 7, time: "12:43:45", level: "info", bot: "ETH 马丁格尔", message: "订单成交: 买入 0.1 ETH @ 3,456.78 USDT" },
  { id: 8, time: "12:43:22", level: "info", bot: "BTC 网格策略", message: "网格重新计算完成，共 12 个挂单" },
  { id: 9, time: "12:42:55", level: "warn", bot: "ARB 套利机器人", message: "价差低于阈值，跳过本次交易" },
  { id: 10, time: "12:42:30", level: "info", bot: "System", message: "市场数据同步完成" },
  { id: 11, time: "12:42:10", level: "debug", bot: "System", message: "连接 Binance WebSocket 成功" },
  { id: 12, time: "12:41:55", level: "info", bot: "SOL DCA", message: "定投任务执行完成" },
  { id: 13, time: "12:41:30", level: "error", bot: "ARB 套利机器人", message: "API 密钥验证失败" },
  { id: 14, time: "12:41:12", level: "info", bot: "BTC 网格策略", message: "策略启动成功" },
  { id: 15, time: "12:40:58", level: "info", bot: "System", message: "系统初始化完成" },
]

export default function LogsPage() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [levelFilter, setLevelFilter] = useState("all")
  const [botFilter, setBotFilter] = useState("all")

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.message.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesLevel = levelFilter === "all" || log.level === levelFilter
    const matchesBot = botFilter === "all" || log.bot === botFilter
    return matchesSearch && matchesLevel && matchesBot
  })

  const getLevelColor = (level: string) => {
    switch (level) {
      case "info": return "text-emerald-400"
      case "warn": return "text-amber-400"
      case "error": return "text-red-400"
      case "debug": return "text-violet-400"
      default: return "text-foreground"
    }
  }

  const getLevelBg = (level: string) => {
    switch (level) {
      case "info": return "bg-emerald-400/15"
      case "warn": return "bg-amber-400/15"
      case "error": return "bg-red-400/15"
      case "debug": return "bg-violet-400/15"
      default: return "bg-muted"
    }
  }

  const getLevelLabel = (level: string) => {
    switch (level) {
      case "info": return "信息"
      case "warn": return "警告"
      case "error": return "错误"
      case "debug": return "调试"
      default: return level
    }
  }

  const bots = [...new Set(logs.map(log => log.bot))]

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
      
      <main className={`flex-1 transition-all duration-300 ${sidebarCollapsed ? "ml-16" : "ml-56"}`}>
        <div className="p-8">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h1 className="text-xl font-medium">日志</h1>
              <p className="text-sm text-muted-foreground">查看系统和机器人运行日志</p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                <RefreshCw className="mr-2 h-4 w-4" />
                刷新
              </Button>
              <Button variant="outline" size="sm">
                <Download className="mr-2 h-4 w-4" />
                导出
              </Button>
              <Button variant="outline" size="sm">
                <Trash2 className="mr-2 h-4 w-4" />
                清空
              </Button>
            </div>
          </div>

          <div className="mb-6 flex flex-wrap items-center gap-3">
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input 
                placeholder="搜索日志..." 
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={levelFilter} onValueChange={setLevelFilter}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="级别" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部级别</SelectItem>
                <SelectItem value="info">信息</SelectItem>
                <SelectItem value="warn">警告</SelectItem>
                <SelectItem value="error">错误</SelectItem>
                <SelectItem value="debug">调试</SelectItem>
              </SelectContent>
            </Select>
            <Select value={botFilter} onValueChange={setBotFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="机器人" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部来源</SelectItem>
                {bots.map(bot => (
                  <SelectItem key={bot} value={bot}>{bot}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Card className="overflow-hidden">
            <div className="bg-secondary/30 px-4 py-2 text-xs font-medium text-muted-foreground">
              <div className="grid grid-cols-12 gap-4">
                <div className="col-span-1">时间</div>
                <div className="col-span-1">级别</div>
                <div className="col-span-2">来源</div>
                <div className="col-span-8">消息</div>
              </div>
            </div>
            <div className="divide-y divide-border">
              {filteredLogs.map((log) => (
                <div key={log.id} className="grid grid-cols-12 gap-4 px-4 py-3 text-sm hover:bg-secondary/20">
                  <div className="col-span-1 font-mono text-xs text-muted-foreground">
                    {log.time}
                  </div>
                  <div className="col-span-1">
                    <Badge variant="outline" className={`text-[10px] font-bold tracking-wider ${getLevelColor(log.level)} ${getLevelBg(log.level)} border-current/30`}>
                      {getLevelLabel(log.level)}
                    </Badge>
                  </div>
                  <div className="col-span-2 truncate text-muted-foreground">
                    {log.bot}
                  </div>
                  <div className={`col-span-8 ${getLevelColor(log.level)}`}>
                    {log.message}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
            <span>显示 {filteredLogs.length} 条日志</span>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1">
                <Circle className="h-2 w-2 fill-current" />
                <span>实时更新</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
