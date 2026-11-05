/* Helpers for the shirt renderer: colours, geometry, ids/defs, shaded parts. Pure strings, no DOM. */

export type P = [number, number];

/* ------------------------------------------------------------------ colour */
function rgb(hex: string): [number, number, number] {
  let h = hex.replace('#', '');
  if (h.length === 3) h = [...h].map((c) => c + c).join('');
  const n = parseInt(h.slice(0, 6), 16) || 0;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const hex = (c: number[]) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');

/** Linear mix a→b (t = 0…1). */
export function mix(a: string, b: string, t: number): string {
  const x = rgb(a);
  const y = rgb(b);
  return hex(x.map((v, i) => v + (y[i] - v) * t));
}
/** amt > 0 lightens toward white, < 0 darkens toward black. */
export const shade = (c: string, amt: number) => (amt >= 0 ? mix(c, '#ffffff', amt) : mix(c, '#000000', -amt));
/** Relative luminance 0…1 (WCAG). */
export function lum(c: string): number {
  const [r, g, b] = rgb(c).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
/** WCAG contrast ratio 1…21. */
export const contrast = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};
/** Hue 0…360, saturation + lightness 0…1. */
export function hsl(c: string): { h: number; s: number; l: number } {
  const [r, g, b] = rgb(c).map((v) => v / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (!d) return { h: 0, s: 0, l };
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: (h * 60 + 360) % 360, s, l };
}
export const isDark = (c: string) => lum(c) < 0.2;

/* ------------------------------------------------------------------ numbers & paths */
export const f = (n: number) => String(Math.round(n * 10) / 10);
export const pt = (p: P) => `${f(p[0])},${f(p[1])}`;
export const add = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1]];
export const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]];
export const mul = (a: P, k: number): P => [a[0] * k, a[1] * k];
export const lerp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const norm = (a: P): P => {
  const l = Math.hypot(a[0], a[1]) || 1;
  return [a[0] / l, a[1] / l];
};
export const perp = (a: P): P => [-a[1], a[0]];
export const mx = (p: P): P => [-p[0], p[1]];
export const C = (c1: P, c2: P, e: P) => `C${pt(c1)} ${pt(c2)} ${pt(e)}`;
export const Q = (c: P, e: P) => `Q${pt(c)} ${pt(e)}`;
export const M = (p: P) => `M${pt(p)}`;
export const L = (p: P) => `L${pt(p)}`;

/** Mirror an absolute path (comma-separated points) around x = 0. */
export const mirrorPath = (d: string) => d.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (_, x: string, y: string) => `${f(-parseFloat(x))},${y}`);

/* ------------------------------------------------------------------ document: unique ids + defs */
let SEQ = 0;
type Stop = [number, string, number];
const stops = (s: Stop[]) => s.map(([o, c, op]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${op}"/>`).join('');

export class Doc {
  /** ids are unique per call, so several SVGs can share one page */
  readonly prefix = `sw${(SEQ++).toString(36)}`;
  private defs: string[] = [];
  private n = 0;
  private memo = new Map<string, string>();
  id(tag = 'i'): string {
    return `${this.prefix}-${tag}${(this.n++).toString(36)}`;
  }
  def(markup: string): void {
    this.defs.push(markup);
  }
  defsMarkup(): string {
    return this.defs.join('');
  }
  once(key: string, build: (id: string) => string): string {
    let id = this.memo.get(key);
    if (!id) {
      id = this.id('m');
      this.memo.set(key, id);
      this.def(build(id));
    }
    return id;
  }
  blur(std: number): string {
    return this.once(`b${std}`, (id) => `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${std}"/></filter>`);
  }
  clip(d: string): string {
    const id = this.id('c');
    this.def(`<clipPath id="${id}"><path d="${d}"/></clipPath>`);
    return id;
  }
  lin(a: P, b: P, s: Stop[]): string {
    const id = this.id('g');
    this.def(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}">${stops(s)}</linearGradient>`);
    return id;
  }
  rad(c: P, r: number, s: Stop[]): string {
    const id = this.id('r');
    this.def(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${f(c[0])}" cy="${f(c[1])}" r="${f(r)}">${stops(s)}</radialGradient>`);
    return id;
  }
  /** Fabric grain: fine fractal noise rendered as dark + light specks. */
  grain(): string {
    return this.once('grain', (id) =>
      `<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.2 0 0 0 -0.95" result="d"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -2.2 0 0 0 1.25" result="l"/><feMerge><feMergeNode in="d"/><feMergeNode in="l"/></feMerge></filter>`,
    );
  }
}

/* ------------------------------------------------------------------ marks */
export const strokePath = (d: string, color: string, w: number, op: number, extra = '') =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${f(w)}" stroke-opacity="${op}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
/** Soft fold shadow / highlight: a blurred round stroke. */
export const fold = (doc: Doc, d: string, color: string, w: number, op: number, blur = 10) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${f(w)}" stroke-opacity="${op}" stroke-linecap="round" filter="url(#${doc.blur(blur)})"/>`;
/** Dashed topstitch line. */
export const stitch = (d: string, color: string, op = 0.55, w = 1.8, dash = '7 5') =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-opacity="${op}" stroke-dasharray="${dash}" stroke-linecap="round"/>`;
export const stitchOn = (c: string) => (isDark(c) ? shade(c, 0.32) : shade(c, -0.28));
export const seamOn = (c: string) => (isDark(c) ? '#000000' : shade(c, -0.4));
export const edgeOn = (c: string) => (isDark(c) ? mix(c, '#000000', 0.6) : shade(c, -0.36));

export interface PartOpts {
  d: string;
  fill: string;
  /** pattern / print on the base, inside the clip, below the shading */
  content?: string;
  shade?: string;
  grain?: number;
  /** inner rim darkening */
  rim?: number;
  outline?: string;
}

/** One shaded panel: base + clipped pattern + shading + grain + soft rim + crisp outline. */
export function part(doc: Doc, o: PartOpts): string {
  const clip = doc.clip(o.d);
  const grain = o.grain ? `<rect x="-700" y="-400" width="1400" height="1700" filter="url(#${doc.grain()})" opacity="${o.grain}"/>` : '';
  const rim = o.rim ? `<path d="${o.d}" fill="none" stroke="#000" stroke-width="26" stroke-opacity="${o.rim}" filter="url(#${doc.blur(9)})"/>` : '';
  const outline = o.outline ? `<path d="${o.d}" fill="none" stroke="${o.outline}" stroke-width="2" stroke-opacity=".7" stroke-linejoin="round"/>` : '';
  return `<g><path d="${o.d}" fill="${o.fill}"/><g clip-path="url(#${clip})">${o.content ?? ''}${o.shade ?? ''}${grain}${rim}</g>${outline}</g>`;
}
