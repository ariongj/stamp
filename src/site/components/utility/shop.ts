// Storefront helpers: Instagram links, stock micro-copy, drop dates, sizes and the shop's lines.
// Pure functions + one hook — shared by the header, cards, homepage sections and the /drop page.
import { useMemo } from 'react';
import type { HomeSection, Product } from '@/lib/types';
import { useDb } from '@/store/db';
import { SHOP_LINES } from '@/data/catalog';
import { instagramDmUrl, instagramHandle, instagramProfileUrl } from '@/site/components/dm/channels';

/* ------------------------------------------------------------------ */
/* Instagram — one implementation, see dm/channels.ts                   */
/* ------------------------------------------------------------------ */
export const igHandle = instagramHandle;
export const igUrl = instagramProfileUrl;
export const dmUrl = instagramDmUrl;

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

/** New Drop = products with the `new` badge. */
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
/* Lines (Core, Matchday, Circuit …) — the products' `vendor`           */
/* ------------------------------------------------------------------ */
export interface BrandRow {
  name: string;
  count: number;
}

/** The shop's lines (or brands, for a shop that resells) with live product counts, most pieces first. */
export function brandRows(products: Product[]): BrandRow[] {
  const counts = new Map<string, number>();
  for (const p of products) {
    const v = p.vendor?.trim();
    if (v) counts.set(v, (counts.get(v) ?? 0) + 1);
  }
  const order = [...SHOP_LINES, ...[...counts.keys()].filter((v) => !SHOP_LINES.includes(v))];
  return order.map((name) => ({ name, count: counts.get(name) ?? 0 })).filter((r) => r.count > 0).sort((a, b) => b.count - a.count);
}

/** Shop listing filtered by one line. */
export const brandHref = (name: string) => `/proizvodi?brend=${encodeURIComponent(name)}`;

/* ------------------------------------------------------------------ */
/* Tags — audience (Meshkuj / Femra), racing, style                     */
/* ------------------------------------------------------------------ */
export type TagGroup = 'audience' | 'club' | 'racing' | 'style';

const TAG_LABELS: Record<string, { group: TagGroup; label?: string }> = {
  meshkuj: { group: 'audience' },
  femra: { group: 'audience' },
  racing: { group: 'racing', label: 'Racing' },
  retro: { group: 'style', label: 'Retro' },
  futboll: { group: 'style' },
};

/** Filter group of a tag (line tags like "core" have none — lines filter by `vendor`). */
export const tagGroup = (tag: string): TagGroup | null => TAG_LABELS[tag]?.group ?? null;

/** Display label of a filterable tag ("retro" → "Retro"); audience/futboll labels come from the dictionaries. */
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
