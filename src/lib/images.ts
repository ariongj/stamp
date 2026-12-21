import type { Product } from './types';

/** Photo of a configured piece: the chosen colour's own photo when it has one, else the main photo. */
export function lineImage(p: Pick<Product, 'images' | 'options'>, options?: Record<string, string>): string {
  for (const o of p.options) {
    const v = options && o.values.find((x) => x.id === options[o.id]);
    if (v?.image) return v.image;
  }
  return p.images[0] ?? '';
}
