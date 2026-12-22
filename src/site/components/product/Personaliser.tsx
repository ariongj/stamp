import { useId, useMemo } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Shirt } from 'lucide-react';
import type { Product } from '@/lib/types';
import { Img } from '@/components/ui/misc';
import { useDict, useLang } from '@/i18n';
import { money } from '@/lib/format';
import { asset } from '@/lib/paths';
import { cn } from '@/lib/utils';
import { PD } from './dict';
import { layoutPrint, normalizePrint } from './print';
import type { Configurator } from './useConfigurator';

const PRESETS: [string, string][] = [
  ['KRASNIQI', '10'],
  ['BERISHA', '7'],
  ['HOXHA', '9'],
];

const PRINT_STYLE = { fontFamily: "'Archivo Variable', 'Arial Narrow', sans-serif", fontWeight: 800, fontStretch: '70%', fontVariationSettings: "'wdth' 70" } as const;
/** Folds of the cloth as a light map — multiplied into the print, so it sits on the fabric instead of floating. */
const SHADE = '/images/misc/jersey-shade.webp';

function PrintTexts({ layout, stroke }: { layout: ReturnType<typeof layoutPrint>; stroke?: number }) {
  return (
    <g fill="#fff" stroke={stroke ? '#fff' : undefined} strokeWidth={stroke} strokeLinejoin="round" textAnchor="middle" style={PRINT_STYLE}>
      {[layout.name, layout.number].map(
        (p, i) =>
          p && (
            <text key={i} x={p.x + p.spacing / 2} y={p.y} fontSize={p.size} letterSpacing={p.spacing} strokeWidth={stroke ? (i ? stroke : stroke * 0.55) : undefined}>
              {p.text}
            </text>
          ),
      )}
    </g>
  );
}

/**
 * The jersey's own back photo with the shopper's name & number printed on it, live while they type.
 * Falls back to the product photo for jerseys without a blank-back picture.
 */
export function JerseyPreview({ product, name, number, className, label, frame = 'square', cut }: { product: Product; name: string; number: string; className?: string; label?: string; frame?: 'square' | 'portrait'; /** transparent garment without its ground, when there is one */ cut?: boolean }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const back = product.printBack;
  const print = useMemo(() => normalizePrint({ name, number }), [name, number]);
  const layout = useMemo(() => layoutPrint(print), [print]);
  const has = !!(layout.name || layout.number);
  return (
    <div className={cn('relative overflow-hidden', cut && back?.cut ? 'drop-shadow-[0_40px_50px_rgb(0_0_0/.55)]' : 'bg-sand', className)}>
      {back ? (
        <svg
          viewBox="0 0 1000 1250"
          preserveAspectRatio={frame === 'portrait' ? 'xMidYMid slice' : 'xMidYMid meet'}
          className="absolute inset-0 h-full w-full"
          role="img"
          aria-label={[print.name, print.number].filter(Boolean).join(' ') || undefined}
        >
          <image href={asset((cut && back.cut) || back.image)} width="1000" height="1250" />
          {has && (
            <>
              <defs>
                <mask id={`${id}a`} maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1250">
                  <PrintTexts layout={layout} />
                </mask>
                {back.line && (
                  <mask id={`${id}b`} maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1250">
                    <PrintTexts layout={layout} stroke={12} />
                  </mask>
                )}
              </defs>
              {[...(back.line ? [{ color: back.line, mask: 'b' }] : []), { color: back.ink, mask: 'a' }].map((m) => (
                <g key={m.mask} mask={`url(#${id}${m.mask})`}>
                  <g style={{ isolation: 'isolate' }}>
                    <rect width="1000" height="1250" fill={m.color} />
                    <image href={asset(SHADE)} width="1000" height="1250" style={{ mixBlendMode: 'multiply' }} />
                  </g>
                </g>
              ))}
            </>
          )}
        </svg>
      ) : (
        product.images[0] && <Img src={product.images[0]} alt="" className="absolute inset-0 h-full w-full object-cover" />
      )}
      {label && <span className="absolute left-3 top-3 max-w-[calc(100%-24px)] truncate rounded-sm bg-ink px-2 py-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-paper">{label}</span>}
    </div>
  );
}

/** "Shto emër & numër (+5 €)" — jerseys with the `print` option. */
export function Personaliser({ cfg, onEdit }: { cfg: Configurator; onEdit?: () => void }) {
  const t = useDict(PD);
  const lang = useLang();
  const p = cfg.product;
  const pr = cfg.print;
  if (!pr.available) return null;
  const delta = pr.delta > 0 ? `+${money(pr.delta, lang, { decimals: pr.delta % 1 !== 0 })}` : '';

  return (
    <div className={cn('overflow-hidden rounded-md border transition-colors', pr.on ? 'border-ink bg-white' : 'border-line bg-white/60 hover:border-ink/40')}>
      <button
        type="button"
        onClick={() => {
          pr.setOn(!pr.on);
          onEdit?.();
        }}
        aria-pressed={pr.on}
        className="flex w-full items-center gap-3 px-4 py-3.5 text-left"
      >
        <span className={cn('grid h-5 w-5 shrink-0 place-items-center rounded-[4px] border transition-colors', pr.on ? 'border-ink bg-ink text-paper' : 'border-ink/30 bg-white')}>
          <Check className={cn('h-3.5 w-3.5 transition-transform', pr.on ? 'scale-100' : 'scale-0')} strokeWidth={3} />
        </span>
        <Shirt className="h-[18px] w-[18px] shrink-0 text-ink-soft" />
        <span className="min-w-0 flex-1 text-[14px] font-semibold text-ink">
          {t('printToggle')} {delta && <span className="font-bold text-brand-600">({delta})</span>}
        </span>
      </button>

      <AnimatePresence initial={false}>
        {pr.on && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }} className="overflow-hidden">
            <div className="flex gap-4 border-t border-line px-4 pb-4 pt-4">
              <div className="min-w-0 flex-1 space-y-3">
                <div className="grid grid-cols-[minmax(0,1fr)_76px] gap-2.5">
                  <label className="block min-w-0">
                    <span className="mb-1 block text-[11px] font-bold uppercase tracking-[0.14em] text-muted">{t('printName')}</span>
                    <input
                      value={pr.name}
                      onChange={(e) => {
                        pr.setName(e.target.value);
                        onEdit?.();
                      }}
                      onFocus={onEdit}
                      maxLength={12}
                      autoComplete="off"
                      spellCheck={false}
                      placeholder={t('printNamePh')}
                      aria-invalid={(pr.empty && pr.nag > 0) || undefined}
                      className="h-11 w-full rounded-md border border-line bg-white px-3 font-display text-[18px] font-extrabold uppercase tracking-[0.08em] text-ink outline-none transition [font-stretch:75%] placeholder:font-sans placeholder:text-[13px] placeholder:font-medium placeholder:normal-case placeholder:tracking-normal placeholder:text-muted/70 focus:border-ink aria-[invalid=true]:border-brand-600"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-[11px] font-bold uppercase tracking-[0.14em] text-muted">{t('printNumber')}</span>
                    <input
                      value={pr.number}
                      onChange={(e) => {
                        pr.setNumber(e.target.value);
                        onEdit?.();
                      }}
                      onFocus={onEdit}
                      inputMode="numeric"
                      maxLength={2}
                      autoComplete="off"
                      placeholder="10"
                      aria-invalid={(pr.empty && pr.nag > 0) || undefined}
                      className="h-11 w-full rounded-md border border-line bg-white px-3 text-center font-display text-[20px] font-extrabold tabular-nums text-ink outline-none transition [font-stretch:75%] placeholder:text-muted/50 focus:border-ink aria-[invalid=true]:border-brand-600"
                    />
                  </label>
                </div>
                <p className={cn('text-[11.5px]', pr.empty && pr.nag > 0 ? 'font-semibold text-brand-600' : 'text-muted')} role={pr.empty && pr.nag > 0 ? 'alert' : undefined}>
                  {pr.empty && pr.nag > 0 ? t('printError') : t('printHint')}
                </p>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-0.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted">{t('printPresets')}</span>
                  {PRESETS.map(([n, num]) => {
                    const on = pr.name === n && pr.number === num;
                    return (
                      <button
                        key={n}
                        type="button"
                        onClick={() => {
                          pr.setName(n);
                          pr.setNumber(num);
                          onEdit?.();
                        }}
                        className={cn(
                          'rounded-sm border px-2 py-1 font-display text-[12px] font-extrabold uppercase tracking-[0.06em] transition-colors [font-stretch:75%]',
                          on ? 'border-ink bg-ink text-paper' : 'border-line bg-paper text-ink-soft hover:border-ink/40 hover:text-ink',
                        )}
                      >
                        {n} {num}
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] leading-snug text-muted">
                  {t('printDemo')}
                  {cfg.quote && <span className="block">{t('printDmNote')}</span>}
                </p>
              </div>
              {/* phones: the gallery is above the fold, so the live preview sits right here */}
              <JerseyPreview product={p} name={pr.name} number={pr.number} frame="portrait" className="aspect-[4/5] w-[104px] shrink-0 self-start rounded-sm lg:hidden" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
