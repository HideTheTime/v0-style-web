"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Sidebar } from "@/components/dashboard/sidebar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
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
  ArrowUpRight, 
  ArrowDownRight, 
  TrendingUp,
  Wallet,
  RefreshCw,
  Download,
  ArrowRightLeft
} from "lucide-react"
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  PieChart,
  Pie,
  Cell
} from "recharts"

const balanceHistory = [
  { date: "MON", value: 12500, change: 0 },
  { date: "TUE", value: 14200, change: 13.6 },
  { date: "WED", value: 13800, change: -2.8 },
  { date: "THU", value: 15600, change: 13.0 },
  { date: "FRI", value: 18900, change: 21.2 },
  { date: "SAT", value: 17200, change: -9.0 },
  { date: "SUN", value: 19500, change: 13.4 },
]

const monthlyData = [
  { month: "Jan", income: 4500, expense: 2100 },
  { month: "Feb", income: 5200, expense: 2800 },
  { month: "Mar", income: 4800, expense: 3200 },
  { month: "Apr", income: 6100, expense: 2400 },
  { month: "May", income: 5800, expense: 3100 },
  { month: "Jun", income: 7200, expense: 2900 },
]

const assetAllocation = [
  { name: "BTC", value: 45, color: "#6366f1" },
  { name: "ETH", value: 25, color: "#8b5cf6" },
  { name: "USDT", value: 20, color: "#a855f7" },
  { name: "Other", value: 10, color: "#d946ef" },
]

const recentTransactions = [
  { id: 1, type: "deposit", asset: "USDT", amount: 5000, time: "10:32", status: "completed" },
  { id: 2, type: "withdraw", asset: "ETH", amount: 2.5, time: "09:15", status: "completed" },
  { id: 3, type: "transfer", asset: "BTC", amount: 0.05, time: "Yesterday", status: "pending" },
  { id: 4, type: "deposit", asset: "USDT", amount: 10000, time: "Yesterday", status: "completed" },
]

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const change = payload[0].payload.change
    return (
      <div className="relative">
        <div className="bg-foreground text-background px-3 py-1.5 rounded-lg text-sm font-medium shadow-lg">
          {change >= 0 ? "+" : ""}{change}%
        </div>
        <div className="absolute left-1/2 -translate-x-1/2 top-full w-px h-16 bg-foreground/50" />
        <div className="absolute left-1/2 -translate-x-1/2 top-full mt-16 w-2 h-2 rounded-full bg-foreground border-2 border-background" />
      </div>
    )
  }
  return null
}

export default function FundsPage() {
  const [collapsed, setCollapsed] = useState(false)
  const [period, setPeriod] = useState("week")

  const totalBalance = 19500
  const changePercent = 34
  const changeAmount = 4950

  return (
    <div className="min-h-screen bg-background">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
      
      <main className={`transition-all duration-200 ${collapsed ? "ml-16" : "ml-60"}`}>
        <div className="p-6 max-w-[1400px] mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between mb-6"
          >
            <div>
              <h1 className="text-2xl font-semibold">资金管理</h1>
              <p className="text-sm text-muted-foreground">账户余额与资产分布</p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                <RefreshCw className="h-4 w-4 mr-2" />
                同步
              </Button>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                导出
              </Button>
              <Button size="sm">
                <ArrowRightLeft className="h-4 w-4 mr-2" />
                划转
              </Button>
            </div>
          </motion.div>

          {/* Balance Overview */}
          <div className="grid gap-4 md:grid-cols-4 mb-6">
            {[
              { label: "总资产", value: `$${totalBalance.toLocaleString()}`, change: `+${changePercent}%`, icon: Wallet, positive: true },
              { label: "可用余额", value: "$15,200", change: "+12.5%", icon: TrendingUp, positive: true },
              { label: "冻结资金", value: "$4,300", change: "-5.2%", icon: ArrowDownRight, positive: false },
              { label: "今日盈亏", value: `+$${changeAmount.toLocaleString()}`, change: `+${changePercent}%`, icon: ArrowUpRight, positive: true },
            ].map((item, index) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-muted-foreground uppercase tracking-wide">{item.label}</span>
                      <item.icon className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                      <span className="text-2xl font-bold tracking-tight truncate">{item.value}</span>
                      <span className={`text-xs ml-auto font-medium ${item.positive ? "text-emerald-500" : "text-rose-500"}`}>
                        {item.change}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Main Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="mb-6 bg-[#131722] text-white border-0 dark:bg-[#131722]">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-bold">${totalBalance.toLocaleString()}</span>
                      <span className="text-white/50 text-sm">Total Balance</span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="secondary" className="bg-green-500/20 text-green-400 border-0">
                        <ArrowUpRight className="h-3 w-3 mr-1" />
                        +{changePercent}%
                      </Badge>
                      <span className="text-sm text-white/40">vs last week</span>
                    </div>
                  </div>
                  <Select value={period} onValueChange={setPeriod}>
                    <SelectTrigger className="w-28 bg-white/10 border-white/20 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="day">今日</SelectItem>
                      <SelectItem value="week">本周</SelectItem>
                      <SelectItem value="month">本月</SelectItem>
                      <SelectItem value="year">今年</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent className="pb-4">
                <div className="h-[280px] mt-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={balanceHistory} margin={{ top: 40, right: 10, left: 10, bottom: 0 }}>
                      <defs>
                        <linearGradient id="balanceGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#a855f7" stopOpacity={0.4} />
                          <stop offset="100%" stopColor="#a855f7" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid 
                        strokeDasharray="0" 
                        stroke="rgba(255,255,255,0.06)" 
                        vertical={false}
                      />
                      <XAxis 
                        dataKey="date" 
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }}
                        dy={10}
                      />
                      <YAxis 
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }}
                        tickFormatter={(value) => `${value / 1000}K`}
                        domain={[0, 40000]}
                        ticks={[0, 10000, 20000, 30000, 40000]}
                        orientation="right"
                        dx={10}
                      />
                      <Tooltip 
                        content={<CustomTooltip />}
                        cursor={false}
                      />
                      <Area
                        type="monotone"
                        dataKey="value"
                        stroke="#a855f7"
                        strokeWidth={2}
                        fill="url(#balanceGradient)"
                        dot={false}
                        activeDot={{ 
                          r: 6, 
                          fill: "#fff", 
                          stroke: "#a855f7", 
                          strokeWidth: 2 
                        }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Asset Allocation */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">资产分布</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[180px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={assetAllocation}
                          cx="50%"
                          cy="50%"
                          innerRadius={50}
                          outerRadius={70}
                          paddingAngle={2}
                          dataKey="value"
                        >
                          {assetAllocation.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    {assetAllocation.map((item) => (
                      <div key={item.name} className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="text-xs text-muted-foreground">{item.name}</span>
                        <span className="text-xs font-medium ml-auto">{item.value}%</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Recent Transactions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              className="lg:col-span-2"
            >
              <Card>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium">最近交易</CardTitle>
                    <Button variant="ghost" size="sm" className="text-xs">查看全部</Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {recentTransactions.map((tx, index) => (
                      <motion.div
                        key={tx.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.4 + index * 0.05 }}
                        className="flex items-center justify-between py-2 border-b border-border last:border-0"
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            tx.type === "deposit" ? "bg-green-500/10" : 
                            tx.type === "withdraw" ? "bg-red-500/10" : "bg-blue-500/10"
                          }`}>
                            {tx.type === "deposit" ? (
                              <ArrowDownRight className="h-4 w-4 text-green-500" />
                            ) : tx.type === "withdraw" ? (
                              <ArrowUpRight className="h-4 w-4 text-red-500" />
                            ) : (
                              <ArrowRightLeft className="h-4 w-4 text-blue-500" />
                            )}
                          </div>
                          <div>
                            <p className="text-sm font-medium">
                              {tx.type === "deposit" ? "充值" : tx.type === "withdraw" ? "提现" : "划转"}
                            </p>
                            <p className="text-xs text-muted-foreground">{tx.time}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className={`text-sm font-medium ${
                            tx.type === "deposit" ? "text-green-500" : 
                            tx.type === "withdraw" ? "text-red-500" : ""
                          }`}>
                            {tx.type === "deposit" ? "+" : tx.type === "withdraw" ? "-" : ""}
                            {tx.amount} {tx.asset}
                          </p>
                          <Badge variant="outline" className={`text-[10px] ${
                            tx.status === "completed" ? "border-green-500/30 text-green-500" : "border-yellow-500/30 text-yellow-500"
                          }`}>
                            {tx.status === "completed" ? "已完成" : "处理中"}
                          </Badge>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  )
}
