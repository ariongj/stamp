import { Fragment, useCallback, useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import type { Cta, HeroSlide } from '@/lib/types';
import { buttonClass, type ButtonVariant } from '@/components/ui/Button';
import { InstagramIcon, WhatsAppIcon } from '@/components/brand/Social';
import { defineDict, useDict, useL } from '@/i18n';
import { site } from '@/i18n/site';
import { common } from '@/i18n/common';
import { cn } from '@/lib/utils';

const DURATION = 7000;

const H = defineDict({
  me: { pause: 'Pauziraj slajdove', play: 'Pokreni slajdove' },
  sq: { pause: 'Ndalo sllajdet', play: 'Nis sllajdet' },
  en: { pause: 'Pause slides', play: 'Play slides' },
});

/**
 * The shop's look is dark and gritty: the hero is an ink band with the live headline on the left and the campaign
 * picture (crew, bestsellers flat-lay — crops without their baked-in text) filling the right half. On phones the
 * picture sits on top and the type below it.
 */
/** "*word*" → brand colour (the 500 shade: readable on ink whatever the client's colour is). */
function Headline({ text }: { text: string }) {
  const parts = text.split(/(\*[^*]+\*)/g).filter(Boolean);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith('*') && p.endsWith('*') ? (
          <em key={i} className="not-italic text-brand-500">
            {p.slice(1, -1)}
          </em>
        ) : (
          <Fragment key={i}>{p}</Fragment>
        ),
      )}
    </>
  );
}

const EXTERNAL = /^(?:https?:|mailto:|tel:)/i;

/** Hero button: router link for in-app paths, new tab for Instagram / WhatsApp / external URLs. */
function CtaButton({ cta, variant, children }: { cta: Cta; variant: ButtonVariant; children: ReactNode }) {
  const href = cta.href.trim() || '/proizvodi';
  const cls = buttonClass({ variant, size: 'lg', shape: 'rounded', className: 'rounded-none! h-14 px-8 text-[15px] uppercase tracking-[0.06em] max-sm:flex-1' });
  const icon = /ig\.me|instagram/i.test(href) ? <InstagramIcon className="h-[18px] w-[18px]" /> : /wa\.me|whatsapp/i.test(href) ? <WhatsAppIcon className="h-[18px] w-[18px]" /> : null;
  return EXTERNAL.test(href) ? (
    <a href={href} target="_blank" rel="noreferrer" className={cls}>
      {icon}
      {children}
    </a>
  ) : (
    <Link to={href} className={cls}>
      {children}
    </Link>
  );
}

export function HeroSection({ slides, autoplay }: { slides: HeroSlide[]; autoplay: boolean }) {
  const l = useL();
  const t = useDict(site);
  const tc = useDict(common);
  const h = useDict(H);
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [hover, setHover] = useState(false);
  const [stopped, setStopped] = useState(false);
  const count = slides.length;
  const go = useCallback((n: number) => setI(((n % count) + count) % count), [count]);
  // Reduced motion → no autoplay (the shopper moves with the arrows)
  const playing = autoplay && !reduce && !stopped && count > 1;

  useEffect(() => {
    if (i >= count) setI(0);
  }, [count, i]);

  if (!count) return null;
  const s = slides[Math.min(i, count - 1)];
  const ctrl = 'text-white hover:bg-white hover:text-ink';
  const fade = reduce ? { duration: 0 } : undefined;

  return (
    <section className="relative isolate overflow-hidden bg-ink text-white" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} aria-roledescription="carousel">
      {/* Picture: right half on desktop, top square on phones */}
      <div className="relative aspect-[4/3.4] w-full overflow-hidden sm:aspect-[16/10] lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-[52%]" aria-hidden>
        {slides.map((sl, k) => (
          <div key={sl.id} className={cn('absolute inset-0 transition-opacity duration-[1100ms] ease-out motion-reduce:transition-none', k === i ? 'opacity-100' : 'opacity-0')}>
            {sl.image && (
              <img
                src={sl.image}
                alt=""
                loading={k === 0 ? 'eager' : 'lazy'}
                onError={(e) => (e.currentTarget.style.visibility = 'hidden')}
                className="h-full w-full object-cover object-[50%_30%]"
                style={k === i && !reduce ? { animation: 'kenburns 9s cubic-bezier(.16,1,.3,1) both' } : undefined}
              />
            )}
          </div>
        ))}
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/10 to-transparent lg:bg-gradient-to-r lg:from-ink lg:via-ink/0 lg:via-25% lg:to-transparent" />
      </div>

      <div className="container-x relative -mt-20 pb-28 sm:-mt-28 lg:mt-0 lg:flex lg:min-h-[min(calc(100vh-104px),760px)] lg:items-center lg:pb-24 lg:pt-14">
        <AnimatePresence mode="wait">
          <motion.div key={s.id} initial="hidden" animate="show" exit="exit" className="relative max-w-[620px] lg:max-w-[46%]" aria-live={playing ? 'off' : 'polite'}>
            <motion.div
              variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0, transition: fade ?? { duration: 0.45 } }, exit: { opacity: 0, transition: fade ?? { duration: 0.15 } } }}
              className="mb-5 inline-flex items-center gap-2 text-[11.5px] font-bold uppercase tracking-[0.22em] text-white/70"
            >
              <span className="h-2 w-2 rounded-full bg-brand-500" />
              {l(s.eyebrow)}
            </motion.div>
            <motion.h1
              variants={{ hidden: { opacity: 0, y: 30 }, show: { opacity: 1, y: 0, transition: fade ?? { duration: 0.8, delay: 0.08, ease: [0.16, 1, 0.3, 1] } }, exit: { opacity: 0, y: -10, transition: fade ?? { duration: 0.18 } } }}
              className="display text-[clamp(3.5rem,min(8.4vw,12vh),7.75rem)] leading-[0.96] text-white"
            >
              <Headline text={l(s.title)} />
            </motion.h1>
            <motion.p
              variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: fade ?? { duration: 0.7, delay: 0.2 } }, exit: { opacity: 0, transition: fade ?? { duration: 0.15 } } }}
              className="mt-6 max-w-[30rem] text-[17px] font-medium leading-relaxed text-white/75 sm:text-[20px]"
            >
              {l(s.subtitle)}
            </motion.p>
            <motion.div
              variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0, transition: fade ?? { duration: 0.6, delay: 0.3 } }, exit: { opacity: 0, transition: fade ?? { duration: 0.15 } } }}
              className="mt-8 flex flex-wrap gap-3"
            >
              {s.primary.href.trim() && l(s.primary.label) && (
                <CtaButton cta={s.primary} variant="light">
                  {l(s.primary.label)}
                  <ArrowRight className="h-4 w-4" />
                </CtaButton>
              )}
              {s.secondary.href.trim() && l(s.secondary.label) && (
                <CtaButton cta={s.secondary} variant="outlineLight">
                  {l(s.secondary.label)}
                </CtaButton>
              )}
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Controls: one dark pill (readable on any picture), left of the floating DM button at every screen size */}
      {count > 1 && (
        <div className="pointer-events-none absolute bottom-3 w-full sm:bottom-5">
          <div className="container-x flex justify-end">
            <div className="pointer-events-auto mr-14 flex items-center gap-2 rounded-full bg-ink/75 py-1 pl-3.5 pr-1 ring-1 ring-white/10 backdrop-blur-sm sm:mr-24 sm:gap-4 sm:pl-5 2xl:mr-0">
              <span className="font-display text-sm font-extrabold tabular-nums text-white/70 [font-stretch:75%] max-sm:hidden">
                <span className="text-white">{String(i + 1).padStart(2, '0')}</span> / {String(count).padStart(2, '0')}
              </span>
              <div className="flex gap-1.5">
                {slides.map((sl, k) => (
                  <button
                    key={sl.id}
                    onClick={() => go(k)}
                    className="relative h-[3px] w-7 overflow-hidden bg-white/30 sm:w-12"
                    aria-label={tc('slideN', { n: k + 1 })}
                    aria-current={k === i}
                  >
                    <span
                      className={cn('absolute inset-y-0 left-0 bg-white', k < i || (k === i && !playing) ? 'w-full' : 'w-0')}
                      style={k === i && playing ? { animation: `heroprogress ${DURATION}ms linear forwards`, animationPlayState: hover ? 'paused' : 'running' } : undefined}
                      onAnimationEnd={k === i && playing ? () => go(i + 1) : undefined}
                    />
                  </button>
                ))}
              </div>
              <div className="flex gap-1">
                {autoplay && !reduce && (
                  <button onClick={() => setStopped((v) => !v)} className={cn('grid h-10 w-10 place-items-center rounded-full transition', ctrl)} aria-label={stopped ? h('play') : h('pause')} aria-pressed={stopped}>
                    {stopped ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                  </button>
                )}
                <button onClick={() => go(i - 1)} className={cn('grid h-10 w-10 place-items-center rounded-full transition max-sm:hidden', ctrl)} aria-label={tc('prev')}>
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button onClick={() => go(i + 1)} className={cn('grid h-10 w-10 place-items-center rounded-full transition max-sm:hidden', ctrl)} aria-label={tc('next')}>
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <Link to="/proizvodi" className="sr-only">
        {t('allProducts')}
      </Link>
    </section>
  );
}
