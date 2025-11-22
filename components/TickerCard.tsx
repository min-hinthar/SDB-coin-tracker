'use client';

import { useMemo } from 'react';
import { LocaleKey, t } from '@/lib/translations';
import { useFallbackTickerSnapshot, useLiveTicker } from '@/lib/hooks';

export function TickerCard({ locale }: { locale: LocaleKey }) {
  const { ticker, wsStatus } = useLiveTicker();
  const fallbackTicker = useFallbackTickerSnapshot();
  const liveTicker = ticker ?? {
    symbol: 'SDBUSDT',
    lastPrice: fallbackTicker.price,
    priceChangePercent: fallbackTicker.change24h,
    highPrice: fallbackTicker.high24h,
    lowPrice: fallbackTicker.low24h,
    volume: fallbackTicker.volume24h,
  };

  const changeClass = useMemo(() => (liveTicker.priceChangePercent >= 0 ? '#22c55e' : '#ef4444'), [liveTicker.priceChangePercent]);

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <div style={{ fontWeight: 700 }}>{t('livePrice', locale)}</div>
          <div className="text-muted" style={{ fontSize: '0.9rem' }}>
            {liveTicker.symbol.replace('USDT', '/USDT')} • {wsStatus === 'connected' ? 'Websocket live' : 'REST + cached'}
          </div>
        </div>
        <span className="badge">{wsStatus === 'connected' ? 'Live' : 'Syncing'}</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
        <div>
          <div className="kpi">${liveTicker.lastPrice?.toFixed(4)}</div>
          <div style={{ color: changeClass, fontWeight: 700 }}>
            {liveTicker.priceChangePercent?.toFixed(2)}% 24h
          </div>
        </div>
        <div style={{ display: 'grid', gap: '0.3rem', fontSize: '0.9rem' }}>
          <div className="text-muted">{t('stats', locale)}</div>
          <div>Vol: {liveTicker.volume?.toLocaleString()} USDT</div>
          <div>
            High/Low: {liveTicker.highPrice?.toFixed(4)} / {liveTicker.lowPrice?.toFixed(4)}
          </div>
          <div className="text-muted">MEXC SDB/USDT • Innovation</div>
        </div>
      </div>
    </div>
  );
}
