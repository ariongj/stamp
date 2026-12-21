// Geometry and text rules of the jersey name & number print. The blank-back photo (`Product.printBack.image`) shows the
// back of the shirt straight on, so the print can be laid over it 1:1 (coordinates in a 1000 × 1000 photo).

export const PRINT_LIMITS = { name: 12, number: 2 } as const;

/** Uppercase, trim and clamp what the customer typed (name ≤ 12 chars, number ≤ 2 digits). */
export function normalizePrint(p: { name?: string; number?: string }): { name: string; number: string } {
  const name = (p.name ?? '').toLocaleUpperCase('sq').replace(/\s+/g, ' ').trim().slice(0, PRINT_LIMITS.name);
  const number = (p.number ?? '').replace(/\D/g, '').slice(0, PRINT_LIMITS.number);
  return { name, number };
}

/** Advance widths (thousandths of an em) of Archivo 800 at 70 % width, measured in Chromium — long names shrink to fit
    across the shoulders without measuring text in the DOM. */
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 .-'";
const WIDTHS = [552, 538, 557, 556, 504, 447, 592, 564, 261, 469, 558, 456, 727, 567, 599, 520, 599, 551, 505, 503, 556, 527, 761, 539, 533, 509, 468, 417, 461, 467, 459, 468, 469, 431, 459, 468, 200, 234, 260, 213];
export const advance = (s: string) => [...s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')].reduce((w, c) => w + (WIDTHS[GLYPHS.indexOf(c)] ?? 560) / 1000, 0);

const CX = 494; // the spine of the shirt in the photo
const NAME = { base: 268, cap: 44, width: 330 };
const NUMBER = { base: 538, cap: 222, width: 290 };
const CAP = 0.7; // cap height of Archivo in em

export interface PrintText {
  text: string;
  x: number;
  y: number;
  size: number;
  spacing: number;
}

export function layoutPrint({ name, number }: { name: string; number: string }): { name?: PrintText; number?: PrintText } {
  const out: { name?: PrintText; number?: PrintText } = {};
  if (name) {
    const ls = 0.05;
    const size = Math.min(NAME.cap / CAP, NAME.width / (advance(name) + ls * (name.length - 1)));
    out.name = { text: name, x: CX, y: NAME.base, size, spacing: size * ls };
  }
  if (number) {
    const size = Math.min(NUMBER.cap / CAP, NUMBER.width / advance(number));
    out.number = { text: number, x: CX, y: NUMBER.base, size, spacing: -size * 0.02 };
  }
  return out;
}
