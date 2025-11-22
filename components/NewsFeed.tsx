'use client';

import { LocaleKey, t } from '@/lib/translations';
import { useNewsFeed } from '@/lib/hooks';

export function NewsFeed({ locale }: { locale: LocaleKey }) {
  const newsItems = useNewsFeed();
  return (
    <div className="card">
      <div className="card-header">
        <div style={{ fontWeight: 700 }}>{t('news', locale)}</div>
        <span className="text-muted" style={{ fontSize: '0.9rem' }}>Deduped sources: MEXC, official SDB, curated RSS</span>
      </div>
      <div className="grid" style={{ gap: '0.8rem' }}>
        {newsItems.map((item) => (
          <article key={item.url} style={{ display: 'grid', gap: '0.2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <a href={item.url} target="_blank" rel="noreferrer" style={{ fontWeight: 700 }}>
                {item.title}
              </a>
              <span className="badge">{(item.published_at ?? item.publishedAt) ?? 'recent'}</span>
            </div>
            <div className="text-muted">{item.summary ?? '—'}</div>
            <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
              {(item.tags ?? []).map((tag) => (
                <span key={tag} className="badge" style={{ background: 'rgba(34,197,94,0.12)', color: '#bbf7d0' }}>
                  {tag}
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
