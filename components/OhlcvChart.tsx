'use client';

import { useEffect, useRef, useState } from 'react';
import { createChart, IChartApi, ISeriesApi } from 'lightweight-charts';
import { useIndicators, useOhlcv } from '@/lib/hooks';
import { LocaleKey, t } from '@/lib/translations';

export function OhlcvChart({ locale }: { locale: LocaleKey }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [interval, setInterval] = useState<'1m' | '5m' | '1h' | '1d'>('1m');
  const { candles, status } = useOhlcv(interval);
  const indicatorSnapshot = useIndicators(candles);
  const chartRef = useRef<IChartApi | null>(null);
  const candleSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const ema20SeriesRef = useRef<ISeriesApi<'Line'> | null>(null);
  const ema50SeriesRef = useRef<ISeriesApi<'Line'> | null>(null);

  useEffect(() => {
    if (!containerRef.current || chartRef.current) return;
    const chart = createChart(containerRef.current, {
      layout: { background: { color: '#0f172a' }, textColor: '#e5e7eb' },
      grid: { vertLines: { color: '#1f2937' }, horzLines: { color: '#1f2937' } },
      height: 320,
      crosshair: { mode: 1 },
      localization: { priceFormatter: (p) => `$${p.toFixed(4)}` },
    });
    chartRef.current = chart;

    const candleSeries = chart.addCandlestickSeries({
      upColor: '#22c55e',
      borderUpColor: '#22c55e',
      wickUpColor: '#22c55e',
      downColor: '#ef4444',
      borderDownColor: '#ef4444',
      wickDownColor: '#ef4444',
    });
    candleSeriesRef.current = candleSeries;

    ema20SeriesRef.current = chart.addLineSeries({ color: '#38bdf8', lineWidth: 2 });

    ema50SeriesRef.current = chart.addLineSeries({ color: '#a855f7', lineWidth: 2 });

    const resize = () => {
      if (containerRef.current) {
        chart.applyOptions({ width: containerRef.current.clientWidth });
      }
    };
    resize();
    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('resize', resize);
      chart.remove();
      chartRef.current = null;
      candleSeriesRef.current = null;
      ema20SeriesRef.current = null;
      ema50SeriesRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!candleSeriesRef.current || !ema20SeriesRef.current || !ema50SeriesRef.current) return;
    if (!candles.length) return;
    candleSeriesRef.current.setData(candles);
    const computeEmaSeries = (period: number) => {
      const k = 2 / (period + 1);
      let prev = candles[0].close;
      return candles.map((candle, idx) => {
        if (idx === 0) return candle.close;
        prev = candle.close * k + prev * (1 - k);
        return prev;
      });
    };
    const ema20Series = computeEmaSeries(20);
    const ema50Series = computeEmaSeries(50);
    ema20SeriesRef.current.setData(
      ema20Series.map((value, idx) => ({ time: candles[idx].time, value: Number(value.toFixed(4)) }))
    );
    ema50SeriesRef.current.setData(
      ema50Series.map((value, idx) => ({ time: candles[idx].time, value: Number(value.toFixed(4)) }))
    );
  }, [candles]);

  return (
    <div className="card">
      <div className="card-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{ fontWeight: 700 }}>{t('chart', locale)}</div>
          <span className="badge">{interval}</span>
        </div>
        <div className="text-muted" style={{ fontSize: '0.9rem' }}>
          {status === 'live' ? 'Live klines from MEXC → Supabase cache' : 'Hydrating from Supabase cache'}
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
          {(['1m', '5m', '1h', '1d'] as const).map((key) => (
            <button
              key={key}
              className="button"
              style={{
                background: interval === key ? 'linear-gradient(135deg,#38bdf8,#0ea5e9)' : 'transparent',
                borderColor: 'var(--border)',
              }}
              onClick={() => window.requestAnimationFrame(() => setInterval(key))}
            >
              {key}
            </button>
          ))}
        </div>
      </div>
      <div ref={containerRef} style={{ width: '100%', minHeight: 320 }} aria-label="OHLCV chart" />
    </div>
  );
}
