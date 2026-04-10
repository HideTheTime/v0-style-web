"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  Plus,
  MoreHorizontal,
  Play,
  Square,
  Trash2,
  Grid3X3,
  TrendingUp,
  TrendingDown,
  Clock,
  Activity,
  Wifi,
  WifiOff,
  RefreshCw,
  ArrowUpDown,
  DollarSign,
  BarChart3,
  Zap,
  AlertCircle,
  CheckCircle2,
  Loader2,
} from "lucide-react"
import { notifySuccess, notifyInfo, notifyError } from "@/hooks/use-notify"
import {
  type GridBot,
  type GridBotConfig,
  type AccountInfo,
  type WsMessage,
  listGridBots,
  createGridBot,
  startGridBot,
  stopGridBot,
  deleteGridBot,
  getAccount,
  getTicker,
  checkHealth,
  connectBotWebSocket,
} from "@/lib/grid-bot-api"

function formatUptime(seconds: number): string {
  if (seconds <= 0) return "-"
  const d = Math.floor(seconds / 86400)
  const h = Math.floor((seconds % 86400) / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  if (d > 0) return `${d}d ${h}h`
  if (h > 0) return `${h}h ${m}m`
  return `${m}m`
}

function formatNumber(n: number, decimals = 2): string {
  return n.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
}

// ─── Grid Visualization Component ────────────
function GridVisualization({ bot }: { bot: GridBot }) {
  const levels = bot.grid_levels || []
  const current = bot.current_price
  const min = levels[0] ?? bot.lower_price
  const max = levels[levels.length - 1] ?? bot.upper_price
  const range = max - min || 1

  return (
    <div className="relative h-28 w-full rounded-lg bg-muted/30 overflow-hidden p-2">
      {/* 网格线 */}
      {levels.map((level, i) => {
        const pct = ((level - min) / range) * 100
        return (
          <div
            key={i}
            className="absolute left-0 right-0 border-t border-dashed border-muted-foreground/20"
            style={{ bottom: `${pct}%` }}
          >
            <span className="absolute right-1 -top-3 text-[9px] text-muted-foreground/50 font-mono">
              {formatNumber(level, 0)}
            </span>
          </div>
        )
      })}
      {/* 当前价格线 */}
      {current > 0 && (
        <motion.div
          className="absolute left-0 right-0 border-t-2 border-cyan-400"
          style={{ bottom: `${Math.min(100, Math.max(0, ((current - min) / range) * 100))}%` }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <span className="absolute left-1 -top-3 text-[10px] text-cyan-400 font-mono font-bold">
            ${formatNumber(current, 2)}
          </span>
        </motion.div>
      )}
    </div>
  )
}

// ─── Create Bot Dialog ────────────────────────
function CreateBotDialog({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreated: () => void
}) {
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState<GridBotConfig>({
    name: "",
    symbol: "BTCUSDC",
    upper_price: 100000,
    lower_price: 90000,
    grid_count: 10,
    total_investment: 1000,
    leverage: 5,
    margin_type: "CROSSED",
  })

  const gridSpacing = form.upper_price > form.lower_price
    ? ((form.upper_price - form.lower_price) / form.grid_count).toFixed(2)
    : "0"

  const handleCreate = async () => {
    if (!form.name.trim()) {
      notifyError("请输入机器人名称")
      return
    }
    if (form.upper_price <= form.lower_price) {
      notifyError("上边界价格必须大于下边界价格")
      return
    }

    setLoading(true)
    try {
      const result = await createGridBot(form)
      notifySuccess(`网格机器人 "${form.name}" 创建成功！共 ${form.grid_count} 格`)
      onOpenChange(false)
      onCreated()
      // 重置表单
      setForm({
        name: "",
        symbol: "BTCUSDC",
        upper_price: 100000,
        lower_price: 90000,
        grid_count: 10,
        total_investment: 1000,
        leverage: 5,
        margin_type: "CROSSED",
      })
    } catch (e: any) {
      notifyError(e.message || "创建失败")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Grid3X3 className="h-5 w-5 text-cyan-400" />
            创建 U 本位合约网格
          </DialogTitle>
          <DialogDescription>
            在 Binance USDC-M 合约测试网创建自动网格交易策略
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 pt-2">
          {/* 名称 */}
          <div className="space-y-2">
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">机器人名称</Label>
            <Input
              placeholder="例如：BTC 网格 #1"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>

          {/* 交易对 */}
          <div className="space-y-2">
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">交易对</Label>
            <Input
              placeholder="BTCUSDC"
              value={form.symbol}
              onChange={(e) => setForm({ ...form, symbol: e.target.value.toUpperCase() })}
            />
          </div>

          {/* 价格区间 */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wide text-muted-foreground">下边界</Label>
              <Input
                type="number"
                value={form.lower_price}
                onChange={(e) => setForm({ ...form, lower_price: parseFloat(e.target.value) || 0 })}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wide text-muted-foreground">上边界</Label>
              <Input
                type="number"
                value={form.upper_price}
                onChange={(e) => setForm({ ...form, upper_price: parseFloat(e.target.value) || 0 })}
              />
            </div>
          </div>

          {/* 网格数量 */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-xs uppercase tracking-wide text-muted-foreground">网格数量</Label>
              <span className="text-sm font-mono font-bold text-cyan-400">{form.grid_count}</span>
            </div>
            <Slider
              value={[form.grid_count]}
              onValueChange={([v]) => setForm({ ...form, grid_count: v })}
              min={3}
              max={50}
              step={1}
            />
            <p className="text-xs text-muted-foreground">
              每格间距: <span className="font-mono text-foreground">${gridSpacing}</span>
            </p>
          </div>

          {/* 杠杆 & 保证金模式 */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-xs uppercase tracking-wide text-muted-foreground">杠杆倍数</Label>
                <span className="text-sm font-mono font-bold text-amber-400">{form.leverage}x</span>
              </div>
              <Slider
                value={[form.leverage]}
                onValueChange={([v]) => setForm({ ...form, leverage: v })}
                min={1}
                max={50}
                step={1}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wide text-muted-foreground">保证金模式</Label>
              <div className="flex gap-2 mt-1">
                <Button
                  type="button"
                  size="sm"
                  variant={form.margin_type === "CROSSED" ? "default" : "outline"}
                  className={`flex-1 text-xs ${form.margin_type === "CROSSED" ? "bg-cyan-500 hover:bg-cyan-600 text-white" : ""}`}
                  onClick={() => setForm({ ...form, margin_type: "CROSSED" })}
                >
                  全仓
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={form.margin_type === "ISOLATED" ? "default" : "outline"}
                  className={`flex-1 text-xs ${form.margin_type === "ISOLATED" ? "bg-amber-500 hover:bg-amber-600 text-white" : ""}`}
                  onClick={() => setForm({ ...form, margin_type: "ISOLATED" })}
                >
                  逐仓
                </Button>
              </div>
            </div>
          </div>

          {/* 投资金额 (保证金) */}
          <div className="space-y-2">
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">保证金 (USDC)</Label>
            <Input
              type="number"
              value={form.total_investment}
              onChange={(e) => setForm({ ...form, total_investment: parseFloat(e.target.value) || 0 })}
            />
            <p className="text-xs text-muted-foreground">
              实际持仓价值: <span className="font-mono text-foreground">${formatNumber(form.total_investment * form.leverage)}</span>
            </p>
          </div>

          {/* 预览 */}
          <div className="rounded-lg bg-muted/50 p-3 space-y-1">
            <p className="text-xs text-muted-foreground">合约策略预览</p>
            <div className="grid grid-cols-4 gap-2 text-center">
              <div>
                <p className="text-[10px] text-muted-foreground">网格数</p>
                <p className="text-sm font-bold">{form.grid_count}</p>
              </div>
              <div>
                <p className="text-[10px] text-muted-foreground">每格间距</p>
                <p className="text-sm font-bold">${gridSpacing}</p>
              </div>
              <div>
                <p className="text-[10px] text-muted-foreground">杠杆</p>
                <p className="text-sm font-bold text-amber-400">{form.leverage}x</p>
              </div>
              <div>
                <p className="text-[10px] text-muted-foreground">每格保证金</p>
                <p className="text-sm font-bold">${formatNumber(form.total_investment / form.grid_count)}</p>
              </div>
            </div>
          </div>

          {/* 操作按钮 */}
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>取消</Button>
            <Button
              onClick={handleCreate}
              disabled={loading}
              className="bg-cyan-500 hover:bg-cyan-600 text-white"
            >
              {loading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Zap className="mr-2 h-4 w-4" />
              )}
              创建并启动
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// ─── Main Grid Bots Page ────────────────────────
export default function GridBotsManager() {
  const [bots, setBots] = useState<GridBot[]>([])
  const [account, setAccount] = useState<AccountInfo | null>(null)
  const [connected, setConnected] = useState(false)
  const [loading, setLoading] = useState(true)
  const [apiOnline, setApiOnline] = useState<boolean | null>(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const wsRef = useRef<{ close: () => void } | null>(null)

  // 加载机器人列表
  const fetchBots = useCallback(async () => {
    try {
      const data = await listGridBots()
      setBots(data)
    } catch {
      // API 离线时不清空
    }
  }, [])

  // 加载账户信息
  const fetchAccount = useCallback(async () => {
    try {
      const data = await getAccount()
      setAccount(data)
    } catch {
      // 忽略
    }
  }, [])

  // 初始化
  useEffect(() => {
    async function init() {
      setLoading(true)
      try {
        await checkHealth()
        setApiOnline(true)
        await Promise.all([fetchBots(), fetchAccount()])
      } catch {
        setApiOnline(false)
      } finally {
        setLoading(false)
      }
    }
    init()

    // 定时刷新
    const interval = setInterval(() => {
      fetchBots()
    }, 5000)

    return () => clearInterval(interval)
  }, [fetchBots, fetchAccount])

  // WebSocket 连接
  useEffect(() => {
    const ws = connectBotWebSocket(
      (msg) => {
        if (msg.type === "bot_update") {
          setBots((prev) =>
            prev.map((b) =>
              b.id === msg.bot_id
                ? {
                    ...b,
                    current_price: msg.current_price,
                    total_trades: msg.total_trades,
                    active_orders_count: msg.active_orders_count,
                    status: msg.status as any,
                    uptime: msg.uptime,
                    profit: msg.profit,
                    profit_percent: msg.profit_percent,
                  }
                : b
            )
          )
        } else if (msg.type === "trade") {
          notifySuccess(`${msg.side} ${msg.qty} @ $${msg.price}`)
        } else if (msg.type === "bot_created" || msg.type === "bot_deleted") {
          fetchBots()
        }
      },
      () => setConnected(true),
      () => setConnected(false),
    )
    wsRef.current = ws
    return () => ws.close()
  }, [fetchBots])

  // 启动/停止
  const handleToggleBot = async (bot: GridBot) => {
    setActionLoading(bot.id)
    try {
      if (bot.status === "running") {
        await stopGridBot(bot.id)
        notifyInfo(`${bot.name} 已停止`)
      } else {
        await startGridBot(bot.id)
        notifySuccess(`${bot.name} 已启动`)
      }
      await fetchBots()
    } catch (e: any) {
      notifyError(e.message)
    } finally {
      setActionLoading(null)
    }
  }

  // 删除
  const handleDelete = async (bot: GridBot) => {
    setActionLoading(bot.id)
    try {
      await deleteGridBot(bot.id)
      notifySuccess(`${bot.name} 已删除`)
      await fetchBots()
    } catch (e: any) {
      notifyError(e.message)
    } finally {
      setActionLoading(null)
    }
  }

  // 合约账户余额
  const walletBalance = account?.totalWalletBalance ? parseFloat(account.totalWalletBalance) : 0
  const availableBalance = account?.availableBalance ? parseFloat(account.availableBalance) : 0
  const unrealizedPnl = account?.totalUnrealizedProfit ? parseFloat(account.totalUnrealizedProfit) : 0

  // 统计
  const stats = {
    total: bots.length,
    running: bots.filter((b) => b.status === "running").length,
    totalTrades: bots.reduce((sum, b) => sum + b.total_trades, 0),
    totalInvestment: bots.reduce((sum, b) => sum + b.total_investment, 0),
  }

  return (
    <div className="space-y-6">
      {/* 连接状态栏 */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-2xl font-semibold flex items-center gap-3">
            <Grid3X3 className="h-6 w-6 text-cyan-400" />
            U 本位合约网格
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Binance USDC-M Futures 测试网 · 合约网格交易
          </p>
        </div>
        <div className="flex items-center gap-3">
          {/* API 状态 */}
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${
                  apiOnline === true
                    ? "bg-emerald-400/15 text-emerald-400"
                    : apiOnline === false
                    ? "bg-red-400/15 text-red-400"
                    : "bg-muted text-muted-foreground"
                }`}>
                  {apiOnline === true ? (
                    <CheckCircle2 className="h-3 w-3" />
                  ) : apiOnline === false ? (
                    <AlertCircle className="h-3 w-3" />
                  ) : (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  )}
                  API
                </div>
              </TooltipTrigger>
              <TooltipContent>
                {apiOnline ? "Python 后端已连接 (port 8000)" : "Python 后端离线"}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          {/* WS 状态 */}
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${
                  connected
                    ? "bg-emerald-400/15 text-emerald-400"
                    : "bg-amber-400/15 text-amber-400"
                }`}>
                  {connected ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
                  WS
                </div>
              </TooltipTrigger>
              <TooltipContent>
                {connected ? "WebSocket 实时连接已建立" : "WebSocket 断开，自动重连中..."}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <Button onClick={() => { fetchBots(); fetchAccount() }} variant="outline" size="icon" className="h-9 w-9">
            <RefreshCw className="h-4 w-4" />
          </Button>

          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button onClick={() => setCreateOpen(true)} className="bg-cyan-500 hover:bg-cyan-600 text-white">
              <Plus className="mr-2 h-4 w-4" />
              新建网格
            </Button>
          </motion.div>
        </div>
      </motion.div>

      {/* 账户 & 统计 */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-2 md:grid-cols-5 gap-4"
      >
        {[
          {
            label: "钱包余额",
            value: account ? `$${formatNumber(walletBalance)}` : "...",
            icon: DollarSign,
            color: "text-emerald-400",
          },
          {
            label: "可用余额",
            value: account ? `$${formatNumber(availableBalance)}` : "...",
            icon: BarChart3,
            color: "text-cyan-400",
          },
          {
            label: "未实现盈亏",
            value: account ? `${unrealizedPnl >= 0 ? "+" : ""}$${formatNumber(unrealizedPnl)}` : "...",
            icon: unrealizedPnl >= 0 ? TrendingUp : TrendingDown,
            color: unrealizedPnl >= 0 ? "text-emerald-400" : "text-rose-400",
          },
          {
            label: "活跃机器人",
            value: stats.running,
            icon: Activity,
            color: "text-violet-400",
          },
          {
            label: "总保证金",
            value: `$${formatNumber(stats.totalInvestment)}`,
            icon: ArrowUpDown,
            color: "text-pink-400",
          },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.05 }}
          >
            <Card className="bg-card">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">{stat.label}</span>
                  <stat.icon className={`h-4 w-4 ${stat.color}`} />
                </div>
                <p className={`text-xl font-bold mt-2 ${stat.color}`}>{stat.value}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      {/* API 离线警告 */}
      {apiOnline === false && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-xl border border-amber-400/30 bg-amber-400/10 p-6 text-center"
        >
          <AlertCircle className="h-8 w-8 text-amber-400 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-amber-400">Python 后端未启动</h3>
          <p className="text-sm text-muted-foreground mt-2">
            请先启动后端服务:
          </p>
          <code className="mt-3 inline-block rounded-lg bg-muted px-4 py-2 text-sm font-mono">
            cd python-binance-bot && uv run python main.py
          </code>
        </motion.div>
      )}

      {/* 机器人卡片列表 */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : bots.length === 0 && apiOnline ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-xl border border-dashed border-muted-foreground/20 p-12 text-center"
        >
          <Grid3X3 className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-muted-foreground">暂无网格机器人</h3>
          <p className="text-sm text-muted-foreground/60 mt-1 mb-6">创建第一个网格策略开始自动交易</p>
          <Button onClick={() => setCreateOpen(true)} className="bg-cyan-500 hover:bg-cyan-600 text-white">
            <Plus className="mr-2 h-4 w-4" />
            创建网格机器人
          </Button>
        </motion.div>
      ) : (
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{
            hidden: { opacity: 0 },
            visible: { opacity: 1, transition: { staggerChildren: 0.06 } },
          }}
          className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
        >
          <AnimatePresence>
            {bots.map((bot) => (
              <motion.div
                key={bot.id}
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: { opacity: 1, y: 0 },
                }}
                exit={{ opacity: 0, scale: 0.9 }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className={`group rounded-xl bg-card overflow-hidden ${
                  bot.status === "running"
                    ? "breathing-border"
                    : bot.status === "error"
                    ? "border-2 border-red-400/50"
                    : "border"
                }`}
              >
                <div className="p-5">
                  {/* 头部 */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${
                        bot.status === "running" ? "bg-cyan-400/15" : "bg-muted"
                      }`}>
                        <Grid3X3 className={`h-5 w-5 ${
                          bot.status === "running" ? "text-cyan-400" : "text-muted-foreground"
                        }`} />
                      </div>
                      <div>
                        <h3 className="font-medium">{bot.name}</h3>
                        <p className="text-xs text-muted-foreground">
                          U本位合约 · {bot.symbol}
                        </p>
                      </div>
                    </div>
                    <div onClick={(e) => e.stopPropagation()}>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-40">
                          {bot.status !== "running" ? (
                            <DropdownMenuItem onClick={() => handleToggleBot(bot)}>
                              <Play className="mr-2 h-4 w-4" />
                              启动
                            </DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem onClick={() => handleToggleBot(bot)}>
                              <Square className="mr-2 h-4 w-4" />
                              停止
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => handleDelete(bot)}
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            删除
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>

                  {/* 网格可视化 */}
                  <GridVisualization bot={bot} />

                  {/* 价格信息 */}
                  <div className="mt-3 p-3 rounded-lg bg-muted/50">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">当前价格</span>
                      <span className="text-xs text-muted-foreground">
                        区间: ${formatNumber(bot.lower_price, 0)} - ${formatNumber(bot.upper_price, 0)}
                      </span>
                    </div>
                    <p className="text-xl font-bold mt-1 text-cyan-400 font-mono">
                      ${formatNumber(bot.current_price)}
                    </p>
                  </div>

                  {/* 合约信息 + 统计 */}
                  <div className="grid grid-cols-5 gap-2 mt-3 text-center">
                    <div className="p-2 rounded-lg bg-amber-400/10">
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wide">杠杆</p>
                      <p className="text-sm font-bold mt-0.5 text-amber-400">{bot.leverage}x</p>
                    </div>
                    <div className="p-2 rounded-lg bg-muted/30">
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wide">网格</p>
                      <p className="text-sm font-bold mt-0.5">{bot.grid_count}</p>
                    </div>
                    <div className="p-2 rounded-lg bg-muted/30">
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wide">运行</p>
                      <p className="text-sm font-bold mt-0.5">{formatUptime(bot.uptime)}</p>
                    </div>
                    <div className="p-2 rounded-lg bg-muted/30">
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wide">成交</p>
                      <p className="text-sm font-bold mt-0.5">{bot.total_trades}</p>
                    </div>
                    <div className="p-2 rounded-lg bg-muted/30">
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wide">挂单</p>
                      <p className="text-sm font-bold mt-0.5">{bot.active_orders_count}</p>
                    </div>
                  </div>

                  {/* 保证金 & 模式 & 错误 */}
                  <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                    <span className="flex items-center gap-2">
                      <span>保证金: <span className="text-foreground font-medium">${formatNumber(bot.total_investment)}</span></span>
                      <Badge variant="outline" className="text-[9px] px-1.5 py-0 rounded">
                        {bot.margin_type === "CROSSED" ? "全仓" : "逐仓"}
                      </Badge>
                    </span>
                    {bot.errors_count > 0 && (
                      <span className="text-amber-400 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        {bot.errors_count} 错误
                      </span>
                    )}
                  </div>

                  {/* 利润统计 */}
                  {bot.status === "running" && (
                    <div className="mt-3 flex items-center justify-between text-xs py-2 px-3 rounded-lg bg-emerald-400/10 border border-emerald-400/20">
                      <span className="text-muted-foreground">已实现利润</span>
                      <div className="flex items-center gap-2">
                        <span className="text-emerald-400 font-bold font-mono">
                          {bot.profit > 0 ? "+" : ""}${formatNumber(bot.profit, 4)}
                        </span>
                        <Badge variant="outline" className="text-[10px] bg-emerald-400/20 text-emerald-400 border-none px-1 py-0">
                          {bot.profit_percent > 0 ? "+" : ""}{formatNumber(bot.profit_percent, 2)}%
                        </Badge>
                      </div>
                    </div>
                  )}

                  {/* 底部控制 */}
                  <div className="flex items-center justify-between pt-3 mt-3 border-t">
                    <Badge
                      variant={bot.status === "running" ? "default" : "outline"}
                      className={`text-[11px] font-bold tracking-wider rounded-full px-3 py-1 ${
                        bot.status === "running"
                          ? "bg-emerald-400/20 text-emerald-400 border-emerald-400/30"
                          : bot.status === "error"
                          ? "bg-red-400/20 text-red-400 border-red-400/30"
                          : "bg-slate-400/20 text-slate-400 border-slate-400/30"
                      }`}
                    >
                      {bot.status === "running" ? "运行中" : bot.status === "error" ? "异常" : "已停止"}
                    </Badge>
                    <div onClick={(e) => e.stopPropagation()}>
                      {actionLoading === bot.id ? (
                        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                      ) : (
                        <Switch
                          checked={bot.status === "running"}
                          onCheckedChange={() => handleToggleBot(bot)}
                        />
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* 创建对话框 */}
      <CreateBotDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreated={fetchBots}
      />
    </div>
  )
}
