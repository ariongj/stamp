// Ready-made DM texts (Instagram / WhatsApp). Plain text, short, in the shopper's language (Albanian by default):
// product names, size / colour / print, quantity, the total when it is known and the customer's city.
import { interpolate, lt } from '@/i18n';
import { money as fmtMoney } from '@/lib/format';
import { optionsLabel, unitPrice, type Totals } from '@/lib/pricing';
import type { Lang, Order, Product } from '@/lib/types';
import { needsQuote } from '@/site/components/quote';
import { DM } from './dict';
import { useDb } from '@/store/db';

/** money() with plain spaces — Intl's narrow / no-break spaces look odd once pasted into a chat. */
const money = (v: number, lang: Lang) => fmtMoney(v, lang).replace(/[  ]/g, ' ');

/** One piece in a message. `price` = unit price; leave it out for "Çmimi në DM" pieces. */
export interface DmItem {
  name: string;
  qty: number;
  /** "Madhësia: M · Stampim: KRASNIQI 10" (optionsLabel) */
  details?: string;
  price?: number;
}

/** Whatever we know about the customer — every field is optional. */
export interface DmContext {
  name?: string;
  phone?: string;
  city?: string;
  instagram?: string;
  note?: string;
}

export type DmMessageInput =
  /** A single piece from the product page ("Rezervo në DM"). */
  | ({ kind: 'product'; item: DmItem } & DmContext)
  /** The whole cart / checkout ("Porosit në DM"). */
  | ({ kind: 'order'; items: DmItem[]; shipping?: number | null; total?: number; payment?: string } & DmContext)
  /** A placed order (success page) — number + lines + total. */
  | ({ kind: 'placed'; number: string; items: DmItem[]; total: number; payment?: string } & DmContext)
  /** The DM list (/lista-ofertes). */
  | ({ kind: 'list'; items: DmItem[] } & DmContext)
  /** Quick questions from the floating DM button. */
  | ({ kind: 'ask'; topic: 'size' | 'price' | 'track' | 'general'; product?: string; orderNumber?: string } & DmContext);

/** The shop's name as it stands in Settings right now. */
const shopName = () => useDb.getState().settings.companyName;

/**
 *   Përshëndetje!
 *   Dua të porosis:
 *   1. Matchday Home — Crimson — Madhësia: M · Stampim: KRASNIQI 10 — 1 copë × 30,00 €
 *   Dërgesa: 3,00 €
 *   Totali: 33,00 €
 *   Qyteti: Prizren
 */
export function buildDmMessage(input: DmMessageInput, lang: Lang = 'sq', shop = shopName()): string {
  const t = (k: keyof (typeof DM)['sq'], vars?: Record<string, string | number>) => interpolate(DM[lang][k] ?? DM.sq[k], vars);
  const out: string[] = [t('m_hello', { shop })];

  const line = (it: DmItem, i?: number) => {
    const qty = t('m_pcs', { n: it.qty });
    const price = it.price != null && it.price > 0 ? `${qty} × ${money(it.price, lang)}` : `${qty} (${t('m_priceDm')})`;
    return [`${i != null ? `${i + 1}. ` : ''}${it.name}`, it.details, price].filter(Boolean).join(' — ');
  };
  const contact = (c: DmContext, withName = true) => {
    const rows: string[] = [];
    if (withName && c.name?.trim()) rows.push(`${t('m_name')}: ${c.name.trim()}`);
    if (c.city?.trim()) rows.push(`${t('m_city')}: ${c.city.trim()}`);
    if (c.phone?.trim()) rows.push(`${t('m_phone')}: ${c.phone.trim()}`);
    if (c.instagram?.trim()) rows.push(`${t('m_ig')}: @${c.instagram.trim().replace(/^@/, '')}`);
    if (c.note?.trim()) rows.push(`${t('m_note')}: ${c.note.trim()}`);
    return rows;
  };

  switch (input.kind) {
    case 'product': {
      out.push(t('m_product'), line(input.item), ...contact(input), t('m_available'));
      break;
    }
    case 'list': {
      out.push(t('m_list'), ...input.items.map(line), ...contact(input), t('m_available'));
      break;
    }
    case 'order': {
      out.push(t('m_order'), ...input.items.map(line));
      const unpriced = input.items.some((it) => !(it.price && it.price > 0));
      if (input.shipping != null) out.push(`${t('m_shipping')}: ${input.shipping > 0 ? money(input.shipping, lang) : t('m_shipFree')}`);
      const totalLabel = unpriced ? t('m_totalPlus') : input.shipping == null ? t('m_totalNoShip') : t('m_total');
      if (input.total != null && input.total > 0) out.push(`${totalLabel}: ${money(input.total, lang)}`);
      if (input.payment) out.push(`${t('m_payment')}: ${input.payment}`);
      out.push(...contact(input), t('m_confirm'));
      break;
    }
    case 'placed': {
      out.push(t('m_orderNo', { n: input.number }), ...input.items.map(line), `${t('m_total')}: ${money(input.total, lang)}`);
      if (input.payment) out.push(`${t('m_payment')}: ${input.payment}`);
      out.push(...contact(input), t('m_orderQuestion'));
      break;
    }
    case 'ask': {
      const p = input.product;
      if (input.topic === 'size') out.push(p ? t('m_askSizeProduct', { name: p }) : t('m_askSize'));
      else if (input.topic === 'price') out.push(p ? t('m_askPriceProduct', { name: p }) : t('m_askPrice'));
      else if (input.topic === 'track') out.push(input.orderNumber ? t('m_track', { n: input.orderNumber }) : t('m_trackEmpty'));
      else out.push(p ? `${t('m_product')} ${p}` : t('m_general'));
      out.push(...contact(input));
      break;
    }
  }
  return out.join('\n');
}

/* ------------------------------------------------------------------ */
/* Items from the shop's data                                           */
/* ------------------------------------------------------------------ */
/** A product with the chosen options (size, colour, print). Price is left out for "Çmimi në DM" pieces. */
export function dmItem(product: Product, options: Record<string, string>, qty: number, lang: Lang): DmItem {
  const details = optionsLabel(product, options, lang);
  return { name: lt(product.name, lang), qty, ...(details ? { details } : {}), ...(needsQuote(product) ? {} : { price: unitPrice(product, options) }) };
}

/** Every cart line (useCart / priceCart). */
export function dmItemsFromTotals(totals: Pick<Totals, 'lines'>, lang: Lang): DmItem[] {
  return totals.lines.map((l) => ({
    name: lt(l.product.name, lang),
    qty: l.item.qty,
    ...(l.optionsLabel ? { details: l.optionsLabel } : {}),
    ...(l.unitPrice > 0 ? { price: l.unitPrice } : {}),
  }));
}

/** Lines of a placed order (names and option labels as stored on the order). */
export function dmItemsFromOrder(order: Pick<Order, 'items'>): DmItem[] {
  return order.items.map((it) => ({ name: it.name, qty: it.qty, ...(it.options ? { details: it.options } : {}), ...(it.unitPrice > 0 ? { price: it.unitPrice } : {}) }));
}
