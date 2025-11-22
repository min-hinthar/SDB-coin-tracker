'use client';

import { useMemo, useState } from 'react';
import { tickerSnapshot } from '@/lib/mockData';
import { LocaleKey, t } from '@/lib/translations';

export function InvestmentCalculator({ locale }: { locale: LocaleKey }) {
  const [buyPrice, setBuyPrice] = useState(1.05);
  const [size, setSize] = useState(1200);
  const [fee, setFee] = useState(0.1);
  const [target, setTarget] = useState(1.18);
  const [riskLimit, setRiskLimit] = useState(0.92);

  const metrics = useMemo(() => {
    const avgCost = buyPrice * (1 + fee / 100);
    const netQty = size;
    const grossPnL = netQty * (target - avgCost);
    const exitFee = target * (fee / 100) * netQty;
    const netPnL = grossPnL - exitFee;
    const costBasis = netQty * avgCost;
    const roi = costBasis ? (netPnL / costBasis) * 100 : 0;
    const breakeven = avgCost / (1 - fee / 100);
    const riskReward = (target - avgCost) / Math.abs(avgCost - riskLimit);
    const kelly = roi > 0 ? Math.min(Math.max((roi / 100) / (riskReward + 1), 0), 1) : 0;

    return { avgCost, grossPnL, netPnL, roi, breakeven, riskReward, kelly };
  }, [buyPrice, fee, riskLimit, size, target]);

  return (
    <div className="card">
      <div className="card-header">
        <div style={{ fontWeight: 700 }}>{t('calculator', locale)}</div>
        <span className="text-muted" style={{ fontSize: '0.9rem' }}>Fee-aware ROI + Kelly helper</span>
      </div>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: '0.75rem' }}>
        <Input label="Buy price" value={buyPrice} onChange={setBuyPrice} />
        <Input label="Position size (SDB)" value={size} onChange={setSize} />
        <Input label="Fees (%)" value={fee} onChange={setFee} step={0.01} />
        <Input label="Target price" value={target} onChange={setTarget} />
        <Input label="Risk limit" value={riskLimit} onChange={setRiskLimit} />
        <div style={{ display: 'grid', gap: '0.35rem' }}>
          <div className="text-muted">Current mark</div>
          <div style={{ fontWeight: 800 }}>${tickerSnapshot.price.toFixed(4)}</div>
        </div>
      </div>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', marginTop: '0.8rem' }}>
        <Metric label="Avg cost" value={`$${metrics.avgCost.toFixed(4)}`} />
        <Metric label="Breakeven" value={`$${metrics.breakeven.toFixed(4)}`} />
        <Metric label="Net P/L @ target" value={`$${metrics.netPnL.toFixed(2)}`} accent={metrics.netPnL >= 0} />
        <Metric label="ROI" value={`${metrics.roi.toFixed(2)}%`} accent={metrics.roi >= 0} />
        <Metric label="Risk/Reward" value={metrics.riskReward.toFixed(2)} />
        <Metric label="Kelly fraction" value={`${(metrics.kelly * 100).toFixed(1)}%`} />
      </div>
    </div>
  );
}

function Input({ label, value, onChange, step = 0.001 }: { label: string; value: number; onChange: (val: number) => void; step?: number }) {
  return (
    <label style={{ display: 'grid', gap: '0.35rem' }}>
      <span className="text-muted">{label}</span>
      <input className="input" type="number" value={value} step={step} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

function Metric({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="card" style={{ padding: '0.75rem' }}>
      <div className="text-muted">{label}</div>
      <div style={{ fontWeight: 800, color: accent ? '#22c55e' : undefined }}>{value}</div>
    </div>
  );
}
