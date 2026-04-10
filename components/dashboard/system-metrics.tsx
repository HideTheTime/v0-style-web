"use client"

import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { fetchSystemStatus, type SystemStatusResponse } from "@/lib/system-api"

const REFRESH_INTERVAL_MS = 4000

const fallbackStatus: SystemStatusResponse = {
  timestamp: "",
  hostname: "python-backend",
  platform: "unknown",
  uptime_seconds: 0,
  cpu_percent: 0,
  memory_percent: 0,
  disk_percent: 0,
  network_mb_s: 0,
  metrics: [
    { label: "CPU", value: 0, unit: "%", progress: 0 },
    { label: "内存", value: 0, unit: "%", progress: 0 },
    { label: "磁盘", value: 0, unit: "%", progress: 0 },
    { label: "网络", value: 0, unit: "MB/s", progress: 0 },
  ],
}

function formatMetricValue(value: number, unit: string) {
  if (unit === "%") {
    return `${Math.round(value)}${unit}`
  }

  return `${value.toFixed(value >= 10 ? 1 : 2)}${unit}`
}

export function SystemMetrics() {
  const activeRequestRef = useRef<AbortController | null>(null)
  const [status, setStatus] = useState<SystemStatusResponse>(fallbackStatus)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadSystemStatus = useEffectEvent(async () => {
    activeRequestRef.current?.abort()

    const controller = new AbortController()
    activeRequestRef.current = controller

    try {
      const nextStatus = await fetchSystemStatus(controller.signal)
      setStatus(nextStatus)
      setError(null)
    } catch (nextError) {
      if (controller.signal.aborted) {
        return
      }

      setError(
        nextError instanceof Error ? nextError.message : "无法连接 Python 系统状态接口"
      )
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false)
      }
    }
  })

  useEffect(() => {
    void loadSystemStatus()

    const timer = window.setInterval(() => {
      void loadSystemStatus()
    }, REFRESH_INTERVAL_MS)

    return () => {
      window.clearInterval(timer)
      activeRequestRef.current?.abort()
    }
  }, [loadSystemStatus])

  const subtitle = useMemo(() => {
    if (error) {
      return "Python FastAPI 后端未连接，当前显示最近一次可用数据。"
    }

    if (isLoading) {
      return "正在从 Python FastAPI 后端读取系统指标..."
    }

    return `Python FastAPI · ${status.hostname}`
  }, [error, isLoading, status.hostname])

  return (
    <Card className="border-border">
      <CardHeader className="pb-4">
        <CardTitle className="text-base font-medium">系统状态</CardTitle>
        <CardDescription>{subtitle}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {status.metrics.map((metric) => (
          <div key={metric.label} className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">{metric.label}</span>
              <span className="font-mono">
                {formatMetricValue(metric.value, metric.unit)}
              </span>
            </div>
            <Progress value={metric.progress} className="h-1.5" />
          </div>
        ))}
        {error && <p className="text-xs text-amber-500">{error}</p>}
      </CardContent>
    </Card>
  )
}
