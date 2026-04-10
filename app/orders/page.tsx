"use client"

import { useState } from "react"
import { Sidebar } from "@/components/dashboard/sidebar"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { 
  X, 
  Filter,
  ArrowDownUp
} from "lucide-react"

interface Order {
  id: string
  botId: string
  botName: string
  pair: string
  side: "buy" | "sell"
  type: "limit" | "market" | "stop"
  price: number
  amount: number
  filled: number
  status: "pending" | "partial" | "filled" | "cancelled"
  createdAt: string
}

const mockOrders: Order[] = [
  {
    id: "1",
    botId: "1",
    botName: "Trading Bot",
    pair: "BTC/USDT",
    side: "buy",
    type: "limit",
    price: 65000,
    amount: 0.1,
    filled: 0,
    status: "pending",
    createdAt: "14:30",
  },
  {
    id: "2",
    botId: "1",
    botName: "Trading Bot",
    pair: "ETH/USDT",
    side: "sell",
    type: "limit",
    price: 3500,
    amount: 1.5,
    filled: 0.8,
    status: "partial",
    createdAt: "13:20",
  },
  {
    id: "3",
    botId: "2",
    botName: "Data Collector",
    pair: "BTC/USDT",
    side: "buy",
    type: "stop",
    price: 62000,
    amount: 0.05,
    filled: 0.05,
    status: "filled",
    createdAt: "10:00",
  },
  {
    id: "4",
    botId: "1",
    botName: "Trading Bot",
    pair: "SOL/USDT",
    side: "buy",
    type: "limit",
    price: 95,
    amount: 10,
    filled: 0,
    status: "cancelled",
    createdAt: "昨天",
  },
]

export default function OrdersPage() {
  const [collapsed, setCollapsed] = useState(false)
  const [orders, setOrders] = useState<Order[]>(mockOrders)
  const [filterBot, setFilterBot] = useState<string>("all")
  const [filterStatus, setFilterStatus] = useState<string>("all")

  const filteredOrders = orders.filter(order => {
    if (filterBot !== "all" && order.botId !== filterBot) return false
    if (filterStatus !== "all" && order.status !== filterStatus) return false
    return true
  })

  const cancelOrder = (id: string) => {
    setOrders(orders.map(o => 
      o.id === id ? { ...o, status: "cancelled" as const } : o
    ))
  }

  const activeOrders = filteredOrders.filter(o => o.status === "pending" || o.status === "partial")
  const historyOrders = filteredOrders.filter(o => o.status === "filled" || o.status === "cancelled")

  return (
    <div className="min-h-screen bg-background">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
      
      <main className={`transition-all ${collapsed ? "ml-16" : "ml-60"}`}>
        <div className="p-6 max-w-4xl">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-lg font-medium">挂单管理</h1>
            <p className="text-sm text-muted-foreground">查看和管理所有订单</p>
          </div>

          {/* Filters */}
          <div className="mb-6 flex items-center gap-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Filter className="h-4 w-4" />
              <span>筛选</span>
            </div>
            <Select value={filterBot} onValueChange={setFilterBot}>
              <SelectTrigger className="h-8 w-32 text-xs">
                <SelectValue placeholder="机器人" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部</SelectItem>
                <SelectItem value="1">Trading Bot</SelectItem>
                <SelectItem value="2">Data Collector</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="h-8 w-28 text-xs">
                <SelectValue placeholder="状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部</SelectItem>
                <SelectItem value="pending">待成交</SelectItem>
                <SelectItem value="partial">部分成交</SelectItem>
                <SelectItem value="filled">已成交</SelectItem>
                <SelectItem value="cancelled">已取消</SelectItem>
              </SelectContent>
            </Select>
            {(filterBot !== "all" || filterStatus !== "all") && (
              <Button 
                variant="ghost" 
                size="sm"
                className="h-8 text-xs text-muted-foreground"
                onClick={() => { setFilterBot("all"); setFilterStatus("all") }}
              >
                清除筛选
              </Button>
            )}
          </div>

          {/* Active Orders */}
          {activeOrders.length > 0 && (
            <div className="mb-8">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-medium">活跃订单</h2>
                <span className="text-xs text-muted-foreground">{activeOrders.length} 条</span>
              </div>
              <div className="space-y-2">
                {activeOrders.map((order) => (
                  <Card key={order.id} className="border-border">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-sm font-medium">{order.pair}</span>
                              <Badge 
                                variant="outline" 
                                className={`text-[10px] px-1.5 py-0 ${
                                  order.side === "buy" 
                                    ? "border-emerald-500/30 text-emerald-600" 
                                    : "border-red-500/30 text-red-500"
                                }`}
                              >
                                {order.side === "buy" ? "买" : "卖"}
                              </Badge>
                              <span className="text-[10px] text-muted-foreground uppercase">{order.type}</span>
                            </div>
                            <div className="mt-1 text-xs text-muted-foreground">
                              {order.botName}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-6">
                          <div className="text-right">
                            <div className="font-mono text-sm">{order.price.toLocaleString()}</div>
                            <div className="text-xs text-muted-foreground">
                              {order.filled}/{order.amount}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {order.status === "partial" && (
                              <div className="h-1.5 w-16 overflow-hidden rounded-full bg-secondary">
                                <div 
                                  className="h-full bg-foreground/60" 
                                  style={{ width: `${(order.filled / order.amount) * 100}%` }}
                                />
                              </div>
                            )}
                            <Button 
                              variant="ghost" 
                              size="icon"
                              className="h-7 w-7 text-muted-foreground hover:text-destructive"
                              onClick={() => cancelOrder(order.id)}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* History */}
          {historyOrders.length > 0 && (
            <div>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-medium text-muted-foreground">历史订单</h2>
                <span className="text-xs text-muted-foreground">{historyOrders.length} 条</span>
              </div>
              <div className="space-y-1">
                {historyOrders.map((order) => (
                  <div 
                    key={order.id} 
                    className="flex items-center justify-between rounded-lg px-3 py-2.5 text-muted-foreground hover:bg-secondary/50"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-sm">{order.pair}</span>
                      <span className={`text-xs ${order.side === "buy" ? "text-emerald-600/70" : "text-red-500/70"}`}>
                        {order.side === "buy" ? "买" : "卖"}
                      </span>
                      <span className="text-xs">{order.botName}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-mono text-sm">{order.price.toLocaleString()}</span>
                      <span className="text-xs">
                        {order.status === "filled" ? "已成交" : "已取消"}
                      </span>
                      <span className="text-xs">{order.createdAt}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Empty State */}
          {filteredOrders.length === 0 && (
            <div className="py-20 text-center text-sm text-muted-foreground">
              暂无订单
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
