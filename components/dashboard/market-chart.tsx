"use client"

import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react"
import {
  CandlestickSeries,
  ColorType,
  LineStyle,
  createChart,
  type IPriceLine,
  type LineWidth,
  type MouseEventParams,
} from "lightweight-charts"
import {
  ArrowDownToLine,
  ArrowUpToLine,
  Check,
  ChevronsUpDown,
  CircleDollarSign,
  Maximize2,
  Minimize2,
  MousePointer2,
  Trash2,
  TrendingDown,
  TrendingUp,
  X,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import {
  getBinanceKlinesUrl,
  getBridgeWebSocketUrl,
  readChartSymbol,
  saveChartSymbol,
} from "@/lib/market-data"
import {
  getAnalysisLineTitle,
  getTrendLineChangePercent,
  getTrendLineTitle,
  type AnalysisLineType,
  type ChartAnalysisLine,
  type TrendLineAnchor,
  useChartDrawings,
} from "@/lib/chart-drawings"
import {
  type MockOrder,
  useMockOrders,
} from "@/lib/mock-orders"

const HISTORY_LIMIT = 120
const RECONNECT_DELAY_MS = 3000
const ANALYSIS_LINE_CLICK_TOLERANCE = 10

const intervalOptions = [
  { value: "1m", label: "1m" },
  { value: "5m", label: "5m" },
  { value: "15m", label: "15m" },
  { value: "1h", label: "1h" },
  { value: "4h", label: "4h" },
  { value: "1d", label: "1d" },
]

const availableSymbols = [
  { value: "BTCUSDT", label: "BTCUSDT" },
  { value: "ETHUSDT", label: "ETHUSDT" },
  { value: "BNBUSDC", label: "BNBUSDC" },
  { value: "SOLUSDT", label: "SOLUSDT" },
  { value: "XRPUSDT", label: "XRPUSDT" },
  { value: "DOGEUSDT", label: "DOGEUSDT" },
]

type KlineTuple = [number, string, string, string, string, ...unknown[]]
type ChartStatus = "connecting" | "live" | "reconnecting" | "error"
type DrawMode = AnalysisLineType | "趋势线" | null
type OhlcSnapshot = {
  open: number
  high: number
  low: number
  close: number
  time: number
  volume?: number
}

function formatPrice(value: number) {
  if (value >= 1000) return value.toFixed(2)
  if (value >= 1) return value.toFixed(3)
  return value.toFixed(6)
}

function formatAmount(value: number) {
  return value.toLocaleString(undefined, {
    minimumFractionDigits: value < 1 ? 4 : 2,
    maximumFractionDigits: 6,
  })
}

function statusLabel(value: ChartStatus) {
  switch (value) {
    case "live":
      return "实时"
    case "reconnecting":
      return "重连"
    case "error":
      return "断开"
    default:
      return "连接"
  }
}

function getRecommendedOrderType(line: ChartAnalysisLine): MockOrder["type"] {
  return line.type === "阻力位" ? "卖出" : "买入"
}

function getIntervalSeconds(interval: string) {
  if (interval.endsWith("m")) return Number.parseInt(interval, 10) * 60
  if (interval.endsWith("h")) return Number.parseInt(interval, 10) * 3600
  if (interval.endsWith("d")) return Number.parseInt(interval, 10) * 86400
  return 60
}

function pointToSegmentDistance(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number
) {
  const dx = x2 - x1
  const dy = y2 - y1
  const lengthSquared = dx * dx + dy * dy

  if (lengthSquared === 0) {
    return Math.hypot(px - x1, py - y1)
  }

  const t = Math.max(
    0,
    Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lengthSquared)
  )
  const projectedX = x1 + t * dx
  const projectedY = y1 + t * dy
  return Math.hypot(px - projectedX, py - projectedY)
}

function normalizeKline(raw: KlineTuple) {
  return {
    time: Math.floor(raw[0] / 1000),
    open: Number(raw[1]),
    high: Number(raw[2]),
    low: Number(raw[3]),
    close: Number(raw[4]),
  }
}

interface MarketChartProps {
  initialSymbol?: string
}

export function MarketChart({ initialSymbol = "BNBUSDC" }: MarketChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const wrapperRef = useRef<HTMLDivElement | null>(null)
  const trendCanvasRef = useRef<HTMLCanvasElement | null>(null)
  const chartRef = useRef<any>(null)
  const seriesRef = useRef<any>(null)
  const socketRef = useRef<WebSocket | null>(null)
  const resizeObserverRef = useRef<ResizeObserver | null>(null)
  const reconnectTimerRef = useRef<number | undefined>(undefined)
  const pendingPriceLinesRef = useRef<IPriceLine[]>([])
  const analysisPriceLinesRef = useRef<Array<{ id: string; line: IPriceLine }>>(
    []
  )
  const previewPriceLineRef = useRef<IPriceLine | null>(null)
  const isDestroyedRef = useRef(false)
  const hasSeedDataRef = useRef(false)
  const hoverCloseOrdersTimerRef = useRef<number | undefined>(undefined)
  const hoverCloseDrawingsTimerRef = useRef<number | undefined>(undefined)
  const currentSymbolRef = useRef(readChartSymbol(initialSymbol))
  const currentIntervalRef = useRef("1m")

  const orders = useMockOrders((state) => state.orders)
  const createPriceMockOrder = useMockOrders(
    (state) => state.createPriceMockOrder
  )

  const analysisLines = useChartDrawings((state) => state.analysisLines)
  const trendLines = useChartDrawings((state) => state.trendLines)
  const createAnalysisLine = useChartDrawings((state) => state.createAnalysisLine)
  const deleteAnalysisLine = useChartDrawings((state) => state.deleteAnalysisLine)
  const clearSymbolAnalysisLines = useChartDrawings(
    (state) => state.clearSymbolAnalysisLines
  )
  const createTrendLine = useChartDrawings((state) => state.createTrendLine)
  const deleteTrendLine = useChartDrawings((state) => state.deleteTrendLine)
  const clearSymbolTrendLines = useChartDrawings(
    (state) => state.clearSymbolTrendLines
  )
  const updateTrendLineAnchor = useChartDrawings(
    (state) => state.updateTrendLineAnchor
  )

  const [activeSymbol, setActiveSymbol] = useState(() =>
    readChartSymbol(initialSymbol)
  )
  const [activeInterval, setActiveInterval] = useState("1m")
  const [symbolPopoverOpen, setSymbolPopoverOpen] = useState(false)
  const [intervalPopoverOpen, setIntervalPopoverOpen] = useState(false)
  const [status, setStatus] = useState<ChartStatus>("connecting")
  const [currentPrice, setCurrentPrice] = useState("")
  const [priceChange, setPriceChange] = useState("")
  const [isPositive, setIsPositive] = useState(true)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [drawMode, setDrawMode] = useState<DrawMode>(null)
  const [hoveredPrice, setHoveredPrice] = useState<number | null>(null)
  const [hoveredOhlc, setHoveredOhlc] = useState<OhlcSnapshot | null>(null)
  const [lastOhlc, setLastOhlc] = useState<OhlcSnapshot | null>(null)
  const [hoveredCoords, setHoveredCoords] = useState<{ x: number; y: number } | null>(null)
  const [selectedLineId, setSelectedLineId] = useState<string | null>(null)
  const [selectedTrendId, setSelectedTrendId] = useState<string | null>(null)
  const [orderBudget, setOrderBudget] = useState("100")
  const [feedback, setFeedback] = useState<{
    type: "success" | "error"
    text: string
  } | null>(null)
  const [trendAnchor1, setTrendAnchor1] = useState<TrendLineAnchor | null>(null)
  const [hoveredPoint, setHoveredPoint] = useState<TrendLineAnchor | null>(null)
  const [draggingTrendId, setDraggingTrendId] = useState<string | null>(null)
  const [draggingAnchorIndex, setDraggingAnchorIndex] = useState<1 | 2 | null>(
    null
  )
  const [hoveringAnchor, setHoveringAnchor] = useState<1 | 2 | null>(null)
  const [ordersCardOpen, setOrdersCardOpen] = useState(false)
  const [drawingsCardOpen, setDrawingsCardOpen] = useState(false)

  const currentSymbolOrders = useMemo(() => {
    return orders
      .filter((order) => order.pair === activeSymbol && order.status === "挂单中")
      .sort((a, b) => b.createdAt - a.createdAt)
  }, [activeSymbol, orders])

  const currentSymbolAnalysisLines = useMemo(() => {
    return analysisLines
      .filter((line) => line.symbol === activeSymbol)
      .sort((a, b) => b.createdAt - a.createdAt)
  }, [activeSymbol, analysisLines])

  const currentSymbolTrendLines = useMemo(() => {
    return trendLines.filter((line) => line.symbol === activeSymbol)
  }, [activeSymbol, trendLines])

  const selectedAnalysisLine =
    currentSymbolAnalysisLines.find((line) => line.id === selectedLineId) ?? null
  const selectedTrendLine =
    currentSymbolTrendLines.find((line) => line.id === selectedTrendId) ?? null
  const displayOhlc = hoveredOhlc ?? lastOhlc

  const clearPendingOrderLines = () => {
    const series = seriesRef.current
    if (!series) {
      pendingPriceLinesRef.current = []
      return
    }

    for (const line of pendingPriceLinesRef.current) {
      series.removePriceLine(line)
    }

    pendingPriceLinesRef.current = []
  }

  const clearAnalysisLines = () => {
    const series = seriesRef.current
    if (!series) {
      analysisPriceLinesRef.current = []
      return
    }

    for (const item of analysisPriceLinesRef.current) {
      series.removePriceLine(item.line)
    }

    analysisPriceLinesRef.current = []
  }

  const clearPreviewLine = () => {
    const series = seriesRef.current
    if (series && previewPriceLineRef.current) {
      series.removePriceLine(previewPriceLineRef.current)
    }
    previewPriceLineRef.current = null
  }

  const syncPrice = useEffectEvent((openPrice: number, closePrice: number) => {
    setCurrentPrice(closePrice.toFixed(2))
    const change = openPrice === 0 ? 0 : ((closePrice - openPrice) / openPrice) * 100
    setPriceChange(change.toFixed(2))
    setIsPositive(change >= 0)
  })

  const syncPendingOrderLines = useEffectEvent((nextOrders: MockOrder[], symbol: string) => {
    const series = seriesRef.current
    if (!series) return

    clearPendingOrderLines()

    const pendingOrders = nextOrders.filter(
      (order) => order.pair === symbol && order.status === "挂单中"
    )

    pendingPriceLinesRef.current = pendingOrders.map((order) =>
      series.createPriceLine({
        price: order.price,
        color: order.type === "买入" ? "#10b981" : "#ef4444",
        lineWidth: 2 as const,
        lineStyle: LineStyle.Dashed,
        axisLabelVisible: true,
        title: `${order.type}挂单`,
      })
    )
  })

  const syncAnalysisLineOverlays = useEffectEvent(
    (
      nextLines: ChartAnalysisLine[],
      symbol: string,
      activeLineId: string | null
    ) => {
      const series = seriesRef.current
      if (!series) return

      clearAnalysisLines()

      const visibleLines = nextLines.filter((line) => line.symbol === symbol)
      analysisPriceLinesRef.current = visibleLines.map((line) => {
        const isSelected = line.id === activeLineId
        const color =
          line.type === "阻力位"
            ? isSelected
              ? "#f97316"
              : "#f59e0b"
            : isSelected
              ? "#22c55e"
              : "#14b8a6"
        const lineWidth: LineWidth = isSelected ? 3 : 2

        return {
          id: line.id,
          line: series.createPriceLine({
            price: line.price,
            color,
            lineWidth,
            lineStyle: isSelected ? LineStyle.Solid : LineStyle.Dotted,
            axisLabelVisible: true,
            title: line.type,
          }),
        }
      })
    }
  )

  const updatePreviewLine = useEffectEvent(() => {
    const series = seriesRef.current
    if (!series) return

    if (!drawMode || hoveredPrice === null || drawMode === "趋势线") {
      clearPreviewLine()
      return
    }

    const options = {
      price: hoveredPrice,
      color: drawMode === "阻力位" ? "#f59e0b" : "#14b8a6",
      lineWidth: 2 as const,
      lineStyle: LineStyle.LargeDashed,
      axisLabelVisible: true,
      title: `预览 ${drawMode}`,
    }

    if (!previewPriceLineRef.current) {
      previewPriceLineRef.current = series.createPriceLine(options)
      return
    }

    previewPriceLineRef.current.applyOptions(options)
  })

  const applyHistoryKlines = useEffectEvent((rawData: KlineTuple[]) => {
    const chart = chartRef.current
    const series = seriesRef.current
    if (!chart || !series || rawData.length === 0) return

    const normalized = rawData.map(normalizeKline)
    series.setData(normalized)
    chart.timeScale().fitContent()
    hasSeedDataRef.current = true

    const last = normalized[normalized.length - 1]
    if (last) {
      setLastOhlc({ ...last, volume: 0 })
      syncPrice(last.open, last.close)
    }
  })

  const applyRealtimeKline = useEffectEvent((payload: { price: string; open: string; time: number }) => {
    const chart = chartRef.current
    const series = seriesRef.current
    if (!series) return

    const closePrice = Number(payload.price)
    const openPrice = Number(payload.open)
    const update = {
      time: Math.floor(payload.time / 1000),
      open: openPrice,
      high: Math.max(closePrice, openPrice),
      low: Math.min(closePrice, openPrice),
      close: closePrice,
    }

    series.update(update)

    if (!hasSeedDataRef.current && chart) {
      chart.timeScale().fitContent()
      hasSeedDataRef.current = true
    }

    setLastOhlc((prev) => ({
      time: Math.floor(payload.time / 1000),
      open: openPrice,
      high: Math.max(closePrice, openPrice, prev?.high ?? 0),
      low: Math.min(closePrice, openPrice, prev?.low ?? Number.POSITIVE_INFINITY),
      close: closePrice,
      volume: (prev?.volume ?? 0) + 1,
    }))
    syncPrice(openPrice, closePrice)
  })

  const loadInitialHistory = useEffectEvent(async (symbol: string, interval: string) => {
    try {
      const response = await fetch(getBinanceKlinesUrl(symbol, interval, HISTORY_LIMIT))
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const payload = await response.json()
      if (!hasSeedDataRef.current && Array.isArray(payload)) {
        applyHistoryKlines(payload as KlineTuple[])
      }
    } catch (error) {
      console.error("History fallback error", error)
    }
  })

  const connectMarketBridge = useEffectEvent((symbol: string, interval: string) => {
    setStatus(hasSeedDataRef.current ? "reconnecting" : "connecting")

    const socket = new WebSocket(getBridgeWebSocketUrl())
    socketRef.current = socket

    socket.onopen = () => {
      setStatus("live")
    }

    socket.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data)
        if (payload.symbol !== symbol) return

        if (payload.type === "history" && Array.isArray(payload.data)) {
          applyHistoryKlines(payload.data as KlineTuple[])
        } else if (payload.type === "update") {
          applyRealtimeKline(payload)
        }
      } catch (error) {
        console.error("WS error", error)
      }
    }

    socket.onerror = () => {
      if (!hasSeedDataRef.current) {
        setStatus("error")
      }
    }

    socket.onclose = () => {
      socketRef.current = null
      if (isDestroyedRef.current) return
      setStatus(hasSeedDataRef.current ? "reconnecting" : "error")
      reconnectTimerRef.current = window.setTimeout(() => {
        connectMarketBridge(symbol, interval)
      }, RECONNECT_DELAY_MS)
    }
  })

  const resetForFeedChange = useEffectEvent((symbol: string, interval: string) => {
    currentSymbolRef.current = symbol
    currentIntervalRef.current = interval

    setSelectedLineId(null)
    setSelectedTrendId(null)
    setDrawMode(null)
    setHoveredPrice(null)
    setHoveredPoint(null)
    setTrendAnchor1(null)
    setHoveringAnchor(null)
    setDraggingTrendId(null)
    setDraggingAnchorIndex(null)
    setOrdersCardOpen(false)
    setDrawingsCardOpen(false)
    setFeedback(null)
    setCurrentPrice("")
    setPriceChange("")
    setHoveredOhlc(null)
    setHoveredCoords(null)
    setLastOhlc(null)
    setStatus("connecting")

    hasSeedDataRef.current = false
    clearPendingOrderLines()
    clearAnalysisLines()
    clearPreviewLine()

    if (socketRef.current) {
      socketRef.current.onclose = null
      socketRef.current.close()
      socketRef.current = null
    }

    if (reconnectTimerRef.current) {
      window.clearTimeout(reconnectTimerRef.current)
      reconnectTimerRef.current = undefined
    }

    if (seriesRef.current) {
      seriesRef.current.setData([])
    }

    saveChartSymbol(symbol)
    void loadInitialHistory(symbol, interval)
    connectMarketBridge(symbol, interval)
  })

  const readEventPrice = useEffectEvent((param: MouseEventParams) => {
    const series = seriesRef.current
    if (!param.point || !series) return null
    const price = series.coordinateToPrice(param.point.y)
    return price === null ? null : Number(price)
  })

  const timeToCoordinate = useEffectEvent((time: number) => {
    const chart = chartRef.current
    const series = seriesRef.current
    if (!chart || !series) return null

    const timeScale = chart.timeScale()
    const coordinate = timeScale.timeToCoordinate(time as any)
    if (coordinate !== null) return coordinate

    try {
      const data = series.data()
      if (!data || data.length < 2) return null

      const lastIndex = data.length - 1
      const lastTime = Number(data[lastIndex].time)
      const barsDiff = (time - lastTime) / getIntervalSeconds(currentIntervalRef.current)
      const logicalCoordinate = timeScale.logicalToCoordinate(lastIndex + barsDiff)
      if (logicalCoordinate !== null) return logicalCoordinate

      const lastX = timeScale.timeToCoordinate(data[lastIndex].time as any)
      const prevX = timeScale.timeToCoordinate(data[lastIndex - 1].time as any)
      if (lastX !== null && prevX !== null && lastX !== prevX) {
        return lastX + barsDiff * (lastX - prevX)
      }
    } catch {
      return null
    }

    return null
  })

  const readEventTime = useEffectEvent((param: MouseEventParams) => {
    const chart = chartRef.current
    const series = seriesRef.current
    if (!param.point || !chart || !series) return null

    const timeScale = chart.timeScale()
    const time = timeScale.coordinateToTime(param.point.x)
    if (time !== null) return Number(time)

    try {
      const logical = timeScale.coordinateToLogical(param.point.x)
      if (logical !== null) {
        const data = series.data()
        if (data && data.length > 0) {
          const lastIndex = data.length - 1
          const lastTime = Number(data[lastIndex].time)
          if (logical > lastIndex) {
            return (
              lastTime +
              Math.round(logical - lastIndex) *
                getIntervalSeconds(currentIntervalRef.current)
            )
          }
          const index = Math.max(0, Math.min(lastIndex, Math.floor(logical)))
          return Number(data[index].time)
        }
      }
    } catch {
      return Math.floor(Date.now() / 1000)
    }

    return Math.floor(Date.now() / 1000)
  })

  const findNearbyAnalysisLine = useEffectEvent((y: number) => {
    const series = seriesRef.current
    if (!series || currentSymbolAnalysisLines.length === 0) return null

    let nearestId: string | null = null
    let nearestDistance = Number.POSITIVE_INFINITY

    for (const line of currentSymbolAnalysisLines) {
      const coordinate = series.priceToCoordinate(line.price)
      if (coordinate === null) continue

      const distance = Math.abs(coordinate - y)
      if (distance < nearestDistance) {
        nearestDistance = distance
        nearestId = line.id
      }
    }

    return nearestDistance <= ANALYSIS_LINE_CLICK_TOLERANCE ? nearestId : null
  })

  const findNearbyTrendLine = useEffectEvent((x: number, y: number) => {
    const series = seriesRef.current
    if (!series) return null

    let nearestId: string | null = null
    let nearestDistance = 12

    for (const trend of currentSymbolTrendLines) {
      const x1 = timeToCoordinate(trend.p1.time)
      const y1 = series.priceToCoordinate(trend.p1.price)
      const x2 = timeToCoordinate(trend.p2.time)
      const y2 = series.priceToCoordinate(trend.p2.price)
      if (x1 === null || y1 === null || x2 === null || y2 === null) continue

      const distance = pointToSegmentDistance(x, y, x1, y1, x2, y2)
      if (distance < nearestDistance) {
        nearestDistance = distance
        nearestId = trend.id
      }
    }

    return nearestId
  })

  const handleChartClick = useEffectEvent((param: MouseEventParams) => {
    if (!param.point) {
      setSelectedLineId(null)
      setSelectedTrendId(null)
      return
    }

    if (drawMode === "趋势线") {
      const price = readEventPrice(param)
      const time = readEventTime(param)
      if (price === null || time === null) return

      if (!trendAnchor1) {
        setTrendAnchor1({ time, price })
        setFeedback({ type: "success", text: "已选起点，请选终点" })
        return
      }

      const trend = createTrendLine({
        symbol: activeSymbol,
        p1: trendAnchor1,
        p2: { time, price },
      })

      setSelectedTrendId(trend.id)
      setTrendAnchor1(null)
      setHoveredPoint(null)
      setDrawMode(null)
      setFeedback({ type: "success", text: "趋势线绘制完成" })
      return
    }

    if (drawMode) {
      const price = readEventPrice(param)
      if (price === null) return

      const line = createAnalysisLine({
        symbol: activeSymbol,
        type: drawMode,
        price,
      })

      setSelectedLineId(line.id)
      setDrawMode(null)
      setHoveredPrice(null)
      setFeedback({ type: "success", text: `已部署 ${line.type}` })
      return
    }

    const clickedTrend = findNearbyTrendLine(param.point.x, param.point.y)
    if (clickedTrend) {
      setSelectedTrendId(clickedTrend)
      setSelectedLineId(null)
      return
    }

    setSelectedTrendId(null)
    setSelectedLineId(findNearbyAnalysisLine(param.point.y))
  })

  const handleCrosshairMove = useEffectEvent((param: MouseEventParams) => {
    const series = seriesRef.current
    if (!series) return

    const seriesData = param.seriesData.get(series) as any
    if (seriesData && param.point) {
      setHoveredOhlc({
        open: seriesData.open,
        high: seriesData.high,
        low: seriesData.low,
        close: seriesData.close,
        time: seriesData.time,
        volume: seriesData.volume,
      })
      setHoveredCoords({ x: param.point.x, y: param.point.y })
    } else {
      setHoveredOhlc(null)
      setHoveredCoords(null)
    }

    if (!draggingTrendId && selectedTrendId && param.point) {
      const trend = currentSymbolTrendLines.find((line) => line.id === selectedTrendId)
      if (trend) {
        const x1 = timeToCoordinate(trend.p1.time)
        const y1 = series.priceToCoordinate(trend.p1.price)
        const x2 = timeToCoordinate(trend.p2.time)
        const y2 = series.priceToCoordinate(trend.p2.price)

        if (
          x1 !== null &&
          y1 !== null &&
          Math.hypot(param.point.x - x1, param.point.y - y1) < 15
        ) {
          setHoveringAnchor(1)
        } else if (
          x2 !== null &&
          y2 !== null &&
          Math.hypot(param.point.x - x2, param.point.y - y2) < 15
        ) {
          setHoveringAnchor(2)
        } else {
          setHoveringAnchor(null)
        }
      }
    } else if (!draggingTrendId) {
      setHoveringAnchor(null)
    }

    if (draggingTrendId && draggingAnchorIndex && param.point) {
      const price = readEventPrice(param)
      const time = readEventTime(param)
      if (price !== null && time !== null) {
        if (draggingAnchorIndex === 1) {
          updateTrendLineAnchor(draggingTrendId, { time, price }, undefined)
        } else {
          updateTrendLineAnchor(draggingTrendId, undefined, { time, price })
        }
      }
      return
    }

    if (!drawMode) {
      setHoveredPrice(null)
      setHoveredPoint(null)
      updatePreviewLine()
      return
    }

    setHoveredPrice(readEventPrice(param))
    updatePreviewLine()

    if (drawMode === "趋势线") {
      const time = readEventTime(param)
      const price = readEventPrice(param)
      if (time !== null && price !== null) {
        setHoveredPoint({ time, price })
      }
    }
  })

  const renderTrendCanvas = useEffectEvent(() => {
    const canvas = trendCanvasRef.current
    const chart = chartRef.current
    const series = seriesRef.current
    if (!canvas || !chart || !series) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const rect = canvas.getBoundingClientRect()
    const dpr = window.devicePixelRatio || 1
    canvas.width = rect.width * dpr
    canvas.height = rect.height * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, rect.width, rect.height)

    for (const trend of currentSymbolTrendLines) {
      const x1 = timeToCoordinate(trend.p1.time)
      const y1 = series.priceToCoordinate(trend.p1.price)
      const x2 = timeToCoordinate(trend.p2.time)
      const y2 = series.priceToCoordinate(trend.p2.price)
      if (x1 === null || y1 === null || x2 === null || y2 === null) continue

      ctx.beginPath()
      ctx.moveTo(x1, y1)
      ctx.lineTo(x2, y2)
      ctx.strokeStyle = trend.color
      ctx.lineWidth = trend.id === selectedTrendId ? 3 : 2
      if (trend.id !== selectedTrendId) {
        ctx.setLineDash([6, 4])
      } else {
        ctx.setLineDash([])
      }
      ctx.stroke()

      if (trend.id === selectedTrendId) {
        ;[
          { point: [x1, y1] as const, index: 1 as const },
          { point: [x2, y2] as const, index: 2 as const },
        ].forEach(({ point, index }) => {
          ctx.beginPath()
          ctx.arc(
            point[0],
            point[1],
            (draggingTrendId === trend.id && draggingAnchorIndex === index) ||
              (hoveringAnchor === index && selectedTrendId === trend.id)
              ? 7
              : 5,
            0,
            Math.PI * 2
          )
          ctx.fillStyle = trend.color
          ctx.fill()
          ctx.strokeStyle = "#ffffff"
          ctx.lineWidth = 2
          ctx.setLineDash([])
          ctx.stroke()
        })
      }
    }

    if (drawMode === "趋势线" && trendAnchor1 && hoveredPoint) {
      const x1 = timeToCoordinate(trendAnchor1.time)
      const y1 = series.priceToCoordinate(trendAnchor1.price)
      const x2 = timeToCoordinate(hoveredPoint.time)
      const y2 = series.priceToCoordinate(hoveredPoint.price)

      if (x1 !== null && y1 !== null && x2 !== null && y2 !== null) {
        ctx.beginPath()
        ctx.moveTo(x1, y1)
        ctx.lineTo(x2, y2)
        ctx.strokeStyle = "#8b5cf6"
        ctx.lineWidth = 2
        ctx.setLineDash([5, 5])
        ctx.stroke()
      }
    }
  })

  const handlePointerUp = useEffectEvent(() => {
    if (draggingTrendId) {
      setDraggingTrendId(null)
      setDraggingAnchorIndex(null)
      setFeedback({ type: "success", text: "趋势线调整完成" })
    }
  })

  const clearHoverOrdersTimer = () => {
    if (hoverCloseOrdersTimerRef.current) {
      window.clearTimeout(hoverCloseOrdersTimerRef.current)
      hoverCloseOrdersTimerRef.current = undefined
    }
  }

  const clearHoverDrawingsTimer = () => {
    if (hoverCloseDrawingsTimerRef.current) {
      window.clearTimeout(hoverCloseDrawingsTimerRef.current)
      hoverCloseDrawingsTimerRef.current = undefined
    }
  }

  const openOrdersCard = () => {
    clearHoverOrdersTimer()
    setDrawingsCardOpen(false)
    setOrdersCardOpen(true)
  }

  const closeOrdersCardLater = () => {
    clearHoverOrdersTimer()
    hoverCloseOrdersTimerRef.current = window.setTimeout(() => {
      setOrdersCardOpen(false)
      hoverCloseOrdersTimerRef.current = undefined
    }, 140)
  }

  const openDrawingsCard = () => {
    clearHoverDrawingsTimer()
    setOrdersCardOpen(false)
    setDrawingsCardOpen(true)
  }

  const closeDrawingsCardLater = () => {
    clearHoverDrawingsTimer()
    hoverCloseDrawingsTimerRef.current = window.setTimeout(() => {
      setDrawingsCardOpen(false)
      hoverCloseDrawingsTimerRef.current = undefined
    }, 140)
  }

  const switchSymbol = (symbol: string) => {
    if (symbol === activeSymbol) return
    setActiveSymbol(symbol)
    setSymbolPopoverOpen(false)
    resetForFeedChange(symbol, activeInterval)
  }

  const switchInterval = (interval: string) => {
    if (interval === activeInterval) return
    setActiveInterval(interval)
    setIntervalPopoverOpen(false)
    resetForFeedChange(activeSymbol, interval)
  }

  const toggleDrawMode = (mode: DrawMode) => {
    setFeedback(null)
    setSelectedLineId(null)
    setSelectedTrendId(null)
    setHoveredPrice(null)
    setTrendAnchor1(null)
    setHoveredPoint(null)
    setDrawMode((current) => (current === mode ? null : mode))
  }

  const clearSymbolDrawings = () => {
    clearSymbolAnalysisLines(activeSymbol)
    clearSymbolTrendLines(activeSymbol)
    setSelectedLineId(null)
    setSelectedTrendId(null)
    setDrawMode(null)
    setFeedback({ type: "success", text: "已清空" })
  }

  const createOrderFromSelectedLine = (type: MockOrder["type"]) => {
    if (!selectedAnalysisLine) return
    const budget = Number(orderBudget)
    createPriceMockOrder({
      symbol: activeSymbol,
      type,
      price: selectedAnalysisLine.price,
      notional: Number.isFinite(budget) && budget > 0 ? budget : 100,
      linkLineId: selectedAnalysisLine.id,
    })
    setFeedback({ type: "success", text: "挂单成功" })
  }

  const deleteSelectedAnalysisLine = () => {
    if (!selectedLineId) return
    deleteAnalysisLine(selectedLineId)
    setSelectedLineId(null)
    setFeedback({ type: "success", text: "已删除" })
  }

  const toggleFullscreen = async () => {
    const wrapper = wrapperRef.current
    if (!wrapper) return

    if (!document.fullscreenElement) {
      await wrapper.requestFullscreen()
    } else {
      await document.exitFullscreen()
    }
  }

  useEffect(() => {
    currentSymbolRef.current = activeSymbol
  }, [activeSymbol])

  useEffect(() => {
    currentIntervalRef.current = activeInterval
  }, [activeInterval])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const chart = createChart(container, {
      autoSize: true,
      layout: {
        background: { type: ColorType.Solid, color: "#09090b" },
        textColor: "#a1a1aa",
        fontFamily: "'Hack Nerd Font', '极影毁片圆 Medium', 'PingFang SC', 'Geist', sans-serif",
      },
      grid: {
        vertLines: { color: "#18181b" },
        horzLines: { color: "#18181b" },
      },
      timeScale: {
        borderColor: "#27272a",
        rightOffset: 15,
      },
      rightPriceScale: {
        borderColor: "#27272a",
        scaleMargins: { top: 0.1, bottom: 0.2 },
      },
      crosshair: {
        mode: 0,
        vertLine: { color: "#52525b" },
        horzLine: { color: "#52525b" },
      },
      handleScroll: {
        mouseWheel: true,
        pressedMouseMove: true,
      },
    })

    const series = chart.addSeries(CandlestickSeries, {
      upColor: "#10b981",
      downColor: "#ef4444",
      borderVisible: false,
      wickUpColor: "#10b981",
      wickDownColor: "#ef4444",
    })

    chartRef.current = chart
    seriesRef.current = series

    chart.subscribeClick(handleChartClick)
    chart.subscribeCrosshairMove(handleCrosshairMove)

    if (!chart.autoSizeActive()) {
      const resizeObserver = new ResizeObserver((entries) => {
        const entry = entries[0]
        if (!entry) return
        chart.resize(
          Math.round(entry.contentRect.width),
          Math.round(entry.contentRect.height)
        )
      })
      resizeObserver.observe(container)
      resizeObserverRef.current = resizeObserver
    }

    void loadInitialHistory(currentSymbolRef.current, currentIntervalRef.current)
    connectMarketBridge(currentSymbolRef.current, currentIntervalRef.current)

    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement))
    }

    window.addEventListener("pointerup", handlePointerUp)
    document.addEventListener("fullscreenchange", handleFullscreenChange)

    return () => {
      isDestroyedRef.current = true
      clearHoverOrdersTimer()
      clearHoverDrawingsTimer()
      if (reconnectTimerRef.current) {
        window.clearTimeout(reconnectTimerRef.current)
      }
      resizeObserverRef.current?.disconnect()
      socketRef.current?.close()
      clearPendingOrderLines()
      clearAnalysisLines()
      clearPreviewLine()
      chart.unsubscribeClick(handleChartClick)
      chart.unsubscribeCrosshairMove(handleCrosshairMove)
      chart.remove()
      chartRef.current = null
      seriesRef.current = null
      window.removeEventListener("pointerup", handlePointerUp)
      document.removeEventListener("fullscreenchange", handleFullscreenChange)
    }
  }, [])

  useEffect(() => {
    syncPendingOrderLines(orders, activeSymbol)
  }, [orders, activeSymbol, syncPendingOrderLines])

  useEffect(() => {
    syncAnalysisLineOverlays(analysisLines, activeSymbol, selectedLineId)
  }, [analysisLines, activeSymbol, selectedLineId, syncAnalysisLineOverlays])

  useEffect(() => {
    updatePreviewLine()
  }, [drawMode, hoveredPrice, updatePreviewLine])

  useEffect(() => {
    if (selectedLineId && !currentSymbolAnalysisLines.some((line) => line.id === selectedLineId)) {
      setSelectedLineId(null)
    }
  }, [currentSymbolAnalysisLines, selectedLineId])

  useEffect(() => {
    if (selectedTrendId && !currentSymbolTrendLines.some((line) => line.id === selectedTrendId)) {
      setSelectedTrendId(null)
    }
  }, [currentSymbolTrendLines, selectedTrendId])

  useEffect(() => {
    const chart = chartRef.current
    if (!chart) return

    chart.applyOptions({
      handleScroll: {
        mouseWheel: true,
        pressedMouseMove:
          drawMode === null && !draggingTrendId && hoveringAnchor === null,
        horzTouchDrag: drawMode === null,
        vertTouchDrag: false,
      },
    })
  }, [drawMode, draggingTrendId, hoveringAnchor])

  useEffect(() => {
    renderTrendCanvas()
  }, [
    activeSymbol,
    currentSymbolTrendLines,
    drawMode,
    draggingAnchorIndex,
    draggingTrendId,
    hoveredPoint,
    hoveringAnchor,
    renderTrendCanvas,
    selectedTrendId,
    trendAnchor1,
  ])

  useEffect(() => {
    const chart = chartRef.current
    if (!chart) return

    let rafId: number | null = null
    const schedule = () => {
      if (rafId !== null) return
      rafId = requestAnimationFrame(() => {
        rafId = null
        renderTrendCanvas()
      })
    }

    chart.timeScale().subscribeVisibleLogicalRangeChange(schedule)
    chart.subscribeCrosshairMove(schedule)

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId)
      chart.timeScale().unsubscribeVisibleLogicalRangeChange(schedule)
      chart.unsubscribeCrosshairMove(schedule)
    }
  }, [renderTrendCanvas])

  return (
    <div
      ref={wrapperRef}
      onPointerDown={() => {
        if (hoveringAnchor !== null && selectedTrendId) {
          setDraggingTrendId(selectedTrendId)
          setDraggingAnchorIndex(hoveringAnchor)
        }
      }}
      className={cn(
        "relative flex w-full flex-col overflow-hidden border bg-[#09090b] transition-all duration-300 ease-in-out",
        isFullscreen ? "h-screen" : "h-[calc(100vh-160px)] min-h-[520px] rounded-2xl",
        drawMode && "cursor-crosshair"
      )}
    >
      {feedback && (
        <div className="pointer-events-none absolute left-1/2 top-8 z-[100] -translate-x-1/2 animate-in fade-in slide-in-from-top-4 duration-500">
          <div
            className={cn(
              "flex items-center gap-3 rounded-full border px-6 py-2.5 shadow-2xl backdrop-blur-2xl",
              feedback.type === "success"
                ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
                : "border-rose-500/30 bg-rose-500/15 text-rose-300"
            )}
          >
            <div
              className={cn(
                "size-2.5 rounded-full shadow-[0_0_8px_currentColor]",
                feedback.type === "success" ? "bg-emerald-400" : "bg-rose-400"
              )}
            />
            <span className="text-sm font-black tracking-tight">{feedback.text}</span>
          </div>
        </div>
      )}

      <div className="pointer-events-none absolute left-6 top-4 z-30 flex flex-col gap-3">
        <div className="pointer-events-auto flex items-center gap-2">
          <Popover open={symbolPopoverOpen} onOpenChange={setSymbolPopoverOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                className="h-8 px-2 text-lg font-bold text-white hover:bg-zinc-800"
              >
                {activeSymbol}
                <ChevronsUpDown className="ml-2 size-4 opacity-40" />
              </Button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-[220px] border-zinc-800 bg-zinc-950 p-0 text-zinc-100">
              <Command className="bg-zinc-950">
                <CommandInput placeholder="搜索交易对..." className="border-zinc-800" />
                <CommandList>
                  <CommandEmpty>未找到交易对</CommandEmpty>
                  <CommandGroup>
                    {availableSymbols.map((option) => (
                      <CommandItem
                        key={option.value}
                        value={option.value}
                        onSelect={() => switchSymbol(option.value)}
                        className="cursor-pointer"
                      >
                        <Check
                          className={cn(
                            "mr-2 size-4",
                            activeSymbol === option.value ? "opacity-100" : "opacity-0"
                          )}
                        />
                        {option.label}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>

          <Popover open={intervalPopoverOpen} onOpenChange={setIntervalPopoverOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 border border-zinc-800/70 bg-zinc-900/60 px-3 text-[11px] font-bold uppercase text-zinc-300 hover:bg-zinc-800 hover:text-white"
              >
                {activeInterval}
              </Button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-32 border-zinc-800 bg-zinc-950 p-1">
              <div className="grid grid-cols-2 gap-1">
                {intervalOptions.map((option) => (
                  <Button
                    key={option.value}
                    variant={activeInterval === option.value ? "secondary" : "ghost"}
                    size="sm"
                    className="h-8 justify-start text-xs"
                    onClick={() => switchInterval(option.value)}
                  >
                    {option.label}
                  </Button>
                ))}
              </div>
            </PopoverContent>
          </Popover>

          {currentPrice && (
            <>
              <span
                className={cn(
                  "text-xl font-mono font-bold tracking-tight",
                  isPositive ? "text-emerald-400" : "text-rose-400"
                )}
              >
                ${currentPrice}
              </span>
              <span
                className={cn(
                  "flex items-center text-sm font-semibold",
                  isPositive ? "text-emerald-400" : "text-rose-400"
                )}
              >
                {isPositive ? (
                  <TrendingUp className="mr-1 size-4" />
                ) : (
                  <TrendingDown className="mr-1 size-4" />
                )}
                {priceChange}%
              </span>
            </>
          )}

          <span
            className={cn(
              "rounded-md px-2 py-1 text-[10px] font-semibold uppercase tracking-widest",
              status === "live"
                ? "bg-emerald-500/10 text-emerald-300"
                : status === "error"
                  ? "bg-rose-500/10 text-rose-400"
                  : "bg-zinc-800 text-zinc-400"
            )}
          >
            {statusLabel(status)}
          </span>

          <div
            className="relative"
            onMouseEnter={openOrdersCard}
            onMouseLeave={closeOrdersCardLater}
          >
            <button
              type="button"
              className={cn(
                "flex h-9 min-w-[88px] items-center justify-center gap-2 rounded-lg border px-3 text-[11px] font-semibold uppercase tracking-[0.22em] transition-colors",
                currentSymbolOrders.length > 0
                  ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
                  : "border-zinc-800 bg-zinc-800/90 text-zinc-400 hover:bg-zinc-700"
              )}
            >
              <span>挂单</span>
              <span className="text-sm font-bold tracking-normal">
                {currentSymbolOrders.length}
              </span>
            </button>

            {ordersCardOpen && (
              <div className="absolute left-0 top-full mt-2 w-[320px] rounded-xl border border-zinc-800 bg-zinc-950/95 p-0 text-zinc-100 shadow-2xl shadow-black/40 backdrop-blur-md">
                <div className="border-b border-zinc-800 px-3 py-2.5">
                  <div className="text-xs font-semibold tracking-widest text-emerald-300">
                    挂单中
                  </div>
                  <div className="mt-1 text-[11px] text-zinc-400">
                    {activeSymbol} 当前挂单 {currentSymbolOrders.length} 笔
                  </div>
                </div>
                <div className="max-h-[240px] overflow-y-auto px-2 py-2">
                  {currentSymbolOrders.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-zinc-800 bg-zinc-900/40 px-3 py-5 text-center text-sm text-zinc-400">
                      当前没有挂单
                    </div>
                  ) : (
                    currentSymbolOrders.map((order) => (
                      <div
                        key={order.id}
                        className="mb-2 rounded-lg border border-zinc-800/80 bg-zinc-900/60 px-3 py-2 last:mb-0"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <span
                              className={cn(
                                "h-2 w-2 rounded-full",
                                order.type === "买入" ? "bg-emerald-400" : "bg-rose-400"
                              )}
                            />
                            <span
                              className={cn(
                                "text-xs font-semibold",
                                order.type === "买入"
                                  ? "text-emerald-300"
                                  : "text-rose-300"
                              )}
                            >
                              {order.type}
                            </span>
                          </div>
                          <span className="font-mono text-sm text-zinc-100">
                            {formatPrice(order.price)}
                          </span>
                        </div>
                        <div className="mt-2 text-xs text-zinc-500">
                          数量 {formatAmount(order.amount)}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <div
            className="relative"
            onMouseEnter={openDrawingsCard}
            onMouseLeave={closeDrawingsCardLater}
          >
            <button
              type="button"
              className={cn(
                "flex h-9 min-w-[88px] items-center justify-center gap-2 rounded-lg border px-3 text-[11px] font-semibold uppercase tracking-[0.22em] transition-colors",
                currentSymbolAnalysisLines.length + currentSymbolTrendLines.length > 0
                  ? "border-amber-500/20 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20"
                  : "border-zinc-800 bg-zinc-800/90 text-zinc-400 hover:bg-zinc-700"
              )}
            >
              <span>画线</span>
              <span className="text-sm font-bold tracking-normal">
                {currentSymbolAnalysisLines.length + currentSymbolTrendLines.length}
              </span>
            </button>

            {drawingsCardOpen && (
              <div className="absolute left-0 top-full mt-2 w-[340px] rounded-xl border border-zinc-800 bg-zinc-950/95 p-0 text-zinc-100 shadow-2xl shadow-black/40 backdrop-blur-md">
                <div className="flex items-center justify-between border-b border-zinc-800 px-3 py-2.5">
                  <div>
                    <div className="text-xs font-semibold tracking-widest text-amber-300">
                      当前画线
                    </div>
                    <div className="mt-1 text-[11px] text-zinc-400">
                      {activeSymbol} 共 {currentSymbolAnalysisLines.length + currentSymbolTrendLines.length} 条
                    </div>
                  </div>
                  {currentSymbolAnalysisLines.length + currentSymbolTrendLines.length > 0 && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-zinc-400 hover:text-zinc-100"
                      onClick={clearSymbolDrawings}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  )}
                </div>
                <div className="max-h-[280px] overflow-y-auto px-2 py-2">
                  {currentSymbolAnalysisLines.length === 0 &&
                  currentSymbolTrendLines.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-zinc-800 bg-zinc-900/40 px-3 py-5 text-center text-sm text-zinc-400">
                      当前没有画线
                    </div>
                  ) : (
                    <>
                      {currentSymbolAnalysisLines.map((line) => (
                        <button
                          key={line.id}
                          type="button"
                          className="mb-2 block w-full rounded-lg border border-zinc-800/80 bg-zinc-900/60 px-3 py-2 text-left transition-colors hover:border-zinc-700 hover:bg-zinc-900"
                          onClick={() => {
                            setSelectedLineId(line.id)
                            setSelectedTrendId(null)
                            setDrawingsCardOpen(false)
                          }}
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div>
                              <div
                                className={cn(
                                  "text-xs font-semibold",
                                  line.type === "阻力位"
                                    ? "text-amber-300"
                                    : "text-emerald-300"
                                )}
                              >
                                {line.type}
                              </div>
                              <div className="mt-1 font-mono text-sm text-zinc-100">
                                {formatPrice(line.price)}
                              </div>
                            </div>
                            <span className="text-[11px] text-zinc-500">
                              {getAnalysisLineTitle(line)}
                            </span>
                          </div>
                        </button>
                      ))}
                      {currentSymbolTrendLines.map((line) => (
                        <button
                          key={line.id}
                          type="button"
                          className="mb-2 block w-full rounded-lg border border-zinc-800/80 bg-zinc-900/60 px-3 py-2 text-left transition-colors last:mb-0 hover:border-zinc-700 hover:bg-zinc-900"
                          onClick={() => {
                            setSelectedTrendId(line.id)
                            setSelectedLineId(null)
                            setDrawingsCardOpen(false)
                          }}
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                              <span
                                className="h-2 w-2 rounded-full"
                                style={{ background: line.color }}
                              />
                              <div>
                                <div
                                  className="text-xs font-semibold"
                                  style={{ color: line.color }}
                                >
                                  {getTrendLineTitle(line)}
                                </div>
                                <div className="mt-1 text-[11px] text-zinc-500">
                                  {formatPrice(line.p1.price)} → {formatPrice(line.p2.price)}
                                </div>
                              </div>
                            </div>
                            <span className="text-[11px] text-zinc-500">
                              {getTrendLineChangePercent(line).toFixed(2)}%
                            </span>
                          </div>
                        </button>
                      ))}
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="pointer-events-auto ml-2 flex items-center gap-4 rounded-xl border border-zinc-800/70 bg-zinc-950/70 px-4 py-2 backdrop-blur-xl">
          {displayOhlc ? (
            <>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black text-zinc-500">开</span>
                <span className="font-mono text-[15px] font-bold text-zinc-200">
                  {formatPrice(displayOhlc.open)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black text-emerald-500">高</span>
                <span className="font-mono text-[15px] font-black text-emerald-400">
                  {formatPrice(displayOhlc.high)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black text-rose-500">低</span>
                <span className="font-mono text-[15px] font-black text-rose-400">
                  {formatPrice(displayOhlc.low)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black text-zinc-500">收</span>
                <span className="font-mono text-[15px] font-bold text-zinc-200">
                  {formatPrice(displayOhlc.close)}
                </span>
              </div>
            </>
          ) : (
            <span className="text-sm text-zinc-500">移动十字光标查看 OHLC</span>
          )}
        </div>
      </div>

      <div className="pointer-events-auto absolute right-4 top-4 z-50">
        <Button
          variant="secondary"
          size="icon"
          onClick={toggleFullscreen}
          className="h-9 w-9 border-zinc-800/50 bg-zinc-900/40 text-zinc-400 shadow-xl backdrop-blur-md hover:bg-zinc-800 hover:text-zinc-100"
        >
          {isFullscreen ? (
            <Minimize2 className="size-4" />
          ) : (
            <Maximize2 className="size-4" />
          )}
        </Button>
      </div>

      <div className="pointer-events-auto absolute bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-2xl border border-zinc-800/60 bg-zinc-950/80 p-2 shadow-2xl backdrop-blur-2xl">
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              className={cn(
                "rounded-xl p-2.5 transition-all",
                !drawMode && !selectedLineId && !selectedTrendId
                  ? "bg-indigo-500/20 text-indigo-400 shadow-lg"
                  : "text-zinc-400 hover:bg-zinc-800/80 hover:text-zinc-100"
              )}
              onClick={() => {
                setDrawMode(null)
                setSelectedLineId(null)
                setSelectedTrendId(null)
              }}
            >
              <MousePointer2 className="size-5" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="top" sideOffset={8}>
            查看
          </TooltipContent>
        </Tooltip>

        <div className="mx-1 h-6 w-px bg-zinc-800/80" />

        {[
          { mode: "阻力位" as const, icon: <ArrowDownToLine className="size-5" /> },
          { mode: "支撑位" as const, icon: <ArrowUpToLine className="size-5" /> },
          { mode: "趋势线" as const, icon: <TrendingUp className="size-5" /> },
        ].map((item) => (
          <Tooltip key={item.mode}>
            <TooltipTrigger asChild>
              <button
                type="button"
                className={cn(
                  "rounded-xl p-2.5 transition-all",
                  drawMode === item.mode
                    ? "scale-110 bg-primary text-primary-foreground shadow-lg"
                    : "text-zinc-400 hover:bg-zinc-800/80 hover:text-zinc-100"
                )}
                onClick={() => toggleDrawMode(item.mode)}
              >
                {item.icon}
              </button>
            </TooltipTrigger>
            <TooltipContent side="top" sideOffset={8}>
              {item.mode}
            </TooltipContent>
          </Tooltip>
        ))}

        {currentSymbolAnalysisLines.length + currentSymbolTrendLines.length > 0 && (
          <>
            <div className="mx-1 h-6 w-px bg-zinc-800/80" />
            <button
              type="button"
              className="rounded-xl p-2.5 text-rose-500/80 transition-all hover:bg-rose-500/10 hover:text-rose-400"
              onClick={clearSymbolDrawings}
            >
              <Trash2 className="size-5" />
            </button>
          </>
        )}
      </div>

      <div
        className={cn(
          "pointer-events-auto absolute bottom-4 left-6 z-40 w-[320px] rounded-xl border border-zinc-800/80 bg-zinc-950/90 p-4 shadow-2xl backdrop-blur-xl transition-all duration-300",
          drawMode || selectedLineId || selectedTrendId
            ? "translate-y-0 opacity-100"
            : "pointer-events-none translate-y-8 opacity-0"
        )}
      >
        {drawMode ? (
          <>
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase text-amber-500">
                {drawMode} 绘制模式
              </span>
              <Button
                variant="ghost"
                size="sm"
                className="h-6 text-[10px]"
                onClick={() => setDrawMode(null)}
              >
                取消
              </Button>
            </div>
            <p className="mt-3 text-sm text-zinc-300">
              {drawMode === "趋势线"
                ? trendAnchor1
                  ? "已选起点，请继续点击第二个点完成趋势线。"
                  : "点击图表选择趋势线的第一个锚点。"
                : "移动十字光标到目标价位，然后点击图表落下一条分析线。"}
            </p>
          </>
        ) : selectedAnalysisLine ? (
          <>
            <div className="mb-3 flex items-start justify-between">
              <div>
                <div className="text-[10px] uppercase tracking-widest text-zinc-500">
                  Selected
                </div>
                <div className="font-bold text-zinc-100">
                  {selectedAnalysisLine.type}
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-zinc-500 hover:text-rose-500"
                onClick={deleteSelectedAnalysisLine}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
            <div className="mb-4 rounded-lg border border-zinc-800 bg-zinc-900/50 p-3 text-center">
              <div className="text-2xl font-mono font-black leading-none text-zinc-100">
                {formatPrice(selectedAnalysisLine.price)}
              </div>
            </div>
            <div className="mb-3 space-y-2">
              <label className="text-xs font-medium uppercase tracking-widest text-zinc-500">
                下单金额 (USDT)
              </label>
              <Input
                type="number"
                min="1"
                value={orderBudget}
                onChange={(event) => setOrderBudget(event.target.value)}
                className="border-zinc-800 bg-zinc-900/60 text-zinc-100"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button
                className={cn(
                  "h-9 text-xs font-black",
                  getRecommendedOrderType(selectedAnalysisLine) === "卖出"
                    ? "bg-amber-500 text-zinc-950 hover:bg-amber-400"
                    : "bg-emerald-500 text-zinc-950 hover:bg-emerald-400"
                )}
                onClick={() =>
                  createOrderFromSelectedLine(
                    getRecommendedOrderType(selectedAnalysisLine)
                  )
                }
              >
                <CircleDollarSign className="mr-1 size-4" />
                挂单
              </Button>
              <Button
                variant="secondary"
                className="h-9 text-xs font-bold"
                onClick={() =>
                  createOrderFromSelectedLine(
                    getRecommendedOrderType(selectedAnalysisLine) === "买入"
                      ? "卖出"
                      : "买入"
                  )
                }
              >
                反向
              </Button>
            </div>
          </>
        ) : selectedTrendLine ? (
          <>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-zinc-400">选中趋势线</span>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-zinc-500 hover:text-rose-500"
                onClick={() => {
                  deleteTrendLine(selectedTrendLine.id)
                  setSelectedTrendId(null)
                }}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-zinc-800 bg-zinc-900/70 px-3 py-2">
                <div className="text-[10px] uppercase tracking-widest text-zinc-500">
                  锚点 1
                </div>
                <div className="mt-1 font-mono text-sm text-zinc-100">
                  {formatPrice(selectedTrendLine.p1.price)}
                </div>
              </div>
              <div className="rounded-lg border border-zinc-800 bg-zinc-900/70 px-3 py-2">
                <div className="text-[10px] uppercase tracking-widest text-zinc-500">
                  锚点 2
                </div>
                <div className="mt-1 font-mono text-sm text-zinc-100">
                  {formatPrice(selectedTrendLine.p2.price)}
                </div>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/70 px-3 py-2">
              <div
                className="h-3 w-3 rounded-full"
                style={{ background: selectedTrendLine.color }}
              />
              <span className="text-xs text-zinc-400">
                价格变化{" "}
                <span className="font-mono text-zinc-200">
                  {getTrendLineChangePercent(selectedTrendLine).toFixed(2)}%
                </span>
              </span>
            </div>
          </>
        ) : null}
      </div>

      <div className="relative min-h-[320px] flex-1">
        <div ref={containerRef} className="absolute inset-0" />

        {hoveredOhlc && hoveredCoords && (
          <div
            className="pointer-events-none absolute z-20 flex items-center gap-3 rounded-lg border border-zinc-800 bg-zinc-950/90 px-3 py-1.5 shadow-2xl backdrop-blur-xl"
            style={{
              left: hoveredCoords.x + 20,
              top: hoveredCoords.y - 60,
            }}
          >
            <div className="flex flex-col gap-0.5 border-r border-zinc-800 pr-3">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-zinc-500">开</span>
                <span className="font-mono text-sm font-bold text-zinc-100">
                  {formatPrice(hoveredOhlc.open)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-zinc-500">收</span>
                <span className="font-mono text-sm font-bold text-zinc-100">
                  {formatPrice(hoveredOhlc.close)}
                </span>
              </div>
            </div>
            <div className="flex flex-col gap-0.5 pr-1">
              <div
                className={cn(
                  "font-mono text-sm font-black",
                  hoveredOhlc.close >= hoveredOhlc.open
                    ? "text-emerald-400"
                    : "text-rose-400"
                )}
              >
                {(
                  ((hoveredOhlc.close - hoveredOhlc.open) / hoveredOhlc.open) *
                  100
                ).toFixed(2)}
                %
              </div>
              <div className="text-[10px] font-bold text-zinc-500">
                VOL: {hoveredOhlc.volume?.toFixed(0) ?? "0"}
              </div>
            </div>
          </div>
        )}

        <canvas
          ref={trendCanvasRef}
          className="pointer-events-none absolute inset-0 h-full w-full"
          style={{ zIndex: 15 }}
        />
      </div>
    </div>
  )
}
