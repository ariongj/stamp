import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { AnimatePresence, motion, useInView, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import type { Cta, HeroSlide } from '@/lib/types';
import { buttonClass, type ButtonVariant } from '@/components/ui/Button';
import { InstagramIcon, WhatsAppIcon } from '@/components/brand/Social';
import { Blast, Burst, preloadBurst, Rays, Star } from '@/site/motion/Burst';
import { Kinetic } from '@/site/motion/Kinetic';
import { defineDict, useDict, useL } from '@/i18n';
import { site } from '@/i18n/site';
import { common } from '@/i18n/common';
import { asset } from '@/lib/paths';
import { cn } from '@/lib/utils';

const DURATION = 8000;

const H = defineDict({
  me: { pause: 'Pauziraj slajdove', play: 'Pokreni slajdove' },
  sq: { pause: 'Ndalo sllajdet', play: 'Nis sllajdet' },
  en: { pause: 'Pause slides', play: 'Play slides' },
});

const EXTERNAL = /^(?:https?:|mailto:|tel:)/i;

/** Hero button: router link for in-app paths, new tab for Instagram / WhatsApp / external URLs. */
function CtaButton({ cta, variant, children }: { cta: Cta; variant: ButtonVariant; children: ReactNode }) {
  const href = cta.href.trim() || '/proizvodi';
  const cls = buttonClass({ variant, size: 'lg', shape: 'rounded', className: 'rounded-none! h-14 px-8 text-[15px] uppercase tracking-[0.06em] max-sm:px-6 group bg-clip-padding' });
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

/**
 * The explosion: the headline crashes into the middle, the clothes burst out from behind it, and scrolling makes them fly
 * past the camera. Every slide change is a new explosion. A slide without cut-outs shows its photo across the full width.
 */
export function HeroSection({ slides, autoplay }: { slides: HeroSlide[]; autoplay: boolean }) {
  const l = useL();
  const t = useDict(site);
  const tc = useDict(common);
  const h = useDict(H);
  const reduce = !!useReducedMotion();
  const [i, setI] = useState(0);
  const [hover, setHover] = useState(false);
  const [stopped, setStopped] = useState(false);
  const count = slides.length;
  const go = useCallback((n: number) => setI(((n % count) + count) % count), [count]);
  // Reduced motion → no autoplay (the shopper moves with the arrows)
  const playing = autoplay && !reduce && !stopped && count > 1;

  const track = useRef<HTMLElement>(null);
  // Scrolled away → no slide changes, nothing floats
  const seen = useInView(track, { initial: true });
  const { scrollYProgress } = useScroll({ target: track, offset: ['start start', 'end end'] });
  const textScale = useTransform(scrollYProgress, (p) => 1 + p * 0.2);
  const textOpacity = useTransform(scrollYProgress, (p) => Math.min(1, Math.max(0, 1 - (p - 0.45) / 0.45)));
  const photoScale = useTransform(scrollYProgress, (p) => 1 + p * 0.18);

  useEffect(() => {
    if (i >= count) setI(0);
  }, [count, i]);

  // The next explosion should not wait for its pictures: fetched once this one is on screen and the page has loaded
  useEffect(() => {
    if (count < 2) return;
    const next = slides[(i + 1) % count];
    const load = () => {
      id = window.setTimeout(() => {
        if (next.model || next.pieces?.length) preloadBurst(next.pieces ?? [], next.model);
        else if (next.image) new Image().src = asset(next.image);
      }, 1500);
    };
    let id = 0;
    if (document.readyState === 'complete') load();
    else window.addEventListener('load', load, { once: true });
    return () => {
      window.removeEventListener('load', load);
      window.clearTimeout(id);
    };
  }, [slides, i, count]);

  if (!count) return null;
  const s = slides[Math.min(i, count - 1)];
  const pieces = (s.pieces ?? []).filter(Boolean);
  // A person in front: headline left, explosion right (phones: person on top, headline below)
  const model = s.model || undefined;
  const ctrl = 'text-white hover:bg-white hover:text-ink';

  return (
    <section ref={track} className={cn('relative bg-ink text-white', !reduce && 'h-[calc(150svh)]')} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} aria-roledescription="carousel">
      <div className="sticky top-[60px] isolate flex h-[calc(100svh-96px)] max-h-[980px] min-h-[540px] flex-col items-center justify-center overflow-hidden lg:top-[68px] lg:h-[calc(100svh-104px)]">
        {pieces.length > 0 || model ? (
          <>
            <Rays still={reduce} className={cn('-z-20 opacity-70', model && 'max-lg:bottom-[34%] lg:left-[24%] lg:-right-[8%]')} />
            {model && <Star burstKey={s.id} still={reduce} className="-z-20 max-lg:bottom-[34%] lg:left-[38%] lg:-right-[2%]" />}
            <Burst pieces={pieces} model={model} burstKey={s.id} progress={scrollYProgress} still={reduce} paused={!seen} className={cn('-z-10', model && 'max-lg:bottom-[34%] lg:left-[38%] lg:-right-[2%]')} />
            {model && <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-ink from-[34%] via-ink/80 via-[48%] to-transparent to-[70%] lg:bg-gradient-to-r lg:from-ink lg:from-[20%] lg:via-ink/75 lg:via-[40%] lg:to-[58%]" />}
          </>
        ) : (
          <AnimatePresence initial={false}>
            <motion.div
              key={s.id}
              className="absolute inset-0 -z-10"
              initial={reduce ? { opacity: 0 } : { clipPath: 'circle(0% at 50% 50%)' }}
              animate={reduce ? { opacity: 1 } : { clipPath: 'circle(75% at 50% 50%)' }}
              exit={{ opacity: 0.999, transition: { duration: 0.9 } }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              aria-hidden
            >
              <motion.img src={asset(s.image)} alt="" style={reduce ? undefined : { scale: photoScale }} className="h-full w-full object-cover object-[50%_30%]" />
              <div className="absolute inset-0 bg-ink/50" />
            </motion.div>
          </AnimatePresence>
        )}
        <Blast burstKey={s.id} />

        <motion.div key={s.id} style={reduce ? undefined : { scale: model ? 1 : textScale, opacity: textOpacity }} className={cn('relative flex w-full flex-col', model ? 'container-x items-start max-lg:mt-auto max-lg:pb-24 lg:pb-16' : 'hero-core items-center px-4 pb-10 text-center')} aria-live={playing ? 'off' : 'polite'}>
          <p className="inline-flex animate-fade-up items-center gap-2 rounded-full bg-ink/80 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-white/90">
            <span className="h-2 w-2 rounded-full bg-brand-500" />
            {l(s.eyebrow)}
          </p>
          <h1 className={cn('display mt-4 leading-[0.94] text-white', model ? 'text-[min(16vw,9.5svh)] sm:text-[min(13vw,11svh)] lg:max-w-[min(46vw,calc(5vw+628px))] lg:text-[clamp(3.75rem,min(9.5vw,14svh),10rem)]' : 'text-[min(17vw,11.5svh)] sm:text-[clamp(3.5rem,min(11.6vw,20svh),12.5rem)]')}>
            <Kinetic slam text={l(s.title)} accentBlock accentClassName="text-brand-500" />
          </h1>
          <p className="mt-4 max-w-[30rem] animate-fade-up text-[16px] font-medium leading-relaxed text-white/85 [animation-delay:.35s] sm:mt-5 sm:text-[19px]">{l(s.subtitle)}</p>
          <div className={cn('mt-6 flex animate-fade-up flex-wrap gap-3 [animation-delay:.45s] sm:mt-7', !model && 'justify-center')}>
            {s.primary.href.trim() && l(s.primary.label) && (
              <CtaButton cta={s.primary} variant="light">
                {l(s.primary.label)}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </CtaButton>
            )}
            {s.secondary.href.trim() && l(s.secondary.label) && (
              <CtaButton cta={s.secondary} variant="outlineLight">
                {l(s.secondary.label)}
              </CtaButton>
            )}
          </div>
        </motion.div>

        {/* Controls: one dark pill (readable on any picture), left of the floating DM button at every screen size */}
        {count > 1 && (
          <div className="pointer-events-none absolute bottom-3 w-full sm:bottom-5">
            <div className="container-x flex justify-end">
              <div className="pointer-events-auto mr-14 flex items-center gap-2 rounded-full bg-ink/85 py-1 pl-3.5 pr-1 ring-1 ring-white/10 sm:mr-24 sm:gap-4 sm:pl-5 2xl:mr-0">
                <span className="font-display text-sm font-extrabold tabular-nums text-white/70 [font-stretch:75%] max-sm:hidden">
                  <span className="text-white">{String(i + 1).padStart(2, '0')}</span> / {String(count).padStart(2, '0')}
                </span>
                <div className="flex gap-1.5">
                  {slides.map((sl, k) => (
                    <button
                      key={sl.id}
                      onClick={() => go(k)}
                      className="relative h-[3px] w-3.5 overflow-hidden bg-white/30 sm:w-7 md:w-12"
                      aria-label={tc('slideN', { n: k + 1 })}
                      aria-current={k === i}
                    >
                      <span
                        className={cn('absolute inset-0 origin-left bg-white', !(k < i || (k === i && !playing)) && '[transform:scaleX(0)]')}
                        style={k === i && playing ? { animation: `heroprogress ${DURATION}ms linear forwards`, animationPlayState: hover || !seen ? 'paused' : 'running' } : undefined}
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
      </div>

      <Link to="/proizvodi" className="sr-only">
        {t('allProducts')}
      </Link>
    </section>
  );
}
