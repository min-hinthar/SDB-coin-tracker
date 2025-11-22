import { CandlestickData } from 'lightweight-charts';

export const tickerSnapshot = {
  symbol: 'SDB/USDT',
  price: 1.084,
  change24h: 2.36,
  volume24h: 1284300,
  high24h: 1.11,
  low24h: 1.02,
  marketCap: 120_000_000,
  lastUpdated: 'Live • Websocket (fallback REST)',
};

export const orderBook = {
  bids: [
    { price: 1.083, size: 820 },
    { price: 1.082, size: 550 },
    { price: 1.081, size: 410 },
    { price: 1.08, size: 250 },
  ],
  asks: [
    { price: 1.085, size: 600 },
    { price: 1.086, size: 470 },
    { price: 1.087, size: 330 },
    { price: 1.088, size: 220 },
  ],
};

export const trades = [
  { time: '12:14:02', price: 1.084, size: 120, side: 'buy' as const },
  { time: '12:13:58', price: 1.083, size: 80, side: 'sell' as const },
  { time: '12:13:55', price: 1.084, size: 45, side: 'buy' as const },
  { time: '12:13:51', price: 1.082, size: 140, side: 'sell' as const },
];

export const candles: CandlestickData[] = Array.from({ length: 60 }, (_, i) => {
  const base = 1.05 + i * 0.0005;
  const open = base + Math.sin(i / 4) * 0.01;
  const close = open + (Math.cos(i / 3) * 0.01);
  const high = Math.max(open, close) + 0.008;
  const low = Math.min(open, close) - 0.008;
  return {
    time: (Date.now() / 1000 - (60 - i) * 60) as number,
    open: Number(open.toFixed(4)),
    high: Number(high.toFixed(4)),
    low: Number(low.toFixed(4)),
    close: Number(close.toFixed(4)),
  };
});

export const news = [
  {
    title: 'MEXC lists SDB in Innovation Zone',
    summary: 'Trading for SDB/USDT opened with liquidity protections and transparent tick-size controls.',
    url: 'https://www.mexc.com/exchange/SDB_USDT',
    publishedAt: '5m ago',
    tags: ['SDB', 'MEXC', 'Listing'],
  },
  {
    title: 'Official SDB team highlights bridge to Polygon',
    summary: 'Wallet support for cross-chain transfers keeps grassroots donors connected to on-chain liquidity.',
    url: 'https://sdb.finance',
    publishedAt: '22m ago',
    tags: ['SDB', 'Bridge', 'Community'],
  },
  {
    title: 'Myanmar finance watch: diaspora-driven stable assets',
    summary: 'Coverage explores how resistance supporters diversify with exchange-listed assets.',
    url: 'https://example.org',
    publishedAt: '1h ago',
    tags: ['Myanmar', 'Research'],
  },
];

export const indicatorSnapshot = {
  ema20: 1.078,
  ema50: 1.064,
  rsi14: 56.4,
  macd: 0.012,
  macdSignal: 0.009,
  bbUpper: 1.102,
  bbLower: 1.041,
  atr: 0.021,
};

export const alertPresets = [
  { label: 'Price > 1.10', detail: 'Notify when price clears local resistance.', active: true },
  { label: 'RSI > 70', detail: 'Momentum stretch flag for profit-taking.', active: false },
  { label: 'Volatility spike', detail: 'ATR jumps 2x baseline.', active: true },
];
