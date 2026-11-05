// Bridge to the garment module (src/lib/garments) — used ONLY for the jersey-print preview: an illustrative back of
// the shirt (coloured from the photo's measured tone, club keywords for stripes) with the shopper's name & number.
// The real product photos stay real; the preview is labelled "Parapamje ilustruese e stampimit".
import { garmentForProduct, garmentSvg } from '@/lib/garments';
import type { Product } from '@/lib/types';

/** Square back view of a jersey with name & number as an SVG string, or null when it cannot be drawn. */
export function jerseyBackSvg(product: Product, print: { name?: string; number?: string }, frame: 'square' | 'portrait' = 'square'): string | null {
  try {
    return garmentSvg({ ...garmentForProduct(product), view: 'back', frame, print: { name: print.name ?? '', number: print.number ?? '' } });
  } catch {
    return null;
  }
}
