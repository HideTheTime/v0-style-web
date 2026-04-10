"use client"

import { useState } from "react"
import { Sidebar } from "@/components/dashboard/sidebar"
import { ShortcutSettingsCard } from "@/components/dashboard/shortcut-settings-card"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { 
  Save, 
  Key, 
  Bell, 
  Shield, 
  Database,
  Globe,
  Bot
} from "lucide-react"

export default function SettingsPage() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
      
      <main className={`flex-1 transition-all duration-300 ${sidebarCollapsed ? "ml-16" : "ml-56"}`}>
        <div className="p-8">
          <div className="mb-6">
            <h1 className="text-xl font-medium">设置</h1>
            <p className="text-sm text-muted-foreground">系统配置和偏好设置</p>
          </div>

          <div className="max-w-2xl space-y-6">
            {/* 通用设置 */}
            <Card className="p-6">
              <div className="mb-4 flex items-center gap-2">
                <Globe className="h-4 w-4 text-muted-foreground" />
                <h2 className="font-medium">通用设置</h2>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm">语言</p>
                    <p className="text-xs text-muted-foreground">选择界面显示语言</p>
                  </div>
                  <Select defaultValue="zh">
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="zh">简体中文</SelectItem>
                      <SelectItem value="en">English</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm">时区</p>
                    <p className="text-xs text-muted-foreground">用于日志和任务调度</p>
                  </div>
                  <Select defaultValue="asia">
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="asia">Asia/Shanghai</SelectItem>
                      <SelectItem value="utc">UTC</SelectItem>
                      <SelectItem value="us">America/New_York</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm">深色模式</p>
                    <p className="text-xs text-muted-foreground">切换界面主题</p>
                  </div>
                  <Switch />
                </div>
              </div>
            </Card>

            <ShortcutSettingsCard />

            {/* 通知设置 */}
            <Card className="p-6">
              <div className="mb-4 flex items-center gap-2">
                <Bell className="h-4 w-4 text-muted-foreground" />
                <h2 className="font-medium">通知设置</h2>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm">交易通知</p>
                    <p className="text-xs text-muted-foreground">订单成交时发送通知</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm">异常告警</p>
                    <p className="text-xs text-muted-foreground">机器人异常时立即通知</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm">日报汇总</p>
                    <p className="text-xs text-muted-foreground">每日发送收益汇总</p>
                  </div>
                  <Switch />
                </div>
                <Separator />
                <div>
                  <label className="text-sm">Telegram Bot Token</label>
                  <Input className="mt-2" placeholder="输入 Telegram Bot Token" type="password" />
                </div>
                <div>
                  <label className="text-sm">Chat ID</label>
                  <Input className="mt-2" placeholder="输入 Chat ID" />
                </div>
              </div>
            </Card>

            {/* API 设置 */}
            <Card className="p-6">
              <div className="mb-4 flex items-center gap-2">
                <Key className="h-4 w-4 text-muted-foreground" />
                <h2 className="font-medium">API 设置</h2>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-sm">API 密钥</label>
                  <div className="mt-2 flex gap-2">
                    <Input value="sk-****************************" disabled className="font-mono" />
                    <Button variant="outline" size="sm">重新生成</Button>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">用于外部系统调用</p>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm">启用 API</p>
                    <p className="text-xs text-muted-foreground">允许通过 API 控制机器人</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm">限流</p>
                    <p className="text-xs text-muted-foreground">API 请求限制</p>
                  </div>
                  <Select defaultValue="100">
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="50">50/分钟</SelectItem>
                      <SelectItem value="100">100/分钟</SelectItem>
                      <SelectItem value="500">500/分钟</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </Card>

            {/* AI 风控配置 */}
            <Card className="p-6 border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.05)]">
              <div className="mb-4 flex items-center gap-2">
                <Bot className="h-4 w-4 text-cyan-500" />
                <h2 className="font-medium text-cyan-600 dark:text-cyan-400">AI 多智能体配置 (CrewAI)</h2>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-sm">LLM API Key (NIM / OpenAI)</label>
                  <Input className="mt-2 font-mono text-xs" placeholder="sk-****************************" type="password" />
                  <p className="mt-1 text-xs text-muted-foreground">用于驱动背后的多智能体分析模型</p>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm">决策引擎选型</p>
                    <p className="text-xs text-muted-foreground">用于行情分析与风控的主干模型</p>
                  </div>
                  <Select defaultValue="llama3">
                    <SelectTrigger className="w-40 font-mono text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="llama3">Llama 3 70B</SelectItem>
                      <SelectItem value="gpt4o">GPT-4o</SelectItem>
                      <SelectItem value="claude35">Claude 3.5 Sonnet</SelectItem>
                      <SelectItem value="deepseek">DeepSeek V2</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm">智能体温度 (Temperature)</p>
                    <p className="text-xs text-muted-foreground">温度越低，AI 计算越严谨且不易幻觉</p>
                  </div>
                  <Select defaultValue="0.2">
                    <SelectTrigger className="w-24 font-mono text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0.0">0.0 (绝对理性)</SelectItem>
                      <SelectItem value="0.2">0.2</SelectItem>
                      <SelectItem value="0.5">0.5</SelectItem>
                      <SelectItem value="0.8">0.8 (发散)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-amber-600 dark:text-amber-500 font-medium">深度介入: 自动拦截熔断交易</p>
                    <p className="text-xs text-muted-foreground">如果 AI 检测到极端穿仓风险，是否主动抛出异常拦截网格挂单！</p>
                  </div>
                  <Switch className="data-[state=checked]:bg-amber-500" />
                </div>
              </div>
            </Card>

            {/* 安全设置 */}
            <Card className="p-6">
              <div className="mb-4 flex items-center gap-2">
                <Shield className="h-4 w-4 text-muted-foreground" />
                <h2 className="font-medium">安全设置</h2>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm">双因素认证</p>
                    <p className="text-xs text-muted-foreground">增强账户安全性</p>
                  </div>
                  <Switch />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm">登录通知</p>
                    <p className="text-xs text-muted-foreground">新设备登录时发送通知</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <Separator />
                <div>
                  <label className="text-sm">IP 白名单</label>
                  <Input className="mt-2" placeholder="输入允许的 IP 地址，用逗号分隔" />
                  <p className="mt-1 text-xs text-muted-foreground">留空则不限制</p>
                </div>
              </div>
            </Card>

            {/* 数据设置 */}
            <Card className="p-6">
              <div className="mb-4 flex items-center gap-2">
                <Database className="h-4 w-4 text-muted-foreground" />
                <h2 className="font-medium">数据管理</h2>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm">日志保留</p>
                    <p className="text-xs text-muted-foreground">自动清理旧日志</p>
                  </div>
                  <Select defaultValue="30">
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="7">7 天</SelectItem>
                      <SelectItem value="30">30 天</SelectItem>
                      <SelectItem value="90">90 天</SelectItem>
                      <SelectItem value="0">永久保留</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm">自动备份</p>
                    <p className="text-xs text-muted-foreground">定期备份配置和数据</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <Separator />
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">导出数据</Button>
                  <Button variant="outline" size="sm">导入数据</Button>
                </div>
              </div>
            </Card>

            <div className="flex justify-end">
              <Button>
                <Save className="mr-2 h-4 w-4" />
                保存设置
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
