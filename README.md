# SDB-coin-tracker

Modern, mobile-first Next.js dashboard for Burma Spring Revolution supporters to track SDB/USDT on MEXC with bilingual (English/Burmese) UI, live market context, technical analysis snapshots, ROI calculators, and curated news.

## Quick start

```bash
npm install
npm run dev
```

Then open http://localhost:3000 to see live data sourced from MEXC REST + websocket streams with Supabase caching.

## Environment

Create a `.env.local` with your Supabase project keys:

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

If Supabase is omitted, the app will still render from live REST/websocket data and fall back to bundled mock fixtures for news and ticker defaults.

## Data flow

- **MEXC REST**: `/api/v3/ticker/24hr`, `/api/v3/depth`, `/api/v3/trades`, and `/api/v3/klines` hydrate ticker, order book, trades, and klines.
- **MEXC websocket**: `wss://wbs.mexc.com/ws` subscriptions for ticker, depth, and trades keep the UI live; REST polling remains as a safety net.
- **Supabase**: optional cache for `symbols`, `ohlcv`, and `news` tables. When configured, klines are upserted with `onConflict` to persist history between reloads.

## Features

- Live ticker with websocket status badges and REST fallback.
- Depth + recent trades that merge websocket pushes with periodic REST refresh.
- Lightweight OHLCV chart (1m–1d) with EMA overlays driven by live data and Supabase cache hydration.
- Indicator panel computed from the latest klines (EMA 20/50, RSI 14, MACD, Bollinger Bands, ATR).
- Portfolio, alert presets, and investment calculator tailored for low-bandwidth mobile users.
- News feed sourced from Supabase (RSS + MEXC + official SDB) with bundled fallback stories.

## Notes

- Symbol metadata is upserted to Supabase (`exchange=MEXC`, `symbol=SDB/USDT`) before OHLCV writes.
- Websocket traffic is lightweight and heartbeated every 15s; if the connection fails, the app continues via REST polls.
- No secrets are shipped to the client besides the public Supabase anon key; ensure service keys stay server-side.
