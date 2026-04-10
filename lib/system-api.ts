const DEFAULT_PYTHON_API_BASE_URL = "http://127.0.0.1:8000"

export type SystemMetric = {
  label: string
  value: number
  unit: string
  progress: number
}

export type SystemStatusResponse = {
  timestamp: string
  hostname: string
  platform: string
  uptime_seconds: number
  cpu_percent: number
  memory_percent: number
  disk_percent: number
  network_mb_s: number
  metrics: SystemMetric[]
}

function normalizeBaseUrl(value: string | undefined) {
  const trimmed = value?.trim()
  if (!trimmed) return DEFAULT_PYTHON_API_BASE_URL
  return trimmed.endsWith("/") ? trimmed.slice(0, -1) : trimmed
}

export function getPythonApiBaseUrl() {
  return normalizeBaseUrl(process.env.NEXT_PUBLIC_PYTHON_API_BASE_URL)
}

export function getSystemStatusUrl() {
  return `${getPythonApiBaseUrl()}/api/system/status`
}

export async function fetchSystemStatus(signal?: AbortSignal) {
  const response = await fetch(getSystemStatusUrl(), {
    headers: { Accept: "application/json" },
    cache: "no-store",
    signal,
  })

  if (!response.ok) {
    throw new Error(`系统状态接口异常: HTTP ${response.status}`)
  }

  return (await response.json()) as SystemStatusResponse
}
