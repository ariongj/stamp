import { useRef, type ReactNode } from 'react';
import { motion, useAnimationFrame, useInView, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from 'motion/react';
import { cn } from '@/lib/utils';

/** Endless strip that speeds up, leans and changes direction with the scroll. Pauses under the mouse. */
export function Tape({ children, speed = 2.2, reverse, className }: { children: ReactNode; /** % of one copy per second */ speed?: number; reverse?: boolean; className?: string }) {
  const reduce = useReducedMotion();
  const base = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const boost = useTransform(velocity, [-2000, 0, 2000], [-6, 0, 6], { clamp: true });
  const skewX = useTransform(velocity, [-2000, 2000], [7, -7], { clamp: true });
  const box = useRef<HTMLDivElement>(null);
  const visible = useInView(box);
  const hover = useRef(false);
  const dir = useRef(1);
  const x = useTransform(base, (v) => `${v}%`);
  useAnimationFrame((_, delta) => {
    if (reduce || !visible || hover.current) return;
    const b = boost.get();
    if (b < -0.05) dir.current = -1;
    else if (b > 0.05) dir.current = 1;
    const step = dir.current * (reverse ? 1 : -1) * speed * (1 + Math.abs(b)) * (Math.min(delta, 64) / 1000);
    let v = base.get() + step / 2;
    v = (((v % 50) + 50) % 50) - 50;
    base.set(v);
  });
  return (
    <div ref={box} className={cn('overflow-hidden', className)} onMouseEnter={() => (hover.current = true)} onMouseLeave={() => (hover.current = false)}>
      <motion.div className="flex w-max will-change-transform" style={reduce ? undefined : { x, skewX }}>
        <div className="flex shrink-0">{children}</div>
        <div className="flex shrink-0" aria-hidden inert>
          {children}
        </div>
      </motion.div>
    </div>
  );
}
