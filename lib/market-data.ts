const BRIDGE_PORT = 45888;
const BRIDGE_PATH = "/ws";
const LOOPBACK_HOSTS = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);
const CHART_SYMBOL_STORAGE_KEY = "binance-bot.chart-symbol";

export function getBridgeWebSocketUrl() {
  if (typeof window === "undefined") {
    return `ws://127.0.0.1:${BRIDGE_PORT}${BRIDGE_PATH}`;
  }

  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  const hostname = LOOPBACK_HOSTS.has(window.location.hostname) ? "127.0.0.1" : (window.location.hostname || "127.0.0.1");
  return `${protocol}//${hostname}:${BRIDGE_PORT}${BRIDGE_PATH}`;
}

export function getBinanceKlinesUrl(symbol: string, interval = "1m", limit = 120) {
  const params = new URLSearchParams({
    symbol,
    interval,
    limit: `${limit}`,
  });

  return `https://api.binance.com/api/v3/klines?${params.toString()}`;
}

export function readChartSymbol(fallbackSymbol: string) {
  if (typeof window === "undefined") {
    return fallbackSymbol;
  }

  const storedSymbol = window.localStorage.getItem(CHART_SYMBOL_STORAGE_KEY);
  return storedSymbol || fallbackSymbol;
}

export function saveChartSymbol(symbol: string) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(CHART_SYMBOL_STORAGE_KEY, symbol);
}