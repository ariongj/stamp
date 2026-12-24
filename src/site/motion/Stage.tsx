import { useRef, type ReactNode } from 'react';
import { Link } from 'react-router';
import { ArrowUpRight } from 'lucide-react';
import { motion, useInView, useReducedMotion, useScroll } from 'motion/react';
import { Img, Reveal } from '@/components/ui/misc';
import { Breadcrumbs } from '@/site/components/SectionHeading';
import { useL, useLang } from '@/i18n';
import { money } from '@/lib/format';
import { unitPrice } from '@/lib/pricing';
import { asset } from '@/lib/paths';
import { cn, thumb } from '@/lib/utils';
import { Blast, Burst, Rays, Star } from './Burst';
import { Kinetic } from './Kinetic';
import type { Cast } from './cast';

const EMPTY: Cast = { pieces: [] };

/**
 * Top of every page except the homepage: the same explosion, half as tall, so what the page is about is still on the first
 * screen. Text at the left (phones: at the bottom), the stage at the right with whoever `cast` puts there. Without a cast
 * the `image` fills the stage.
 */
export function PageStage({
  crumbs,
  top,
  eyebrow,
  title,
  count,
  text,
  cast = EMPTY,
  image,
  tall,
  children,
}: {
  crumbs?: { label: string; to?: string }[];
  /** instead of the breadcrumbs */
  top?: ReactNode;
  eyebrow?: ReactNode;
  title: string;
  /** how many pieces, next to the eyebrow */
  count?: string;
  text?: ReactNode;
  cast?: Cast;
  image?: string;
  tall?: boolean;
  children?: ReactNode;
}) {
  const l = useL();
  const lang = useLang();
  const still = !!useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const seen = useInView(ref, { initial: true });
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const { model, front, wearing, pieces } = cast;
  const staged = !!(model || front || pieces.length);
  const key = `${title}${model ?? front ?? ''}`;
  const plain = title.replace(/\*/g, '').trim();
  const word = Math.max(4, ...plain.split(/\s+/).map((w) => w.length));
  return (
    <section ref={ref} className="relative isolate overflow-hidden bg-ink text-white">
      <div className="absolute inset-0 -z-20 max-lg:bottom-auto max-lg:h-[min(56svh,440px)] max-lg:overflow-hidden lg:left-[38%]">
        {staged ? (
          <>
            <Rays still={still} className="opacity-70" />
            {(model || front) && <Star burstKey={key} still={still} />}
            <Burst pieces={pieces} model={model} front={front} burstKey={key} progress={scrollYProgress} still={still} paused={!seen} />
            <Blast burstKey={key} count={14} />
          </>
        ) : (
          image && <Img src={image} eager alt="" className="absolute inset-0 h-full w-full object-cover" />
        )}
      </div>
      <div aria-hidden className={cn('absolute inset-0 -z-10 bg-gradient-to-t from-ink from-4% to-transparent to-66% max-lg:bottom-auto max-lg:h-[min(56svh,440px)] lg:bg-gradient-to-r lg:to-ink/0', staged ? 'lg:from-30% lg:to-62%' : 'lg:from-38% lg:to-80%')} />
      {/* breadcrumbs stay readable over the clothes */}
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-24 bg-gradient-to-b from-ink/90 to-transparent lg:hidden" />
      <div className={cn('container-x relative flex flex-col', tall ? 'lg:min-h-[min(74svh,680px)]' : 'lg:min-h-[min(56svh,520px)]')}>
        {(top || crumbs) && <div className="pt-5 sm:pt-7">{top ?? <Breadcrumbs tone="light" items={crumbs!} />}</div>}
        <div className="mt-auto pb-9 pt-[min(27svh,205px)] sm:pb-12 sm:pt-[250px] lg:max-w-[56%] lg:pt-10">
          {(eyebrow || count) && (
            <div className="inline-flex animate-fade-up items-center gap-2 rounded-full bg-ink/80 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-white/90 max-lg:mb-1 lg:px-0">
              {eyebrow}
              {eyebrow && count && <span aria-hidden className="h-1 w-1 rounded-full bg-brand-500" />}
              {count && <span className="text-brand-400">{count}</span>}
            </div>
          )}
          <h1 className="stage-title display mt-2 leading-[0.92] text-white" data-long={plain.length > 15 || undefined} data-short={plain.length < 4 || undefined} style={{ ['--word' as string]: word }}>
            <Kinetic slam text={title} accentClassName="text-brand-500" />
          </h1>
          {text && <p className="mt-4 max-w-[33rem] animate-fade-up text-[15.5px] font-medium leading-relaxed text-white/80 [animation-delay:.25s] sm:text-[17px]">{text}</p>}
          {children}
        </div>
        {wearing && (
          <Link
            to={`/proizvod/${wearing.slug}`}
            className="group absolute bottom-6 right-6 hidden animate-fade-up items-center gap-3 bg-paper py-2 pl-2 pr-4 text-ink [animation-delay:.6s] hover:bg-brand-500 lg:right-10 lg:flex"
          >
            <span className="h-12 w-10 overflow-hidden bg-sand">
              <Img src={wearing.images[0]} small eager alt="" className="h-full w-full object-cover" />
            </span>
            <span className="text-[13px] font-semibold leading-tight">
              {l(wearing.name)}
              <span className="block text-[13px] font-bold tabular-nums">{money(unitPrice(wearing), lang, { decimals: unitPrice(wearing) % 1 !== 0 })}</span>
            </span>
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:rotate-45" />
          </Link>
        )}
      </div>
    </section>
  );
}

/**
 * Closing band of a page, in the shop's colour: a person climbs out over its upper edge when it scrolls into view.
 * It ends where the footer starts.
 */
export function PopBand({ id, eyebrow, title, text, model, children }: { id?: string; eyebrow?: string; title: string; text?: string; /** cut-out of a person */ model: string; children?: ReactNode }) {
  const still = !!useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, margin: '0px 0px -25% 0px' });
  return (
    <section ref={ref} id={id} className="relative isolate -mb-24 mt-40 scroll-mt-20 max-lg:pt-64 sm:-mb-32 sm:mt-52 sm:max-lg:pt-80">
      <div aria-hidden className="absolute inset-0 -z-20 overflow-hidden bg-brand-600">
        <div className="absolute inset-0 max-lg:bottom-auto max-lg:h-80 lg:left-[50%]">{seen && <Star burstKey="band" still={still} color="var(--color-ink)" />}</div>
      </div>
      {/* the box starts above the band: head and shoulders stick out */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-24 -z-10 h-[22rem] overflow-hidden sm:-top-32 sm:h-[28rem] lg:bottom-0 lg:left-[50%] lg:h-auto">
        <motion.img
          initial={still ? false : { y: '75%', rotate: 6 }}
          animate={seen || still ? { y: '0%', rotate: 0 } : undefined}
          transition={{ type: 'spring', stiffness: 90, damping: 14 }}
          src={asset(model)}
          srcSet={`${asset(thumb(model))} 720w, ${asset(model)} 1200w`}
          sizes="(max-width: 1023px) 260px, 760px"
          alt=""
          loading="lazy"
          draggable={false}
          className="h-full w-full select-none object-contain object-bottom"
        />
      </div>
      <div className="relative bg-brand-600 text-white lg:bg-transparent">
        <div className="container-x flex flex-col justify-center py-12 sm:py-16 lg:min-h-[520px] lg:py-20">
          <Reveal className="lg:max-w-[48%]">
            {eyebrow && <div className="eyebrow text-white!">{eyebrow}</div>}
            <h2 className="display mt-3 text-[52px] text-white sm:text-[80px] xl:text-[96px]">
              <Kinetic text={title} accentClassName="text-ink" />
            </h2>
            {text && <p className="mt-5 max-w-lg text-[16.5px] font-medium leading-relaxed text-white">{text}</p>}
            {children}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
