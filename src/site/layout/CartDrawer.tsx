import { Link, useNavigate } from 'react-router';
import { ArrowRight, Check, ShoppingBag, Truck, X } from 'lucide-react';
import { Drawer } from '@/components/ui/Overlay';
import { Img } from '@/components/ui/misc';
import { defineDict, useDict, useL, useLang } from '@/i18n';
import { useUi } from '@/store/ui';
import { useCart, useSettings } from '@/store/hooks';
import { money } from '@/lib/format';
import type { PricedLine, Totals } from '@/lib/pricing';
import { cn, round2 } from '@/lib/utils';
import { LineDiscounts } from '@/site/components/checkout/parts';
import { QuantityPicker } from '@/site/components/product/QuantityPicker';
import { buildDmMessage, DmButtons, dmItemsFromTotals } from '@/site/components/dm';
import { lineImage } from '@/lib/images';

/** Strings shared by the cart drawer and the cart page (`me` = Serbian, ekavian). */
export const CT = defineDict({
  me: {
    cart: 'Korpa',
    checkout: 'Nastavi na plaćanje',
    viewCart: 'Pogledaj korpu',
    orderDm: 'Poruči u DM',
    subtotal: 'Međuzbir',
    discount: 'Popust',
    shipping: 'Dostava',
    shippingFrom: 'od {amount}',
    free: 'Besplatno',
    total: 'Ukupno',
    vat: 'Sa PDV-om ({rate}%)',
    freeLeft: 'Još {amount} do besplatne dostave',
    freeReached: 'Dostava je besplatna',
    emptyTitle: 'Korpa je prazna',
    emptyText: 'Novi drop te čeka — uzmi ga pre nego što nestane.',
    emptyCta: 'Pogledaj New Drop',
    emptyAll: 'Sve kategorije',
    remove: 'Ukloni',
    each: '{price} / kom',
    qty: 'Količina',
  },
  sq: {
    cart: 'Shporta',
    checkout: 'Vazhdo te pagesa',
    viewCart: 'Shiko shportën',
    orderDm: 'Porosit në DM',
    subtotal: 'Nëntotali',
    discount: 'Zbritje',
    shipping: 'Dërgesa',
    shippingFrom: 'nga {amount}',
    free: 'Falas',
    total: 'Totali',
    vat: 'Me TVSH ({rate}%)',
    freeLeft: 'Edhe {amount} për dërgesë falas',
    freeReached: 'Dërgesa është falas',
    emptyTitle: 'Shporta është bosh',
    emptyText: 'Drop-i i ri po të pret — merre para se të mbarojë.',
    emptyCta: 'Shiko New Drop',
    emptyAll: 'Të gjitha kategoritë',
    remove: 'Hiqe',
    each: '{price} / copë',
    qty: 'Sasia',
  },
  en: {
    cart: 'Cart',
    checkout: 'Continue to checkout',
    viewCart: 'View cart',
    orderDm: 'Order by DM',
    subtotal: 'Subtotal',
    discount: 'Discount',
    shipping: 'Delivery',
    shippingFrom: 'from {amount}',
    free: 'Free',
    total: 'Total',
    vat: 'VAT incl. ({rate}%)',
    freeLeft: '{amount} more for free delivery',
    freeReached: 'Delivery is free',
    emptyTitle: 'Your cart is empty',
    emptyText: 'The new drop is waiting — grab it before it’s gone.',
    emptyCta: 'Shop the New Drop',
    emptyAll: 'All categories',
    remove: 'Remove',
    each: '{price} each',
    qty: 'Quantity',
  },
});

/** Free-delivery threshold and what's missing — the live shipping rule, else Settings → freeShippingThreshold. */
export function freeShipping(totals: Totals, settingsThreshold: number) {
  const threshold = totals.freeShippingThreshold ?? settingsThreshold;
  const remaining = totals.freeShippingThreshold != null ? totals.freeShippingRemaining : Math.max(0, round2(threshold - totals.subtotal));
  return { threshold, remaining, reached: !!totals.freeShippingReason || (threshold > 0 && remaining <= 0) };
}

/** "Edhe 12,00 € për dërgesë falas" + meter. */
export function FreeShippingBar({ remaining, threshold, reason, className }: { remaining: number; threshold: number; reason: string | null; className?: string }) {
  const t = useDict(CT);
  const lang = useLang();
  if (!threshold || threshold <= 0) return null;
  const done = !!reason || remaining <= 0;
  const pct = done ? 100 : Math.min(100, Math.max(4, ((threshold - remaining) / threshold) * 100));
  return (
    <div className={cn('py-3', className)}>
      <div className="flex items-center gap-2 text-[12.5px] font-semibold text-ink">
        {done ? <Check className="h-4 w-4 text-brand-600" strokeWidth={3} /> : <Truck className="h-4 w-4" />}
        {done ? t('freeReached') : t('freeLeft', { amount: money(remaining, lang) })}
      </div>
      <div className="mt-2 h-1 overflow-hidden bg-sand-2">
        <div className={cn('h-full transition-[width] duration-700 ease-out', done ? 'bg-brand-600' : 'bg-ink')} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

/** A cart line: 4:5 thumb, name, size / colour / print, quantity, price. */
export function CartLine({ line, size = 'drawer' }: { line: PricedLine; size?: 'drawer' | 'page' }) {
  const t = useDict(CT);
  const l = useL();
  const lang = useLang();
  const setQty = useUi((s) => s.setQty);
  const remove = useUi((s) => s.removeFromCart);
  const setCartOpen = useUi((s) => s.setCartOpen);
  const p = line.product;
  const big = size === 'page';
  const sale = line.regularUnitPrice > line.unitPrice;
  const max = p.stock > 0 && p.stock < 999 ? Math.max(line.item.qty, Math.min(p.stock, 10)) : 10;
  return (
    <div className={cn('flex gap-4', big ? 'py-5 sm:gap-5' : 'py-4')}>
      <Link to={`/proizvod/${p.slug}`} onClick={() => setCartOpen(false)} className={cn('relative shrink-0 overflow-hidden rounded-sm bg-sand', big ? 'h-[120px] w-[120px]' : 'h-[88px] w-[88px]')}>
        <Img src={lineImage(p, line.item.options)} small alt="" className="absolute inset-0 h-full w-full object-cover" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link to={`/proizvod/${p.slug}`} onClick={() => setCartOpen(false)} className={cn('line-clamp-2 font-semibold leading-snug text-ink hover:underline', big ? 'text-[15.5px]' : 'text-[14px]')}>
              {l(p.name)}
            </Link>
            {line.optionsLabel && <p className="mt-1 text-[12.5px] leading-snug text-muted">{line.optionsLabel}</p>}
            <p className="mt-1 text-[12px] tabular-nums text-muted">
              {sale && <span className="mr-1.5 line-through">{money(line.regularUnitPrice, lang)}</span>}
              <span className={cn(sale && 'font-semibold text-brand-600')}>{t('each', { price: money(line.unitPrice, lang) })}</span>
            </p>
          </div>
          <button type="button" onClick={() => remove(line.item.key)} className="-mr-1 grid h-8 w-8 shrink-0 place-items-center rounded-md text-muted hover:bg-ink/5 hover:text-ink" aria-label={t('remove')} title={t('remove')}>
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-2 pt-3">
          <QuantityPicker size="sm" value={line.item.qty} max={max} onChange={(v) => setQty(line.item.key, v)} label={t('qty')} />
          <span className="text-[15px] font-bold tabular-nums text-ink">{money(line.lineTotal, lang)}</span>
        </div>
        <LineDiscounts line={line} className="mt-2" />
      </div>
    </div>
  );
}

/** The whole cart as one DM message (lines, delivery estimate, total). */
export function useCartDmMessage(totals: Totals, extra: { city?: string } = {}) {
  const lang = useLang();
  return () =>
    buildDmMessage({ kind: 'order', items: dmItemsFromTotals(totals, lang), shipping: totals.shippingEstimate ? null : totals.shipping, total: totals.shippingEstimate ? totals.subtotal - totals.discount : totals.total, city: extra.city }, lang);
}

export function CartDrawer() {
  const t = useDict(CT);
  const lang = useLang();
  const open = useUi((s) => s.cartOpen);
  const setOpen = useUi((s) => s.setCartOpen);
  const totals = useCart();
  const settings = useSettings();
  const navigate = useNavigate();
  const message = useCartDmMessage(totals);
  const empty = totals.lines.length === 0;
  const fs = freeShipping(totals, settings.freeShippingThreshold);
  const go = (to: string) => {
    setOpen(false);
    navigate(to);
  };

  return (
    <Drawer
      open={open}
      onClose={() => setOpen(false)}
      title={
        <span className="flex items-center gap-2.5">
          <span className="display text-[26px] tracking-normal">{t('cart')}</span>
          {!empty && <span className="grid h-6 min-w-6 place-items-center rounded-sm bg-ink px-1.5 text-xs font-bold tabular-nums text-paper">{totals.count}</span>}
        </span>
      }
      footer={
        !empty && (
          <div>
            <div className="space-y-1.5 text-[13.5px]">
              <div className="flex justify-between text-muted">
                <span>{t('subtotal')}</span>
                <span className="tabular-nums text-ink">{money(totals.subtotal, lang)}</span>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between text-muted">
                  <span>{t('discount')}</span>
                  <span className="tabular-nums text-brand-600">−{money(totals.discount, lang)}</span>
                </div>
              )}
              <div className="flex justify-between text-muted">
                <span>{t('shipping')}</span>
                <span className="tabular-nums text-ink">{totals.shipping === 0 ? t('free') : totals.shippingEstimate ? t('shippingFrom', { amount: money(totals.shipping, lang) }) : money(totals.shipping, lang)}</span>
              </div>
              <div className="flex items-baseline justify-between pt-2">
                <span className="text-[12px] font-bold uppercase tracking-[0.16em] text-ink">{t('total')}</span>
                <span className="display text-[30px] tabular-nums text-ink">{money(totals.total, lang)}</span>
              </div>
              <p className="text-right text-[11px] text-muted">{t('vat', { rate: settings.vatRate })}</p>
            </div>
            <div className="mt-4 grid gap-2">
              <button type="button" onClick={() => go('/placanje')} className="inline-flex h-14 w-full items-center justify-center gap-2.5 rounded-md bg-ink text-[14.5px] font-bold uppercase tracking-[0.06em] text-paper transition-colors hover:bg-ink-soft">
                {t('checkout')} <ArrowRight className="h-4 w-4" />
              </button>
              <DmButtons variant="outline" message={message} label={t('orderDm')} />
              <button type="button" onClick={() => go('/korpa')} className="mx-auto mt-1 inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-soft underline decoration-ink/20 underline-offset-4 hover:text-ink">
                {t('viewCart')}
              </button>
            </div>
          </div>
        )
      }
    >
      {empty ? (
        <div className="flex flex-col items-center px-8 py-20 text-center">
          <span className="grid h-16 w-16 place-items-center rounded-md bg-ink text-paper">
            <ShoppingBag className="h-7 w-7" strokeWidth={1.7} />
          </span>
          <h3 className="display mt-6 text-[34px] text-ink">{t('emptyTitle')}</h3>
          <p className="mt-2 max-w-xs text-[14px] leading-relaxed text-muted">{t('emptyText')}</p>
          <button type="button" onClick={() => go('/drop')} className="mt-7 inline-flex h-12 items-center gap-2 rounded-md bg-ink px-6 text-[13.5px] font-bold uppercase tracking-[0.06em] text-paper hover:bg-ink-soft">
            {t('emptyCta')} <ArrowRight className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => go('/proizvodi')} className="mt-3 text-[13px] font-semibold text-ink-soft underline decoration-ink/20 underline-offset-4 hover:text-ink">
            {t('emptyAll')}
          </button>
        </div>
      ) : (
        <div className="px-5 pb-4 sm:px-6">
          <FreeShippingBar remaining={fs.remaining} threshold={fs.threshold} reason={fs.reached ? 'threshold' : null} className="border-b border-line" />
          <div className="divide-y divide-line">
            {totals.lines.map((line) => (
              <CartLine key={line.item.key} line={line} />
            ))}
          </div>
        </div>
      )}
    </Drawer>
  );
}
