import { useState, type Ref } from 'react';
import { Link } from 'react-router';
import { toast } from 'sonner';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Banknote, Check, ClipboardCheck, ClipboardPlus, Heart, Share2, ShoppingBag, Truck } from 'lucide-react';
import type { Category } from '@/lib/types';
import { InstagramIcon } from '@/components/brand/Social';
import { useDict, useL, useLang } from '@/i18n';
import { useUi } from '@/store/ui';
import { useSettings } from '@/store/hooks';
import { discountPct } from '@/lib/pricing';
import { money } from '@/lib/format';
import { cn } from '@/lib/utils';
import { buildDmMessage, DM, DmButtons, dmItem, useDm } from '@/site/components/dm';
import { useAddToQuote, useQtyInList } from '@/site/components/quotelist/shared';
import { zoneLabel } from '@/site/components/checkout/zones';
import { PD, eur } from './dict';
import { ColorPicker, SizePicker } from './OptionPicker';
import { Personaliser } from './Personaliser';
import { NotifyForm } from './NotifyForm';
import { QuantityPicker } from './QuantityPicker';
import { useTweenedNumber, type Configurator } from './useConfigurator';

/** The product's ready DM message (size, colour, print, qty). */
export function useProductMessage(cfg: Configurator) {
  const lang = useLang();
  return () => buildDmMessage({ kind: 'product', item: dmItem(cfg.product, cfg.lineOptions, cfg.qty, lang) }, lang);
}

export function BuyBox({
  cfg,
  category,
  onAdd,
  onGuide,
  onPrintEdit,
  ctaRef,
}: {
  cfg: Configurator;
  category?: Category;
  onAdd: () => boolean;
  onGuide: () => void;
  onPrintEdit?: () => void;
  ctaRef?: Ref<HTMLDivElement>;
}) {
  const t = useDict(PD);
  const l = useL();
  const p = cfg.product;

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: l(p.name), url });
      else {
        await navigator.clipboard.writeText(url);
        toast.success(t('linkCopied'));
      }
    } catch {
      /* dismissed or blocked — nothing to do */
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-muted">
          {category && (
            <Link to={`/proizvodi/${category.slug}`} className="truncate transition-colors hover:text-ink">
              {l(category.name)}
            </Link>
          )}
          {p.vendor && (
            <>
              <span className="h-3 w-px bg-line" aria-hidden />
              <span className="text-ink">{p.vendor}</span>
            </>
          )}
        </div>
        <button type="button" onClick={share} className="-mr-2 inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[12px] font-semibold text-muted transition-colors hover:bg-ink/[0.05] hover:text-ink">
          <Share2 className="h-3.5 w-3.5" /> {t('share')}
        </button>
      </div>

      <h1 className="display mt-3 text-[52px] leading-[0.92] text-ink sm:text-[68px] xl:text-[80px]">{l(p.name)}</h1>

      <PriceBlock cfg={cfg} />
      {l(p.short) && <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">{l(p.short)}</p>}

      <div className="mt-7 space-y-6">
        <SizePicker cfg={cfg} onGuide={onGuide} />
        <ColorPicker cfg={cfg} />
        {!cfg.soldOut && <Personaliser cfg={cfg} onEdit={onPrintEdit} />}
        {cfg.soldOut ? <SoldOutActions cfg={cfg} ctaRef={ctaRef} /> : cfg.quote ? <DmActions cfg={cfg} ctaRef={ctaRef} /> : <CartActions cfg={cfg} onAdd={onAdd} ctaRef={ctaRef} />}
      </div>

      <DeliveryRow />
    </div>
  );
}

/* ------------------------------------------------------------------ */
function PriceBlock({ cfg }: { cfg: Configurator }) {
  const t = useDict(PD);
  const lang = useLang();
  const p = cfg.product;
  const price = useTweenedNumber(cfg.unitPrice, 0.45);
  const sale = cfg.regularUnitPrice > cfg.unitPrice;
  const pct = discountPct(p);

  if (cfg.quote) {
    return (
      <div className="mt-5">
        <div className="flex flex-wrap items-center gap-3">
          <span className="display inline-flex items-center gap-2.5 text-[30px] text-ink sm:text-[34px]">
            <InstagramIcon className="h-6 w-6" />
            {t('priceDm')}
          </span>
          {cfg.soldOut && <span className="stamp">{t('soldOut')}</span>}
        </div>
        {!cfg.soldOut && <p className="mt-2 max-w-md text-[13.5px] leading-snug text-muted">{t('priceDmText')}</p>}
      </div>
    );
  }

  return (
    <div className="mt-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className={cn('display text-[38px] tabular-nums sm:text-[42px]', cfg.soldOut ? 'text-muted' : sale ? 'text-brand-600' : 'text-ink')}>{eur(price, lang, cfg.unitPrice)}</span>
        {sale && <span className="text-[17px] font-semibold tabular-nums text-muted line-through decoration-[1.5px]">{money(cfg.regularUnitPrice, lang, { decimals: cfg.regularUnitPrice % 1 !== 0 })}</span>}
        {sale && pct > 0 && !cfg.soldOut && <span className="stamp ml-1">−{pct} %</span>}
        {cfg.soldOut && <span className="stamp ml-1">{t('soldOut')}</span>}
      </div>
      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-muted">
        <span>{t('vatIncl')}</span>
        {!cfg.soldOut && <StockLine cfg={cfg} />}
      </div>
    </div>
  );
}

function StockLine({ cfg }: { cfg: Configurator }) {
  const t = useDict(PD);
  const n = cfg.product.stock;
  if (n <= 0 || n >= 999) return null;
  const low = n <= 5;
  return (
    <span className={cn('inline-flex items-center gap-1.5 font-semibold', low ? 'text-brand-600' : 'text-sage')}>
      <span className="relative flex h-2 w-2">
        {low && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-500 opacity-60 motion-reduce:animate-none" />}
        <span className={cn('relative inline-flex h-2 w-2 rounded-full', low ? 'bg-brand-600' : 'bg-sage')} />
      </span>
      {low ? (n === 1 ? t('lowStockOne') : t('lowStock', { n })) : t('inStock')}
    </span>
  );
}

/* ------------------------------------------------------------------ */
function CartActions({ cfg, onAdd, ctaRef }: { cfg: Configurator; onAdd: () => boolean; ctaRef?: Ref<HTMLDivElement> }) {
  const t = useDict(PD);
  const lang = useLang();
  const dm = useDm();
  const message = useProductMessage(cfg);
  const total = useTweenedNumber(cfg.total);
  const [justAdded, setJustAdded] = useState(false);
  const ready = !cfg.sizeOption || !!cfg.size;

  const add = () => {
    if (!onAdd()) return;
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <div>
      <div ref={ctaRef} className="flex gap-2">
        <QuantityPicker value={cfg.qty} onChange={cfg.setQty} max={cfg.maxQty} label={t('qty')} size="lg" />
        <button
          type="button"
          onClick={add}
          className={cn(
            'relative inline-flex h-14 min-w-0 flex-1 items-center justify-center gap-2.5 overflow-hidden rounded-md px-3 text-[13.5px] font-bold uppercase tracking-[0.03em] transition-[background,transform] duration-200 active:scale-[0.99] sm:px-4 sm:text-[15px] sm:tracking-[0.06em]',
            ready ? 'bg-ink text-paper hover:bg-ink-soft' : 'bg-sand-2 text-ink-soft hover:bg-line',
          )}
        >
          <AnimatePresence mode="wait" initial={false}>
            {justAdded ? (
              <motion.span key="ok" initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0, transition: { duration: 0.06 } }} transition={{ duration: 0.14, ease: 'easeOut' }} className="inline-flex items-center gap-2">
                <Check className="h-5 w-5" strokeWidth={2.6} /> {t('addedShort')}
              </motion.span>
            ) : ready ? (
              <motion.span key="add" initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0, transition: { duration: 0.06 } }} transition={{ duration: 0.14, ease: 'easeOut' }} className="inline-flex min-w-0 items-center gap-2">
                <ShoppingBag className="h-[18px] w-[18px] shrink-0 max-[400px]:hidden" />
                <span className="truncate">{t('addToCart')}</span>
                <span className="hidden font-semibold tabular-nums text-paper/60 sm:inline">· {eur(total, lang, cfg.total)}</span>
              </motion.span>
            ) : (
              <motion.span key="size" initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0, transition: { duration: 0.06 } }} transition={{ duration: 0.14, ease: 'easeOut' }} className="truncate">
                {t('chooseSize')}
              </motion.span>
            )}
          </AnimatePresence>
        </button>
        <WishButton productId={cfg.product.id} />
      </div>
      {dm.instagram && (
        <button
          type="button"
          onClick={() => cfg.validate() && dm.open(message())}
          className="group mt-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-soft transition-colors hover:text-ink"
        >
          <InstagramIcon className="h-4 w-4" />
          <span className="underline decoration-ink/25 underline-offset-[3px] group-hover:decoration-ink">{t('orDm')}</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </button>
      )}
    </div>
  );
}

/** "Çmimi në DM": reserve by DM (Instagram first) or collect it in the DM list. */
function DmActions({ cfg, ctaRef }: { cfg: Configurator; ctaRef?: Ref<HTMLDivElement> }) {
  const t = useDict(PD);
  const tdm = useDict(DM);
  const message = useProductMessage(cfg);
  const ready = !cfg.sizeOption || !!cfg.size;
  const addToQuote = useAddToQuote();
  const inList = useQtyInList(cfg.product.id);
  const setQuoteOpen = useUi((s) => s.setQuoteOpen);
  const [justAdded, setJustAdded] = useState(false);

  const addList = () => {
    if (!cfg.validate()) return;
    addToQuote(cfg.product, cfg.qty, cfg.lineOptions);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <div>
      <div ref={ctaRef} className="flex gap-2">
        <QuantityPicker value={cfg.qty} onChange={cfg.setQty} max={cfg.maxQty} label={t('qty')} size="lg" />
        <DmButtons message={message} guard={cfg.validate} size="lg" label={<span className="uppercase tracking-[0.06em]">{ready ? tdm('reserveDm') : t('chooseSize')}</span>} className="min-w-0 flex-1" />
      </div>
      <div className="mt-2 flex gap-2">
        <button
          type="button"
          onClick={addList}
          className="inline-flex h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-md border border-ink/80 px-4 text-[13.5px] font-bold uppercase tracking-[0.06em] text-ink transition-colors hover:bg-ink hover:text-paper"
        >
          {justAdded ? <Check className="h-4 w-4" strokeWidth={2.6} /> : <ClipboardPlus className="h-4 w-4" />}
          <span className="truncate">{justAdded ? t('addedToList') : t('addToList')}</span>
        </button>
        <WishButton productId={cfg.product.id} className="h-12! w-12!" />
      </div>
      {inList > 0 && (
        <button type="button" onClick={() => setQuoteOpen(true)} className="group mt-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-soft hover:text-ink">
          <ClipboardCheck className="h-4 w-4" />
          <span className="tabular-nums">{t('inList', { n: inList })}</span>
          <span className="text-muted">·</span>
          <span className="underline decoration-ink/25 underline-offset-[3px] group-hover:decoration-ink">{t('viewList')}</span>
        </button>
      )}
    </div>
  );
}

function SoldOutActions({ cfg, ctaRef }: { cfg: Configurator; ctaRef?: Ref<HTMLDivElement> }) {
  const t = useDict(PD);
  const dm = useDm();
  const lang = useLang();
  const l = useL();
  return (
    <div className="space-y-3">
      <div ref={ctaRef} id="notify-form" className="scroll-mt-28">
        <NotifyForm cfg={cfg} />
      </div>
      <div className="flex items-center justify-between gap-3">
        {dm.instagram ? (
          <button
            type="button"
            onClick={() => dm.open(buildDmMessage({ kind: 'ask', topic: 'general', product: `${l(cfg.product.name)}${cfg.sizeLabel ? ` (${cfg.sizeLabel})` : ''}` }, lang))}
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-soft underline decoration-ink/25 underline-offset-[3px] hover:text-ink"
          >
            <InstagramIcon className="h-4 w-4" /> {t('askBack')}
          </button>
        ) : (
          <span />
        )}
        <WishButton productId={cfg.product.id} className="h-12! w-12!" />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
export function WishButton({ productId, className }: { productId: string; className?: string }) {
  const t = useDict(PD);
  const wish = useUi((s) => s.wishlist.includes(productId));
  const toggle = useUi((s) => s.toggleWishlist);
  return (
    <button
      type="button"
      onClick={() => {
        toggle(productId);
        toast(wish ? t('wishRemoved') : t('wishAdded'), { icon: <Heart className="h-4 w-4 fill-brand-600 text-brand-600" /> });
      }}
      aria-pressed={wish}
      aria-label={wish ? t('wishRemove') : t('wishAdd')}
      title={wish ? t('wishRemove') : t('wishAdd')}
      className={cn(
        'grid h-14 w-14 shrink-0 place-items-center rounded-md border transition-all duration-200 active:scale-95',
        wish ? 'border-brand-600 bg-brand-50 text-brand-600' : 'border-line bg-white text-ink hover:border-ink',
        className,
      )}
    >
      <motion.span key={String(wish)} initial={{ scale: wish ? 0.4 : 1 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 14 }}>
        <Heart className={cn('h-5 w-5', wish && 'fill-current')} />
      </motion.span>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/** Kosovë · Shqipëri · Maqedoni e Veriut with the fee and days from Settings, free-over threshold, cash on delivery. */
function DeliveryRow() {
  const t = useDict(PD);
  const lang = useLang();
  const settings = useSettings();
  const zones = settings.shippingZones;
  const fee = (v: number) => money(v, lang, { decimals: v % 1 !== 0 });
  if (!zones.length && !settings.payments.cod) return null;
  return (
    <div className="mt-8 divide-y divide-line rounded-md border border-line bg-white text-[13px]">
      {zones.length > 0 && (
        <div className="flex gap-3 px-4 py-3.5">
          <Truck className="mt-0.5 h-[18px] w-[18px] shrink-0 text-ink" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink">{t('shipTo')}</span>
              {settings.freeShippingThreshold > 0 && <span className="text-[12px] font-bold text-brand-600">{t('freeOver', { amount: fee(settings.freeShippingThreshold) })}</span>}
            </div>
            <ul className="mt-1.5 space-y-1">
              {zones.map((z) => (
                <li key={z.id} className="flex items-baseline justify-between gap-3 text-ink-soft">
                  <span className="truncate">{zoneLabel(z, lang)}</span>
                  <span className="shrink-0 tabular-nums">
                    <span className="font-semibold text-ink">{fee(z.fee)}</span>
                    {z.days && <span className="text-muted"> · {t('days', { days: z.days })}</span>}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
      {settings.payments.cod && (
        <div className="flex items-center gap-3 px-4 py-3">
          <Banknote className="h-[18px] w-[18px] shrink-0 text-ink" />
          <span className="min-w-0">
            <span className="font-semibold text-ink">{t('cod')}</span> <span className="text-muted">— {t('codText')}</span>
          </span>
        </div>
      )}
    </div>
  );
}
