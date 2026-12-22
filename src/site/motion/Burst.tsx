import { useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform, type MotionValue } from 'motion/react';
import { asset } from '@/lib/paths';
import { cn } from '@/lib/utils';

/**
 * Garments exploding out of the middle of a stage.
 * They burst out on load and on every slide change, drift with the pointer, and fly past the camera while the page
 * scrolls. Positions are % of the stage (from its centre), sizes % of √(width × height), so one layout fits any window.
 */
interface Slot {
  x: number;
  y: number;
  size: number;
  rotate: number;
  /** 0 = far away … 1 = close to the camera (moves more) */
  depth: number;
}

const WIDE: Slot[] = [
  { x: -37, y: -27, size: 33, rotate: -15, depth: 0.75 },
  { x: 37, y: -28, size: 35, rotate: 13, depth: 0.85 },
  { x: 35, y: 37, size: 35, rotate: 15, depth: 1 },
  { x: -36, y: 38, size: 34, rotate: -11, depth: 0.95 },
  { x: -13, y: -43, size: 22, rotate: 9, depth: 0.35 },
  { x: 13, y: -44, size: 23, rotate: -8, depth: 0.4 },
  { x: 49, y: 5, size: 25, rotate: -19, depth: 0.5 },
  { x: -49, y: 6, size: 25, rotate: 20, depth: 0.45 },
];
const TALL: Slot[] = [
  { x: -27, y: -37, size: 37, rotate: -14, depth: 0.7 },
  { x: 29, y: -34, size: 39, rotate: 13, depth: 0.85 },
  { x: 34, y: 41, size: 39, rotate: 14, depth: 1 },
  { x: -33, y: 42, size: 38, rotate: -12, depth: 0.95 },
  { x: 2, y: -46, size: 27, rotate: 6, depth: 0.4 },
  { x: 2, y: 48, size: 26, rotate: -6, depth: 0.4 },
];

/** With a person in the middle the garments fly out from behind them. */
const AROUND: Slot[] = [
  { x: -31, y: -27, size: 36, rotate: -16, depth: 0.7 },
  { x: 33, y: -26, size: 38, rotate: 14, depth: 0.85 },
  { x: 35, y: 25, size: 37, rotate: 17, depth: 1 },
  { x: -33, y: 27, size: 36, rotate: -13, depth: 0.95 },
  { x: -10, y: -42, size: 24, rotate: 8, depth: 0.35 },
  { x: 14, y: -43, size: 24, rotate: -9, depth: 0.4 },
  { x: 49, y: 0, size: 26, rotate: -18, depth: 0.5 },
  { x: -48, y: 1, size: 26, rotate: 19, depth: 0.45 },
];

function useSize(ref: RefObject<HTMLElement | null>) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

function Piece({ src, slot, w, h, i, progress, mx, my, still }: { src: string; slot: Slot; w: number; h: number; i: number; progress: MotionValue<number>; mx: MotionValue<number>; my: MotionValue<number>; still: boolean }) {
  const dx = (slot.x / 100) * w;
  const dy = (slot.y / 100) * h;
  const width = (slot.size / 100) * Math.sqrt(w * h);
  const x = useTransform([progress, mx], ([p, m]: number[]) => dx * (1 + p * (0.3 + slot.depth * 1.15)) + m * slot.depth * 46);
  const y = useTransform([progress, my], ([p, m]: number[]) => dy * (1 + p * (0.3 + slot.depth * 1.15)) + m * slot.depth * 34);
  const scale = useTransform(progress, [0, 1], [1, 1 + slot.depth * 1.5]);
  const rest = { x: 0, y: 0, scale: 1, rotate: slot.rotate, opacity: 1 };
  return (
    <motion.div style={still ? { x: dx, y: dy } : { x, y, scale }} className="absolute left-1/2 top-1/2 will-change-transform">
      <motion.div
        initial={still ? false : { x: -dx, y: -dy, scale: 0.05, rotate: slot.rotate - 100 * Math.sign(slot.x || 1), opacity: 0 }}
        animate={{ ...rest, transition: { type: 'spring', stiffness: 95, damping: 11, mass: 0.85, delay: 0.12 + i * 0.03, opacity: { duration: 0.12, delay: 0.12 + i * 0.03 } } }}
        exit={still ? undefined : { x: dx * 1.1, y: dy * 1.1, scale: 1.8, rotate: slot.rotate * 2.6, opacity: 0, transition: { duration: 0.42, ease: [0.55, 0, 1, 0.45] } }}
      >
        <div className="-translate-x-1/2 -translate-y-1/2">
          <img
            src={asset(src)}
            alt=""
            draggable={false}
            decoding="async"
            className={cn('h-auto max-w-none select-none', !still && 'animate-float')}
            style={{ width, animationDelay: `${-i * 1.3}s`, animationDuration: `${7 + (i % 3) * 1.4}s`, filter: `drop-shadow(0 ${10 + slot.depth * 26}px ${14 + slot.depth * 22}px rgb(0 0 0 / .5)) brightness(${0.72 + slot.depth * 0.3})` }}
          />
        </div>
      </motion.div>
    </motion.div>
  );
}

/** The person: jumps up out of the blast, leans with the pointer and comes closer while the page scrolls. */
function Model({ src, progress, mx, my, still }: { src: string; progress: MotionValue<number>; mx: MotionValue<number>; my: MotionValue<number>; still: boolean }) {
  const x = useTransform(mx, (m) => m * -22);
  const y = useTransform([progress, my], ([p, m]: number[]) => p * 60 + m * -10);
  const scale = useTransform(progress, [0, 1], [1, 1.22]);
  return (
    <motion.div style={still ? undefined : { x, y, scale }} className="absolute inset-x-0 bottom-0 top-[4%] origin-bottom will-change-transform">
      <motion.img
        src={asset(src)}
        alt=""
        draggable={false}
        fetchPriority="high"
        initial={still ? false : { y: '55%', scale: 0.55, rotate: -7, opacity: 0 }}
        animate={{ y: '0%', scale: 1, rotate: 0, opacity: 1, transition: { type: 'spring', stiffness: 120, damping: 14, mass: 0.9, delay: 0.06, opacity: { duration: 0.12, delay: 0.06 } } }}
        exit={still ? undefined : { y: '30%', scale: 1.35, opacity: 0, transition: { duration: 0.34, ease: [0.55, 0, 1, 0.45] } }}
        className="h-full w-full origin-bottom select-none object-contain object-bottom"
        style={{ filter: 'drop-shadow(0 24px 40px rgb(0 0 0 / .55))' }}
      />
    </motion.div>
  );
}

export function Burst({ pieces, model, burstKey, progress, still, className }: { pieces: string[]; model?: string; burstKey: string; progress?: MotionValue<number>; still: boolean; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { w, h } = useSize(ref);
  const zero = useMotionValue(0);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const mx = useSpring(px, { stiffness: 60, damping: 16 });
  const my = useSpring(py, { stiffness: 60, damping: 16 });

  // The pointer moves the whole cloud (mouse only — on phones the scroll does it)
  useLayoutEffect(() => {
    if (still || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const move = (e: PointerEvent) => {
      px.set(-(e.clientX / window.innerWidth - 0.5) * 2);
      py.set(-(e.clientY / window.innerHeight - 0.5) * 2);
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, [still, px, py]);

  const slots = model ? AROUND : w > h * 1.05 ? WIDE : TALL;
  return (
    <div ref={ref} className={cn('pointer-events-none absolute inset-0', className)} aria-hidden>
      {w > 0 && (
        <AnimatePresence>
          <motion.div key={burstKey} className="absolute inset-0" exit={{ transition: { duration: 0.45 } }}>
            {pieces.slice(0, slots.length).map((src, i) => (
              <Piece key={`${i}${src}`} src={src} slot={slots[i]} w={w} h={h} i={i} progress={progress ?? zero} mx={mx} my={my} still={still} />
            ))}
            {model && <Model src={model} progress={progress ?? zero} mx={mx} my={my} still={still} />}
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}

/** A comic-book star in the shop's colour that bangs open behind the person. */
export function Star({ burstKey, still, className }: { burstKey: string; still: boolean; className?: string }) {
  const [big, small] = useMemo(() => {
    const star = (n: number, inner: number, seed: number) =>
      Array.from({ length: n * 2 }, (_, i) => {
        const a = (i / (n * 2)) * Math.PI * 2 + seed;
        const r = i % 2 ? inner + ((i * 29) % 7) : 84 + ((i * 53 + seed * 40) % 16);
        return `${(100 + Math.cos(a) * r).toFixed(1)},${(100 + Math.sin(a) * r).toFixed(1)}`;
      }).join(' ');
    return [star(17, 56, 0.2), star(15, 44, 1.1)];
  }, []);
  const pop = (delay: number, rotate: number) => ({
    initial: still ? (false as const) : { scale: 0, rotate: rotate - 50 },
    animate: { scale: 1, rotate, transition: { type: 'spring' as const, stiffness: 160, damping: 12, delay } },
  });
  return (
    <div aria-hidden key={burstKey} className={cn('pointer-events-none absolute inset-0 grid place-items-center', className)}>
      <svg viewBox="0 0 200 200" className="absolute h-[118%] max-w-none animate-none" style={{ width: 'auto' }}>
        <motion.polygon points={big} fill="var(--color-brand-500)" style={{ transformOrigin: '100px 100px' }} {...pop(0, 0)} />
        <motion.polygon points={small} fill="#fff" fillOpacity={0.14} style={{ transformOrigin: '100px 100px' }} {...pop(0.08, 8)} />
      </svg>
    </div>
  );
}

/** Rays in the shop's colour behind the explosion; the middle stays black, so the headline reads on ink. */
export function Rays({ still, className }: { still: boolean; className?: string }) {
  return (
    <div aria-hidden className={cn('pointer-events-none absolute inset-0', className)}>
      <motion.div
        initial={still ? false : { scale: 0.2, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
        className="absolute left-1/2 top-1/2 h-[180vmax] w-[180vmax]"
        style={{ x: '-50%', y: '-50%' }}
      >
        <div className={cn('burst-rays absolute inset-0', !still && 'animate-[spin_140s_linear_infinite]')} />
      </motion.div>
    </div>
  );
}

/** One-shot shockwave and shards, replayed on every change of `burstKey`. */
export function Blast({ burstKey, count = 30 }: { burstKey: string; count?: number }) {
  const shards = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const a = (i / count) * Math.PI * 2 + (i % 5) * 0.21;
        const r = 34 + ((i * 37) % 40);
        return { tx: `${(Math.cos(a) * r).toFixed(1)}vw`, ty: `${(Math.sin(a) * r * 0.8).toFixed(1)}vh`, rot: `${(i * 97) % 720}deg`, w: 5 + ((i * 7) % 14), h: 4 + ((i * 5) % 9), c: ['var(--color-brand-500)', '#fff', 'var(--color-brand-400)'][i % 3], d: `${(i % 6) * 0.02}s` };
      }),
    [count],
  );
  return (
    <div key={burstKey} aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden">
      <span className="blast-ring" />
      <span className="blast-ring" style={{ animationDelay: '.12s' }} />
      {shards.map((s, i) => (
        <span key={i} className="blast-shard" style={{ ['--tx' as string]: s.tx, ['--ty' as string]: s.ty, ['--rot' as string]: s.rot, width: s.w, height: s.h, background: s.c, animationDelay: s.d }} />
      ))}
    </div>
  );
}
