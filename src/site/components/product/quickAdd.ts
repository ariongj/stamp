import { toast } from 'sonner';
import type { Product } from '@/lib/types';
import { defaultOptions } from '@/lib/pricing';
import { lineImage } from '@/lib/images';
import { asset } from '@/lib/paths';
import { thumb } from '@/lib/utils';
import { useUi } from '@/store/ui';
import { useL } from '@/i18n';
import { needsQuote } from '@/site/components/quote';
import { flyToCart } from '@/site/motion/fly';

/** Pieces that can go into the bag straight from a card: a size, a price and stock (jerseys: without a print). */
export function canQuickAdd(p: Product) {
  return p.stock > 0 && !needsQuote(p) && p.options.some((o) => o.id === 'size' && o.values.length > 0);
}

/** One tap on a size: the piece flies into the bag. `labels`: "added" and "open the bag" in the shopper's language. */
export function useQuickAdd(labels: { added: string; open: string }) {
  const l = useL();
  const addToCart = useUi((s) => s.addToCart);
  const setCartOpen = useUi((s) => s.setCartOpen);
  return (product: Product, sizeId: string, from: Element | null) => {
    const options = { ...defaultOptions(product), size: sizeId };
    addToCart({ productId: product.id, qty: 1, options, installation: false });
    const size = product.options.find((o) => o.id === 'size')?.values.find((v) => v.id === sizeId);
    flyToCart(from, asset(thumb(lineImage(product, options))));
    toast.success(labels.added, { description: `${l(product.name)}${size ? ` · ${l(size.label)}` : ''}`, action: { label: labels.open, onClick: () => setCartOpen(true) } });
  };
}
