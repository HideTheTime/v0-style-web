"use client"

import { useState } from "react"
import { Sidebar } from "@/components/dashboard/sidebar"
import { notifySuccess, notifyInfo, notifyWarning } from "@/hooks/use-notify"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { 
  Plus, 
  MoreHorizontal, 
  Copy, 
  Trash2, 
  ExternalLink,
  Check,
  Webhook,
  Clock
} from "lucide-react"

const webhooks = [
  {
    id: "wh_1",
    name: "交易信号",
    url: "https://api.example.com/webhook/abc123",
    secret: "whsec_xxx...xxx",
    events: ["order.created", "order.filled"],
    enabled: true,
    lastTriggered: "2分钟前",
    successRate: 98.5
  },
  {
    id: "wh_2", 
    name: "系统告警",
    url: "https://hooks.slack.com/services/xxx",
    secret: "whsec_yyy...yyy",
    events: ["bot.error", "bot.stopped"],
    enabled: true,
    lastTriggered: "1小时前",
    successRate: 100
  },
  {
    id: "wh_3",
    name: "日报推送",
    url: "https://api.telegram.org/bot/xxx",
    secret: "whsec_zzz...zzz",
    events: ["report.daily"],
    enabled: false,
    lastTriggered: "3天前",
    successRate: 95.2
  },
]

const eventTypes = [
  { value: "order.created", label: "订单创建" },
  { value: "order.filled", label: "订单成交" },
  { value: "order.cancelled", label: "订单取消" },
  { value: "bot.started", label: "机器人启动" },
  { value: "bot.stopped", label: "机器人停止" },
  { value: "bot.error", label: "机器人错误" },
  { value: "report.daily", label: "每日报告" },
]

export default function WebhooksPage() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    notifyInfo("已复制到剪贴板")
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
      
      <main className={`flex-1 transition-all ${sidebarCollapsed ? "ml-16" : "ml-60"}`}>
        <div className="p-8">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-xl font-medium">Webhooks</h1>
              <p className="text-sm text-muted-foreground">管理事件通知和回调</p>
            </div>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <Plus className="mr-2 h-4 w-4" />
                  添加 Webhook
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>新建 Webhook</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">名称</label>
                    <Input placeholder="例如：交易通知" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">URL</label>
                    <Input placeholder="https://" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">事件类型</label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="选择事件" />
                      </SelectTrigger>
                      <SelectContent>
                        {eventTypes.map((event) => (
                          <SelectItem key={event.value} value={event.value}>
                            {event.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground">可多选，创建后在详情中添加</p>
                  </div>
                  <div className="flex justify-end gap-2 pt-4">
                    <Button variant="outline" onClick={() => setDialogOpen(false)}>取消</Button>
                    <Button onClick={() => { setDialogOpen(false); notifySuccess("Webhook 创建成功") }}>创建</Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="space-y-4">
            {webhooks.map((webhook) => (
              <Card key={webhook.id} className="border-border">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="mt-0.5 h-9 w-9 rounded-lg bg-secondary flex items-center justify-center">
                        <Webhook className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-medium">{webhook.name}</h3>
                          <Badge 
                            variant={webhook.enabled ? "secondary" : "outline"}
                            className="text-[10px] h-5"
                          >
                            {webhook.enabled ? "启用" : "禁用"}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2">
                          <code className="text-xs text-muted-foreground bg-secondary px-1.5 py-0.5 rounded">
                            {webhook.url.length > 40 ? webhook.url.slice(0, 40) + "..." : webhook.url}
                          </code>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-6 w-6"
                            onClick={() => copyToClipboard(webhook.url, webhook.id)}
                          >
                            {copiedId === webhook.id ? (
                              <Check className="h-3 w-3 text-green-500" />
                            ) : (
                              <Copy className="h-3 w-3" />
                            )}
                          </Button>
                        </div>
                        <div className="flex items-center gap-3 pt-1">
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            {webhook.lastTriggered}
                          </div>
                          <span className="text-xs text-muted-foreground">
                            成功率 {webhook.successRate}%
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex flex-wrap gap-1">
                        {webhook.events.slice(0, 2).map((event) => (
                          <Badge key={event} variant="outline" className="text-[10px] h-5 font-mono">
                            {event}
                          </Badge>
                        ))}
                        {webhook.events.length > 2 && (
                          <Badge variant="outline" className="text-[10px] h-5">
                            +{webhook.events.length - 2}
                          </Badge>
                        )}
                      </div>
                      <Switch checked={webhook.enabled} />
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => notifySuccess("测试发送成功", webhook.name)}>
                            <ExternalLink className="mr-2 h-4 w-4" />
                            测试发送
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => copyToClipboard(webhook.secret, `secret_${webhook.id}`)}>
                            <Copy className="mr-2 h-4 w-4" />
                            复制 Secret
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive" onClick={() => notifyWarning("Webhook 已删除", webhook.name)}>
                            <Trash2 className="mr-2 h-4 w-4" />
                            删除
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="mt-6 border-border bg-secondary/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">事件类型说明</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {eventTypes.map((event) => (
                  <div key={event.value} className="flex items-center gap-2 text-sm">
                    <code className="text-xs bg-background px-1.5 py-0.5 rounded font-mono">
                      {event.value}
                    </code>
                    <span className="text-muted-foreground">{event.label}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
