// Stamp Wear storefront helpers: Instagram DM links, stock micro-copy, drop dates, sizes and brands.
// Pure functions + one hook — shared by the header, cards, homepage sections and the /drop page.
import { useMemo } from 'react';
import type { HomeSection, Product, Settings } from '@/lib/types';
import { useDb } from '@/store/db';
import { SHOP_BRANDS } from '@/data/catalog';

/* ------------------------------------------------------------------ */
/* Instagram — the shop's real order channel                           */
/* ------------------------------------------------------------------ */
/** "stamp.wear" from a handle ("@stamp.wear") or a profile URL ("https://www.instagram.com/stamp.wear/"). */
export function igHandle(s: Pick<Settings, 'instagram'>): string {
  const v = (s.instagram ?? '').trim();
  if (!v) return '';
  const m = v.match(/instagram\.com\/([^/?#]+)/i);
  return (m ? m[1] : v).replace(/^@/, '').replace(/\/+$/, '');
}

/** Profile URL (always absolute). */
export function igUrl(s: Pick<Settings, 'instagram'>): string {
  const h = igHandle(s);
  return h ? `https://www.instagram.com/${h}/` : '';
}

/** Opens a DM thread with the shop (ig.me cannot pre-fill text). */
export function dmUrl(s: Pick<Settings, 'instagram'>): string {
  const h = igHandle(s);
  return h ? `https://ig.me/m/${h}` : '';
}

/* ------------------------------------------------------------------ */
/* Stock micro-copy                                                    */
/* ------------------------------------------------------------------ */
/** Under this many pieces the card says "Kanë mbetur N copë". */
export const LOW_STOCK = 5;

export type StockState = { kind: 'soldout' } | { kind: 'low'; n: number } | { kind: 'ok' };

/** 0 → sold out, 1–5 → low (stock numbers are demo values), 999 = made to order / unlimited → ok. */
export function stockState(p: Pick<Product, 'stock'>): StockState {
  if (p.stock <= 0) return { kind: 'soldout' };
  if (p.stock <= LOW_STOCK) return { kind: 'low', n: p.stock };
  return { kind: 'ok' };
}

export const isSoldOut = (p: Pick<Product, 'stock'>) => p.stock <= 0;

/** Fresh Drop = products with the `new` badge. */
export const isFreshDrop = (p: Pick<Product, 'badges'>) => p.badges.includes('new');

/* ------------------------------------------------------------------ */
/* Sizes                                                               */
/* ------------------------------------------------------------------ */
/** Size labels of a product's `size` option (S M L XL XXL), in order. */
export function sizeLabels(p: Product): string[] {
  const o = p.options.find((x) => x.id === 'size') ?? p.options.find((x) => /size|madh|veli/i.test(`${x.name.en} ${x.name.sq} ${x.name.me}`));
  return o ? o.values.map((v) => v.label.en || v.label.sq || v.label.me) : [];
}

/* ------------------------------------------------------------------ */
/* Brands                                                              */
/* ------------------------------------------------------------------ */
export interface BrandRow {
  name: string;
  count: number;
}

/** Brands the shop names in its own tagline ("Nike, Adidas, The North Face, Jordan, Carhartt dhe shumë të tjera"). */
export const TAGLINE_BRANDS = ['Nike', 'adidas', 'The North Face', 'Jordan', 'Carhartt'];

/**
 * Brands with live product counts: the catalogue's vendors (most pieces first), then any tagline brand without a
 * piece online yet (count 0 → "Pyet në DM").
 */
export function brandRows(products: Product[]): BrandRow[] {
  const counts = new Map<string, number>();
  for (const p of products) {
    const v = p.vendor?.trim();
    if (v) counts.set(v, (counts.get(v) ?? 0) + 1);
  }
  const order = [...SHOP_BRANDS, ...[...counts.keys()].filter((v) => !SHOP_BRANDS.includes(v))];
  const rows = order.map((name) => ({ name, count: counts.get(name) ?? 0 })).filter((r) => r.count > 0);
  const missing = TAGLINE_BRANDS.filter((b) => !rows.some((r) => r.name.toLowerCase() === b.toLowerCase())).map((name) => ({ name, count: 0 }));
  return [...rows.sort((a, b) => b.count - a.count), ...missing];
}

/** Shop listing filtered by one brand. */
export const brandHref = (name: string) => `/proizvodi?brend=${encodeURIComponent(name)}`;

/* ------------------------------------------------------------------ */
/* Tags — audience (Meshkuj / Femra), clubs & teams, racing, style      */
/* ------------------------------------------------------------------ */
export type TagGroup = 'audience' | 'club' | 'racing' | 'style';

const TAG_LABELS: Record<string, { group: TagGroup; label?: string }> = {
  meshkuj: { group: 'audience' },
  femra: { group: 'audience' },
  barcelona: { group: 'club', label: 'FC Barcelona' },
  'real-madrid': { group: 'club', label: 'Real Madrid' },
  arsenal: { group: 'club', label: 'Arsenal' },
  'man-united': { group: 'club', label: 'Manchester United' },
  'man-city': { group: 'club', label: 'Manchester City' },
  liverpool: { group: 'club', label: 'Liverpool' },
  chelsea: { group: 'club', label: 'Chelsea' },
  psg: { group: 'club', label: 'PSG' },
  juventus: { group: 'club', label: 'Juventus' },
  inter: { group: 'club', label: 'Inter' },
  bayern: { group: 'club', label: 'Bayern' },
  brazil: { group: 'club', label: 'Brazil' },
  argentina: { group: 'club', label: 'Argentina' },
  portugal: { group: 'club', label: 'Portugal' },
  germany: { group: 'club', label: 'Germany' },
  legjenda: { group: 'club', label: 'Legjenda' },
  racing: { group: 'racing', label: 'Racing' },
  ferrari: { group: 'racing', label: 'Ferrari' },
  'red-bull': { group: 'racing', label: 'Red Bull' },
  bmw: { group: 'racing', label: 'BMW' },
  moto: { group: 'racing', label: 'MotoGP' },
  'jack-daniels': { group: 'racing', label: 'Jack Daniel’s' },
  f1: { group: 'racing', label: 'F1' },
  retro: { group: 'style', label: 'Retro' },
  'travis-scott': { group: 'style', label: 'Travis Scott' },
  futboll: { group: 'style' },
};

/** Filter group of a tag (vendor tags like "nike" have none — brands filter by `vendor`). */
export const tagGroup = (tag: string): TagGroup | null => TAG_LABELS[tag]?.group ?? null;

/** Display label of a filterable tag ("real-madrid" → "Real Madrid"); audience/futboll labels come from the dictionaries. */
export const tagLabel = (tag: string) => TAG_LABELS[tag]?.label ?? tag.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

export const hasTag = (p: Pick<Product, 'tags'>, tag: string) => !!p.tags?.includes(tag);

/** Shop listing filtered by a tag (/proizvodi?tag=meshkuj). */
export const tagHref = (tag: string) => `/proizvodi?tag=${encodeURIComponent(tag)}`;

/* ------------------------------------------------------------------ */
/* Drop date                                                           */
/* ------------------------------------------------------------------ */
const WEEK = 7 * 86400000;

/**
 * Next drop moment from the homepage `promo` section (`endsAt`, set in the CMS). Once that moment has passed,
 * the same weekday and time one week later (demo rhythm) — so a seeded demo never shows a dead 00:00:00.
 */
export function nextDropAt(endsAt: string | undefined, now = Date.now()): Date | null {
  const t = endsAt ? new Date(endsAt).getTime() : NaN;
  if (Number.isNaN(t)) return null;
  if (t > now) return new Date(t);
  return new Date(t + Math.ceil((now - t) / WEEK) * WEEK);
}

/** Friday 20:00 local time after `now` (the seeded drop slot). */
export function nextFriday20(now = new Date()): Date {
  const d = new Date(now);
  d.setHours(20, 0, 0, 0);
  const add = (5 - d.getDay() + 7) % 7;
  d.setDate(d.getDate() + add);
  if (d.getTime() <= now.getTime()) d.setDate(d.getDate() + 7);
  return d;
}

/** The live homepage `promo` section (the CMS's "Drop-i i radhës" block), if any. */
export function useDropPromo(): Extract<HomeSection, { type: 'promo' }>['data'] | null {
  const home = useDb((s) => s.home);
  return useMemo(() => {
    const s = home.find((x) => x.type === 'promo' && x.enabled) ?? home.find((x) => x.type === 'promo');
    return s && s.type === 'promo' ? s.data : null;
  }, [home]);
}
