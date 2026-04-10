"use client"

import { useState } from "react"
import { Sidebar } from "@/components/dashboard/sidebar"
import { notifySuccess, notifyInfo, notifyWarning } from "@/hooks/use-notify"
import { Card, CardContent } from "@/components/ui/card"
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
  Play,
  Pause,
  Trash2,
  Clock,
  CheckCircle2,
  XCircle,
  History
} from "lucide-react"

const tasks = [
  {
    id: "task_1",
    name: "数据备份",
    description: "备份交易数据和配置到云存储",
    schedule: "0 2 * * *",
    scheduleText: "每天 02:00",
    nextRun: "2024-01-15 02:00:00",
    nextRunText: "8小时后",
    lastRun: "2024-01-14 02:00:00",
    lastRunStatus: "success",
    enabled: true,
    runCount: 142,
    avgDuration: "2.3s"
  },
  {
    id: "task_2",
    name: "日志清理",
    description: "清理超过7天的日志文件",
    schedule: "0 0 * * 0",
    scheduleText: "每周日 00:00",
    nextRun: "2024-01-21 00:00:00",
    nextRunText: "3天后",
    lastRun: "2024-01-14 00:00:00",
    lastRunStatus: "success",
    enabled: true,
    runCount: 24,
    avgDuration: "5.1s"
  },
  {
    id: "task_3",
    name: "策略同步",
    description: "从远程仓库同步交易策略配置",
    schedule: "0 * * * *",
    scheduleText: "每小时",
    nextRun: "2024-01-14 19:00:00",
    nextRunText: "23分钟后",
    lastRun: "2024-01-14 18:00:00",
    lastRunStatus: "success",
    enabled: true,
    runCount: 1205,
    avgDuration: "0.8s"
  },
  {
    id: "task_4",
    name: "健康检查",
    description: "检查所有机器人的运行状态",
    schedule: "*/5 * * * *",
    scheduleText: "每5分钟",
    nextRun: "2024-01-14 18:40:00",
    nextRunText: "2分钟后",
    lastRun: "2024-01-14 18:35:00",
    lastRunStatus: "failed",
    enabled: false,
    runCount: 8640,
    avgDuration: "0.3s"
  },
  {
    id: "task_5",
    name: "日报生成",
    description: "生成每日交易报告并推送",
    schedule: "0 20 * * *",
    scheduleText: "每天 20:00",
    nextRun: "2024-01-14 20:00:00",
    nextRunText: "1小时后",
    lastRun: "2024-01-13 20:00:00",
    lastRunStatus: "success",
    enabled: true,
    runCount: 45,
    avgDuration: "12.5s"
  },
]

const schedulePresets = [
  { value: "*/5 * * * *", label: "每5分钟" },
  { value: "*/15 * * * *", label: "每15分钟" },
  { value: "0 * * * *", label: "每小时" },
  { value: "0 */6 * * *", label: "每6小时" },
  { value: "0 0 * * *", label: "每天 00:00" },
  { value: "0 2 * * *", label: "每天 02:00" },
  { value: "0 0 * * 0", label: "每周日" },
  { value: "0 0 1 * *", label: "每月1号" },
]

export default function TasksPage() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
      
      <main className={`flex-1 transition-all ${sidebarCollapsed ? "ml-16" : "ml-60"}`}>
        <div className="p-8">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-xl font-medium">定时任务</h1>
              <p className="text-sm text-muted-foreground">管理计划任务和自动化作业</p>
            </div>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <Plus className="mr-2 h-4 w-4" />
                  新建任务
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>新建定时任务</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">任务名称</label>
                    <Input placeholder="例如：数据备份" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">描述</label>
                    <Input placeholder="任务描述（可选）" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">执行周期</label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="选择预设或自定义" />
                      </SelectTrigger>
                      <SelectContent>
                        {schedulePresets.map((preset) => (
                          <SelectItem key={preset.value} value={preset.value}>
                            {preset.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Cron 表达式</label>
                    <Input placeholder="* * * * *" className="font-mono" />
                    <p className="text-xs text-muted-foreground">分 时 日 月 周</p>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">执行命令</label>
                    <Input placeholder="脚本路径或命令" className="font-mono" />
                  </div>
                  <div className="flex justify-end gap-2 pt-4">
                    <Button variant="outline" onClick={() => setDialogOpen(false)}>取消</Button>
                    <Button onClick={() => { setDialogOpen(false); notifySuccess("任务创建成功") }}>创建</Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-3">
            {tasks.map((task) => (
              <Card key={task.id} className={`border-border ${!task.enabled ? "opacity-60" : ""}`}>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`h-9 w-9 rounded-lg flex items-center justify-center ${
                        task.lastRunStatus === "success" ? "bg-green-500/10" : "bg-red-500/10"
                      }`}>
                        {task.lastRunStatus === "success" ? (
                          <CheckCircle2 className="h-4 w-4 text-green-500" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-500" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-medium">{task.name}</h3>
                          <code className="text-[10px] text-muted-foreground bg-secondary px-1.5 py-0.5 rounded font-mono">
                            {task.schedule}
                          </code>
                        </div>
                        <p className="text-sm text-muted-foreground">{task.description}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-6">
                      <div className="text-right hidden sm:block">
                        <div className="flex items-center gap-1 text-sm">
                          <Clock className="h-3 w-3 text-muted-foreground" />
                          <span>{task.scheduleText}</span>
                        </div>
                        <p className="text-xs text-muted-foreground">下次: {task.nextRunText}</p>
                      </div>

                      <div className="text-right hidden lg:block">
                        <p className="text-sm">{task.runCount} 次</p>
                        <p className="text-xs text-muted-foreground">平均 {task.avgDuration}</p>
                      </div>

                      <Switch checked={task.enabled} />
                      
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => notifySuccess("任务已启动", task.name)}>
                            <Play className="mr-2 h-4 w-4" />
                            立即执行
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => notifyInfo("任务已暂停", task.name)}>
                            <Pause className="mr-2 h-4 w-4" />
                            暂停
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <History className="mr-2 h-4 w-4" />
                            执行历史
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive" onClick={() => notifyWarning("任务已删除", task.name)}>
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

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <Card className="border-border">
              <CardContent className="p-4">
                <p className="text-2xl font-semibold">{tasks.length}</p>
                <p className="text-sm text-muted-foreground">总任务数</p>
              </CardContent>
            </Card>
            <Card className="border-border">
              <CardContent className="p-4">
                <p className="text-2xl font-semibold">{tasks.filter(t => t.enabled).length}</p>
                <p className="text-sm text-muted-foreground">运行中</p>
              </CardContent>
            </Card>
            <Card className="border-border">
              <CardContent className="p-4">
                <p className="text-2xl font-semibold">{tasks.reduce((acc, t) => acc + t.runCount, 0)}</p>
                <p className="text-sm text-muted-foreground">总执行次数</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
