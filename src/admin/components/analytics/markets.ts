// Markets (PDF p.37): "Shtete/rajone, status, valutë, gjuhë, katalog, domen dhe rregulla dërgese. Konfigurim default
// dhe overrides të tregut … Shuma fikse në valuta të ndryshme kërkon politikë konvertimi dhe rrumbullakimi të ruajtur."
// `Market` (lib/types) holds the core fields; the per-market overrides below are stored on the same objects
// (MarketX is a structural extension, so it still saves through updateSettings({ markets })).
import type { L10n, Lang, Market } from '@/lib/types';
import { BRAND } from '@/config/brand';

export type Rounding = 'none' | '0.99' | '1' | '10' | '100';
export const ROUNDINGS: Rounding[] = ['none', '0.99', '1', '10', '100'];
export type ShippingMode = 'zones' | 'flat' | 'none';
export type CatalogMode = 'all' | 'stock';

export interface MarketX extends Market {
  domain?: string;
  defaultLang?: Lang;
  /** units of the market currency per 1 EUR (stored rate — never live) */
  fxRate?: number;
  rounding?: Rounding;
  shipping?: { mode: ShippingMode; fee?: number; days?: string };
  catalog?: CatalogMode;
}

export const CURRENCIES = ['EUR', 'ALL', 'MKD', 'CHF', 'RSD'] as const;

/** The shop's home market — its shipping zones live in Settings → Shipping. */
export const HOME_COUNTRY = 'XK';

/** Which country each shipping zone of the settings covers (Kosovë · Shqipëri · Maqedoni e Veriut). */
export const ZONE_COUNTRY: Record<string, string> = { 'z-ks': 'XK', 'z-al': 'AL', 'z-mk': 'MK' };
export const zoneCountry = (zoneId: string) => ZONE_COUNTRY[zoneId] ?? HOME_COUNTRY;

export const COUNTRIES: Record<string, L10n> = {
  XK: { me: 'Kosovo', sq: 'Kosova', en: 'Kosovo' },
  AL: { me: 'Albanija', sq: 'Shqipëria', en: 'Albania' },
  MK: { me: 'Severna Makedonija', sq: 'Maqedonia e Veriut', en: 'North Macedonia' },
  DE: { me: 'Nemačka', sq: 'Gjermania', en: 'Germany' },
  CH: { me: 'Švajcarska', sq: 'Zvicra', en: 'Switzerland' },
  RS: { me: 'Srbija', sq: 'Serbia', en: 'Serbia' },
};

const DEFAULTS: Record<string, Partial<MarketX>> = {
  // One euro price list for all three markets (as the shop sells today); each market ships with its own zone.
  'mk-xk': { domain: BRAND.domain, defaultLang: 'sq', fxRate: 1, rounding: 'none', shipping: { mode: 'zones' }, catalog: 'all' },
  'mk-al': { domain: `${BRAND.domain}/al`, defaultLang: 'sq', fxRate: 1, rounding: 'none', shipping: { mode: 'zones' }, catalog: 'all' },
  'mk-mk': { domain: `${BRAND.domain}/mk`, defaultLang: 'sq', fxRate: 1, rounding: 'none', shipping: { mode: 'zones' }, catalog: 'all' },
};
const GENERIC: Partial<MarketX> = { domain: '', fxRate: 1, rounding: 'none', shipping: { mode: 'flat', fee: 0, days: '' }, catalog: 'stock' };

/** Market with its overrides filled in (stored values win over the defaults). */
export function marketX(m: Market): MarketX {
  const x = m as MarketX;
  const d = DEFAULTS[m.id] ?? GENERIC;
  return { ...d, ...x, defaultLang: x.defaultLang ?? d.defaultLang ?? m.languages[0] ?? 'sq', shipping: x.shipping ?? d.shipping ?? { mode: 'flat' } };
}

/** Converted price with the stored rate and the market's rounding policy. */
export function convert(eur: number, m: Pick<MarketX, 'currency' | 'fxRate' | 'rounding'>): number {
  const raw = eur * (m.currency === 'EUR' ? 1 : m.fxRate || 1);
  switch (m.rounding ?? 'none') {
    case '0.99':
      return Math.max(0.99, Math.ceil(raw) - 0.01);
    case '1':
      return Math.round(raw);
    case '10':
      return Math.round(raw / 10) * 10;
    case '100':
      return Math.round(raw / 100) * 100;
    default:
      return Math.round(raw * 100) / 100;
  }
}

export function moneyIn(value: number, currency: string, lang: Lang) {
  const decimals = !Number.isInteger(Math.round(value * 100) / 100);
  try {
    return new Intl.NumberFormat(lang === 'en' ? 'en-IE' : 'de-DE', { style: 'currency', currency, currencyDisplay: currency === 'EUR' ? 'symbol' : 'code', minimumFractionDigits: decimals ? 2 : 0, maximumFractionDigits: 2 }).format(value);
  } catch {
    return `${value.toFixed(2)} ${currency}`;
  }
}
