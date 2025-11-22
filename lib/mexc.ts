import { CandlestickData } from 'lightweight-charts';

export type MexcTicker = {
  symbol: string;
  lastPrice: number;
  priceChangePercent: number;
  highPrice: number;
  lowPrice: number;
  volume: number;
  closeTime?: number;
};

export type DepthLevel = { price: number; size: number };
export type MexcOrderBook = { bids: DepthLevel[]; asks: DepthLevel[] };
export type MexcTrade = { time: number; price: number; qty: number; side: 'buy' | 'sell' };
export type KlineInterval = '1m' | '5m' | '15m' | '1h' | '4h' | '1d';
export type OhlcvCandle = CandlestickData & { volume?: number };

const REST_BASE = 'https://api.mexc.com/api/v3';
const DEFAULT_SYMBOL = 'SDBUSDT';

async function safeJson<T>(res: Response): Promise<T> {
  if (!res.ok) throw new Error(`MEXC request failed (${res.status})`);
  return res.json();
}

export async function fetchTicker(symbol = DEFAULT_SYMBOL): Promise<MexcTicker | null> {
  try {
    const res = await fetch(`${REST_BASE}/ticker/24hr?symbol=${symbol}`, { cache: 'no-store' });
    const json = await safeJson<any>(res);
    return {
      symbol,
      lastPrice: Number(json.lastPrice ?? json.c ?? 0),
      priceChangePercent: Number(json.priceChangePercent ?? json.P ?? 0),
      highPrice: Number(json.highPrice ?? json.h ?? 0),
      lowPrice: Number(json.lowPrice ?? json.l ?? 0),
      volume: Number(json.volume ?? json.v ?? 0),
      closeTime: json.closeTime ?? Date.now(),
    };
  } catch (err) {
    console.error('Failed to fetch ticker', err);
    return null;
  }
}

export async function fetchOrderBook(symbol = DEFAULT_SYMBOL, limit = 50): Promise<MexcOrderBook | null> {
  try {
    const res = await fetch(`${REST_BASE}/depth?symbol=${symbol}&limit=${limit}`, { cache: 'no-store' });
    const json = await safeJson<any>(res);
    const bids: DepthLevel[] = (json.bids ?? []).map((b: any) => ({ price: Number(b[0]), size: Number(b[1]) }));
    const asks: DepthLevel[] = (json.asks ?? []).map((b: any) => ({ price: Number(b[0]), size: Number(b[1]) }));
    return { bids, asks };
  } catch (err) {
    console.error('Failed to fetch order book', err);
    return null;
  }
}

export async function fetchTrades(symbol = DEFAULT_SYMBOL, limit = 60): Promise<MexcTrade[]> {
  try {
    const res = await fetch(`${REST_BASE}/trades?symbol=${symbol}&limit=${limit}`, { cache: 'no-store' });
    const json = await safeJson<any[]>(res);
    return json.map((trade) => ({
      time: Number(trade.time ?? trade.T ?? Date.now()),
      price: Number(trade.price ?? trade.p ?? 0),
      qty: Number(trade.qty ?? trade.q ?? 0),
      side: (trade.isBuyerMaker ?? trade.m) ? 'sell' : 'buy',
    }));
  } catch (err) {
    console.error('Failed to fetch trades', err);
    return [];
  }
}

export async function fetchKlines(interval: KlineInterval = '1m', limit = 500, symbol = DEFAULT_SYMBOL): Promise<OhlcvCandle[]> {
  try {
    const res = await fetch(`${REST_BASE}/klines?symbol=${symbol}&interval=${interval}&limit=${limit}`, { cache: 'no-store' });
    const json = await safeJson<any[]>(res);
    return json.map((kline) => ({
      time: Math.floor(Number(kline[0]) / 1000),
      open: Number(kline[1]),
      high: Number(kline[2]),
      low: Number(kline[3]),
      close: Number(kline[4]),
      volume: Number(kline[5]),
    }));
  } catch (err) {
    console.error('Failed to fetch klines', err);
    return [];
  }
}

function subscribeToChannel(
  params: string[],
  onMessage: (payload: any) => void,
  onStatus?: (status: 'connecting' | 'connected' | 'error' | 'closed') => void
): () => void {
  if (typeof WebSocket === 'undefined') return () => undefined;
  const ws = new WebSocket('wss://wbs.mexc.com/ws');
  onStatus?.('connecting');

  const heartbeat = setInterval(() => {
    if (ws.readyState === ws.OPEN) ws.send('ping');
  }, 15000);

  ws.onopen = () => {
    onStatus?.('connected');
    ws.send(
      JSON.stringify({
        method: 'SUBSCRIPTION',
        params,
        id: Date.now(),
      })
    );
  };

  ws.onmessage = (event) => {
    if (event.data === 'pong') return;
    try {
      const payload = JSON.parse(event.data as string);
      onMessage(payload);
    } catch (err) {
      console.warn('Unable to parse websocket message', err);
    }
  };

  ws.onerror = () => onStatus?.('error');
  ws.onclose = () => {
    onStatus?.('closed');
    clearInterval(heartbeat);
  };

  return () => {
    clearInterval(heartbeat);
    ws.close();
  };
}

export function subscribeTicker(
  symbol = DEFAULT_SYMBOL,
  onUpdate: (ticker: Partial<MexcTicker>) => void,
  onStatus?: (status: 'connecting' | 'connected' | 'error' | 'closed') => void
): () => void {
  return subscribeToChannel([`spot@public.bookTicker.v3.api@${symbol}`], (payload) => {
    const d = payload?.d ?? payload?.data;
    if (!d) return;
    onUpdate({
      lastPrice: Number(d.p ?? d.c ?? d.lp ?? 0),
      highPrice: d.h ? Number(d.h) : undefined,
      lowPrice: d.l ? Number(d.l) : undefined,
      volume: d.v ? Number(d.v) : undefined,
      symbol,
    });
  }, onStatus);
}

export function subscribeTrades(
  symbol = DEFAULT_SYMBOL,
  onUpdate: (trade: MexcTrade) => void,
  onStatus?: (status: 'connecting' | 'connected' | 'error' | 'closed') => void
): () => void {
  return subscribeToChannel([`spot@public.deals.v3.api@${symbol}`], (payload) => {
    const data = payload?.d ?? payload?.data;
    if (!data) return;
    const rows = Array.isArray(data.deals) ? data.deals : data;
    (rows || []).forEach((row: any) => {
      onUpdate({
        time: Number(row.t ?? row.timestamp ?? Date.now()),
        price: Number(row.p ?? row.price ?? 0),
        qty: Number(row.v ?? row.qty ?? 0),
        side: (row.S ?? row.side ?? 'sell').toString().toLowerCase().includes('buy') ? 'buy' : 'sell',
      });
    });
  }, onStatus);
}

export function subscribeDepth(
  symbol = DEFAULT_SYMBOL,
  onUpdate: (book: MexcOrderBook) => void,
  onStatus?: (status: 'connecting' | 'connected' | 'error' | 'closed') => void
): () => void {
  return subscribeToChannel([`spot@public.increase.depth.v3.api@${symbol}`], (payload) => {
    const d = payload?.d ?? payload?.data;
    if (!d) return;
    const bids: DepthLevel[] = (d.bids ?? d.b ?? []).map((row: any) => ({
      price: Number(row[0] ?? row.p ?? 0),
      size: Number(row[1] ?? row.v ?? 0),
    }));
    const asks: DepthLevel[] = (d.asks ?? d.a ?? []).map((row: any) => ({
      price: Number(row[0] ?? row.p ?? 0),
      size: Number(row[1] ?? row.v ?? 0),
    }));
    onUpdate({ bids, asks });
  }, onStatus);
}
