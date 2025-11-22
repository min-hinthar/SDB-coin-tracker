import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'SDB / USDT Live | Burma Spring Revolution Tracker',
  description:
    'Low-bandwidth, bilingual dashboard for Burma Spring Revolution supporters to track SDB/USDT live prices, charts, ROI, alerts, and news.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header
          style={{
            padding: '1rem',
            borderBottom: '1px solid var(--border)',
            position: 'sticky',
            top: 0,
            background: 'rgba(15, 23, 42, 0.9)',
            backdropFilter: 'blur(16px)',
            zIndex: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', maxWidth: 1200, margin: '0 auto' }}>
            <div>
              <div style={{ fontWeight: 800, letterSpacing: '-0.02em' }}>SDB / USDT • Innovation Zone</div>
              <div className="text-muted" style={{ fontSize: '0.9rem' }}>
                Reliable price, TA, ROI, and news built for Burma Spring Revolution supporters.
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span className="badge">🇲🇲 မြန်မာစာ</span>
              <span className="badge">🇬🇧 English</span>
            </div>
          </div>
        </header>
        <main>{children}</main>
        <footer style={{ textAlign: 'center', padding: '1rem', color: 'var(--muted)' }}>
          Data source: MEXC public market feeds. Official SDB links for provenance.
        </footer>
      </body>
    </html>
  );
}
