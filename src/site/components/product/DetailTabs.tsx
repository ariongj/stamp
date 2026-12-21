import { useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Plus } from 'lucide-react';
import type { Category, Product } from '@/lib/types';
import { useDict, useL, useLang } from '@/i18n';
import { useSettings } from '@/store/hooks';
import { money } from '@/lib/format';
import { cn } from '@/lib/utils';
import { zoneLabel } from '@/site/components/checkout/zones';
import { PD } from './dict';

/** Përshkrimi · Specifikimet · Dërgesa & pagesa — an accordion under the buy box (neutral wording, no policy claims). */
export function DetailTabs({ product, category, className }: { product: Product; category?: Category; className?: string }) {
  const t = useDict(PD);
  const [open, setOpen] = useState<number | null>(0);
  const items: { title: string; body: ReactNode }[] = [
    { title: t('tab_desc'), body: <Description product={product} /> },
    { title: t('tab_specs'), body: <Specs product={product} category={category} /> },
    { title: t('tab_shipping'), body: <Shipping /> },
  ];
  return (
    <section id="detalji" className={cn('scroll-mt-28 border-t border-ink', className)}>
      {items.map((it, i) => {
        const on = open === i;
        return (
          <div key={it.title} className="border-b border-line">
            <button type="button" onClick={() => setOpen(on ? null : i)} aria-expanded={on} className="group flex w-full items-center justify-between gap-4 py-4 text-left">
              <span className="text-[13px] font-bold uppercase tracking-[0.16em] text-ink">{it.title}</span>
              <Plus className={cn('h-4 w-4 shrink-0 text-ink transition-transform duration-300', on && 'rotate-45')} />
            </button>
            <AnimatePresence initial={false}>
              {on && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }} className="overflow-hidden">
                  <div className="pb-6">{it.body}</div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </section>
  );
}

function Description({ product: p }: { product: Product }) {
  const l = useL();
  const paragraphs = l(p.description).split(/\n{2,}/).filter(Boolean);
  return (
    <div className="space-y-3 text-[14.5px] leading-[1.7] text-ink-soft">
      {paragraphs.map((para, i) => (
        <p key={i}>{para}</p>
      ))}
    </div>
  );
}

function Specs({ product: p, category }: { product: Product; category?: Category }) {
  const t = useDict(PD);
  const l = useL();
  const rows: [string, string][] = [
    ...(p.vendor && !p.specs.some((s) => /brand|marka|brend/i.test(`${s.label.en} ${s.label.sq}`)) ? [[t('spec_brand'), p.vendor] as [string, string]] : []),
    ...p.specs.map((s) => [l(s.label), l(s.value)] as [string, string]),
    ...(category ? [[t('spec_category'), l(category.name)] as [string, string]] : []),
    [t('spec_sku'), p.sku],
  ];
  return (
    <dl className="text-[13.5px]">
      {rows.map(([k, v], i) => (
        <div key={i} className={cn('grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 py-2.5', i > 0 && 'border-t border-line/70')}>
          <dt className="text-muted">{k}</dt>
          <dd className="font-semibold text-ink">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function Shipping() {
  const t = useDict(PD);
  const lang = useLang();
  const settings = useSettings();
  const fee = (v: number) => money(v, lang, { decimals: v % 1 !== 0 });
  const pays = (['cod', 'card', 'bank'] as const).filter((k) => settings.payments[k]);
  return (
    <div className="space-y-5 text-[13.5px]">
      {settings.shippingZones.length > 0 && (
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted">{t('zonesTitle')}</div>
          <ul className="mt-2">
            {settings.shippingZones.map((z, i) => (
              <li key={z.id} className={cn('flex items-baseline justify-between gap-4 py-2', i > 0 && 'border-t border-line/70')}>
                <span className="font-semibold text-ink">{zoneLabel(z, lang)}</span>
                <span className="shrink-0 tabular-nums text-ink-soft">
                  {fee(z.fee)}
                  {z.days && <span className="text-muted"> · {t('zoneDays', { days: z.days })}</span>}
                </span>
              </li>
            ))}
          </ul>
          {settings.freeShippingThreshold > 0 && <p className="mt-1 font-semibold text-brand-600">{t('freeOver', { amount: fee(settings.freeShippingThreshold) })}</p>}
        </div>
      )}
      {pays.length > 0 && (
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted">{t('payTitle')}</div>
          <ul className="mt-2 space-y-1.5 text-ink-soft">
            {pays.map((k) => (
              <li key={k} className="flex gap-2">
                <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-ink" aria-hidden />
                {t(`pay_${k}`)}
              </li>
            ))}
          </ul>
        </div>
      )}
      <p className="text-ink-soft">{t('sizeSwap')}</p>
      <p className="text-[12px] text-muted">{t('feesNote')}</p>
    </div>
  );
}
