import { useRef } from 'react';
import { Link } from 'react-router';
import { Heart } from 'lucide-react';
import type { Product } from '@/lib/types';
import { Img } from '@/components/ui/misc';
import { Price, pctLabel } from './Price';
import { canQuickAdd, useQuickAdd } from './product/quickAdd';
import { isFreshDrop, sizeLabels, stockState } from './utility/shop';
import { useDict, useL } from '@/i18n';
import { site } from '@/i18n/site';
import { common } from '@/i18n/common';
import { useUi } from '@/store/ui';
import { useDb } from '@/store/db';
import { discountPct } from '@/lib/pricing';
import { cn } from '@/lib/utils';

/** Square streetwear labels: New Drop (ink), −37 % (red), bestseller (white). Also used by the product page. */
export function ProductBadges({ product, className }: { product: Product; className?: string }) {
  const tc = useDict(common);
  const pct = discountPct(product);
  const label = 'inline-flex h-[22px] items-center px-2 shadow-sm font-display text-[11.5px] font-extrabold uppercase leading-none tracking-[0.06em] [font-stretch:75%]';
  return (
    <div className={cn('flex flex-wrap gap-1', className)}>
      {isFreshDrop(product) && <span className={cn(label, 'bg-ink text-white')}>New Drop</span>}
      {pct > 0 && <span className={cn(label, 'bg-brand-600 text-white')}>{pctLabel(pct)}</span>}
      {product.badges.includes('bestseller') && <span className={cn(label, 'bg-white text-ink')}>{tc('badge_bestseller')}</span>}
    </div>
  );
}

/** "Kanë mbetur 3 copë" (stock ≤ 5) — small red line with a pulse dot. */
export function StockLeft({ product, className }: { product: Product; className?: string }) {
  const t = useDict(site);
  const st = stockState(product);
  if (st.kind !== 'low') return null;
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-[12px] font-semibold text-brand-600', className)}>
      <span className="relative flex h-1.5 w-1.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-500 opacity-60 motion-reduce:hidden" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-brand-600" />
      </span>
      {st.n === 1 ? t('stockOne') : t('stockLeft', { n: st.n })}
    </span>
  );
}

/** Red rubber-stamp "SOLD OUT" over the picture. */
export function SoldOutStamp({ className, size = 'md' }: { className?: string; size?: 'md' | 'lg' }) {
  const t = useDict(site);
  return (
    <span
      className={cn(
        'stamp bg-paper/90 [box-shadow:inset_0_0_0_2px_rgb(245_244_240/0.9),inset_0_0_0_3px_currentColor]',
        size === 'lg' ? 'px-4 py-2 text-[1.35rem]' : 'px-3 py-1.5 text-[1rem]',
        className,
      )}
    >
      {t('soldOut')}
    </span>
  );
}

/**
 * Product card. Desktop hover swaps to the second photo when there is one and opens the size run: one click on a size
 * and the piece flies into the bag. On phones the card leads to the product page.
 */
export function ProductCard({ product, className, priority, tone = 'dark' }: { product: Product; className?: string; priority?: boolean; tone?: 'dark' | 'light' }) {
  const t = useDict(site);
  const l = useL();
  const category = useDb((s) => s.categories.find((c) => c.id === product.categoryId));
  const wish = useUi((s) => s.wishlist.includes(product.id));
  const toggleWishlist = useUi((s) => s.toggleWishlist);
  const quickAdd = useQuickAdd({ added: t('added'), open: t('cart') });
  const picture = useRef<HTMLDivElement>(null);
  const href = `/proizvod/${product.slug}`;
  const st = stockState(product);
  const soldOut = st.kind === 'soldout';
  const sizes = sizeLabels(product);
  const sizeOption = product.options.find((o) => o.id === 'size');
  const swatches = product.options.find((o) => o.type === 'swatch');
  const back = product.images[1];
  const light = tone === 'light';
  const meta = [product.vendor, category ? l(category.name) : ''].filter(Boolean).join(' · ');

  return (
    <article className={cn('group relative flex flex-col', className)}>
      <div ref={picture} className="relative aspect-[4/5] overflow-hidden bg-sand">
        {/* the press is visible at once, also while a slow phone is still preparing the product page */}
        <Link to={href} aria-label={l(product.name)} className="absolute inset-0 transition-[scale,opacity] duration-300 active:scale-[.95] active:opacity-85 active:duration-75">
          <Img
            src={product.images[0]}
            small
            eager={priority}
            alt={l(product.name)}
            className={cn(
              'absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-700 ease-[cubic-bezier(.16,1,.3,1)] md:group-hover:scale-[1.06]',
              back && 'md:group-hover:opacity-0!',
              soldOut && 'grayscale-[0.6]',
            )}
          />
          {back && (
            <Img
              src={back}
              small
              alt=""
              aria-hidden
              className={cn('absolute inset-0 h-full w-full scale-[1.12] object-cover opacity-0! transition-[opacity,transform] duration-700 ease-[cubic-bezier(.16,1,.3,1)] max-md:hidden md:group-hover:scale-100 md:group-hover:opacity-100!', soldOut && 'grayscale-[0.6]')}
            />
          )}
        </Link>
        <ProductBadges product={product} className="pointer-events-none absolute left-2 top-2 max-w-[calc(100%-3.25rem)] sm:left-3 sm:top-3" />
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={t('wishlist')}
          aria-pressed={wish}
          className={cn(
            'absolute right-2 top-2 grid h-9 w-9 place-items-center rounded-full transition-all hover:scale-110 sm:right-2.5 sm:top-2.5',
            'bg-white/85', wish ? 'text-brand-600' : 'text-ink/80 hover:text-ink',
          )}
        >
          <Heart className={cn('h-[18px] w-[18px]', wish && 'fill-current')} />
        </button>
        {soldOut && (
          <div className="pointer-events-none absolute inset-0 grid place-items-center">
            <SoldOutStamp />
          </div>
        )}
        {/* Desktop hover: the size run — one click and that size is in the bag */}
        {canQuickAdd(product) && (
          <div role="group" aria-label={t('chooseOptions')} className="absolute inset-x-0 bottom-0 flex translate-y-full gap-px bg-ink text-white transition-transform duration-300 ease-[cubic-bezier(.16,1,.3,1)] max-md:hidden md:group-focus-within:translate-y-0 md:group-hover:translate-y-0 [@media(hover:none)]:hidden">
            {sizeOption?.values.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => quickAdd(product, v.id, picture.current)}
                aria-label={`${t('addToCart')}: ${l(product.name)}, ${l(v.label)}`}
                className="display h-12 min-w-0 flex-1 text-[19px] transition-colors hover:bg-brand-500 hover:text-ink"
              >
                {l(v.label)}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col pt-3">
        <div className="flex items-center justify-between gap-2">
          <span className={cn('truncate text-[10.5px] font-bold uppercase tracking-[0.16em]', light ? 'text-white/50' : 'text-muted')}>{meta}</span>
          {swatches && (
            <span className="flex shrink-0 -space-x-1">
              {swatches.values.slice(0, 4).map((v) => (
                <span key={v.id} title={l(v.label)} className="h-3 w-3 rounded-full border border-paper ring-1 ring-ink/15" style={{ background: v.swatch }} />
              ))}
            </span>
          )}
        </div>
        <h3 className={cn('mt-1 line-clamp-2 text-[14.5px] font-semibold leading-snug sm:text-[15px]', light ? 'text-white' : 'text-ink')}>
          <Link to={href} className="link-u">
            {l(product.name)}
          </Link>
        </h3>
        <div className="mt-auto pt-2">
          <Price product={product} size="sm" tone={tone} />
          <div className="mt-1.5 flex min-h-[18px] items-center justify-between gap-2">
            {soldOut ? (
              <span className={cn('text-[12px] font-semibold', light ? 'text-white/50' : 'text-muted')}>{t('soldOut')}</span>
            ) : st.kind === 'low' ? (
              <StockLeft product={product} />
            ) : (
              sizes.length > 0 && <span className={cn('text-[11.5px] font-medium tracking-wide', light ? 'text-white/45' : 'text-muted')}>{sizes.length > 1 ? `${sizes[0]}–${sizes[sizes.length - 1]}` : sizes[0]}</span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
