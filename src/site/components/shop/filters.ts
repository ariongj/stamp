import type { Category, L10n, Lang, Product } from '@/lib/types';
import { basePrice, isOnSale } from '@/lib/pricing';
import { priceByDm } from '@/site/components/Price';
import { hasTag, isFreshDrop, sizeLabels, tagGroup, type TagGroup } from '@/site/components/utility/shop';

/* ------------------------------------------------------------------ */
/* Sorting (synced to ?sort=…)                                         */
/* ------------------------------------------------------------------ */
export type SortKey = 'popular' | 'new' | 'priceAsc' | 'priceDesc' | 'name';

export const SORTS: { key: SortKey; param: string | null }[] = [
  { key: 'popular', param: null },
  { key: 'new', param: 'najnovije' },
  { key: 'priceAsc', param: 'cijena-rastuce' },
  { key: 'priceDesc', param: 'cijena-opadajuce' },
  { key: 'name', param: 'naziv' },
];

export const sortFromParam = (v: string | null): SortKey => SORTS.find((s) => s.param === v)?.key ?? 'popular';
export const sortToParam = (k: SortKey) => SORTS.find((s) => s.key === k)?.param ?? null;

const COLLATOR: Record<Lang, string> = { me: 'sr-Latn', sq: 'sq', en: 'en' };

/** Sold-out pieces always go to the end, so the grid opens on what can be bought. */
export function sortProducts(list: Product[], sort: SortKey, name: (v: L10n) => string, lang: Lang) {
  const out = [...list];
  const soldLast = (a: Product, b: Product) => Number(a.stock <= 0) - Number(b.stock <= 0);
  switch (sort) {
    case 'new':
      return out.sort((a, b) => soldLast(a, b) || b.createdAt.localeCompare(a.createdAt));
    // "Price by DM" pieces have no price → always after the priced ones, in both directions
    case 'priceAsc':
      return out.sort((a, b) => Number(priceByDm(a)) - Number(priceByDm(b)) || basePrice(a) - basePrice(b));
    case 'priceDesc':
      return out.sort((a, b) => Number(priceByDm(a)) - Number(priceByDm(b)) || basePrice(b) - basePrice(a));
    case 'name': {
      const coll = new Intl.Collator(COLLATOR[lang], { sensitivity: 'base' });
      return out.sort((a, b) => coll.compare(name(a.name), name(b.name)));
    }
    default:
      return out.sort((a, b) => soldLast(a, b) || Number(isFreshDrop(b)) - Number(isFreshDrop(a)) || b.sold - a.sold || Number(b.featured) - Number(a.featured));
  }
}

/* ------------------------------------------------------------------ */
/* Facets                                                              */
/* ------------------------------------------------------------------ */
export type Avail = 'stock' | 'soldout';
export const AVAILS: Avail[] = ['stock', 'soldout'];
export const availOf = (p: Product): Avail => (p.stock > 0 ? 'stock' : 'soldout');

/** Size run order for the size facet (anything else typed in the CMS goes after, A–Z). */
const SIZE_ORDER = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];
export function sortSizes(list: string[]) {
  return [...list].sort((a, b) => {
    const ia = SIZE_ORDER.indexOf(a.toUpperCase());
    const ib = SIZE_ORDER.indexOf(b.toUpperCase());
    if (ia >= 0 && ib >= 0) return ia - ib;
    if (ia >= 0) return -1;
    if (ib >= 0) return 1;
    return a.localeCompare(b);
  });
}

export const brandOf = (p: Product) => p.vendor?.trim() ?? '';

/** Local filter state (sale, Fresh Drop, bestsellers, brand and tags live in the URL: ?akcija=1, ?drop=1, ?top=1, ?brend=Nike, ?tag=meshkuj,racing). */
export interface Filters {
  /** Category ids — only used on the all-products view */
  cats: string[];
  sizes: string[];
  /** [min, max] in EUR; null = full range */
  price: [number, number] | null;
  avail: Avail[];
}

export const EMPTY_FILTERS: Filters = { cats: [], sizes: [], price: null, avail: [] };

export interface MatchCtx {
  sale: boolean;
  drop: boolean;
  /** Bestsellers of the month (badge `bestseller`) */
  top: boolean;
  brands: string[];
  tags: string[];
}

export type Facet = 'cats' | 'sizes' | 'brands' | 'price' | 'avail' | 'sale' | 'drop' | 'top' | `tag:${TagGroup}`;

export const TAG_GROUPS: TagGroup[] = ['audience', 'club', 'racing', 'style'];

/** Tags of one group the shopper picked ("racing" + "ferrari" both sit in the racing group). */
const picked = (tags: string[], g: TagGroup) => tags.filter((t) => tagGroup(t) === g);

export function passes(p: Product, f: Filters, ctx: MatchCtx, skip?: Facet) {
  if (skip !== 'cats' && f.cats.length && !f.cats.includes(p.categoryId)) return false;
  if (skip !== 'sale' && ctx.sale && !isOnSale(p)) return false;
  if (skip !== 'drop' && ctx.drop && !isFreshDrop(p)) return false;
  if (skip !== 'top' && ctx.top && !p.badges.includes('bestseller')) return false;
  // Tags: OR inside a group (Ferrari or Red Bull), AND across groups (Meshkuj AND racing)
  for (const g of TAG_GROUPS) {
    const sel = picked(ctx.tags, g);
    if (skip !== `tag:${g}` && sel.length && !sel.some((t) => hasTag(p, t))) return false;
  }
  if (skip !== 'brands' && ctx.brands.length && !ctx.brands.includes(brandOf(p))) return false;
  if (skip !== 'sizes' && f.sizes.length && !sizeLabels(p).some((s) => f.sizes.includes(s))) return false;
  // The price filter only applies to priced pieces — "Price by DM" items are never hidden by it
  if (skip !== 'price' && f.price && !priceByDm(p)) {
    const v = basePrice(p);
    if (v < f.price[0] || v > f.price[1]) return false;
  }
  if (skip !== 'avail' && f.avail.length && !f.avail.includes(availOf(p))) return false;
  return true;
}

export function activeCount(f: Filters, ctx: MatchCtx) {
  return f.cats.length + f.sizes.length + (f.price ? 1 : 0) + f.avail.length + ctx.brands.length + ctx.tags.length + (ctx.sale ? 1 : 0) + (ctx.drop ? 1 : 0) + (ctx.top ? 1 : 0);
}

export interface FacetData {
  cats: { id: string; count: number }[];
  sizes: { id: string; count: number }[];
  brands: { id: string; count: number }[];
  /** Filterable tags present in the scope, per group */
  tags: Record<TagGroup, { id: string; count: number }[]>;
  avail: Record<Avail, number>;
  sale: number;
  drop: number;
  top: number;
  /** Effective prices of products matching every filter except price — feeds the histogram */
  prices: number[];
  bounds: [number, number];
}

/**
 * Facet counts, each computed against every *other* active filter — so a
 * count always tells the shopper how many results that choice would give.
 */
export function computeFacets(scope: Product[], f: Filters, ctx: MatchCtx, categories: Category[]): FacetData {
  const count = (skip: Facet, pred: (p: Product) => boolean) => scope.reduce((n, p) => (passes(p, f, ctx, skip) && pred(p) ? n + 1 : n), 0);

  const sizes = sortSizes([...new Set(scope.flatMap(sizeLabels))]);
  // Stable order (pieces in the whole scope), so rows don't jump while filtering
  const freq = new Map<string, number>();
  for (const p of scope) for (const k of [brandOf(p), ...(p.tags ?? [])]) if (k) freq.set(k, (freq.get(k) ?? 0) + 1);
  const byFreq = (a: string, b: string) => (freq.get(b) ?? 0) - (freq.get(a) ?? 0) || a.localeCompare(b);
  const brands = [...new Set(scope.map(brandOf).filter(Boolean))].sort(byFreq);
  const tagsIn = [...new Set(scope.flatMap((p) => p.tags ?? []))];
  const tagFacet = (g: TagGroup) =>
    tagsIn
      .filter((t) => tagGroup(t) === g && t !== 'futboll')
      .sort((a, b) => (a === 'racing' ? -1 : b === 'racing' ? 1 : byFreq(a, b)))
      .map((t) => ({ id: t, count: count(`tag:${g}`, (p) => hasTag(p, t)) }));

  const priced = (ctx.sale ? scope.filter(isOnSale) : scope).filter((p) => !priceByDm(p)).map(basePrice);
  const lo = priced.length ? Math.floor(Math.min(...priced)) : 0;
  const hi = priced.length ? Math.ceil(Math.max(...priced)) : 0;

  return {
    cats: categories.map((c) => ({ id: c.id, count: count('cats', (p) => p.categoryId === c.id) })),
    sizes: sizes.map((s) => ({ id: s, count: count('sizes', (p) => sizeLabels(p).includes(s)) })),
    brands: brands.map((b) => ({ id: b, count: count('brands', (p) => brandOf(p) === b) })),
    tags: { audience: tagFacet('audience'), club: tagFacet('club'), racing: tagFacet('racing'), style: tagFacet('style') },
    avail: { stock: count('avail', (p) => availOf(p) === 'stock'), soldout: count('avail', (p) => availOf(p) === 'soldout') },
    sale: count('sale', isOnSale),
    drop: count('drop', isFreshDrop),
    top: count('top', (p) => p.badges.includes('bestseller')),
    prices: scope.filter((p) => !priceByDm(p) && passes(p, f, ctx, 'price')).map(basePrice),
    bounds: [lo, Math.max(hi, lo + 1)],
  };
}

/* ------------------------------------------------------------------ */
/* Price slider scale — a power curve when prices span a wide range    */
/* ------------------------------------------------------------------ */
export function priceScale(lo: number, hi: number) {
  const span = Math.max(1, hi - lo);
  const ratio = hi / Math.max(lo, 1);
  const k = ratio > 12 ? 2.4 : ratio > 4 ? 1.6 : 1;
  const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
  return {
    toValue: (pos: number) => lo + span * Math.pow(clamp01(pos), k),
    toPos: (v: number) => Math.pow(clamp01((v - lo) / span), 1 / k),
  };
}

/** Round slider values to steps a person would type: 1 € → 5 € → 10 €. */
export function nicePrice(v: number) {
  if (v < 100) return Math.round(v);
  if (v < 1000) return Math.round(v / 5) * 5;
  return Math.round(v / 10) * 10;
}
