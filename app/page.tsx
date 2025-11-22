'use client';

import { useState } from 'react';
import { AlertPanel } from '@/components/AlertPanel';
import { IndicatorPanel } from '@/components/IndicatorPanel';
import { InvestmentCalculator } from '@/components/InvestmentCalculator';
import { NewsFeed } from '@/components/NewsFeed';
import { OhlcvChart } from '@/components/OhlcvChart';
import { OrderBook } from '@/components/OrderBook';
import { Portfolio } from '@/components/Portfolio';
import { TickerCard } from '@/components/TickerCard';
import { LocaleKey } from '@/lib/translations';

export default function Page() {
  const [locale, setLocale] = useState<LocaleKey>('en');

  return (
    <div className="grid" style={{ gap: '1.2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
        <button
          className="button"
          style={{ background: locale === 'en' ? 'linear-gradient(135deg,#38bdf8,#0ea5e9)' : 'var(--border)', color: '#0b172a' }}
          onClick={() => setLocale('en')}
        >
          English
        </button>
        <button
          className="button"
          style={{ background: locale === 'mm' ? 'linear-gradient(135deg,#22c55e,#16a34a)' : 'var(--border)', color: '#0b172a' }}
          onClick={() => setLocale('mm')}
        >
          မြန်မာစာ
        </button>
      </div>

      <TickerCard locale={locale} />
      <OrderBook locale={locale} />
      <OhlcvChart locale={locale} />
      <IndicatorPanel locale={locale} />
      <Portfolio locale={locale} />
      <InvestmentCalculator locale={locale} />
      <AlertPanel locale={locale} />
      <NewsFeed locale={locale} />
    </div>
  );
}
