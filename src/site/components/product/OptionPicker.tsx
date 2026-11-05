import { useEffect, useState } from 'react';
import { motion, useAnimationControls, useReducedMotion } from 'motion/react';
import { AlertCircle, Check, Ruler } from 'lucide-react';
import { useDict, useL } from '@/i18n';
import { cn } from '@/lib/utils';
import { PD } from './dict';
import type { Configurator } from './useConfigurator';

/** S–XXL chips — required before add to cart / DM; shakes when the shopper skips it. */
export function SizePicker({ cfg, onGuide, id = 'size-picker' }: { cfg: Configurator; onGuide: () => void; id?: string }) {
  const t = useDict(PD);
  const l = useL();
  const o = cfg.sizeOption;
  const controls = useAnimationControls();
  const reduce = useReducedMotion();
  const [nagged, setNagged] = useState(false);

  useEffect(() => {
    if (!cfg.sizeNag) return;
    setNagged(true);
    if (!reduce) void controls.start({ x: [0, -9, 9, -7, 7, -3, 3, 0], transition: { duration: 0.5 } });
  }, [cfg.sizeNag, controls, reduce]);

  if (!o) return null;
  const error = nagged && !cfg.size;

  return (
    <fieldset id={id} className="scroll-mt-28">
      <legend className="mb-3 flex w-full items-baseline justify-between gap-3">
        <span className="text-[12px] font-bold uppercase tracking-[0.16em] text-ink">
          {t('size')}
          {cfg.sizeLabel && <span className="ml-2 text-muted">{cfg.sizeLabel}</span>}
        </span>
        <button type="button" onClick={onGuide} className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-ink-soft underline decoration-ink/25 underline-offset-[3px] transition-colors hover:text-ink hover:decoration-ink">
          <Ruler className="h-3.5 w-3.5" /> {t('sizeGuide')}
        </button>
      </legend>
      <motion.div animate={controls} className="grid grid-cols-[repeat(auto-fill,minmax(58px,1fr))] gap-2">
        {o.values.map((v) => {
          const on = v.id === cfg.size;
          return (
            <button
              key={v.id}
              type="button"
              onClick={() => cfg.setOption(o.id, v.id)}
              aria-pressed={on}
              className={cn(
                'h-12 rounded-md border text-[14px] font-bold tabular-nums transition-[background,color,border] duration-150',
                on ? 'border-ink bg-ink text-paper' : error ? 'border-brand-600/60 bg-white text-ink hover:border-ink' : 'border-line bg-white text-ink hover:border-ink',
              )}
            >
              {l(v.label)}
            </button>
          );
        })}
      </motion.div>
      {error && (
        <p role="alert" className="mt-2 flex items-center gap-1.5 text-[12.5px] font-semibold text-brand-600">
          <AlertCircle className="h-3.5 w-3.5" /> {t('sizeError')}
        </p>
      )}
    </fieldset>
  );
}

/** Colour swatches (e.g. Luffy black / white). */
export function ColorPicker({ cfg }: { cfg: Configurator }) {
  const t = useDict(PD);
  const l = useL();
  const o = cfg.colorOption;
  if (!o) return null;
  const selected = o.values.find((v) => v.id === cfg.options[o.id]);
  return (
    <fieldset>
      <legend className="mb-3 text-[12px] font-bold uppercase tracking-[0.16em] text-ink">
        {t('color')}
        {selected && <span className="ml-2 text-muted">{l(selected.label)}</span>}
      </legend>
      <div className="flex flex-wrap gap-2.5">
        {o.values.map((v) => {
          const on = v.id === cfg.options[o.id];
          return (
            <button
              key={v.id}
              type="button"
              onClick={() => cfg.setOption(o.id, v.id)}
              title={l(v.label)}
              aria-label={l(v.label)}
              aria-pressed={on}
              className={cn('relative grid h-11 w-11 place-items-center rounded-md ring-offset-2 ring-offset-paper transition-all', on ? 'ring-2 ring-ink' : 'ring-1 ring-ink/15 hover:ring-ink/45')}
              style={{ background: v.swatch }}
            >
              <Check className={cn('h-4 w-4 transition-all', on ? 'scale-100 opacity-100' : 'scale-50 opacity-0', isLight(v.swatch) ? 'text-ink' : 'text-white')} strokeWidth={3} />
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

/** Rough luminance check so the tick on a swatch stays visible. */
function isLight(color?: string) {
  if (!color || !color.startsWith('#') || (color.length !== 7 && color.length !== 4)) return false;
  const hex = color.length === 4 ? color.replace(/^#(.)(.)(.)$/, '#$1$1$2$2$3$3') : color;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b > 170;
}
