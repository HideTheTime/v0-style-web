"use client"

import { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { notifySuccess, notifyWarning } from "@/hooks/use-notify"
import { Sidebar } from "@/components/dashboard/sidebar"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { 
  ArrowLeft,
  Plus, 
  X,
} from "lucide-react"

const botData: Record<string, { name: string }> = {
  "1": { name: "Trading Bot" },
  "2": { name: "Data Collector" },
  "3": { name: "Alert Bot" },
  "4": { name: "Backup Service" },
}

interface Order {
  id: string
  pair: string
  side: "buy" | "sell"
  type: "limit" | "market" | "stop"
  price: number
  amount: number
  filled: number
  status: "pending" | "partial" | "filled" | "cancelled"
  createdAt: string
}

export default function BotOrdersPage() {
  const params = useParams()
  const router = useRouter()
  const [collapsed, setCollapsed] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  
  const botId = params.id as string
  const bot = botData[botId] || { name: "Unknown Bot" }

  const [orders, setOrders] = useState<Order[]>([
    {
      id: "1",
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
      pair: "SOL/USDT",
      side: "buy",
      type: "limit",
      price: 95,
      amount: 10,
      filled: 10,
      status: "filled",
      createdAt: "昨天",
    },
  ])

  const [newOrder, setNewOrder] = useState({
    pair: "BTC/USDT",
    side: "buy",
    type: "limit",
    price: "",
    amount: "",
  })

  const createOrder = () => {
    if (!newOrder.price || !newOrder.amount) return
    
    const order: Order = {
      id: Date.now().toString(),
      pair: newOrder.pair,
      side: newOrder.side as "buy" | "sell",
      type: newOrder.type as "limit" | "market" | "stop",
      price: parseFloat(newOrder.price),
      amount: parseFloat(newOrder.amount),
      filled: 0,
      status: "pending",
      createdAt: "刚刚",
    }
    
    setOrders([order, ...orders])
    setNewOrder({ pair: "BTC/USDT", side: "buy", type: "limit", price: "", amount: "" })
    setDialogOpen(false)
    notifySuccess("订单创建成功", `${order.pair} ${order.side === "buy" ? "买入" : "卖出"} ${order.amount}`)
  }

  const cancelOrder = (id: string) => {
    const order = orders.find(o => o.id === id)
    setOrders(orders.map(o => 
      o.id === id ? { ...o, status: "cancelled" as const } : o
    ))
    if (order) {
      notifyWarning("订单已取消", `${order.pair} ${order.price.toLocaleString()}`)
    }
  }

  const activeOrders = orders.filter(o => o.status === "pending" || o.status === "partial")
  const historyOrders = orders.filter(o => o.status === "filled" || o.status === "cancelled")

  return (
    <div className="min-h-screen bg-background">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
      
      <main className={`transition-all ${collapsed ? "ml-16" : "ml-60"}`}>
        <div className="p-6 max-w-3xl">
          {/* Header */}
          <div className="mb-8">
            <button 
              className="mb-4 flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
              onClick={() => router.back()}
            >
              <ArrowLeft className="h-4 w-4" />
              <span>返回</span>
            </button>
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-lg font-medium">{bot.name}</h1>
                <p className="text-sm text-muted-foreground">挂单管理</p>
              </div>
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" className="h-8">
                    <Plus className="mr-1.5 h-4 w-4" />
                    新建
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-sm">
                  <DialogHeader>
                    <DialogTitle className="text-base font-medium">新建订单</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 pt-2">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label className="text-xs text-muted-foreground">交易对</label>
                        <Select 
                          value={newOrder.pair} 
                          onValueChange={(v) => setNewOrder({ ...newOrder, pair: v })}
                        >
                          <SelectTrigger className="h-9">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="BTC/USDT">BTC/USDT</SelectItem>
                            <SelectItem value="ETH/USDT">ETH/USDT</SelectItem>
                            <SelectItem value="SOL/USDT">SOL/USDT</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs text-muted-foreground">方向</label>
                        <Select 
                          value={newOrder.side} 
                          onValueChange={(v) => setNewOrder({ ...newOrder, side: v })}
                        >
                          <SelectTrigger className="h-9">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="buy">买入</SelectItem>
                            <SelectItem value="sell">卖出</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs text-muted-foreground">类型</label>
                      <Select 
                        value={newOrder.type} 
                        onValueChange={(v) => setNewOrder({ ...newOrder, type: v })}
                      >
                        <SelectTrigger className="h-9">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="limit">限价单</SelectItem>
                          <SelectItem value="market">市价单</SelectItem>
                          <SelectItem value="stop">止损单</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label className="text-xs text-muted-foreground">价格</label>
                        <Input 
                          type="number"
                          placeholder="0.00"
                          className="h-9 font-mono"
                          value={newOrder.price}
                          onChange={(e) => setNewOrder({ ...newOrder, price: e.target.value })}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs text-muted-foreground">数量</label>
                        <Input 
                          type="number"
                          placeholder="0.00"
                          className="h-9 font-mono"
                          value={newOrder.amount}
                          onChange={(e) => setNewOrder({ ...newOrder, amount: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                      <Button variant="ghost" size="sm" onClick={() => setDialogOpen(false)}>
                        取消
                      </Button>
                      <Button size="sm" onClick={createOrder}>
                        创建
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {/* Active Orders */}
          {activeOrders.length > 0 && (
            <div className="mb-8">
              <h2 className="mb-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                活跃订单 · {activeOrders.length}
              </h2>
              <div className="space-y-2">
                {activeOrders.map((order) => (
                  <Card key={order.id} className="border-border">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="font-mono text-sm font-medium">{order.pair}</div>
                          <Badge 
                            variant="outline" 
                            className={`text-[10px] px-1.5 py-0 font-normal ${
                              order.side === "buy" 
                                ? "border-emerald-500/30 text-emerald-600" 
                                : "border-red-500/30 text-red-500"
                            }`}
                          >
                            {order.side === "buy" ? "买入" : "卖出"}
                          </Badge>
                          <span className="text-[10px] uppercase text-muted-foreground">{order.type}</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <div className="font-mono text-sm">{order.price.toLocaleString()}</div>
                            <div className="text-xs text-muted-foreground">
                              {order.status === "partial" 
                                ? `${order.filled}/${order.amount}` 
                                : order.amount
                              }
                            </div>
                          </div>
                          {order.status === "partial" && (
                            <div className="h-1 w-12 overflow-hidden rounded-full bg-secondary">
                              <div 
                                className="h-full bg-foreground/50" 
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
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* History */}
          {historyOrders.length > 0 && (
            <div>
              <h2 className="mb-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                历史记录 · {historyOrders.length}
              </h2>
              <div className="space-y-0.5">
                {historyOrders.map((order) => (
                  <div 
                    key={order.id} 
                    className="flex items-center justify-between rounded-md px-2 py-2 text-sm text-muted-foreground"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono">{order.pair}</span>
                      <span className={`text-xs ${order.side === "buy" ? "text-emerald-600/60" : "text-red-500/60"}`}>
                        {order.side === "buy" ? "买" : "卖"}
                      </span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-mono">{order.price.toLocaleString()}</span>
                      <span className="w-12 text-right text-xs">
                        {order.status === "filled" ? "成交" : "取消"}
                      </span>
                      <span className="w-10 text-right text-xs">{order.createdAt}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Empty */}
          {orders.length === 0 && (
            <div className="py-20 text-center text-sm text-muted-foreground">
              暂无订单
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
