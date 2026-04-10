"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type MockOrderType = "买入" | "卖出";
export type MockOrderStatus = "挂单中" | "已成交" | "已取消";

export interface MockOrder {
  id: string;
  type: MockOrderType;
  pair: string;
  price: number;
  amount: number;
  status: MockOrderStatus;
  createdAt: number;
  balance: number;
  balanceChange: number;
  source: "seed" | "grid-bot" | "analysis-line" | "manual";
  note?: string;
  linkLineId?: string;
}

interface CreateGridMockOrdersInput {
  symbol: string;
  lowerPrice: number;
  upperPrice: number;
  investment: number;
  gridCount: number;
  isTrailing: boolean;
}

interface CreatePriceMockOrderInput {
  symbol: string;
  type: MockOrderType;
  price: number;
  notional: number;
  note?: string;
  linkLineId?: string;
}

interface CreateManualMockOrderInput {
  symbol: string;
  type: MockOrderType;
  price: number;
  amount: number;
  note?: string;
}

const STORAGE_KEY = "binance-bot.mock-orders.v1";
const DEFAULT_BALANCE = 12450.88;

function roundValue(value: number, digits: number) {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

function createOrderId(timestamp: number, index: number) {
  const tail = `${timestamp}`.slice(-4);
  return `ORD-${tail}${index}`;
}

function calculatePricePrecision(price: number) {
  if (price >= 1000) return 2;
  if (price >= 1) return 3;
  return 6;
}

function buildInitialOrders(): MockOrder[] {
  const now = Date.now();

  const orders: MockOrder[] = [
    { id: "ORD-7821", type: "买入", pair: "BNBUSDC", price: 604.2, amount: 1.5, status: "已成交", createdAt: now - 1000 * 60 * 35, balance: 12450.88, balanceChange: 0.15, source: "seed" },
    { id: "ORD-7820", type: "卖出", pair: "BNBUSDC", price: 610.5, amount: 2.0, status: "挂单中", createdAt: now - 1000 * 60 * 62, balance: 12432.1, balanceChange: 0, source: "seed" },
    { id: "ORD-7819", type: "买入", pair: "BTCUSDT", price: 64300.2, amount: 0.01, status: "已成交", createdAt: now - 1000 * 60 * 95, balance: 12432.1, balanceChange: -0.05, source: "seed" },
    { id: "ORD-7818", type: "买入", pair: "BTCUSDT", price: 64050, amount: 0.02, status: "已取消", createdAt: now - 1000 * 60 * 98, balance: 12438.3, balanceChange: 0, source: "seed" },
    { id: "ORD-7815", type: "卖出", pair: "ETHUSDT", price: 3450, amount: 1.15, status: "挂单中", createdAt: now - 1000 * 60 * 60 * 8, balance: 12438.3, balanceChange: 0, source: "seed" },
    { id: "ORD-7812", type: "买入", pair: "ETHUSDT", price: 3390, amount: 0.82, status: "已成交", createdAt: now - 1000 * 60 * 60 * 11, balance: 12438.3, balanceChange: 1.2, source: "seed" },
    { id: "ORD-7809", type: "卖出", pair: "SOLUSDT", price: 185.2, amount: 15, status: "已成交", createdAt: now - 1000 * 60 * 60 * 24, balance: 12290.5, balanceChange: 0.8, source: "seed" },
  ];
  return orders.sort((a, b) => b.createdAt - a.createdAt);
}

interface MockOrdersState {
  orders: MockOrder[];
}

interface MockOrdersActions {
  createGridMockOrders: (input: CreateGridMockOrdersInput) => MockOrder[];
  createPriceMockOrder: (input: CreatePriceMockOrderInput) => MockOrder;
  createManualMockOrder: (input: CreateManualMockOrderInput) => MockOrder;
  cancelMockOrder: (orderId: string) => void;
  deleteMockOrder: (orderId: string) => void;
}

type MockOrdersStore = MockOrdersState & MockOrdersActions;

export const useMockOrders = create<MockOrdersStore>()(
  persist(
    (set, get) => ({
      orders: [],

      createGridMockOrders: (input) => {
        const orders = get().orders;
        const replaceableOrders = orders.filter(
          (order) => order.pair === input.symbol && order.status === "挂单中" && order.source === "grid-bot"
        );
        const frozenBuyAmount = replaceableOrders
          .filter((order) => order.type === "买入")
          .reduce((sum, order) => sum + order.price * order.amount, 0);
        const latestBalance = (orders[0]?.balance ?? DEFAULT_BALANCE) + frozenBuyAmount;

        const lowerPrice = Math.min(input.lowerPrice, input.upperPrice);
        const upperPrice = Math.max(input.lowerPrice, input.upperPrice);
        const range = Math.max(upperPrice - lowerPrice, 0.01);
        const budget = input.investment >= 100 ? input.investment : 100;
        const gridCount = Math.max(2, Math.min(input.gridCount, 24));
        const now = Date.now();
        const middlePrice = (lowerPrice + upperPrice) / 2;
        const singleBudget = budget / gridCount;
        const priceStep = range / (gridCount - 1);

        const created: MockOrder[] = Array.from({ length: gridCount }, (_, index) => {
          const rawPrice = lowerPrice + priceStep * index;
          const price = roundValue(rawPrice, 2);
          const type = price <= middlePrice ? "买入" : "卖出";
          const amountDigits = price >= 1000 ? 4 : 6;
          const amount = roundValue(singleBudget / price, amountDigits);

          return {
            id: createOrderId(now, index),
            type,
            pair: input.symbol,
            price,
            amount,
            status: "挂单中",
            createdAt: now - index,
            balance: latestBalance,
            balanceChange: 0,
            source: "grid-bot",
          };
        });

        const buyFreezeAmount = created
          .filter((order) => order.type === "买入")
          .reduce((sum, order) => sum + order.price * order.amount, 0);
        const frozenBalance = roundValue(Math.max(latestBalance - buyFreezeAmount, 0), 2);

        const updatedOrders = created.map((order) => ({
          ...order,
          balance: frozenBalance,
        }));

        set((state) => ({
          orders: [
            ...updatedOrders,
            ...state.orders
              .map((order) =>
                order.pair === input.symbol && order.status === "挂单中" && order.source === "grid-bot"
                  ? { ...order, status: "已取消" as MockOrderStatus }
                  : order
              ),
          ].sort((a, b) => b.createdAt - a.createdAt),
        }));

        return updatedOrders;
      },

      createPriceMockOrder: (input) => {
        const orders = get().orders;
        const latestBalance = orders[0]?.balance ?? DEFAULT_BALANCE;
        const budget = input.notional > 0 ? input.notional : 100;
        const now = Date.now();
        const pricePrecision = calculatePricePrecision(input.price);
        const amountPrecision = input.price >= 1000 ? 4 : 6;
        const orderPrice = roundValue(Math.max(input.price, 0.000001), pricePrecision);
        const orderAmount = roundValue(budget / orderPrice, amountPrecision);
        const frozenBalance = roundValue(
          Math.max(latestBalance - (input.type === "买入" ? budget : 0), 0),
          2
        );

        const order: MockOrder = {
          id: createOrderId(now, 0),
          type: input.type,
          pair: input.symbol,
          price: orderPrice,
          amount: orderAmount,
          status: "挂单中",
          createdAt: now,
          balance: frozenBalance,
          balanceChange: 0,
          source: "analysis-line",
          note: input.note,
          linkLineId: input.linkLineId,
        };

        set((state) => ({
          orders: [order, ...state.orders].sort((a, b) => b.createdAt - a.createdAt),
        }));

        return order;
      },

      createManualMockOrder: (input) => {
        const orders = get().orders;
        const latestBalance = orders[0]?.balance ?? DEFAULT_BALANCE;
        const now = Date.now();
        const pricePrecision = calculatePricePrecision(input.price);
        const amountPrecision = input.price >= 1000 ? 4 : 6;
        const orderPrice = roundValue(Math.max(input.price, 0.000001), pricePrecision);
        const orderAmount = roundValue(Math.max(input.amount, 0.000001), amountPrecision);
        const frozenFunds = input.type === "买入" ? orderPrice * orderAmount : 0;
        const frozenBalance = roundValue(Math.max(latestBalance - frozenFunds, 0), 2);

        const order: MockOrder = {
          id: createOrderId(now, 0),
          type: input.type,
          pair: input.symbol,
          price: orderPrice,
          amount: orderAmount,
          status: "挂单中",
          createdAt: now,
          balance: frozenBalance,
          balanceChange: 0,
          source: "manual",
          note: input.note ?? "手动添加",
        };

        set((state) => ({
          orders: [order, ...state.orders].sort((a, b) => b.createdAt - a.createdAt),
        }));

        return order;
      },

      cancelMockOrder: (orderId: string) => {
        set((state) => ({
          orders: state.orders.map((order) =>
            order.id === orderId && order.status === "挂单中"
              ? { ...order, status: "已取消" as MockOrderStatus }
              : order
          ),
        }));
      },

      deleteMockOrder: (orderId: string) => {
        set((state) => ({
          orders: state.orders.filter((order) => order.id !== orderId),
        }));
      },
    }),
    {
      name: STORAGE_KEY,
    }
  )
);

export function getOrderDetailLink(orderId: string) {
  return `/orders/detail?id=${encodeURIComponent(orderId)}`;
}

export function getOrderSourceText(order: MockOrder) {
  if (order.note) return order.note;
  if (order.source === "analysis-line") return "来自画线";
  if (order.source === "grid-bot") return "来自网格";
  if (order.source === "manual") return "手动添加";
  return "系统挂单";
}

export function formatOrderTime(timestamp: number) {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const dayMs = 24 * 60 * 60 * 1000;
  const timePart = date.toLocaleTimeString("zh-CN", {
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  if (diff < dayMs && now.getDate() === date.getDate()) {
    return `今天 ${timePart}`;
  }

  const yesterday = new Date(now.getTime() - dayMs);
  if (
    yesterday.getFullYear() === date.getFullYear() &&
    yesterday.getMonth() === date.getMonth() &&
    yesterday.getDate() === date.getDate()
  ) {
    return `昨天 ${timePart}`;
  }

  return `${date.toLocaleDateString("zh-CN")} ${timePart}`;
}