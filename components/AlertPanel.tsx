'use client';

import { useState } from 'react';
import { alertPresets } from '@/lib/mockData';
import { LocaleKey, t } from '@/lib/translations';

export function AlertPanel({ locale }: { locale: LocaleKey }) {
  const [alerts, setAlerts] = useState(alertPresets);

  const toggle = (label: string) => {
    setAlerts((prev) => prev.map((alert) => (alert.label === label ? { ...alert, active: !alert.active } : alert)));
  };

  return (
    <div className="card">
      <div className="card-header">
        <div style={{ fontWeight: 700 }}>{t('alerts', locale)}</div>
        <span className="text-muted" style={{ fontSize: '0.9rem' }}>Debounced triggers with email/webhook ready</span>
      </div>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))' }}>
        {alerts.map((alert) => (
          <label key={alert.label} className="card" style={{ display: 'grid', gap: '0.25rem', cursor: 'pointer' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'space-between' }}>
              <div style={{ fontWeight: 700 }}>{alert.label}</div>
              <input type="checkbox" checked={alert.active} onChange={() => toggle(alert.label)} />
            </div>
            <div className="text-muted">{alert.detail}</div>
          </label>
        ))}
      </div>
    </div>
  );
}
