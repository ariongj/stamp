import { AnimatePresence, motion } from 'motion/react';
import { BellRing, ShoppingBag } from 'lucide-react';
import { InstagramIcon } from '@/components/brand/Social';
import { Img } from '@/components/ui/misc';
import { useDict, useL, useLang } from '@/i18n';
import { DM } from '@/site/components/dm';
import { cn } from '@/lib/utils';
import { lineImage } from '@/lib/images';
import { PD, eur } from './dict';
import { useTweenedNumber, type Configurator } from './useConfigurator';

/**
 * Phones: bottom bar with the price and the main action whenever the buy box is off-screen.
 * No size yet → "Zgjidh madhësinë" scrolls back to the size chips (which shake).
 */
export function StickyBar({ cfg, visible, onAdd, onDm, onNotify }: { cfg: Configurator; visible: boolean; onAdd: () => void; onDm: () => void; onNotify: () => void }) {
  const t = useDict(PD);
  const tdm = useDict(DM);
  const l = useL();
  const lang = useLang();
  const p = cfg.product;
  const total = useTweenedNumber(cfg.total);
  const ready = !cfg.sizeOption || !!cfg.size;

  const label = cfg.soldOut ? t('notifyBtn') : !ready ? t('chooseSize') : cfg.quote ? tdm('reserveDm') : t('addToCart');
  const Icon = cfg.soldOut ? BellRing : cfg.quote ? InstagramIcon : ShoppingBag;
  const act = cfg.soldOut ? onNotify : cfg.quote ? onDm : onAdd;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: '110%' }}
          animate={{ y: 0 }}
          exit={{ y: '110%' }}
          transition={{ type: 'tween', ease: [0.16, 1, 0.3, 1], duration: 0.4 }}
          className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
        >
          <div className="container-x flex h-[72px] items-center gap-3">
            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-sm bg-sand">
              <Img src={lineImage(p, cfg.options)} small alt="" className="h-full w-full object-cover" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-[13px] font-semibold text-ink">{l(p.name)}</div>
              <div className={cn('truncate text-[14px] font-bold tabular-nums', cfg.quote ? 'text-ink-soft' : cfg.regularUnitPrice > cfg.unitPrice ? 'text-brand-600' : 'text-ink')}>
                {cfg.soldOut ? t('soldOut') : cfg.quote ? t('priceDm') : eur(total, lang, cfg.total)}
                {cfg.sizeLabel && <span className="ml-1.5 font-semibold text-muted">· {cfg.sizeLabel}</span>}
              </div>
            </div>
            <button
              type="button"
              onClick={act}
              className={cn(
                'inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-md px-4 text-[13px] font-bold uppercase tracking-[0.05em] transition-colors active:scale-[0.98]',
                ready || cfg.soldOut ? 'bg-ink text-paper' : 'bg-sand-2 text-ink',
              )}
            >
              {(ready || cfg.soldOut) && <Icon className="h-4 w-4" />}
              {label}
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
