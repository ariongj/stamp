import { Fragment, useRef } from 'react';
import { useInView, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';

/**
 * Headline whose words punch up out of a mask, one after the other, when it scrolls into view.
 * Understands the CMS's "*accent*" markers. The mask leaves room for the dots of Ë.
 */
export function Kinetic({ text, className, accentClassName, accentBlock, slam, delay = 0 }: { text: string; className?: string; accentClassName?: string; /** accent on its own line */ accentBlock?: boolean; /** words crash in from the front instead (hero) */ slam?: boolean; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  const reduce = useReducedMotion();
  const on = seen || !!reduce;
  let n = 0;
  const parts = text.split(/(\*[^*]+\*)/g).filter(Boolean);
  return (
    <span ref={ref} className={className}>
      {parts.map((part, k) => {
          const accent = part.startsWith('*') && part.endsWith('*');
          const words = (accent ? part.slice(1, -1) : part).trim().split(/\s+/);
          const body = words.map((w, j) => {
            const d = delay + n++ * (slam ? 0.075 : 0.055);
            return (
              <Fragment key={j}>
                {j > 0 && ' '}
                <span className={cn('inline-block', !slam && '-mb-[.2em] -mt-[.22em] overflow-hidden pb-[.2em] pt-[.22em] align-top')}>
                  <span className={cn('inline-block', slam ? 'kin-slam' : 'kin-rise')} data-on={on || undefined} style={{ animationDelay: `${d}s`, transitionDelay: `${d}s` }}>
                    {w}
                  </span>
                </span>
              </Fragment>
            );
          });
          return (
            <Fragment key={k}>
              {/^\s/.test(part) && ' '}
              {accent ? <em className={cn('font-display not-italic', accentBlock && 'block', accentClassName ?? 'text-brand-600')}>{body}</em> : body}
              {/\S\s+$/.test(part) && ' '}
            </Fragment>
          );
        })}
    </span>
  );
}
