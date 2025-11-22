export type LocaleKey = 'en' | 'mm';

type Copy = Record<LocaleKey, string>;

export const copy = {
  livePrice: { en: 'Live price', mm: 'ဈေးနှုန်းအသက်ရှင်' },
  stats: { en: '24h change / volume', mm: '၂၄နာရီ ပြောင်းလဲမှု / ပမာဏ' },
  orderBook: { en: 'Order book', mm: 'အော်ဒါစာအုပ်' },
  trades: { en: 'Recent trades', mm: 'လက်ရှိ ရောင်းဝယ်မှုများ' },
  chart: { en: 'OHLCV chart', mm: 'OHLCV ကြည့်ရန်' },
  indicators: { en: 'Indicators', mm: 'ညွှန်ပြချက်များ' },
  portfolio: { en: 'Portfolio ROI', mm: 'ပိုင်ဆိုင်မှု ရာနှုန်းနှင့် အမြတ်/အရှုံး' },
  calculator: { en: 'Investment calculator', mm: 'ရင်းနှီးမြှုပ်နှံစရာတွက်ချက်ရေး' },
  news: { en: 'Live news', mm: 'သတင်း تازه' },
  alerts: { en: 'Alerts', mm: 'သတိပေးချက်များ' },
} satisfies Record<string, Copy>;

export const t = (key: keyof typeof copy, locale: LocaleKey) => copy[key][locale];
