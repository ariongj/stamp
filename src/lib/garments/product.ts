/* Shirt spec for any real catalogue jersey: colour from the photo's measured tone, club / colour keywords in
   the name for the pattern, trims and collar, and a print colour that contrasts with the body. */
import { SNAPSHOT } from '@/data/snapshot';
import { contrast, hsl, isDark, mix, shade } from './kit';
import type { Collar, GarmentSpec } from './types';

const WHITE = '#f2f1ec';
const CREAM = '#eee8da';
const INK = '#17171a';
const NAVY = '#17213f';

export interface ProductLike {
  id: string;
  name: { en: string } | string;
  categoryId?: string;
  tags?: string[];
}

/** Colour words that may appear in a product name (used for trims when the photo tone says otherwise). */
const WORDS: [RegExp, string][] = [
  [/\blight blue\b|\bsky\b/, '#8cc0ea'],
  [/\blime green\b/, '#2c8f6d'],
  [/\bwhite\b/, WHITE],
  [/\bblack\b/, '#18181a'],
  [/\bred\b/, '#c3172c'],
  [/\bnavy\b/, '#1b2552'],
  [/\bblue\b/, '#1f4fb3'],
  [/\bgreen\b/, '#1f7a4a'],
  [/\bpink\b/, '#e58db0'],
  [/\byellow\b/, '#f2d45a'],
  [/\bcream\b/, CREAM],
  [/\bgold\b/, '#c9a24a'],
];

/** Club / team colours: [main, secondary]. */
const CLUBS: [RegExp, string, string][] = [
  [/liverpool/, '#c3172c', WHITE],
  [/arsenal/, '#d0242b', WHITE],
  [/man(chester)?\.? ?united|man-united/, '#c8102e', WHITE],
  [/man(chester)? ?city|man-city/, '#92c4ea', NAVY],
  [/chelsea/, '#1a3f9a', WHITE],
  [/barcelona|barça|barca/, '#a3123a', '#1d3f94'],
  [/real madrid|real-madrid/, WHITE, '#1b2552'],
  [/paris saint|psg/, '#1b2552', '#c8102e'],
  [/inter miami/, '#f1a9c2', INK],
  [/\binter\b/, '#1d4fb8', INK],
  [/juventus/, INK, WHITE],
  [/bayern/, '#c8102e', WHITE],
  [/brazil|brasil/, '#f4d23c', '#1d7a43'],
  [/argentina/, '#7fb2de', WHITE],
  [/portugal/, '#a8202d', '#1f6b46'],
  [/germany/, WHITE, INK],
];

const toneOf = (id: string) => SNAPSHOT.find((s) => `p-${s.id}` === id)?.tone;

/**
 * Photo tones are averages over a shaded garment, so they read darker and greyer than the cloth; the renderer
 * shades again. Light neutrals become white / cream, saturated darks are lifted a little.
 */
function normaliseTone(tone: string): string {
  const { h, s, l } = hsl(tone);
  if (l > 0.7 && s < 0.55) return s > 0.18 && h > 15 && h < 60 ? CREAM : WHITE;
  if (l < 0.16 && s < 0.35) return mix(tone, '#18181a', 0.5);
  if (s > 0.3 && l < 0.5) return shade(tone, 0.1);
  return tone;
}

const near = (a: string, b: string) => contrast(a, b) < 1.6;

/** Shirt back spec (jersey, retro jersey or polo) for a real catalogue product. */
export function garmentForProduct(p: ProductLike, tone?: string): GarmentSpec {
  const name = (typeof p.name === 'string' ? p.name : p.name.en).toLowerCase();
  const key = `${name} ${(p.tags ?? []).join(' ')}`;
  const has = (re: RegExp) => re.test(key);
  const club = CLUBS.find(([re]) => re.test(key));
  const word = WORDS.find(([re]) => re.test(name))?.[1];
  const raw = tone ?? toneOf(p.id) ?? word ?? club?.[1] ?? '#1b1b1d';
  let color = normaliseTone(/^#[0-9a-f]{6}$/i.test(raw) ? raw : '#1b1b1d');
  const home = has(/\bhome\b/) && !has(/\baway\b|\bthird\b/);
  const year = Number(name.match(/\b(19\d\d|20\d\d)\b/)?.[1] ?? 0);

  const spec: GarmentSpec = { type: 'jersey', color, collar: 'crew', fabric: 'mesh', printColor: WHITE };

  // collar & cut
  const collar: Collar = has(/polo|terrace icons|bring back|99\/00|98\/99|00\/01/) || (year && year < 2003)
    ? 'polo'
    : has(/\bretro\b/) || (year >= 2003 && year <= 2012) ? 'v' : 'crew';
  spec.collar = collar;
  if (has(/\bpolo\b/)) Object.assign(spec, { type: 'polo', fabric: 'pique', buttons: 3 });
  else if (collar !== 'crew') Object.assign(spec, { type: 'retroJersey', fabric: 'knit', buttons: collar === 'polo' ? 2 : undefined });

  // club patterns and colourways
  if (has(/barcelona|barça|barca/) && home) Object.assign(spec, { pattern: 'stripes', colors: ['#a3123a', '#1d3f94'], stripes: 7, trim: '#14213d', printColor: '#f3c94b' });
  else if (has(/juventus/)) Object.assign(spec, { pattern: 'stripes', colors: [INK, WHITE], stripes: 9, trim: INK });
  else if (has(/\binter\b/) && !has(/miami|special/)) {
    if (year && year < 2003) Object.assign(spec, { color: INK, pattern: 'hoops', colors: [INK, '#3b3d44'], stripes: 9, trim: INK });
    else Object.assign(spec, { pattern: 'stripes', colors: [INK, '#1d4fb8'], stripes: 7, trim: INK });
  } else if (has(/arsenal/) && has(/third/) && (has(/retro/) || (year && year < 2012))) Object.assign(spec, { color: '#1d2142', pattern: 'hoops', colors: ['#1d2142', '#a01d35'], stripes: 9, trim: '#1d2142' });
  else if (has(/man(chester)?\.? ?united/) && has(/away/) && has(/retro|2011/)) Object.assign(spec, { color: '#1f4fb3', pattern: 'hoops', colors: ['#1f4fb3', '#121318'], stripes: 9, trim: '#121318' });
  else if (has(/argentina/) && (home || has(/white/))) Object.assign(spec, { color: WHITE, pattern: 'stripes', colors: ['#7fb2de', WHITE], stripes: 7, trim: INK, printColor: NAVY });
  else if (has(/paris saint|psg/) && home) Object.assign(spec, { color: '#1b2552', pattern: 'band', colors: ['#c8102e', WHITE], trim: '#1b2552' });
  else if (has(/brazil|brasil/)) {
    if (home) Object.assign(spec, { color: '#f4d23c', trim: '#1d7a43', printColor: '#14663a' });
    else Object.assign(spec, { trim: '#f4d23c', printColor: '#f4d23c' });
  } else if (has(/germany/) && home) Object.assign(spec, { color: WHITE, trim: INK, tipping: ['#d0241b', '#e2b33a'] });
  else if (has(/real madrid/) && home) Object.assign(spec, { color: WHITE, trim: WHITE, tipping: ['#1b2552'], printColor: '#1b2552' });
  else if (has(/bring back/)) Object.assign(spec, { trim: isDark(color) ? '#c9a24a' : '#1b2552' });
  else if (has(/terrace icons/)) {
    // adidas "Terrace Icons": retro collar, fine pinstripes in the trim colour
    const trim = word && !near(word, color) ? word : club && !near(club[1], color) ? club[1] : isDark(color) ? WHITE : INK;
    Object.assign(spec, { trim, pattern: 'pinstripes', colors: [mix(trim, color, 0.55)] });
  }

  // generic trims: a colour word or club colour that differs from the body, else a tonal collar
  color = spec.color;
  if (!spec.trim) {
    const alt = [word, club?.[2], club?.[1]].find((c) => c && !near(c, color));
    spec.trim = has(/bring back|retro|special|away|third|2008/) && alt ? alt : shade(color, isDark(color) ? 0.06 : -0.12);
    if (alt && !spec.tipping && spec.trim !== alt) spec.tipping = [alt];
  }

  // print colour that reads on every body colour; outline when one colour is not enough
  const bodies = [color, ...(spec.pattern && spec.pattern !== 'pinstripes' ? spec.colors ?? [] : [])];
  const darkBody = bodies.reduce((a, c) => a + (isDark(c) || contrast(c, WHITE) > 3 ? 1 : 0), 0) >= bodies.length / 2;
  if (spec.printColor === WHITE && !darkBody) spec.printColor = INK;
  const worst = Math.min(...bodies.map((c) => contrast(c, spec.printColor)));
  if (worst < 2.4) spec.printOutline = contrast(spec.printColor, WHITE) > contrast(spec.printColor, INK) ? WHITE : INK;
  spec.label = typeof p.name === 'string' ? p.name : p.name.en;
  return spec;
}
