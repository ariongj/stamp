import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowRight, Plus } from 'lucide-react';
import type { Product, Project } from '@/lib/types';
import { Img } from '@/components/ui/misc';
import { Kinetic } from '@/site/motion/Kinetic';
import { Price } from '@/site/components/Price';
import { useActiveProducts } from '@/store/hooks';
import { useL } from '@/i18n';
import { cn } from '@/lib/utils';

/** Where each photo stands on the 12-column stage (repeats after five). */
const PLACE = [
  'lg:col-span-7 aspect-[4/5] lg:aspect-[7/8]',
  'lg:col-span-5 aspect-[4/5] lg:mt-40',
  'lg:col-span-5 aspect-[4/5]',
  'lg:col-span-7 aspect-[4/5] lg:aspect-[5/4] lg:mt-28',
  'lg:col-span-12 aspect-[4/5] lg:aspect-[21/9]',
];

function Dot({ x, y, product, open, onOpen }: { x: number; y: number; product: Product; open: boolean; onOpen: (on: boolean) => void }) {
  const l = useL();
  const right = x > 55;
  const top = y > 62;
  return (
    <div className="absolute" style={{ left: `${x}%`, top: `${y}%` }}>
      <button
        type="button"
        onClick={() => onOpen(!open)}
        aria-expanded={open}
        aria-label={l(product.name)}
        className="relative -ml-5 -mt-5 grid h-10 w-10 place-items-center rounded-full bg-white text-ink shadow-lg transition-transform hover:scale-110"
      >
        <span className="absolute inset-0 animate-ping rounded-full bg-white/60 [animation-duration:2.2s] motion-reduce:hidden" />
        <Plus className={cn('relative h-5 w-5 transition-transform duration-300', open && 'rotate-45')} />
      </button>
      {open && (
        <Link
          to={`/proizvod/${product.slug}`}
          className={cn('absolute z-10 flex w-[250px] animate-pop items-center gap-3 bg-white p-2 pr-3 text-ink shadow-2xl', right ? 'right-0' : '-left-5', top ? 'bottom-9' : 'top-7')}
        >
          <Img src={product.images[0]} small alt="" className="h-[72px] w-[58px] shrink-0 bg-sand object-cover" />
          <span className="min-w-0 flex-1">
            <span className="line-clamp-2 text-[13.5px] font-semibold leading-snug">{l(product.name)}</span>
            <Price product={product} size="sm" />
          </span>
          <ArrowRight className="h-4 w-4 shrink-0" />
        </Link>
      )}
    </div>
  );
}

function Look({ look, place, products }: { look: Project; place: string; products: Product[] }) {
  const l = useL();
  const still = !!useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, (p) => `${(p - 0.5) * 11}%`);
  const clip = useTransform(scrollYProgress, (p) => {
    const v = Math.max(0, 1 - p / 0.28);
    return `inset(${v * 16}% ${v * 22}% ${v * 16}% ${v * 22}%)`;
  });
  useEffect(() => {
    if (open === null) return;
    const close = (e: PointerEvent | KeyboardEvent) => {
      if ('key' in e ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)) setOpen(null);
    };
    window.addEventListener('pointerdown', close);
    window.addEventListener('keydown', close);
    return () => {
      window.removeEventListener('pointerdown', close);
      window.removeEventListener('keydown', close);
    };
  }, [open]);
  const spots = (look.hotspots ?? []).map((s) => ({ ...s, product: products.find((p) => p.id === s.productId) })).filter((s): s is typeof s & { product: Product } => !!s.product);
  return (
    <figure ref={ref} className={cn('relative', place)}>
      <motion.div style={still ? undefined : { clipPath: clip }} className="absolute inset-0 overflow-hidden bg-ink-soft">
        <motion.div style={still ? undefined : { y }} className="absolute -inset-y-[6%] inset-x-0">
          <Img src={look.image} alt={l(look.title)} className="h-full w-full object-cover" />
        </motion.div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/80 to-transparent" />
        <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 p-5 sm:p-7">
          <span className="display text-[34px] text-white sm:text-[52px]">{l(look.title)}</span>
        </figcaption>
      </motion.div>
      {spots.map((s, i) => (
        <Dot key={i} x={s.x} y={s.y} product={s.product} open={open === i} onOpen={(on) => setOpen(on ? i : null)} />
      ))}
    </figure>
  );
}

/** Lookbook: big photos that open up while scrolling; the dots on them open the piece you see. */
export function Lookbook({ looks, eyebrow, title, subtitle }: { looks: Project[]; eyebrow: string; title: string; subtitle: string }) {
  const products = useActiveProducts();
  return (
    <section className="mb-20 bg-ink py-20 text-white sm:mb-28 sm:py-28">
      <div className="container-x">
        <div className="eyebrow text-brand-400!">{eyebrow}</div>
        <h2 className="display mt-3 text-[64px] text-white sm:text-[112px] lg:text-[min(12vw,176px)]">
          <Kinetic text={title} accentClassName="text-brand-500" />
        </h2>
        {subtitle && <p className="mt-4 max-w-lg text-[16px] leading-relaxed text-white/75">{subtitle}</p>}
      </div>
      <div className="mt-10 grid gap-3 px-4 sm:mt-14 sm:px-6 lg:grid-cols-12 lg:gap-6">
        {looks.map((k, i) => (
          <Look key={k.id} look={k} place={PLACE[i % PLACE.length]} products={products} />
        ))}
      </div>
    </section>
  );
}
