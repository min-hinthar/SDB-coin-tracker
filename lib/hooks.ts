'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  MexcOrderBook,
  MexcTicker,
  MexcTrade,
  OhlcvCandle,
  fetchKlines,
  fetchOrderBook,
  fetchTicker,
  fetchTrades,
  subscribeDepth,
  subscribeTicker,
  subscribeTrades,
} from './mexc';
import { computeIndicatorSnapshot } from './indicators';
import { CachedNews, loadCachedOhlcv, loadNews, persistOhlcvBatch } from './supabase';
import { news as mockNews, tickerSnapshot } from './mockData';

export function useLiveTicker() {
  const [ticker, setTicker] = useState<MexcTicker | null>(null);
  const [wsStatus, setWsStatus] = useState<'idle' | 'connecting' | 'connected' | 'error' | 'closed'>('idle');

  useEffect(() => {
    let mounted = true;
    const hydrate = async () => {
      const next = await fetchTicker();
      if (mounted && next) setTicker(next);
    };
    hydrate();
    const interval = setInterval(hydrate, 10_000);
    const unsubscribe = subscribeTicker(
      undefined,
      (partial) => setTicker((prev) => ({ ...prev, ...partial, symbol: partial.symbol ?? prev?.symbol ?? 'SDBUSDT' } as MexcTicker)),
      (status) => setWsStatus(status)
    );
    return () => {
      mounted = false;
      clearInterval(interval);
      unsubscribe();
    };
  }, []);

  return { ticker, wsStatus };
}

export function useOrderBookAndTrades() {
  const [orderBook, setOrderBook] = useState<MexcOrderBook | null>(null);
  const [trades, setTrades] = useState<MexcTrade[]>([]);
  const [wsStatus, setWsStatus] = useState<'idle' | 'connecting' | 'connected' | 'error' | 'closed'>('idle');

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      const [book, deals] = await Promise.all([fetchOrderBook(), fetchTrades()]);
      if (mounted) {
        if (book) setOrderBook(book);
        if (deals?.length) setTrades(deals);
      }
    };
    load();
    const refresh = setInterval(load, 12_000);
    const depthUnsub = subscribeDepth(
      undefined,
      (nextBook) => setOrderBook(nextBook),
      (status) => setWsStatus(status)
    );
    const tradesUnsub = subscribeTrades(
      undefined,
      (trade) =>
        setTrades((prev) => {
          const next = [trade, ...prev].slice(0, 80);
          return next.sort((a, b) => b.time - a.time);
        }),
      (status) => setWsStatus(status)
    );
    return () => {
      mounted = false;
      clearInterval(refresh);
      depthUnsub();
      tradesUnsub();
    };
  }, []);

  const spread = useMemo(() => {
    if (!orderBook?.bids.length || !orderBook?.asks.length) return 0;
    return orderBook.asks[0].price - orderBook.bids[0].price;
  }, [orderBook]);

  return { orderBook, trades, wsStatus, spread };
}

export function useOhlcv(interval: '1m' | '5m' | '1h' | '1d' = '1m') {
  const [candles, setCandles] = useState<OhlcvCandle[]>([]);
  const [status, setStatus] = useState<'idle' | 'loading' | 'live' | 'cached'>('idle');

  useEffect(() => {
    let mounted = true;
    const hydrate = async () => {
      setStatus('loading');
      const cached = await loadCachedOhlcv(interval, 400);
      if (mounted && cached.length) {
        setCandles(cached);
        setStatus('cached');
      }
      const live = await fetchKlines(interval, 400);
      if (mounted && live.length) {
        setCandles(live);
        setStatus('live');
        persistOhlcvBatch(interval, live);
      }
    };
    hydrate();
    const refresh = setInterval(hydrate, interval === '1m' ? 60_000 : 300_000);
    return () => {
      mounted = false;
      clearInterval(refresh);
    };
  }, [interval]);

  return { candles, status };
}

export function useIndicators(candles: OhlcvCandle[]) {
  return useMemo(() => computeIndicatorSnapshot(candles), [candles]);
}

export function useNewsFeed(limit = 8) {
  const [items, setItems] = useState<CachedNews[]>([]);
  useEffect(() => {
    let mounted = true;
    const load = async () => {
      const supabaseNews = await loadNews(limit);
      if (mounted) setItems(supabaseNews.length ? supabaseNews : mockNews);
    };
    load();
  }, [limit]);
  return items;
}

export function useFallbackTickerSnapshot() {
  return tickerSnapshot;
}
