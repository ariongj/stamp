import { useLayoutEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import type { Product } from '@/lib/types';
import { ButtonLink } from '@/components/ui/Button';
import { Kinetic } from '@/site/motion/Kinetic';
import { ProductCard } from '@/site/components/ProductCard';
import { cn } from '@/lib/utils';

/** Computers with a mouse: the page's vertical scroll drives the rail sideways. Touch and reduced motion: swipe it. */
function usePinned(still: boolean) {
  const [ok, setOk] = useState(false);
  useLayoutEffect(() => {
    const q = window.matchMedia('(min-width: 1024px) and (min-height: 620px) and (hover: hover) and (pointer: fine)');
    const read = () => setOk(q.matches && !still);
    read();
    q.addEventListener('change', read);
    return () => q.removeEventListener('change', read);
  }, [still]);
  return ok;
}

export function DropRail({ products, eyebrow, title, href, label }: { products: Product[]; eyebrow: string; title: string; href: string; label: string }) {
  const still = !!useReducedMotion();
  const pinned = usePinned(still);
  const track = useRef<HTMLElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [travel, setTravel] = useState(0);
  const { scrollYProgress } = useScroll({ target: track, offset: ['start 68px', 'end end'] });
  const x = useTransform(scrollYProgress, (p) => -p * travel);
  const bar = useTransform(scrollYProgress, (p) => p);

  useLayoutEffect(() => {
    const el = list.current;
    if (!el || !pinned) return;
    const read = () => setTravel(Math.max(0, el.scrollWidth - el.clientWidth));
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [pinned, products.length]);

  // Tabbing to a card outside the window scrolls the page to it
  const onFocus = (e: React.FocusEvent<HTMLElement>) => {
    const li = e.target.closest('li');
    if (!pinned || !li || !track.current || !e.target.matches(':focus-visible')) return;
    const top = track.current.getBoundingClientRect().top + window.scrollY - 68;
    window.scrollTo({ top: top + Math.min(travel, Math.max(0, li.offsetLeft - 120)), behavior: 'instant' });
  };

  return (
    <section ref={track} className="relative" style={pinned ? { height: `calc(100svh - 68px + ${travel}px)` } : undefined} onFocus={onFocus}>
      <div className={cn('relative isolate flex flex-col overflow-hidden', pinned ? 'sticky top-[68px] h-[calc(100svh-68px)] justify-center py-6' : 'pb-20 pt-4 sm:pb-28')}>
        <div className="container-x flex items-end justify-between gap-6">
          <div>
            <div className="eyebrow">{eyebrow}</div>
            <h2 className="display mt-2 text-[64px] text-ink sm:text-[96px] lg:text-[min(9vw,15svh)]">
              <Kinetic text={title} />
            </h2>
          </div>
          <ButtonLink to={href} variant="dark" shape="rounded" className="mb-2 rounded-none! max-sm:hidden" iconRight={<ArrowRight className="h-4 w-4" />}>
            {label}
          </ButtonLink>
        </div>
        <motion.ul
          ref={list}
          style={pinned ? { x } : undefined}
          className={cn('mt-6 flex gap-3 sm:gap-4 lg:mt-7', 'px-4 sm:px-6 lg:pl-[max(2rem,calc((100vw-1320px)/2+2rem))] lg:pr-24', !pinned && 'no-scrollbar snap-x snap-mandatory scroll-px-4 overflow-x-auto')}
        >
          {products.map((p, i) => (
            <li key={p.id} className={cn('relative shrink-0 snap-start', pinned ? 'w-[min(25vw,44svh)]' : 'w-[72vw] max-w-[340px]')}>
              <ProductCard product={p} priority={i < 5} />
            </li>
          ))}
          <li className={cn('shrink-0 snap-start', pinned ? 'w-[min(25vw,44svh)]' : 'w-[60vw] max-w-[300px]')}>
            <ButtonLink to={href} variant="primary" shape="rounded" className="display aspect-[4/5] h-auto! w-full flex-col! gap-4 whitespace-normal! rounded-none! bg-brand-500! p-6! text-[44px]! leading-[0.95]! text-ink! hover:bg-ink! hover:text-white!">
              {label}
              <ArrowRight className="h-10 w-10" strokeWidth={2.4} />
            </ButtonLink>
          </li>
        </motion.ul>
        {pinned && (
          <div className="container-x mt-6">
            <div className="h-[3px] bg-ink/10">
              <motion.div className="h-full origin-left bg-brand-600" style={{ scaleX: bar }} />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
