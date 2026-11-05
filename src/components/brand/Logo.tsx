import { cn } from '@/lib/utils';

/**
 * Stamp Wear brand mark — a vector re-trace of the shop's own "SW" chevron monogram (logo-dark.png / logo-light.png on
 * stamp-wear.com, 112 px): the S and W built from parallel 38° bands, split by a hairline, over a V-shaped chevron.
 * Next to it the STAMP WEAR wordmark in the condensed display face, as on their campaign banners.
 * Ask the client for the original vector file before production.
 */

// Geometry in the source logo's pixel grid (viewBox 20 7 72 99); every diagonal has slope dx/dy = 1.28.
const S_PATH = 'M22 9 L55 34.8 L55 46.3 L30 27 L30 35.5 L55 55 L55 88.8 L22 63 L22 51 L47 70.5 L47 60 L22 40.5 Z';
const W_PATH = 'M57 35 L65 29 L65 69.5 L70 65.6 L70 45.5 L78 39.5 L78 59.4 L82 56.2 L82 15.4 L90 9.2 L90 63 L57 88.8 Z';
const V_PATH = 'M22 65.6 L56 92.1 L90 65.6 L90 77 L56 103.6 L22 77 Z';

function Mark({ fill }: { fill: string }) {
  return (
    <g fill={fill}>
      <path d={S_PATH} />
      <path d={W_PATH} />
      <path d={V_PATH} />
    </g>
  );
}

export function Logo({ className, tone = 'dark' }: { className?: string; tone?: 'dark' | 'light' }) {
  const ink = tone === 'dark' ? 'var(--color-ink)' : '#ffffff';
  return (
    <svg viewBox="0 0 250 100" className={cn('h-9 w-auto', className)} role="img" aria-label="Stamp Wear">
      <g transform="translate(-20 -6) scale(1)">
        <Mark fill={ink} />
      </g>
      <text
        x="86"
        y="62"
        fill={ink}
        textLength="160"
        lengthAdjust="spacingAndGlyphs"
        style={{ font: '800 52px var(--font-display)', fontStretch: '64%', letterSpacing: '1px' }}
      >
        STAMP
      </text>
      <text
        x="88"
        y="88"
        fill={ink}
        textLength="156"
        lengthAdjust="spacing"
        style={{ font: '600 17px var(--font-sans)', letterSpacing: '9px' }}
      >
        WEAR
      </text>
    </svg>
  );
}

/** The SW monogram on its own (mobile header, loader, favicon-like uses). */
export function LogoMark({ className, tone = 'dark' }: { className?: string; tone?: 'dark' | 'light' }) {
  return (
    <svg viewBox="20 7 72 99" className={cn('h-8 w-auto', className)} aria-hidden>
      <Mark fill={tone === 'dark' ? 'var(--color-ink)' : '#ffffff'} />
    </svg>
  );
}
