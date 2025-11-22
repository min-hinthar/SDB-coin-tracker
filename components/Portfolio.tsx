'use client';

import { useMemo, useState } from 'react';
import { LocaleKey, t } from '@/lib/translations';
import { tickerSnapshot } from '@/lib/mockData';

type Entry = { qty: number; price: number; fee: number; side: 'buy' | 'sell' };

export function Portfolio({ locale }: { locale: LocaleKey }) {
  const [entries, setEntries] = useState<Entry[]>([
    { qty: 1200, price: 1.02, fee: 0.001, side: 'buy' },
    { qty: 300, price: 1.09, fee: 0.001, side: 'sell' },
  ]);
  const [form, setForm] = useState<Entry>({ qty: 0, price: tickerSnapshot.price, fee: 0.001, side: 'buy' });

  const metrics = useMemo(() => {
    const buys = entries.filter((e) => e.side === 'buy');
    const sells = entries.filter((e) => e.side === 'sell');
    const grossCost = buys.reduce((sum, e) => sum + e.qty * e.price * (1 + e.fee), 0);
    const soldQty = sells.reduce((sum, e) => sum + e.qty, 0);
    const soldValue = sells.reduce((sum, e) => sum + e.qty * e.price * (1 - e.fee), 0);
    const boughtQty = buys.reduce((sum, e) => sum + e.qty, 0);
    const netQty = Math.max(boughtQty - soldQty, 0);
    const avgCost = netQty > 0 ? grossCost / boughtQty : 0;
    const grossPl = netQty * (tickerSnapshot.price - avgCost);
    const netPl = grossPl - netQty * tickerSnapshot.price * form.fee;
    const roi = grossCost > 0 ? (netPl / grossCost) * 100 : 0;
    const breakeven = netQty > 0 ? avgCost / (1 - form.fee) : 0;

    return {
      netQty,
      avgCost,
      grossPl,
      netPl,
      roi,
      breakeven,
      soldValue,
    };
  }, [entries, form.fee]);

  const addEntry = () => {
    if (!form.qty || !form.price) return;
    setEntries((prev) => [...prev, form]);
    setForm({ ...form, qty: 0 });
  };

  return (
    <div className="card">
      <div className="card-header">
        <div style={{ fontWeight: 700 }}>{t('portfolio', locale)}</div>
        <span className="text-muted" style={{ fontSize: '0.9rem' }}>Wallet/manual holdings with fee-aware ROI</span>
      </div>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', marginBottom: '0.75rem' }}>
        <Metric label="Net qty" value={`${metrics.netQty.toFixed(2)} SDB`} />
        <Metric label="Avg cost" value={`$${metrics.avgCost.toFixed(4)}`} />
        <Metric label="Breakeven" value={`$${metrics.breakeven.toFixed(4)}`} />
        <Metric label="Net P/L" value={`$${metrics.netPl.toFixed(2)}`} accent={metrics.netPl >= 0} />
        <Metric label="ROI" value={`${metrics.roi.toFixed(2)}%`} accent={metrics.roi >= 0} />
        <Metric label="Realized" value={`$${metrics.soldValue.toFixed(2)}`} />
      </div>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: '0.75rem' }}>
        <div>
          <label className="text-muted">Qty</label>
          <input
            className="input"
            type="number"
            value={form.qty}
            onChange={(e) => setForm({ ...form, qty: Number(e.target.value) })}
            inputMode="decimal"
          />
        </div>
        <div>
          <label className="text-muted">Price (USDT)</label>
          <input
            className="input"
            type="number"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
            inputMode="decimal"
          />
        </div>
        <div>
          <label className="text-muted">Fee (%)</label>
          <input
            className="input"
            type="number"
            value={form.fee * 100}
            onChange={(e) => setForm({ ...form, fee: Number(e.target.value) / 100 })}
            step="0.01"
            inputMode="decimal"
          />
        </div>
        <div>
          <label className="text-muted">Side</label>
          <select className="input" value={form.side} onChange={(e) => setForm({ ...form, side: e.target.value as Entry['side'] })}>
            <option value="buy">Buy</option>
            <option value="sell">Sell</option>
          </select>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end' }}>
          <button className="button" onClick={addEntry} style={{ width: '100%' }}>
            Add entry
          </button>
        </div>
      </div>
    </div>
  );
}

function Metric({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="card" style={{ padding: '0.75rem' }}>
      <div className="text-muted" style={{ marginBottom: '0.25rem' }}>{label}</div>
      <div style={{ fontWeight: 800, color: accent ? '#22c55e' : undefined }}>{value}</div>
    </div>
  );
}
