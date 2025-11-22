import { OhlcvCandle } from './mexc';

function ema(values: number[], period: number) {
  if (values.length === 0) return [] as number[];
  const k = 2 / (period + 1);
  const result: number[] = [];
  values.forEach((value, idx) => {
    if (idx === 0) {
      result.push(value);
    } else {
      result.push(value * k + result[idx - 1] * (1 - k));
    }
  });
  return result;
}

function sma(values: number[], period: number) {
  const output: number[] = [];
  for (let i = 0; i < values.length; i++) {
    const slice = values.slice(Math.max(0, i - period + 1), i + 1);
    output.push(slice.reduce((acc, cur) => acc + cur, 0) / slice.length);
  }
  return output;
}

function rsi(values: number[], period = 14) {
  if (values.length < 2) return 0;
  const gains: number[] = [];
  const losses: number[] = [];
  for (let i = 1; i < values.length; i++) {
    const diff = values[i] - values[i - 1];
    gains.push(Math.max(diff, 0));
    losses.push(Math.max(-diff, 0));
  }
  const avgGain = ema(gains, period);
  const avgLoss = ema(losses, period);
  const lastGain = avgGain.at(-1) ?? 0;
  const lastLoss = avgLoss.at(-1) ?? 0.00001;
  const rs = lastGain / lastLoss;
  return 100 - 100 / (1 + rs);
}

function macd(values: number[]) {
  const ema12 = ema(values, 12);
  const ema26 = ema(values, 26);
  const macdLine = ema12.map((v, i) => v - (ema26[i] ?? v));
  const signal = ema(macdLine, 9);
  return { macd: macdLine.at(-1) ?? 0, signal: signal.at(-1) ?? 0 };
}

function bollinger(values: number[], period = 20, mult = 2) {
  if (!values.length) return { upper: 0, lower: 0 };
  const basis = sma(values, period);
  const lastBasis = basis.at(-1) ?? 0;
  const slice = values.slice(-period);
  const mean = slice.reduce((acc, cur) => acc + cur, 0) / slice.length;
  const variance = slice.reduce((acc, cur) => acc + Math.pow(cur - mean, 2), 0) / slice.length;
  const sigma = Math.sqrt(variance);
  return { upper: lastBasis + mult * sigma, lower: lastBasis - mult * sigma };
}

function atr(candles: OhlcvCandle[], period = 14) {
  if (!candles.length) return 0;
  const trs: number[] = [];
  candles.forEach((candle, idx) => {
    const prevClose = candles[idx - 1]?.close ?? candle.close;
    const tr = Math.max(
      candle.high - candle.low,
      Math.abs(candle.high - prevClose),
      Math.abs(candle.low - prevClose)
    );
    trs.push(tr);
  });
  return ema(trs, period).at(-1) ?? 0;
}

export function computeIndicatorSnapshot(candles: OhlcvCandle[]) {
  const closes = candles.map((c) => c.close);
  const ema20 = ema(closes, 20).at(-1) ?? 0;
  const ema50 = ema(closes, 50).at(-1) ?? 0;
  const rsi14 = rsi(closes, 14);
  const { macd: macdValue, signal: macdSignal } = macd(closes);
  const { upper: bbUpper, lower: bbLower } = bollinger(closes);
  const atrValue = atr(candles);
  return { ema20, ema50, rsi14, macd: macdValue, macdSignal, bbUpper, bbLower, atr: atrValue };
}
