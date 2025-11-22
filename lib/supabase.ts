import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { OhlcvCandle } from './mexc';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabase: SupabaseClient | null =
  supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

let symbolIdCache: number | null = null;
const DEFAULT_SYMBOL_ROW = {
  exchange: 'MEXC',
  symbol: 'SDB/USDT',
  base_asset: 'SDB',
  quote_asset: 'USDT',
};

export async function ensureSymbolId(): Promise<number | null> {
  if (!supabase) return null;
  if (symbolIdCache) return symbolIdCache;
  const { data: existing } = await supabase
    .from('symbols')
    .select('id')
    .eq('exchange', DEFAULT_SYMBOL_ROW.exchange)
    .eq('symbol', DEFAULT_SYMBOL_ROW.symbol)
    .maybeSingle();

  if (existing?.id) {
    symbolIdCache = existing.id;
    return symbolIdCache;
  }

  const { data: inserted, error } = await supabase
    .from('symbols')
    .insert([DEFAULT_SYMBOL_ROW])
    .select('id')
    .maybeSingle();

  if (error) {
    console.warn('Unable to ensure symbol row', error.message);
    return null;
  }
  symbolIdCache = inserted?.id ?? null;
  return symbolIdCache;
}

export async function persistOhlcvBatch(interval: string, candles: OhlcvCandle[]) {
  if (!supabase || !candles.length) return { skipped: true } as const;
  const symbolId = await ensureSymbolId();
  if (!symbolId) return { skipped: true } as const;
  const payload = candles.map((candle) => ({
    symbol_id: symbolId,
    interval,
    time: new Date((candle.time as number) * 1000).toISOString(),
    open: candle.open,
    high: candle.high,
    low: candle.low,
    close: candle.close,
    volume: candle.volume ?? 0,
  }));
  const { error } = await supabase
    .from('ohlcv')
    .upsert(payload, { onConflict: 'symbol_id,time,interval' });
  if (error) console.warn('Unable to upsert OHLCV', error.message);
  return { error } as const;
}

export async function loadCachedOhlcv(interval: string, limit = 200): Promise<OhlcvCandle[]> {
  if (!supabase) return [];
  const symbolId = await ensureSymbolId();
  if (!symbolId) return [];
  const { data, error } = await supabase
    .from('ohlcv')
    .select('time,open,high,low,close,volume')
    .eq('symbol_id', symbolId)
    .eq('interval', interval)
    .order('time', { ascending: false })
    .limit(limit);
  if (error) {
    console.warn('Unable to fetch cached OHLCV', error.message);
    return [];
  }
  return (data ?? [])
    .map((row) => ({
      time: Math.floor(new Date(row.time as string).getTime() / 1000),
      open: Number(row.open),
      high: Number(row.high),
      low: Number(row.low),
      close: Number(row.close),
      volume: Number(row.volume ?? 0),
    }))
    .reverse();
}

export type CachedNews = {
  id?: number;
  title: string;
  summary?: string | null;
  url: string;
  published_at?: string;
  tags?: string[] | null;
  source?: string | null;
};

export async function loadNews(limit = 12): Promise<CachedNews[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('news')
    .select('id,title,summary,url,published_at,tags,source')
    .order('published_at', { ascending: false })
    .limit(limit);
  if (error) {
    console.warn('Unable to load news from Supabase', error.message);
    return [];
  }
  return data ?? [];
}
