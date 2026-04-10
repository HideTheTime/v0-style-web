/**
 * Grid Bot API Service (USDT-M 合约)
 * 连接 Python 后端 (port 8000) 的 API 服务层
 * 所有接口均针对 U 本位永续合约
 */

const API_BASE = "http://127.0.0.1:8000"
const WS_BASE = "ws://127.0.0.1:8000"

// ─── Types ──────────────────────────────────

export interface GridBotConfig {
  name: string
  symbol: string
  upper_price: number
  lower_price: number
  grid_count: number
  total_investment: number
  leverage: number
  margin_type: "CROSSED" | "ISOLATED"
}

export interface GridBot {
  id: string
  name: string
  symbol: string
  market: string
  status: "running" | "stopped" | "error"
  upper_price: number
  lower_price: number
  grid_count: number
  grid_levels: number[]
  total_investment: number
  leverage: number
  margin_type: string
  current_price: number
  total_trades: number
  active_orders_count: number
  profit: number
  profit_percent: number
  created_at: number
  uptime: number
  errors_count: number
}

export interface GridBotDetail extends GridBot {
  qty_per_grid: number
  active_orders: Record<string, {
    order_id: number
    side: "BUY" | "SELL"
    price: number
    qty: number
    status: string
    time: number
  }>
  errors: Array<{
    time: number
    error: string
    action: string
    level?: number
  }>
}

export interface FuturesPosition {
  symbol: string
  positionAmt: number
  entryPrice: number
  markPrice: number
  unrealizedProfit: number
  liquidationPrice: number
  leverage: number
  marginType: string
  positionSide: string
}

export interface AccountInfo {
  totalWalletBalance: string
  totalUnrealizedProfit: string
  totalMarginBalance: string
  availableBalance: string
  totalCrossWalletBalance: string
  canTrade: boolean
  assets: Array<{
    asset: string
    walletBalance: string
    unrealizedProfit: string
    marginBalance: string
    availableBalance: string
    crossWalletBalance: string
  }>
  positions: FuturesPosition[]
  accountType: string
}

export interface TickerInfo {
  symbol: string
  price: number
  priceChange: number
  priceChangePercent: number
  high: number
  low: number
  volume: number
  market: string
}

export interface MarkPriceInfo {
  symbol: string
  markPrice: number
  indexPrice: number
  lastFundingRate: number
  nextFundingTime: number
}

export interface KlineData {
  time: number
  open: number
  high: number
  low: number
  close: number
  volume: number
}

export interface HealthStatus {
  status: string
  market: string
  testnet: boolean
  futures_url: string
  server_time: number
  active_bots: number
}

// ─── API Functions ──────────────────────────

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  })

  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.detail || `API Error: ${res.status}`)
  }

  return res.json()
}

/** 健康检查 */
export async function checkHealth(): Promise<HealthStatus> {
  return apiFetch("/api/health")
}

/** 获取账户信息 */
export async function getAccount(): Promise<AccountInfo> {
  return apiFetch("/api/account")
}

/** 获取实时价格 */
export async function getTicker(symbol: string): Promise<TickerInfo> {
  return apiFetch(`/api/ticker/${symbol}`)
}

/** 获取 K 线 */
export async function getKlines(symbol: string, interval = "1h", limit = 100): Promise<KlineData[]> {
  return apiFetch(`/api/klines/${symbol}?interval=${interval}&limit=${limit}`)
}

/** 获取合约挂单 */
export async function getOpenOrders(symbol?: string): Promise<any[]> {
  const query = symbol ? `?symbol=${symbol}` : ""
  return apiFetch(`/api/open-orders${query}`)
}

/** 获取当前持仓 */
export async function getPositions(symbol?: string): Promise<FuturesPosition[]> {
  const query = symbol ? `?symbol=${symbol}` : ""
  return apiFetch(`/api/positions${query}`)
}

/** 获取标记价格和资金费率 */
export async function getMarkPrice(symbol: string): Promise<MarkPriceInfo> {
  return apiFetch(`/api/mark-price/${symbol}`)
}

/** 修改杠杆 */
export async function changeLeverage(symbol: string, leverage: number): Promise<any> {
  return apiFetch("/api/leverage", {
    method: "POST",
    body: JSON.stringify({ symbol, leverage }),
  })
}

/** 修改保证金模式 */
export async function changeMarginType(symbol: string, margin_type: string): Promise<any> {
  return apiFetch("/api/margin-type", {
    method: "POST",
    body: JSON.stringify({ symbol, margin_type }),
  })
}

/** 创建 U 本位合约网格机器人 */
export async function createGridBot(config: GridBotConfig): Promise<{
  id: string
  message: string
  market: string
  leverage: number
  margin_type: string
  grid_levels: number[]
  qty_per_grid: number
  current_price: number
  setup_warnings: string[] | null
}> {
  return apiFetch("/api/grid-bot", {
    method: "POST",
    body: JSON.stringify(config),
  })
}

/** 获取所有网格机器人 */
export async function listGridBots(): Promise<GridBot[]> {
  return apiFetch("/api/grid-bots")
}

/** 获取单个机器人详情 */
export async function getGridBot(id: string): Promise<GridBotDetail> {
  return apiFetch(`/api/grid-bot/${id}`)
}

/** 启动机器人 */
export async function startGridBot(id: string): Promise<{ message: string }> {
  return apiFetch(`/api/grid-bot/${id}/start`, { method: "POST" })
}

/** 停止机器人 */
export async function stopGridBot(id: string): Promise<{ message: string }> {
  return apiFetch(`/api/grid-bot/${id}/stop`, { method: "POST" })
}

/** 删除机器人 */
export async function deleteGridBot(id: string): Promise<{ message: string }> {
  return apiFetch(`/api/grid-bot/${id}`, { method: "DELETE" })
}

/** 取消所有挂单 */
export async function cancelAllOrders(symbol?: string): Promise<{ message: string; count: number }> {
  const query = symbol ? `?symbol=${symbol}` : ""
  return apiFetch(`/api/cancel-all-orders${query}`, { method: "POST" })
}

// ─── WebSocket ──────────────────────────────

export type WsMessage =
  | { type: "trade"; bot_id: string; side: "BUY" | "SELL"; price: number; qty: number; time: number }
  | { type: "bot_update"; bot_id: string; current_price: number; total_trades: number; active_orders_count: number; status: string; uptime: number; profit: number; profit_percent: number }
  | { type: "bot_created"; bot_id: string; name: string; symbol: string; market?: string }
  | { type: "bot_started"; bot_id: string }
  | { type: "bot_stopped"; bot_id: string }
  | { type: "bot_deleted"; bot_id: string }
  | { type: "bot_initialized"; bot_id: string; orders_placed: number; grid_count: number }
  | { type: "bot_error"; bot_id: string; error: string }
  | { type: "order_placed"; bot_id: string; side: "BUY" | "SELL"; price: number; qty: number; order_id: number; level: number; reason?: string }
  | { type: "order_filled"; bot_id: string; side: "BUY" | "SELL"; price: number; qty: number; order_id: number; level: number; time: number }

export function connectBotWebSocket(
  onMessage: (msg: WsMessage) => void,
  onOpen?: () => void,
  onClose?: () => void,
): { close: () => void } {
  let ws: WebSocket | null = null
  let pingInterval: ReturnType<typeof setInterval>
  let reconnectTimeout: ReturnType<typeof setTimeout>
  let shouldReconnect = true

  function connect() {
    ws = new WebSocket(`${WS_BASE}/ws`)

    ws.onopen = () => {
      console.log("[GridBot WS] 连接成功")
      onOpen?.()
      // 心跳
      pingInterval = setInterval(() => {
        if (ws?.readyState === WebSocket.OPEN) {
          ws.send("ping")
        }
      }, 30000)
    }

    ws.onmessage = (event) => {
      if (event.data === "pong") return
      try {
        const msg = JSON.parse(event.data) as WsMessage
        onMessage(msg)
      } catch {
        // ignore non-JSON
      }
    }

    ws.onclose = () => {
      console.log("[GridBot WS] 连接断开")
      clearInterval(pingInterval)
      onClose?.()
      if (shouldReconnect) {
        reconnectTimeout = setTimeout(connect, 3000)
      }
    }

    ws.onerror = () => {
      ws?.close()
    }
  }

  connect()

  return {
    close() {
      shouldReconnect = false
      clearInterval(pingInterval)
      clearTimeout(reconnectTimeout)
      ws?.close()
    },
  }
}
