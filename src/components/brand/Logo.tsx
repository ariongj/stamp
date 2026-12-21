import { cn } from '@/lib/utils';
import { useDb } from '@/store/db';

/**
 * Neutral demo logo: a ring with a bar (the same emblem that is printed on the demo garments) next to a
 * wordmark set from the shop's name — change the name in CMS → Settings and every logo follows. Swap this file for the
 * client's own SVG when the shop gets a real logo.
 */
function Mark({ fill }: { fill: string }) {
  return (
    <g fill={fill}>
      <path fillRule="evenodd" d="M50 4a46 46 0 1 0 0 92a46 46 0 1 0 0-92Zm0 14a32 32 0 1 1 0 64a32 32 0 1 1 0-64Z" />
      <path d="M22 43.5H78V56.5H22Z" />
    </g>
  );
}

/** Advance widths (thousandths of an em) of Archivo 800 at 64 % width, uppercase. */
const W: Record<string, number> = { I: 250, J: 440, L: 430, F: 430, E: 480, T: 480, M: 700, W: 730, ' ': 190, '.': 220, '-': 250, "'": 200, '’': 200, '&': 560 };
const measure = (s: string) => [...s].reduce((w, c) => w + (W[c.normalize('NFD')[0]] ?? 535), 0) / 1000;

const ink = (tone: 'dark' | 'light') => (tone === 'dark' ? 'var(--color-ink)' : '#ffffff');

export function Logo({ className, tone = 'dark' }: { className?: string; tone?: 'dark' | 'light' }) {
  const name = useDb((s) => s.settings.companyName).trim() || 'Logo';
  const word = name.toLocaleUpperCase('sq');
  const size = 92;
  const width = Math.round(measure(word) * size);
  return (
    <svg viewBox={`0 0 ${122 + width + 4} 100`} preserveAspectRatio="xMinYMid meet" className={cn('h-9 w-auto max-w-full', className)} role="img" aria-label={name}>
      <Mark fill={ink(tone)} />
      <text x="120" y="82.5" fill={ink(tone)} textLength={width} lengthAdjust="spacingAndGlyphs" style={{ font: `800 ${size}px var(--font-display)`, fontStretch: '64%' }}>
        {word}
      </text>
    </svg>
  );
}

/** The emblem on its own (compact headers, avatars, favicon-like uses). */
export function LogoMark({ className, tone = 'dark' }: { className?: string; tone?: 'dark' | 'light' }) {
  return (
    <svg viewBox="0 0 100 100" className={cn('h-8 w-auto', className)} aria-hidden>
      <Mark fill={ink(tone)} />
    </svg>
  );
}
