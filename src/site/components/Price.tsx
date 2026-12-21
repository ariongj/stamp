import type { Product } from '@/lib/types';
import { basePrice, discountPct, isOnSale } from '@/lib/pricing';
import { money, perUnit } from '@/lib/format';
import { useDict, useLang } from '@/i18n';
import { common } from '@/i18n/common';
import { site } from '@/i18n/site';
import { cn } from '@/lib/utils';

/** No public price → "Çmimi në DM" (never "0 €"). Same rule as the product page. */
export const priceByDm = (p: Product) => !!p.quoteOnly || basePrice(p) <= 0;

/**
 * True when a variant (not an add-on) can push the price above the base price → show "from".
 * The jersey name & number print is an add-on, so jerseys keep a plain "25 €".
 */
export function hasPriceRange(p: Product) {
  return !priceByDm(p) && p.options.some((o) => o.id !== 'print' && o.values.some((v) => (v.priceDelta ?? 0) > 0));
}

/** "−37 %" with a narrow no-break space (Albanian/English typography). */
export const pctLabel = (pct: number) => `−${pct} %`;

export function Price({ product, size = 'md', className, showUnit = true, tone = 'dark' }: { product: Product; size?: 'sm' | 'md' | 'lg' | 'xl'; className?: string; showUnit?: boolean; tone?: 'dark' | 'light' }) {
  const lang = useLang();
  const tc = useDict(common);
  const t = useDict(site);
  const sizes = {
    sm: 'text-[14.5px]',
    md: 'text-[17px]',
    lg: 'text-2xl',
    xl: 'text-[34px] leading-none',
  };
  const light = tone === 'light';
  if (priceByDm(product)) {
    const q = { sm: 'text-[13px]', md: 'text-[14.5px]', lg: 'text-lg', xl: 'text-[26px] leading-none' };
    return (
      <div className={cn('flex items-baseline', className)}>
        <span className={cn('font-display font-extrabold uppercase tracking-[0.04em] [font-stretch:75%]', light ? 'text-white' : 'text-ink', q[size])}>{t('requestPrice')}</span>
      </div>
    );
  }
  const sale = isOnSale(product);
  const price = basePrice(product);
  const from = hasPriceRange(product);
  return (
    <div className={cn('flex flex-wrap items-baseline gap-x-2 gap-y-0.5', className)}>
      {from && <span className={cn('text-[12.5px] font-medium', light ? 'text-white/60' : 'text-muted')}>{tc('from')}</span>}
      <span className={cn('font-bold tracking-tight tabular-nums', sale ? 'text-brand-600' : light ? 'text-white' : 'text-ink', sizes[size])}>{money(price, lang, { decimals: price % 1 !== 0 })}</span>
      {showUnit && product.unit !== 'kom' && product.unit !== 'set' && <span className="text-[13px] font-medium text-muted">{perUnit(product.unit, lang)}</span>}
      {sale && (
        <span className={cn('text-[13px] font-medium line-through tabular-nums', light ? 'text-white/50' : 'text-muted')}>
          {money(product.price, lang, { decimals: product.price % 1 !== 0 })}
        </span>
      )}
      {sale && size !== 'sm' && <span className="text-[12px] font-bold text-brand-600">{pctLabel(discountPct(product))}</span>}
    </div>
  );
}
