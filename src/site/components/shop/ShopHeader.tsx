import { useMemo } from 'react';
import { Link } from 'react-router';
import { Percent, Zap } from 'lucide-react';
import type { Category, Product } from '@/lib/types';
import { PageStage } from '@/site/motion/Stage';
import { LEADS, castOf } from '@/site/motion/cast';
import { useDict, useL, useLang } from '@/i18n';
import { site } from '@/i18n/site';
import { discountPct, isOnSale } from '@/lib/pricing';
import { cn } from '@/lib/utils';
import { hasTag, isFreshDrop, tagLabel } from '@/site/components/utility/shop';
import { T, countLabel } from './dict';

/** Link to a category (or the all-products view) keeping ?akcija / ?drop / ?brend / ?sort. */
export function shopHref(slug: string | null, params: URLSearchParams, patch: Record<string, string | null> = {}) {
  const next = new URLSearchParams();
  for (const k of ['akcija', 'drop', 'top', 'brend', 'tag', 'sort']) {
    const v = k in patch ? patch[k] : params.get(k);
    if (v) next.set(k, v);
  }
  const qs = next.toString();
  return `/proizvodi${slug ? `/${slug}` : ''}${qs ? `?${qs}` : ''}`;
}

/* ------------------------------------------------------------------ */
/* Category header                                                      */
/* ------------------------------------------------------------------ */
export function CategoryBanner({ category, products }: { category: Category; products: Product[]; sale?: boolean }) {
  const t = useDict(T);
  const ts = useDict(site);
  const l = useL();
  const lang = useLang();
  const cast = useMemo(() => castOf(products, LEADS[category.id]), [products, category.id]);
  return (
    <PageStage
      crumbs={[{ label: ts('nav_products'), to: '/proizvodi' }, { label: l(category.name) }]}
      eyebrow={l(category.tagline)}
      title={l(category.name)}
      count={countLabel(t, lang, products.length)}
      text={l(category.description)}
      cast={cast}
      image={category.image}
    />
  );
}

/* ------------------------------------------------------------------ */
/* All products / sale / New Drop / brand view                        */
/* ------------------------------------------------------------------ */
export function AllHeader({ products, sale, drop, top, brand, tag, count }: { products: Product[]; sale: boolean; drop: boolean; top: boolean; brand?: string; tag?: string; count: number }) {
  const t = useDict(T);
  const ts = useDict(site);
  const lang = useLang();
  const maxPct = Math.max(0, ...products.map(discountPct));
  const mode = brand ? 'brand' : tag ? 'tag' : drop ? 'drop' : top ? 'top' : sale ? 'sale' : 'all';
  const tagTitle = tag === 'meshkuj' ? t('men') : tag === 'femra' ? t('women') : tag ? tagLabel(tag) : '';
  const tagText = tag === 'meshkuj' ? t('menSubtitle') : tag === 'femra' ? t('womenSubtitle') : tag === 'racing' ? t('racingSubtitle') : undefined;
  const title = { brand: brand ?? '', tag: tagTitle, drop: t('dropTitle'), top: t('topTitle'), sale: t('saleTitle'), all: t('allTitle') }[mode];
  const eyebrow = { brand: t('brandEyebrow'), tag: t('tagEyebrow'), drop: t('dropEyebrow'), top: t('topEyebrow'), sale: t('saleEyebrow'), all: t('catalog') }[mode];
  const text = { brand: undefined, tag: tagText, drop: t('dropSubtitle'), top: t('topSubtitle'), sale: t('saleSubtitle', { pct: maxPct }), all: t('allSubtitle') }[mode];
  const crumbs = mode === 'all' ? [{ label: ts('nav_products') }] : [{ label: ts('nav_products'), to: '/proizvodi' }, { label: title.replace(/\*/g, '') }];
  const cast = useMemo(() => {
    const listed = products.filter((p) => (mode === 'brand' ? p.vendor === brand : mode === 'tag' ? hasTag(p, tag!) : mode === 'drop' ? isFreshDrop(p) : mode === 'top' ? p.badges.includes('bestseller') : mode === 'sale' ? isOnSale(p) : true));
    return castOf(listed, LEADS[mode === 'tag' ? tag! : mode]);
  }, [products, mode, brand, tag]);
  return <PageStage crumbs={crumbs} eyebrow={eyebrow} title={title} count={countLabel(t, lang, count)} text={text} cast={cast} image="/images/hero/rack.webp" />;
}

/* ------------------------------------------------------------------ */
/* Chip row: all + categories + New Drop + sale                      */
/* ------------------------------------------------------------------ */
export function CategoryChips({
  categories,
  products,
  active,
  sale,
  drop,
  params,
  onToggleSale,
  onToggleDrop,
}: {
  categories: Category[];
  products: Product[];
  active: string | null;
  sale: boolean;
  drop: boolean;
  params: URLSearchParams;
  onToggleSale: () => void;
  onToggleDrop: () => void;
}) {
  const t = useDict(T);
  const l = useL();
  const inScope = (p: Product) => !active || p.categoryId === active;
  const saleN = products.filter((p) => isOnSale(p) && inScope(p)).length;
  const dropN = products.filter((p) => isFreshDrop(p) && inScope(p)).length;
  const chip = (on: boolean) =>
    cn(
      'inline-flex h-10 shrink-0 items-center gap-2 border px-4 font-display text-[15px] font-extrabold uppercase tracking-[0.05em] transition-colors duration-200 [font-stretch:75%]',
      on ? 'border-ink bg-ink text-paper' : 'border-line bg-white text-ink hover:border-ink',
    );
  const n = (v: number, on: boolean) => <span className={cn('font-sans text-[11.5px] font-semibold tabular-nums [font-stretch:100%]', on ? 'text-paper' : 'text-muted')}>{v}</span>;

  return (
    <div className="border-b border-line bg-paper">
      <div className="container-x">
        <div className="no-scrollbar -mx-4 flex items-center gap-1.5 overflow-x-auto px-4 py-3.5 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0">
          <Link to={shopHref(null, params)} className={chip(!active)} aria-current={!active ? 'page' : undefined}>
            {t('all')}
            {n(products.length, !active)}
          </Link>
          {categories.map((c) => {
            const on = active === c.id;
            return (
              <Link key={c.id} to={shopHref(c.slug, params)} className={chip(on)} aria-current={on ? 'page' : undefined}>
                {l(c.name)}
                {n(products.filter((p) => p.categoryId === c.id).length, on)}
              </Link>
            );
          })}
          {(dropN > 0 || drop || saleN > 0 || sale) && <span className="mx-1.5 h-6 w-px shrink-0 bg-line" aria-hidden />}
          {(dropN > 0 || drop) && (
            <button type="button" onClick={onToggleDrop} aria-pressed={drop} className={cn(chip(drop), !drop && 'text-brand-600')}>
              <Zap className="h-3.5 w-3.5" />
              {t('freshDrop')}
              {n(dropN, drop)}
            </button>
          )}
          {(saleN > 0 || sale) && (
            <button
              type="button"
              onClick={onToggleSale}
              aria-pressed={sale}
              className={cn(chip(sale), sale ? 'border-brand-600! bg-brand-600!' : 'text-brand-600')}
            >
              <Percent className="h-3.5 w-3.5" />
              {t('onSale')}
              {n(saleN, sale)}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
