import { Doc, f, shade, isDark } from './kit';
import type { GarmentPrint } from './types';

/** Font of the name/number print — the site loads Archivo (variable, wdth axis). */
export const PRINT_FONT = "'Archivo Variable', 'Arial Narrow', sans-serif";
const FONT_STYLE = "font-stretch:70%;font-variation-settings:'wdth' 70";
export const PRINT_LIMITS = { name: 12, number: 2 } as const;

/** Advance widths (thousandths of an em) of Archivo 800 at 70 % width, measured in Chromium — lets long
    names shrink to fit across the shoulders without measuring text in the DOM. */
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 .-\'';
const WIDTHS = [552, 538, 557, 556, 504, 447, 592, 564, 261, 469, 558, 456, 727, 567, 599, 520, 599, 551, 505, 503, 556, 527, 761, 539, 533, 509, 468, 417, 461, 467, 459, 468, 469, 431, 459, 468, 200, 234, 260, 213];
const adv = (s: string) => [...s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')].reduce((w, c) => w + (WIDTHS[GLYPHS.indexOf(c)] ?? 560) / 1000, 0);

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Uppercase, trim and clamp what the customer typed (name ≤ 12 chars, number ≤ 2 digits). */
export function normalizePrint(p?: GarmentPrint): { name: string; number: string } {
  const name = (p?.name ?? '').toLocaleUpperCase('sq').replace(/\s+/g, ' ').trim().slice(0, PRINT_LIMITS.name);
  const number = (p?.number ?? '').replace(/\D/g, '').slice(0, PRINT_LIMITS.number);
  return { name, number };
}

export interface PrintBox {
  nameY: number; // name baseline
  numTop: number; // number cap top / baseline
  numBottom: number;
  width: number; // usable width across the back
}

/**
 * Player-style back print: name gently arched above a large athletic number. Drawn inside the body clip,
 * under the fold shading, so the print follows the fabric.
 */
export function printMarkup(doc: Doc, p: GarmentPrint | undefined, color: string, outline: string | undefined, box: PrintBox): string {
  const { name, number } = normalizePrint(p);
  if (!name && !number) return '';
  const out: string[] = [];
  const shadow = doc.blur(2.4);
  const stroke = outline ?? (isDark(color) ? shade(color, -0.18) : shade(color, -0.12));
  const font = `font-family="${PRINT_FONT}" font-weight="800" style="${FONT_STYLE}"`;

  if (name) {
    const ls = 0.035;
    const em = adv(name) + ls * (name.length - 1);
    const size = Math.min(94, (box.width * 0.9) / em);
    const R = 820;
    const arc = doc.id('arc');
    const half = 0.62;
    const cy = box.nameY + R;
    doc.def(
      `<path id="${arc}" d="M${f(-R * Math.sin(half))},${f(cy - R * Math.cos(half))} A${R},${R} 0 0 1 ${f(R * Math.sin(half))},${f(cy - R * Math.cos(half))}"/>`,
    );
    const t = (extra: string) =>
      `<text ${font} font-size="${f(size)}" letter-spacing="${f(size * ls)}" text-anchor="middle" ${extra}><textPath href="#${arc}" startOffset="50%">${esc(name)}</textPath></text>`;
    out.push(`<g filter="url(#${shadow})" opacity=".35" transform="translate(2 3)">${t('fill="#000"')}</g>`);
    out.push(t(`fill="${color}"${outline ? ` stroke="${stroke}" stroke-width="${f(size * 0.11)}" paint-order="stroke" stroke-linejoin="round"` : ''}`));
  }
  if (number) {
    const cap = box.numBottom - box.numTop;
    let size = cap / 0.72;
    const em = adv(number) - 0.04 * (number.length - 1);
    size = Math.min(size, (box.width * 0.8) / em);
    const y = box.numBottom;
    const t = (extra: string) =>
      `<text x="0" y="${f(y)}" ${font} font-size="${f(size)}" letter-spacing="${f(-size * 0.04)}" text-anchor="middle" ${extra}>${esc(number)}</text>`;
    out.push(`<g filter="url(#${shadow})" opacity=".35" transform="translate(3 5)">${t('fill="#000"')}</g>`);
    out.push(t(`fill="${color}"${outline ? ` stroke="${stroke}" stroke-width="${f(size * 0.05)}" paint-order="stroke" stroke-linejoin="round"` : ''}`));
  }
  return `<g class="sw-print">${out.join('')}</g>`;
}
