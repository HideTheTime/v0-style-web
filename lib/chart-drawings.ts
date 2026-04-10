"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type AnalysisLineType = "阻力位" | "支撑位";
export type DrawingType = "analysis" | "trend";

export interface ChartAnalysisLine {
  id: string;
  symbol: string;
  type: AnalysisLineType;
  price: number;
  createdAt: number;
}

export interface TrendLineAnchor {
  time: number;
  price: number;
}

export interface ChartTrendLine {
  id: string;
  symbol: string;
  p1: TrendLineAnchor;
  p2: TrendLineAnchor;
  color: string;
  createdAt: number;
}

interface CreateAnalysisLineInput {
  symbol: string;
  type: AnalysisLineType;
  price: number;
}

interface CreateTrendLineInput {
  symbol: string;
  p1: TrendLineAnchor;
  p2: TrendLineAnchor;
}

function roundValue(value: number, digits: number) {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

function calculatePricePrecision(price: number) {
  if (price >= 1000) return 2;
  if (price >= 1) return 3;
  return 6;
}

function formatPrice(price: number) {
  if (price >= 1000) return price.toFixed(2);
  if (price >= 1) return price.toFixed(3);
  return price.toFixed(6);
}

function createAnalysisLineId(timestamp: number) {
  return `LINE-${`${timestamp}`.slice(-6)}`;
}

function createTrendLineId(timestamp: number) {
  return `TREND-${`${timestamp}`.slice(-6)}`;
}

interface ChartDrawingsState {
  analysisLines: ChartAnalysisLine[];
  trendLines: ChartTrendLine[];
}

interface ChartDrawingsActions {
  createAnalysisLine: (input: CreateAnalysisLineInput) => ChartAnalysisLine;
  deleteAnalysisLine: (lineId: string) => void;
  clearSymbolAnalysisLines: (symbol: string) => void;
  createTrendLine: (input: CreateTrendLineInput) => ChartTrendLine;
  deleteTrendLine: (lineId: string) => void;
  clearSymbolTrendLines: (symbol: string) => void;
  updateTrendLineAnchor: (id: string, p1?: TrendLineAnchor, p2?: TrendLineAnchor) => void;
}

type ChartDrawingsStore = ChartDrawingsState & ChartDrawingsActions;

const TREND_COLORS = ["#8b5cf6", "#06b6d4", "#f59e0b", "#ec4899", "#10b981"];
let trendColorIndex = 0;

const initialState: ChartDrawingsState = {
  analysisLines: [],
  trendLines: [],
};

export const useChartDrawings = create<ChartDrawingsStore>()(
  persist(
    (set) => ({
      ...initialState,

      createAnalysisLine: (input) => {
        const now = Date.now();
        const priceDigits = calculatePricePrecision(input.price);
        const line: ChartAnalysisLine = {
          id: createAnalysisLineId(now),
          symbol: input.symbol,
          type: input.type,
          price: roundValue(Math.max(input.price, 0.000001), priceDigits),
          createdAt: now,
        };

        set((state) => ({
          analysisLines: [line, ...state.analysisLines].sort(
            (a, b) => b.createdAt - a.createdAt
          ),
        }));

        return line;
      },

      deleteAnalysisLine: (lineId: string) => {
        set((state) => ({
          analysisLines: state.analysisLines.filter((line) => line.id !== lineId),
        }));
      },

      clearSymbolAnalysisLines: (symbol: string) => {
        set((state) => ({
          analysisLines: state.analysisLines.filter((line) => line.symbol !== symbol),
        }));
      },

      createTrendLine: (input) => {
        const now = Date.now();
        const color = TREND_COLORS[trendColorIndex % TREND_COLORS.length];
        trendColorIndex++;

        const line: ChartTrendLine = {
          id: createTrendLineId(now),
          symbol: input.symbol,
          p1: input.p1,
          p2: input.p2,
          color,
          createdAt: now,
        };

        set((state) => ({
          trendLines: [line, ...state.trendLines],
        }));

        return line;
      },

      deleteTrendLine: (lineId: string) => {
        set((state) => ({
          trendLines: state.trendLines.filter((line) => line.id !== lineId),
        }));
      },

      clearSymbolTrendLines: (symbol: string) => {
        set((state) => ({
          trendLines: state.trendLines.filter((line) => line.symbol !== symbol),
        }));
      },

      updateTrendLineAnchor: (id: string, p1?: TrendLineAnchor, p2?: TrendLineAnchor) => {
        set((state) => ({
          trendLines: state.trendLines.map((l) => {
            if (l.id !== id) return l;
            return {
              ...l,
              p1: p1 ?? l.p1,
              p2: p2 ?? l.p2,
            };
          }),
        }));
      },
    }),
    {
      name: "binance-bot.chart-drawings.v1",
    }
  )
);

export function getDrawingDetailLink(type: DrawingType, id: string) {
  const params = new URLSearchParams({ type, id });
  return `/drawings/detail?${params.toString()}`;
}

export function getAnalysisLineTitle(line: ChartAnalysisLine) {
  return `${line.type} ${formatPrice(line.price)}`;
}

export function getTrendLineTitle(line: ChartTrendLine) {
  const delta = line.p2.price - line.p1.price;
  if (Math.abs(delta) < 1e-8) return "水平趋势线";
  return delta > 0 ? "上升趋势线" : "下降趋势线";
}

export function getTrendLineChangePercent(line: ChartTrendLine) {
  if (line.p1.price === 0) return 0;
  return ((line.p2.price - line.p1.price) / line.p1.price) * 100;
}