"use client"

import { useState } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { notifySuccess, notifyInfo } from "@/hooks/use-notify"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { 
  Play, 
  Square, 
  RotateCcw,
  MoreHorizontal,
  Circle,
  Settings,
  ListOrdered
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"

interface Bot {
  id: string
  name: string
  description: string
  status: "running" | "stopped" | "error"
  uptime?: string
  enabled: boolean
}

const initialBots: Bot[] = [
  {
    id: "1",
    name: "Trading Bot",
    description: "自动交易策略执行",
    status: "running",
    uptime: "2d 14h",
    enabled: true,
  },
  {
    id: "2", 
    name: "Data Collector",
    description: "市场数据采集",
    status: "running",
    uptime: "5d 3h",
    enabled: true,
  },
  {
    id: "3",
    name: "Alert Bot",
    description: "价格预警通知",
    status: "stopped",
    enabled: false,
  },
  {
    id: "4",
    name: "Backup Service",
    description: "数据备份服务",
    status: "error",
    enabled: true,
  },
]

export function BotStatus() {
  const [bots, setBots] = useState<Bot[]>(initialBots)

  const toggleBot = (id: string) => {
    const bot = bots.find(b => b.id === id)
    const newEnabled = bot ? !bot.enabled : false
    
    setBots(bots.map(b => 
      b.id === id 
        ? { 
            ...b, 
            enabled: newEnabled,
            status: newEnabled ? "running" : "stopped",
            uptime: newEnabled ? "0s" : undefined
          }
        : b
    ))
    
    if (bot) {
      if (newEnabled) {
        notifySuccess(`${bot.name} 已启动`)
      } else {
        notifyInfo(`${bot.name} 已停止`)
      }
    }
  }

  const startBot = (id: string) => {
    const bot = bots.find(b => b.id === id)
    setBots(bots.map(b => 
      b.id === id ? { ...b, enabled: true, status: "running", uptime: "0s" } : b
    ))
    if (bot) notifySuccess(`${bot.name} 已启动`)
  }

  const stopBot = (id: string) => {
    const bot = bots.find(b => b.id === id)
    setBots(bots.map(b => 
      b.id === id ? { ...b, enabled: false, status: "stopped", uptime: undefined } : b
    ))
    if (bot) notifyInfo(`${bot.name} 已停止`)
  }

  const restartBot = (id: string) => {
    const bot = bots.find(b => b.id === id)
    setBots(bots.map(b => 
      b.id === id ? { ...b, status: "running", uptime: "0s" } : b
    ))
    if (bot) notifySuccess(`${bot.name} 已重启`)
  }

  return (
    <Card className="border-border">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-medium">机器人状态</CardTitle>
          <span className="text-xs text-muted-foreground">
            {bots.filter(b => b.status === "running").length}/{bots.length} 运行中
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {bots.map((bot, index) => (
          <motion.div
            key={bot.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.2, delay: index * 0.05 }}
            whileHover={{ 
              scale: 1.01,
              transition: { duration: 0.15 }
            }}
            className={`flex items-center justify-between rounded-xl p-4 cursor-default hover:bg-secondary/50 transition-colors ${
              bot.status === "running" 
                ? "breathing-border bg-emerald-500/5" 
                : "border border-border"
            }`}
          >
            <div className="flex items-center gap-4">
              <motion.div 
                className="relative"
                animate={bot.status === "running" ? { 
                  scale: [1, 1.2, 1],
                } : {}}
                transition={{ 
                  duration: 2, 
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              >
                <Circle 
                  className={`h-2.5 w-2.5 fill-current ${
                    bot.status === "running" ? "text-emerald-400" :
                    bot.status === "error" ? "text-red-400" : "text-muted-foreground"
                  }`}
                />
              </motion.div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{bot.name}</span>
                  {bot.status === "error" && (
                    <Badge variant="destructive" className="h-5 text-[10px] px-2.5 font-bold tracking-wider bg-red-400/20 text-red-400 border-red-400/30">
                      异常
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">{bot.description}</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {bot.uptime && (
                <span className="text-xs text-muted-foreground font-mono">
                  {bot.uptime}
                </span>
              )}
              
              <Switch
                checked={bot.enabled}
                onCheckedChange={() => toggleBot(bot.id)}
              />

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-40">
                  <DropdownMenuItem onClick={() => startBot(bot.id)}>
                    <Play className="mr-2 h-4 w-4" />
                    启动
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => stopBot(bot.id)}>
                    <Square className="mr-2 h-4 w-4" />
                    停止
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => restartBot(bot.id)}>
                    <RotateCcw className="mr-2 h-4 w-4" />
                    重启
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href={`/bots/${bot.id}/orders`}>
                      <ListOrdered className="mr-2 h-4 w-4" />
                      挂单管理
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href={`/bots/${bot.id}/settings`}>
                      <Settings className="mr-2 h-4 w-4" />
                      设置
                    </Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </motion.div>
        ))}
      </CardContent>
    </Card>
  )
}
