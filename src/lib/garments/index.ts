/**
 * Illustrative shirt for the jersey-print preview ("Parapamje ilustruese e stampimit"); real photos everywhere else.
 *   garmentSvg({ ...garmentForProduct(product), view: 'back', print: { name: 'KRASNIQI', number: '10' } })
 * → self-contained SVG string: viewBox 1200×1500 (1200×1200 with `frame: 'square'`), transparent unless
 * `background: true`, ids unique per call — safe for `dangerouslySetInnerHTML`.
 */
import { Doc, f } from './kit';
import { renderShirt, shirtBBox } from './shirt';
import type { GarmentInput } from './types';

export type { Collar, Fabric, GarmentInput, GarmentOptions, GarmentPattern, GarmentPrint, GarmentSpec, GarmentType, GarmentView } from './types';
export { garmentForProduct, type ProductLike } from './product';
export { normalizePrint, PRINT_FONT, PRINT_LIMITS } from './print';

/** Self-contained SVG of one shirt, front or back, optionally with a name/number print on the back. */
export function garmentSvg(input: GarmentInput & { frame?: 'portrait' | 'square' }): string {
  const doc = new Doc();
  const W = 1200;
  const H = input.frame === 'square' ? 1200 : 1500;
  const [x0, y0, x1, y1] = shirtBBox(input);
  const k = Math.min((W * 0.88) / (x1 - x0), (H * 0.8) / (y1 - y0));
  const body = renderShirt(doc, input, input.view ?? 'front', input.print);
  const place = `translate(${f(W / 2 - 6)} ${f(H / 2 - 8)}) scale(${k.toFixed(4)}) translate(${f(-(x0 + x1) / 2)} ${f(-(y0 + y1) / 2)})`;
  let bg = '';
  if (input.background) {
    const g = doc.lin([0, 0], [0, H], [[0, '#ecebe6', 1], [1, '#e3e1db', 1]]);
    const v = doc.rad([W / 2, H * 0.46], H * 0.8, [[0, '#5a4a38', 0], [0.62, '#5a4a38', 0.02], [1, '#5a4a38', 0.16]]);
    bg = `<rect width="${W}" height="${H}" fill="url(#${g})"/><rect width="${W}" height="${H}" fill="url(#${v})"/>`;
  }
  const title = input.label ? `<title>${input.label.replace(/[<&>]/g, '')}</title>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" style="display:block" role="img">${title}<defs>${doc.defsMarkup()}</defs>${bg}<g transform="${place}">${body}</g></svg>`;
}
