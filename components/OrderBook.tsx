'use client';

import { LocaleKey, t } from '@/lib/translations';
import { useOrderBookAndTrades } from '@/lib/hooks';

export function OrderBook({ locale }: { locale: LocaleKey }) {
  const { orderBook, trades, spread, wsStatus } = useOrderBookAndTrades();
  return (
    <div className="card">
      <div className="card-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{ fontWeight: 700 }}>{t('orderBook', locale)}</div>
          <span className="badge">{wsStatus === 'connected' ? 'Websocket' : 'REST'} depth</span>
        </div>
        <span className="text-muted" style={{ fontSize: '0.85rem' }}>
          Spread: {spread ? spread.toFixed(4) : '—'}
        </span>
      </div>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))' }}>
        <div>
          <div className="text-muted" style={{ marginBottom: '0.35rem' }}>Bids</div>
          <table className="table" aria-label="Bids">
            <thead>
              <tr className="text-muted">
                <th align="left">Price</th>
                <th align="right">Size</th>
              </tr>
            </thead>
            <tbody>
              {(orderBook?.bids ?? []).slice(0, 12).map((bid) => (
                <tr key={`bid-${bid.price}`}>
                  <td style={{ color: '#22c55e' }}>{bid.price.toFixed(4)}</td>
                  <td align="right">{bid.size}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div>
          <div className="text-muted" style={{ marginBottom: '0.35rem' }}>Asks</div>
          <table className="table" aria-label="Asks">
            <thead>
              <tr className="text-muted">
                <th align="left">Price</th>
                <th align="right">Size</th>
              </tr>
            </thead>
            <tbody>
              {(orderBook?.asks ?? []).slice(0, 12).map((ask) => (
                <tr key={`ask-${ask.price}`}>
                  <td style={{ color: '#fcd34d' }}>{ask.price.toFixed(4)}</td>
                  <td align="right">{ask.size}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div>
          <div className="text-muted" style={{ marginBottom: '0.35rem' }}>{t('trades', locale)}</div>
          <table className="table" aria-label="Recent trades">
            <thead>
              <tr className="text-muted">
                <th align="left">Time</th>
                <th align="right">Price</th>
                <th align="right">Qty</th>
              </tr>
            </thead>
            <tbody>
              {(trades ?? []).slice(0, 20).map((trade) => (
                <tr key={`${trade.time}-${trade.price}`}>
                  <td>{new Date(trade.time).toLocaleTimeString()}</td>
                  <td align="right" style={{ color: trade.side === 'buy' ? '#22c55e' : '#ef4444' }}>
                    {trade.price.toFixed(4)}
                  </td>
                  <td align="right">{trade.qty}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
