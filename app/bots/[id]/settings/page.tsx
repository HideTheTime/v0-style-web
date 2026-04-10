"use client"

import { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { notifySuccess } from "@/hooks/use-notify"
import { Sidebar } from "@/components/dashboard/sidebar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ArrowLeft } from "lucide-react"

const botData: Record<string, { name: string; description: string }> = {
  "1": { name: "Trading Bot", description: "自动交易策略执行" },
  "2": { name: "Data Collector", description: "市场数据采集" },
  "3": { name: "Alert Bot", description: "价格预警通知" },
  "4": { name: "Backup Service", description: "数据备份服务" },
}

export default function BotSettingsPage() {
  const params = useParams()
  const router = useRouter()
  const [collapsed, setCollapsed] = useState(false)
  const [saved, setSaved] = useState(false)
  
  const botId = params.id as string
  const bot = botData[botId] || { name: "Unknown Bot", description: "" }

  const [settings, setSettings] = useState({
    name: bot.name,
    enabled: true,
    autoRestart: true,
    maxRetries: "3",
    logLevel: "info",
    notifyOnError: true,
    notifyOnStop: false,
    apiKey: "",
    apiSecret: "",
    exchange: "binance",
    testMode: false,
  })

  const handleSave = () => {
    setSaved(true)
    notifySuccess("设置已保存", settings.name)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="min-h-screen bg-background">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
      
      <main className={`transition-all ${collapsed ? "ml-16" : "ml-60"}`}>
        <div className="p-6 max-w-xl">
          {/* Header */}
          <div className="mb-8">
            <button 
              className="mb-4 flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
              onClick={() => router.back()}
            >
              <ArrowLeft className="h-4 w-4" />
              <span>返回</span>
            </button>
            <h1 className="text-lg font-medium">{bot.name}</h1>
            <p className="text-sm text-muted-foreground">设置</p>
          </div>

          <div className="space-y-8">
            {/* Basic */}
            <section>
              <h2 className="mb-4 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                基本
              </h2>
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-sm">名称</label>
                  <Input 
                    value={settings.name}
                    onChange={(e) => setSettings({ ...settings, name: e.target.value })}
                    className="h-9 max-w-xs"
                  />
                </div>

                <div className="flex items-center justify-between py-1">
                  <div>
                    <p className="text-sm">启用</p>
                    <p className="text-xs text-muted-foreground">开启后自动运行</p>
                  </div>
                  <Switch 
                    checked={settings.enabled}
                    onCheckedChange={(v) => setSettings({ ...settings, enabled: v })}
                  />
                </div>

                <div className="flex items-center justify-between py-1">
                  <div>
                    <p className="text-sm">自动重启</p>
                    <p className="text-xs text-muted-foreground">异常退出后重启</p>
                  </div>
                  <Switch 
                    checked={settings.autoRestart}
                    onCheckedChange={(v) => setSettings({ ...settings, autoRestart: v })}
                  />
                </div>

                <div className="flex items-center justify-between py-1">
                  <label className="text-sm">最大重试</label>
                  <Input 
                    type="number"
                    value={settings.maxRetries}
                    onChange={(e) => setSettings({ ...settings, maxRetries: e.target.value })}
                    className="h-8 w-20 text-center font-mono"
                  />
                </div>

                <div className="flex items-center justify-between py-1">
                  <label className="text-sm">日志级别</label>
                  <Select 
                    value={settings.logLevel} 
                    onValueChange={(v) => setSettings({ ...settings, logLevel: v })}
                  >
                    <SelectTrigger className="h-8 w-24">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="debug">Debug</SelectItem>
                      <SelectItem value="info">Info</SelectItem>
                      <SelectItem value="warn">Warn</SelectItem>
                      <SelectItem value="error">Error</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </section>

            {/* Notifications */}
            <section>
              <h2 className="mb-4 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                通知
              </h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between py-1">
                  <div>
                    <p className="text-sm">错误通知</p>
                    <p className="text-xs text-muted-foreground">发生错误时推送</p>
                  </div>
                  <Switch 
                    checked={settings.notifyOnError}
                    onCheckedChange={(v) => setSettings({ ...settings, notifyOnError: v })}
                  />
                </div>

                <div className="flex items-center justify-between py-1">
                  <div>
                    <p className="text-sm">停止通知</p>
                    <p className="text-xs text-muted-foreground">机器人停止时推送</p>
                  </div>
                  <Switch 
                    checked={settings.notifyOnStop}
                    onCheckedChange={(v) => setSettings({ ...settings, notifyOnStop: v })}
                  />
                </div>
              </div>
            </section>

            {/* Exchange */}
            <section>
              <h2 className="mb-4 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                交易所
              </h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between py-1">
                  <label className="text-sm">平台</label>
                  <Select 
                    value={settings.exchange} 
                    onValueChange={(v) => setSettings({ ...settings, exchange: v })}
                  >
                    <SelectTrigger className="h-8 w-28">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="binance">Binance</SelectItem>
                      <SelectItem value="okx">OKX</SelectItem>
                      <SelectItem value="bybit">Bybit</SelectItem>
                      <SelectItem value="gate">Gate.io</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm">API Key</label>
                  <Input 
                    type="password"
                    value={settings.apiKey}
                    onChange={(e) => setSettings({ ...settings, apiKey: e.target.value })}
                    placeholder="••••••••"
                    className="h-9 font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm">API Secret</label>
                  <Input 
                    type="password"
                    value={settings.apiSecret}
                    onChange={(e) => setSettings({ ...settings, apiSecret: e.target.value })}
                    placeholder="••••••••"
                    className="h-9 font-mono"
                  />
                </div>

                <div className="flex items-center justify-between py-1">
                  <div>
                    <p className="text-sm">测试模式</p>
                    <p className="text-xs text-muted-foreground">使用模拟账户</p>
                  </div>
                  <Switch 
                    checked={settings.testMode}
                    onCheckedChange={(v) => setSettings({ ...settings, testMode: v })}
                  />
                </div>
              </div>
            </section>

            {/* Actions */}
            <div className="flex items-center gap-3 pt-4">
              <Button size="sm" onClick={handleSave}>
                {saved ? "已保存" : "保存"}
              </Button>
              <Button variant="ghost" size="sm" onClick={() => router.back()}>
                取消
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
