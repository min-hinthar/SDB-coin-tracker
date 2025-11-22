'use client';

import { LocaleKey, t } from '@/lib/translations';
import { useIndicators, useOhlcv } from '@/lib/hooks';

const entries = [
  { label: 'EMA 20', key: 'ema20', color: '#38bdf8' },
  { label: 'EMA 50', key: 'ema50', color: '#a855f7' },
  { label: 'RSI 14', key: 'rsi14', color: '#22c55e' },
  { label: 'MACD', key: 'macd', color: '#fbbf24' },
  { label: 'Signal', key: 'macdSignal', color: '#f97316' },
  { label: 'BB Upper', key: 'bbUpper', color: '#e0f2fe' },
  { label: 'BB Lower', key: 'bbLower', color: '#e0f2fe' },
  { label: 'ATR 14', key: 'atr', color: '#c084fc' },
] as const;

export function IndicatorPanel({ locale }: { locale: LocaleKey }) {
  const { candles, status } = useOhlcv('1m');
  const indicatorSnapshot = useIndicators(candles);
  return (
    <div className="card">
      <div className="card-header">
        <div style={{ fontWeight: 700 }}>{t('indicators', locale)}</div>
        <span className="text-muted" style={{ fontSize: '0.9rem' }}>
          {status === 'live' ? 'Derived from live klines' : 'Waiting for live klines / cache'}
        </span>
      </div>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))' }}>
        {entries.map((entry) => (
          <div key={entry.key} style={{ display: 'grid', gap: '0.25rem' }}>
            <div className="text-muted">{entry.label}</div>
            <div style={{ fontWeight: 700, color: entry.color }}>
              {indicatorSnapshot[entry.key].toFixed(3)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
