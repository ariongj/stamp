// Online Store → Tema (PDF p.32 "Theme settings për logo, font, hapësira dhe ngjyra të website publik",
// p.37 "Preferencat për aksesin, faqen e mirëmbajtjes, gjuhën dhe metadata").
//
// The public-site theme lives on `settings.theme` (not in the shared Settings type yet — see readTheme / themePatch).
// The brand colour stays on `settings.brandColor` and the SEO texts on `settings.seo`.
import type { CSSProperties } from 'react';
import type { L10n, Settings } from '@/lib/types';
import { brandVars, DEFAULT_BRAND, isHex } from '@/lib/color';

export type LogoVariant = 'full' | 'mark';
export type FontPair = 'classic' | 'modern' | 'elegant';
export type Density = 'compact' | 'comfortable' | 'airy';
export type SlideLayout = 'full' | 'inset' | 'layered';

export interface StoreTheme {
  logo: LogoVariant;
  /** Header logo height on desktop, px */
  logoSize: number;
  font: FontPair;
  density: Density;
  /** Open Graph image (1200×630) used when the site is shared */
  shareImage: string;
  maintenance: { on: boolean; message: L10n };
  /** Homepage slideshow behaviour (PDF p.31) */
  slideshow: { layout: SlideLayout; autoplay: boolean; interval: number; controls: boolean };
  domain: { name: string; checkedAt?: string };
}

/** Maintenance text points to Instagram DM (the shop's real order channel) and to the phone only once one is set. */
export const DEFAULT_THEME = (phone = ''): StoreTheme => ({
  logo: 'full',
  logoSize: 44,
  font: 'classic',
  density: 'comfortable',
  shareImage: '/images/hero/crew.webp',
  maintenance: {
    on: false,
    message: {
      me: `Sređujemo prodavnicu — vraćamo se uskoro. Za porudžbine piši nam u DM na Instagramu @stamp.wear${phone ? ` ili pozovi ${phone}` : ''}.`,
      sq: `Po e rregullojmë dyqanin — kthehemi së shpejti. Për porosi na shkruaj në DM në Instagram @stamp.wear${phone ? ` ose telefono në ${phone}` : ''}.`,
      en: `We're updating the store — back soon. To order, DM us on Instagram @stamp.wear${phone ? ` or call ${phone}` : ''}.`,
    },
  },
  slideshow: { layout: 'full', autoplay: true, interval: 7, controls: true },
  domain: { name: 'stamp-wear.com' },
});

type WithTheme = Settings & { theme?: Partial<StoreTheme> };

/** Theme stored on the settings, merged over the defaults (older data has none). */
export function readTheme(settings: Settings): StoreTheme {
  const base = DEFAULT_THEME(settings.phone);
  const t = (settings as WithTheme).theme ?? {};
  return {
    ...base,
    ...t,
    maintenance: { ...base.maintenance, ...t.maintenance, message: { ...base.maintenance.message, ...t.maintenance?.message } },
    slideshow: { ...base.slideshow, ...t.slideshow },
    domain: { ...base.domain, ...t.domain },
  };
}

/** `updateSettings(themePatch(theme))` — the field is additive (the shared Settings type does not declare it yet). */
export function themePatch(theme: StoreTheme): Partial<Settings> {
  return { theme } as unknown as Partial<Settings>;
}

/* ------------------------------------------------------------------ */
/* Brand colour                                                        */
/* ------------------------------------------------------------------ */
export type PresetKey = 'preset_stamp' | 'preset_ink' | 'preset_royal' | 'preset_graphite' | 'preset_pitch' | 'preset_burgundy';
/** Stamp red first (the rubber-stamp accent), then streetwear alternatives that keep white button text readable. */
export const BRAND_PRESETS: { hex: string; key: PresetKey }[] = [
  { hex: DEFAULT_BRAND, key: 'preset_stamp' },
  { hex: '#141414', key: 'preset_ink' },
  { hex: '#1f3fa8', key: 'preset_royal' },
  { hex: '#2f3640', key: 'preset_graphite' },
  { hex: '#1e6b3c', key: 'preset_pitch' },
  { hex: '#7c1d2c', key: 'preset_burgundy' },
];

export const normHex = (v: string) => {
  const h = v.trim().replace(/^#?/, '#').toLowerCase();
  return h.length === 4 ? `#${h[1]}${h[1]}${h[2]}${h[2]}${h[3]}${h[3]}` : h;
};

/** WCAG contrast of white text on the colour (buttons are white on brand-600). */
export function whiteContrast(hex: string) {
  const v = normHex(hex).slice(1);
  const ch = [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  const lum = 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
  return 1.05 / (lum + 0.05);
}

/* ------------------------------------------------------------------ */
/* Storefront preview inside the neutral CMS                           */
/* ------------------------------------------------------------------ */
/** The storefront tokens (src/index.css: paper, ink, studio grey) — the admin remaps them to neutral greys, a preview restores them locally. */
const WARM_TOKENS: Record<string, string> = {
  '--color-ink': '#0f0f0f',
  '--color-ink-soft': '#2a2a2a',
  '--color-muted': '#6a6a66',
  '--color-paper': '#f5f4f0',
  '--color-sand': '#ebe9e3',
  '--color-sand-2': '#dedbd3',
  '--color-line': '#dcd9d1',
  '--color-canvas': '#f3f3f2',
};

/** Inline style that makes a subtree look like the public site (brand scale + storefront tokens). */
export function storefrontVars(brand: string): CSSProperties {
  return { ...brandVars(isHex(brand) ? brand : DEFAULT_BRAND), ...(WARM_TOKENS as CSSProperties) };
}

export const FONT_PAIRS: Record<FontPair, { heading: CSSProperties; body: CSSProperties; label: string }> = {
  // the storefront look: condensed Archivo headlines in capitals + Inter Tight for the UI
  classic: {
    heading: { fontFamily: 'var(--font-display)', fontWeight: 800, fontStretch: '64%', textTransform: 'uppercase', letterSpacing: '-0.005em', lineHeight: 0.95 },
    body: { fontFamily: 'var(--font-sans)' },
    label: 'Archivo + Inter Tight',
  },
  modern: {
    heading: { fontFamily: 'var(--font-sans)', fontWeight: 750, letterSpacing: '-0.035em' },
    body: { fontFamily: 'var(--font-sans)' },
    label: 'Inter Tight',
  },
  elegant: {
    heading: { fontFamily: 'var(--font-display)', fontWeight: 700, letterSpacing: '-0.01em' },
    body: { fontFamily: 'var(--font-display)', letterSpacing: '0.005em' },
    label: 'Archivo',
  },
};

/** Preview spacing per density: section padding, gap and card radius. */
export const DENSITY: Record<Density, { pad: number; gap: number; radius: number; scale: number }> = {
  compact: { pad: 14, gap: 8, radius: 10, scale: 0.86 },
  comfortable: { pad: 20, gap: 12, radius: 14, scale: 1 },
  airy: { pad: 28, gap: 16, radius: 18, scale: 1.14 },
};

/** "Fresh Drop çdo javë" → "Fresh Drop çdo *javë*" (last word in the brand accent). */
export const accentLast = (text: string) => (text.includes('*') ? text : text.replace(/(\S+)\s*$/, '*$1*'));
