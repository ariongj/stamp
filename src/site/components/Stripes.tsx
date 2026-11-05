import { cn } from '@/lib/utils';

/**
 * Three hard diagonal tape bars — two faint, one stamp red. Purely decorative: position it absolutely
 * inside an ink (tone light) or paper (tone `navy` — kept name — = ink bars) block.
 */
export function Stripes({ className, tone = 'light' }: { className?: string; tone?: 'light' | 'navy' }) {
  const bar = tone === 'light' ? '#ffffff' : 'var(--color-ink)';
  return (
    <svg viewBox="0 0 240 200" className={cn('pointer-events-none select-none', className)} aria-hidden preserveAspectRatio="xMidYMid slice">
      <g transform="skewX(-28)">
        <rect x="120" y="0" width="18" height="200" fill={bar} opacity={tone === 'light' ? 0.08 : 0.06} />
        <rect x="156" y="0" width="18" height="200" fill={bar} opacity={tone === 'light' ? 0.14 : 0.1} />
        <rect x="192" y="0" width="18" height="200" fill="var(--color-brand-600)" />
      </g>
    </svg>
  );
}
