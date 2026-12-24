import { useMemo } from 'react';
import type { Product } from '@/lib/types';
import { useActiveProducts } from '@/store/hooks';

/**
 * Who and what explodes on a page: cut-outs of the pieces that are really listed there, and a person wearing one of them.
 * Files: /images/cut/<number>.webp (garments) and /images/cut/model-*.webp (people), each with a -sm version for phones.
 */
const GARMENTS = new Set('201 202 203 204 205 301 303 304 305 306 307 310 401 402 405 406 407 410 411 412 414 415 417 504 505 506 507 511 513 601 602 603 607 608 614 615'.split(' '));
const PEOPLE: Record<string, string> = { '103': 'navy', '104': 'burgundy', '106': 'yellow', '207': 'leather', '208': 'puffer', '212': 'shearling', '401': 'ten', '508': 'hood', '510': 'smoke', '517': 'crew', '520': 'citrus' };
/** Seen from head to toe: they can also fly around like a garment. */
const DANCERS = ['103', '104'];

export interface Cast {
  /** a person in the middle … */
  model?: string;
  /** … or one big garment */
  front?: string;
  /** the piece the person wears, or the big garment itself */
  wearing?: Product;
  pieces: string[];
}

/** "p-401" → "401". Nothing once the shop has replaced the product's own photo: the cut-out would show something else. */
const num = (p: Product) => (p.status === 'active' && p.images[0]?.includes(`/p/${p.id.slice(2)}-`) ? p.id.slice(2) : '');
export const garmentCut = (p: Product) => (GARMENTS.has(num(p)) ? `/images/cut/${num(p)}.webp` : undefined);
export const personCut = (p: Product) => (PEOPLE[num(p)] ? `/images/cut/model-${PEOPLE[num(p)]}.webp` : undefined);

/** `prefer`: product numbers for the middle, first one that is listed wins. */
export function castOf(products: Product[], prefer: string[] = [], max = 6): Cast {
  const wearing =
    prefer.map((n) => products.find((p) => num(p) === n)).find((p) => p && (personCut(p) || garmentCut(p))) ?? products.find(personCut) ?? products.find(garmentCut);
  const model = wearing && personCut(wearing);
  const front = wearing && !model ? garmentCut(wearing) : undefined;
  const rest = products.filter((p) => p !== wearing);
  let pieces = rest.map(garmentCut).filter((x): x is string => !!x);
  // spread over the whole list, so neighbours in the catalogue (same cut, other colour) do not end up side by side
  // (and shifted per lead, so not every page shows the same six)
  if (pieces.length > max) {
    const shift = Number(prefer[0] ?? 0) % 7;
    pieces = Array.from({ length: max }, (_, i) => pieces[(shift + Math.floor((i * pieces.length) / max)) % pieces.length]);
  }
  if (pieces.length < 3) pieces = [...pieces, ...rest.filter((p) => DANCERS.includes(num(p))).map((p) => personCut(p)!)];
  return { model, front, wearing, pieces };
}

/** castOf() for the whole shop. `lead` must be a constant (LEADS.x). */
export function useCast(lead?: string[]): Cast {
  const products = useActiveProducts();
  return useMemo(() => castOf(products, lead), [products, lead]);
}

/** Middle of the stage per page (product numbers). */
export const LEADS: Record<string, string[]> = {
  all: ['103', '510'],
  'cat-trenerka': ['106'],
  'cat-jakne': ['212', '208'],
  'cat-windbreakers': ['304'],
  'cat-dresa': ['401'],
  'cat-duksa': ['517', '510'],
  'cat-maica': ['603'],
  meshkuj: ['207', '212'],
  femra: ['208', '517'],
  racing: ['204', '201'],
  retro: ['412'],
  futboll: ['401'],
  drop: ['104', '208'],
  top: ['510', '201'],
  sale: ['106', '104'],
  about: ['520', '517'],
  services: ['207', '517'],
  contact: ['208', '103'],
  blog: ['212', '510'],
  cart: ['517', '510'],
  lost: ['412', '201'],
  page: ['407', '603'],
};
