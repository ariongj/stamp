import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import { motion, useInView, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import type { Product } from '@/lib/types';
import { Img } from '@/components/ui/misc';
import { buttonClass } from '@/components/ui/Button';
import { Kinetic } from '@/site/motion/Kinetic';
import { Rays } from '@/site/motion/Burst';
import { JerseyPreview } from '@/site/components/product/Personaliser';
import { cleanPrintName, cleanPrintNumber } from '@/site/components/product/useConfigurator';
import { defineDict, useDict, useL, useLang } from '@/i18n';
import { money } from '@/lib/format';
import { cn } from '@/lib/utils';

const H = defineDict({
  me: { name: 'Tvoje ime', number: 'Broj', take: 'Uzmi ovaj dres', all: 'Svi dresovi', pick: 'Izaberi dres', hint: 'Upiši svoje ime — vidiš ga odmah na leđima.' },
  sq: { name: 'Emri yt', number: 'Numri', take: 'Merre këtë dres', all: 'Të gjitha dresat', pick: 'Zgjidh dresin', hint: 'Shkruaj emrin tënd — e sheh menjëherë në shpinë.' },
  en: { name: 'Your name', number: 'Number', take: 'Get this jersey', all: 'All jerseys', pick: 'Pick a jersey', hint: 'Type your name — it shows on the back right away.' },
});

const DEMO: [string, string][] = [
  ['KRASNIQI', '10'],
  ['HOXHA', '9'],
  ['GASHI', '7'],
  ['SHALA', '23'],
];

/** Types sample names on the jersey until the shopper takes over. */
function useAutoType(active: boolean) {
  const [state, setState] = useState({ name: DEMO[0][0], number: DEMO[0][1] });
  useEffect(() => {
    if (!active) return;
    let i = 0;
    let n = DEMO[0][0].length;
    let del = true;
    let id = 0;
    const tick = () => {
      if (del) {
        n--;
        if (n <= 0) {
          del = false;
          i = (i + 1) % DEMO.length;
        }
      } else n++;
      const [name, number] = DEMO[i];
      setState({ name: name.slice(0, Math.max(0, n)), number: n > 0 || del ? number : '' });
      const full = !del && n >= name.length;
      if (full) del = true;
      id = window.setTimeout(tick, full ? 2200 : del ? 55 : 120);
    };
    id = window.setTimeout(tick, 2000);
    return () => window.clearTimeout(id);
  }, [active]);
  return state;
}

export function LiveJersey({ jerseys, eyebrow, title, subtitle, allHref }: { jerseys: Product[]; eyebrow: string; title: string; subtitle: string; allHref: string }) {
  const t = useDict(H);
  const l = useL();
  const lang = useLang();
  const still = !!useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const near = useInView(ref, { margin: '0px 0px -20% 0px' });
  const [index, setIndex] = useState(0);
  const [mine, setMine] = useState<{ name: string; number: string } | null>(null);
  const auto = useAutoType(!mine && near && !still);
  const name = mine ? mine.name : auto.name;
  const number = mine ? mine.number : auto.number;
  const p = jerseys[Math.min(index, jerseys.length - 1)];
  const print = p.options.find((o) => o.id === 'print')?.values.find((v) => (v.priceDelta ?? 0) > 0);
  const price = useMemo(() => (p.salePrice ?? p.price) + (print?.priceDelta ?? 0), [p, print]);

  const rx = useSpring(useMotionValue(0), { stiffness: 120, damping: 14 });
  const ry = useSpring(useMotionValue(0), { stiffness: 120, damping: 14 });
  const tilt = (e: React.PointerEvent<HTMLDivElement>) => {
    if (still || e.pointerType !== 'mouse') return;
    const b = e.currentTarget.getBoundingClientRect();
    ry.set(((e.clientX - b.left) / b.width - 0.5) * 26);
    rx.set(-((e.clientY - b.top) / b.height - 0.5) * 18);
  };
  const field = 'display w-full border-0 border-b-[3px] border-white/25 bg-transparent pb-1 text-[44px] leading-none text-white caret-brand-500 outline-none transition-colors placeholder:text-white/30 focus:border-brand-500 sm:text-[64px]';

  return (
    <section ref={ref} className="mb-20 sm:mb-28">
      <div className="relative isolate overflow-hidden bg-ink text-white">
        <Rays still={still} className="-z-10 opacity-40 lg:right-auto lg:w-[146%]" />
        <div className="container-x grid gap-8 py-16 sm:py-24 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-10">
          <div className="relative z-10">
            <div className="eyebrow text-brand-400!">{eyebrow}</div>
            <h2 className="display mt-3 text-[56px] text-white sm:text-[88px] lg:text-[min(8.4vw,120px)]">
              <Kinetic text={title} accentBlock accentClassName="text-brand-500" />
            </h2>
            {subtitle && <p className="mt-4 max-w-md text-[16px] leading-relaxed text-white/75">{subtitle}</p>}
            <div className="mt-8 grid max-w-lg grid-cols-[minmax(0,1fr)_96px] gap-5 sm:grid-cols-[minmax(0,1fr)_120px]">
              <label className="min-w-0">
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/60">{t('name')}</span>
                <input
                  value={mine ? mine.name : ''}
                  placeholder={mine ? '' : auto.name || ' '}
                  maxLength={12}
                  autoComplete="off"
                  spellCheck={false}
                  onFocus={() => setMine((m) => m ?? { name: '', number: '10' })}
                  onChange={(e) => setMine((m) => ({ name: cleanPrintName(e.target.value), number: m?.number ?? '10' }))}
                  className={field}
                />
              </label>
              <label>
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/60">{t('number')}</span>
                <input
                  value={mine ? mine.number : ''}
                  placeholder={mine ? '' : auto.number || ' '}
                  inputMode="numeric"
                  maxLength={2}
                  autoComplete="off"
                  onFocus={() => setMine((m) => m ?? { name: '', number: '' })}
                  onChange={(e) => setMine((m) => ({ name: m?.name ?? '', number: cleanPrintNumber(e.target.value) }))}
                  className={cn(field, 'tabular-nums')}
                />
              </label>
            </div>
            <p className="mt-3 text-[13px] text-white/60">{t('hint')}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to={`/proizvod/${p.slug}`}
                state={mine && (mine.name || mine.number) ? { print: mine } : undefined}
                className={buttonClass({ variant: 'light', size: 'lg', shape: 'rounded', className: 'h-14 rounded-none! px-8 text-[15px] uppercase tracking-[0.06em] max-sm:w-full' })}
              >
                {t('take')} · {money(price, lang, { decimals: price % 1 !== 0 })} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to={allHref} className={buttonClass({ variant: 'outlineLight', size: 'lg', shape: 'rounded', className: 'h-14 rounded-none! px-8 text-[15px] uppercase tracking-[0.06em] max-sm:w-full' })}>
                {t('all')}
              </Link>
            </div>
          </div>

          <div className="relative max-lg:order-first" onPointerMove={tilt} onPointerLeave={() => (rx.set(0), ry.set(0))} style={{ perspective: 1100 }}>
            <motion.div style={still ? undefined : { rotateX: rx, rotateY: ry }} className="mx-auto w-full max-w-[600px] [transform-style:preserve-3d]">
              <motion.div key={p.id} initial={still ? false : { scale: 0.55, rotate: -14, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 150, damping: 13 }}>
                <JerseyPreview product={p} name={name} number={number} cut className="aspect-[4/5] w-full" />
              </motion.div>
            </motion.div>
            {jerseys.length > 1 && (
              <div className="relative z-10 mt-2 flex justify-center gap-2" role="group" aria-label={t('pick')}>
                {jerseys.map((j, i) => (
                  <button
                    key={j.id}
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-pressed={i === index}
                    aria-label={l(j.name)}
                    className={cn('h-[75px] w-[60px] overflow-hidden bg-sand transition sm:h-[85px] sm:w-[68px]', i === index ? 'ring-2 ring-brand-500 ring-offset-2 ring-offset-ink' : 'opacity-60 hover:opacity-100')}
                  >
                    <Img src={j.images[0]} small alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
