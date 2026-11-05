// DM list ("Lista DM") — helpers shared by the product page, product cards, the header drawer and /lista-ofertes.
import { useMemo } from 'react';
import { toast } from 'sonner';
import type { InquiryLine, Lang, Product, QuoteListItem } from '@/lib/types';
import { interpolate, lt, useDict, useL, useLang } from '@/i18n';
import { cartKey, useUi } from '@/store/ui';
import { useDb } from '@/store/db';
import { optionsLabel, unitPrice } from '@/lib/pricing';
import { num } from '@/lib/format';
import { pluralOne } from '@/site/components/utility/shared';
import { needsQuote } from '@/site/components/quote';
import { buildDmMessage, type DmContext, type DmItem } from '@/site/components/dm';
import { QL } from './dict';

/** Highest quantity per line. */
export const MAX_QTY = 20;

/* ------------------------------------------------------------------ */
/* Resolved lines                                                       */
/* ------------------------------------------------------------------ */
export interface QuoteLineView {
  item: QuoteListItem;
  product: Product;
}

/** The shopper's list with products resolved (unpublished or deleted products are skipped). */
export function useQuoteLines(): QuoteLineView[] {
  const list = useUi((s) => s.quoteList);
  const products = useDb((s) => s.products);
  return useMemo(() => {
    const byId = new Map(products.map((p) => [p.id, p]));
    return list.flatMap((item) => {
      const product = byId.get(item.productId);
      return product && product.status === 'active' ? [{ item, product }] : [];
    });
  }, [list, products]);
}

/** "3 pjesë · 4 copë" */
export function listSummary(lines: { item: { qty: number } }[], lang: Lang) {
  const tr = (k: keyof (typeof QL)['me'], vars?: Record<string, string | number>) => interpolate(QL[lang][k], vars);
  const n = lines.length;
  const pcs = lines.reduce((s, l) => s + l.item.qty, 0);
  return n === pcs ? tr(pluralOne(n, lang) ? 'products_one' : 'products_many', { n }) : `${tr(pluralOne(n, lang) ? 'products_one' : 'products_many', { n })} · ${tr('pcs', { n: num(pcs, lang) })}`;
}

export function useListSummary(lines: QuoteLineView[]) {
  const lang = useLang();
  return listSummary(lines, lang);
}

/** Lines that still need a size before they can be sent. */
export const missingSize = (lines: QuoteLineView[]) => lines.filter(({ item, product }) => product.options.some((o) => o.id === 'size') && !item.options.size);

/* ------------------------------------------------------------------ */
/* Message text — the DM (shopper's language) and the CMS summary (sq)   */
/* ------------------------------------------------------------------ */
export function dmItems(lines: QuoteLineView[], lang: Lang): DmItem[] {
  return lines.map(({ item, product }) => {
    const details = [optionsLabel(product, item.options, lang), item.note?.trim()].filter(Boolean).join(' · ');
    return { name: lt(product.name, lang), qty: item.qty, ...(details ? { details } : {}), ...(needsQuote(product) ? {} : { price: unitPrice(product, item.options) }) };
  });
}

/** The whole list as one DM. */
export function listMessage(lines: QuoteLineView[], lang: Lang, contact: DmContext = {}) {
  return buildDmMessage({ kind: 'list', items: dmItems(lines, lang), ...contact }, lang);
}

/** Numbered lines for the CMS message (Albanian): "1. Nike NOCTA Tracksuit — Madhësia: L — 1 copë". */
export function summaryText(lines: QuoteLineView[], lang: Lang = 'sq') {
  return lines
    .map(({ item, product }, i) => [`${i + 1}. ${lt(product.name, lang)}`, optionsLabel(product, item.options, lang), interpolate(QL[lang].pcs, { n: item.qty }), item.note?.trim()].filter(Boolean).join(' — '))
    .join('\n');
}

/** Lines as stored on the CMS inquiry — option summary in the shop's language (Albanian). */
export function inquiryLines(lines: QuoteLineView[], lang: Lang = 'sq'): InquiryLine[] {
  return lines.map(({ item, product }) => {
    const options = optionsLabel(product, item.options, lang);
    return { productId: product.id, qty: item.qty, ...(options ? { options } : {}), ...(item.note?.trim() ? { note: item.note.trim() } : {}) };
  });
}

/* ------------------------------------------------------------------ */
/* Actions                                                              */
/* ------------------------------------------------------------------ */
/** Add to the list (+ toast with "Shiko listën"). */
export function useAddToQuote() {
  const t = useDict(QL);
  const l = useL();
  const lang = useLang();
  const add = useUi((s) => s.addToQuote);
  const setOpen = useUi((s) => s.setQuoteOpen);
  return (product: Product, qty: number, options: Record<string, string>) => {
    add({ productId: product.id, qty, options });
    const opts = optionsLabel(product, options, lang);
    toast.success(t('added'), {
      description: [l(product.name), opts, t('pcs', { n: num(qty, lang) })].filter(Boolean).join(' · '),
      action: { label: t('viewList'), onClick: () => setOpen(true) },
    });
  };
}

/** Pieces of this product already in the list (any options). */
export function useQtyInList(productId: string) {
  return useUi((s) => s.quoteList.reduce((n, q) => (q.productId === productId ? n + q.qty : n), 0));
}

/** Change the size of a list line (lines with the same product + options merge). */
export function setQuoteSize(key: string, size: string) {
  useUi.setState((s) => {
    const line = s.quoteList.find((q) => q.key === key);
    if (!line) return {};
    const options = { ...line.options, size };
    const newKey = cartKey(line.productId, options, false);
    if (newKey === key) return {};
    const clash = s.quoteList.find((q) => q.key === newKey);
    if (clash) return { quoteList: s.quoteList.filter((q) => q.key !== key).map((q) => (q.key === newKey ? { ...q, qty: Math.min(MAX_QTY, q.qty + line.qty) } : q)) };
    return { quoteList: s.quoteList.map((q) => (q.key === key ? { ...q, options, key: newKey } : q)) };
  });
}
