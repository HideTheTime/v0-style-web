"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Clock } from "lucide-react"

const tasks = [
  { name: "数据备份", schedule: "每天 02:00", nextRun: "8h 后", status: "active" },
  { name: "日志清理", schedule: "每周日 00:00", nextRun: "3d 后", status: "active" },
  { name: "策略同步", schedule: "每小时", nextRun: "23m 后", status: "active" },
  { name: "健康检查", schedule: "每5分钟", nextRun: "2m 后", status: "paused" },
]

export function ScheduledTasks() {
  return (
    <Card className="border-border">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-muted-foreground" />
          <CardTitle className="text-base font-medium">定时任务</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {tasks.map((task) => (
            <div 
              key={task.name}
              className="flex items-center justify-between py-2 border-b border-border last:border-0"
            >
              <div>
                <p className="text-sm font-medium">{task.name}</p>
                <p className="text-xs text-muted-foreground">{task.schedule}</p>
              </div>
              <div className="text-right">
                <Badge 
                  variant={task.status === "active" ? "secondary" : "outline"}
                  className="text-[10px] h-5"
                >
                  {task.nextRun}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
