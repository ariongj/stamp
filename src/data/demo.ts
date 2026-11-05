// Realistic demo activity (orders + inquiries) so the CMS looks alive the moment it opens.
// Deterministic for a given seed and always relative to "now". Every person is fictional (@example.com);
// cities are the shipping-zone towns from the settings (Kosovo · Albania · North Macedonia).
import type { CartItem, Collection, Customer, Discount, Inquiry, Lang, Order, OrderEvent, OrderStatus, PaymentMethod, Product, Settings } from '@/lib/types';
import { priceCart } from '@/lib/pricing';
import { lt } from '@/i18n';
import { pick, rng, slugify, weighted } from '@/lib/utils';

const DAY = 86400000;

/* ------------------------------------------------------------------ */
/* People                                                              */
/* ------------------------------------------------------------------ */
// Staff first names (Gent, Era, Drita, Lirim, Blerim, Ana) are left out so customers never look like the team.
const FIRST = [
  'Arben', 'Blerta', 'Driton', 'Fatjona', 'Kushtrim', 'Liridona', 'Valon', 'Arta', 'Besart', 'Egzona', 'Granit', 'Leutrim', 'Albion', 'Erza',
  'Dafina', 'Jon', 'Ardit', 'Rina', 'Dardan', 'Endrit', 'Qendrim', 'Lorik', 'Diellza', 'Art', 'Elsa', 'Agnesa', 'Rinor', 'Florent',
];
const LAST = [
  'Krasniqi', 'Berisha', 'Gashi', 'Hoxha', 'Shala', 'Morina', 'Bytyqi', 'Kryeziu', 'Rexhepi', 'Hasani', 'Zeka', 'Sadiku', 'Musliu', 'Ramadani',
  'Xhaferi', 'Ademi', 'Bajrami', 'Iseni',
];
/** Albania: a few names more common there. */
const FIRST_AL = ['Klea', 'Ermal', 'Elira', 'Altin', 'Endrit', 'Flori', 'Arbër', 'Jonida', 'Kevin', 'Sara'];
const LAST_AL = ['Gjoni', 'Dervishi', 'Leka', 'Marku', 'Prifti', 'Çela', 'Kola', 'Hoxha', 'Brahimi'];
/** North Macedonia: the Albanian-speaking towns in the settings zone. */
const LAST_MK = ['Iseni', 'Xhaferi', 'Ademi', 'Bajrami', 'Memeti', 'Saliu', 'Jashari', 'Rexhepi'];

type Country = 'ks' | 'al' | 'mk';
const CITIES: Record<Country, (readonly [string, number])[]> = {
  ks: [
    ['Prishtinë', 24], ['Prizren', 7], ['Ferizaj', 7], ['Gjilan', 6], ['Pejë', 5], ['Gjakovë', 5], ['Mitrovicë', 5], ['Fushë Kosovë', 4],
    ['Vushtrri', 3], ['Podujevë', 3], ['Lipjan', 2], ['Suharekë', 2], ['Drenas', 2], ['Rahovec', 1], ['Viti', 1], ['Kamenicë', 1],
  ],
  al: [['Tiranë', 9], ['Durrës', 3], ['Shkodër', 2], ['Vlorë', 1.5], ['Elbasan', 1], ['Korçë', 1], ['Kukës', 1]],
  mk: [['Shkup', 4.5], ['Tetovë', 4], ['Gostivar', 2], ['Kumanovë', 1], ['Strugë', 0.8], ['Kërçovë', 0.5], ['Dibër', 0.5]],
};
const STREETS: Record<Country, string[]> = {
  ks: ['Rr. Adem Jashari', 'Rr. Skënderbeu', 'Rr. Dëshmorët e Kombit', 'Rr. Nëna Terezë', 'Rr. Fehmi Agani', 'Rr. Agim Ramadani', 'Rr. Isa Boletini', 'Rr. Lidhja e Prizrenit', 'Rr. Ibrahim Rugova', 'Rr. Bajram Curri'],
  al: ['Rr. Myslym Shyri', 'Rr. e Durrësit', 'Rr. Ismail Qemali', 'Rr. Sami Frashëri', 'Rr. Naim Frashëri', 'Rr. Kavajës'],
  mk: ['Rr. Iliria', 'Rr. Skënderbeu', 'Rr. Marshall Tito', 'Rr. Ilindenska', 'Rr. Bedri Ismaili'],
};

const digits = (r: () => number, n: number) => Array.from({ length: n }, (_, i) => String(Math.floor(r() * 10) || (i === 0 ? 1 : 0))).join('');
/** Phone formats per country: +383 4x xxx xxx · +355 6x xxx xxxx · +389 7x xxx xxx */
function phoneFor(country: Country, r: () => number) {
  if (country === 'al') return `+355 6${pick(['7', '8', '9', '9'], r)} ${digits(r, 3)} ${digits(r, 4)}`;
  if (country === 'mk') return `+389 7${pick(['0', '1', '2', '5', '8'], r)} ${digits(r, 3)} ${digits(r, 3)}`;
  return `+383 4${pick(['3', '4', '4', '5', '8', '9'], r)} ${digits(r, 3)} ${digits(r, 3)}`;
}

/**
 * What the checkout stores beyond the shared Customer type: the zone name as `country` and the Instagram
 * handle (optional, without @) — so the CMS can show "Durrës, Shqipëri" and link the DM thread.
 */
export type DemoCustomer = Customer & { country?: string; instagram?: string };
const ZONE_NAME: Record<Country, string> = { ks: 'Kosovë', al: 'Shqipëri', mk: 'Maqedoni e Veriut' };

/** A plausible handle: arben.k · arben_krasniqi · arbenk10 (fictional). */
function handleFor(first: string, last: string, r: () => number) {
  const f = slugify(first).replace(/-/g, '');
  const l = slugify(last).replace(/-/g, '');
  return pick([`${f}.${l[0]}`, `${f}_${l}`, `${f}${l[0]}${Math.floor(r() * 90) + 10}`, `${f}.${l}`], r);
}

function person(r: () => number, country: Country = weighted([['ks', 70], ['al', 18], ['mk', 12]] as const, r)): DemoCustomer {
  const firstName = country === 'al' && r() < 0.6 ? pick(FIRST_AL, r) : pick(FIRST, r);
  const lastName = country === 'al' && r() < 0.6 ? pick(LAST_AL, r) : country === 'mk' && r() < 0.7 ? pick(LAST_MK, r) : pick(LAST, r);
  // about half the shoppers leave their Instagram handle (the shop confirms many orders by DM)
  const ig = r() < 0.55 ? handleFor(firstName, lastName, r) : '';
  return {
    firstName,
    lastName,
    email: `${slugify(firstName)}.${slugify(lastName)}${Math.floor(r() * 90) + 10}@example.com`,
    phone: phoneFor(country, r),
    city: weighted(CITIES[country], r),
    address: `${pick(STREETS[country], r)} ${Math.floor(r() * 140) + 1}`,
    country: ZONE_NAME[country],
    ...(ig ? { instagram: ig } : {}),
  };
}

/* ------------------------------------------------------------------ */
/* Lines — size, colour and the jersey name & number print             */
/* ------------------------------------------------------------------ */
/** Size popularity — only the sizes a product really has are drawn (their own labels, lowercased). */
const SIZE_W: Record<string, number> = { xs: 2, s: 9, m: 30, l: 32, xl: 20, xxl: 9, xxxl: 3 };
const NUMBERS = ['10', '7', '9', '11', '8', '4', '23', '99', '17', '1', '5', '21', '14', '3'];
/** Jerseys (`cat-dresa`) carry the name & number print option. */
const isJersey = (p: Product) => p.categoryId === 'cat-dresa';
/** What the "2 jerseys −10 %" collection holds (Dresa klubesh = jerseys tagged futboll). */
const isClubJersey = (p: Product) => isJersey(p) && (p.tags ?? []).includes('futboll');
const fold = (s: string) => s.normalize('NFKD').replace(/[̀-ͯ]/g, '');

/** Print text as the storefront personaliser stores it: up to 12 letters, up to 2 digits. */
export function printText(name: string) {
  return fold(name).toUpperCase().replace(/[^A-Z ]/g, '').slice(0, 12).trim();
}

function lineFor(p: Product, cust: Customer, r: () => number, qty = 1, printChance = 0.42): CartItem {
  const options: Record<string, string> = {};
  for (const o of p.options) {
    if (!o.values.length) continue;
    if (o.id === 'size') options.size = weighted(o.values.map((v) => [v.id, SIZE_W[v.id] ?? 5] as const), r);
    // the first colour is the one in the photo — most people take that one
    else if (o.id === 'color') options.color = r() < 0.6 ? o.values[0].id : pick(o.values, r).id;
    else if (o.id === 'print') {
      if (r() < printChance) {
        options.print = 'custom';
        // most people print their own surname; some a first name (a gift for a brother, a kid)
        options.printName = printText(r() < 0.7 ? cust.lastName : pick(FIRST, r));
        options.printNumber = pick(NUMBERS, r);
      } else options.print = 'none';
    } else options[o.id] = o.values[0].id;
  }
  return { key: '', productId: p.id, qty, options, installation: false };
}

/** Jacket season (November), jerseys all year (World Cup 2026 shirts), windbreakers less so in winter. */
const CATEGORY_W: Record<string, number> = { 'cat-dresa': 1.3, 'cat-jakne': 1.2, 'cat-trenerka': 1, 'cat-duksa': 1.05, 'cat-maica': 0.9, 'cat-windbreakers': 0.65 };

/* ------------------------------------------------------------------ */
/* Statuses                                                            */
/* ------------------------------------------------------------------ */
function statusFor(ageDays: number, r: () => number): OrderStatus {
  if (ageDays < 0.5) return r() < 0.8 ? 'new' : 'confirmed';
  if (ageDays < 1.5) return weighted([['confirmed', 4], ['processing', 3], ['new', 0.6]] as const, r);
  if (ageDays < 4) return weighted([['processing', 2], ['shipped', 5], ['cancelled', 0.15]] as const, r);
  if (ageDays < 8) return weighted([['shipped', 3], ['completed', 5], ['cancelled', 0.25]] as const, r);
  return weighted([['completed', 16], ['cancelled', 0.55]] as const, r);
}

/** No installation step for a clothing shop — orders go new → confirmed → processing (packing) → shipped → completed. */
const FLOW: OrderStatus[] = ['new', 'confirmed', 'processing', 'shipped', 'completed'];
const CANCEL_NOTES = [
  'Klienti nuk u përgjigj në telefon për konfirmim',
  'Klienti e anuloi në DM — do ta porosisë në madhësi tjetër',
  'Porosi e dyfishtë — klienti e porositi edhe në DM',
];

interface OrderSpec {
  cart: CartItem[];
  customer: DemoCustomer;
  created: Date;
  pay: PaymentMethod;
  status: OrderStatus;
  lang: Lang;
  codes?: string[];
  tags?: string[];
  note?: string;
}

/**
 * Orders over the last 90 days, busiest on Fridays and weekends and in the days right after a drop.
 * Only priced products are sold online ("Çmimi në DM" pieces go through Instagram and the contacts inbox);
 * a product can only appear after the day it dropped, and sold-out pieces only in older orders.
 * Every cart goes through the real pricing + discount engine with the order date as "now", so automatic
 * rules (free shipping, 2 jerseys −10 %) and codes only apply inside their own window.
 */
export function generateOrders(products: Product[], settings: Settings, discounts: Discount[], collections: Collection[], now = new Date(), seed = 2026): Order[] {
  const r = rng(seed);
  const priced = products.filter((p) => !p.quoteOnly && p.status === 'active' && p.price > 0);
  if (!priced.length) return [];
  const prefix = settings.orderPrefix || 'SW-';
  const createdAt = (p: Product) => new Date(p.createdAt).getTime();
  const num = (p: Product) => Number(p.id.replace(/\D/g, '')) || 0;
  /** Sold-out pieces sold out a while ago: they only show up in orders older than 12–40 days (stable per product). */
  const soldOutBefore = (p: Product) => (p.stock > 0 ? 0 : 12 + (num(p) % 29));
  // the days the newest pieces dropped (Fresh Drop) — orders pick up right after
  const dropDays = priced.filter((p) => p.badges.includes('new')).map((p) => (now.getTime() - createdAt(p)) / DAY);

  // a handful of regulars who keep coming back (they make the VIP and returning segments)
  const regulars: DemoCustomer[] = Array.from({ length: 9 }, (_, i) => person(r, i < 6 ? 'ks' : i < 8 ? 'al' : 'mk'));
  const customers = new Set<string>();
  const specs: OrderSpec[] = [];
  const DAYS = 90;

  for (let day = DAYS; day >= 0; day--) {
    const date = new Date(now.getTime() - day * DAY);
    const dow = date.getDay();
    // weekly rhythm: Friday evening → Sunday is when people scroll and order
    const week = dow === 5 ? 1.45 : dow === 6 ? 1.4 : dow === 0 ? 1.25 : 0.72;
    const afterDrop = dropDays.some((d) => day <= d && d - day < 2);
    const trend = 0.36 + ((DAYS - day) / DAYS) * 0.48; // the shop grows over the quarter
    const mean = trend * week + (afterDrop ? 0.5 : 0);
    // low-variance draw (floor(mean + u)): every week looks like a real week, no long empty streaks
    let count = Math.floor(mean + r());
    if (day === 0) count = Math.max(count, 1);
    for (let i = 0; i < count; i++) {
      // evening peak (after work / school)
      const hour = weighted([[10, 1], [12, 1.4], [14, 1.4], [16, 1.6], [18, 2.2], [19, 2.6], [20, 3], [21, 3], [22, 2.2], [23, 1]] as const, r);
      const created = new Date(date);
      created.setHours(hour, Math.floor(r() * 60), Math.floor(r() * 60), 0);
      if (created > now) created.setTime(now.getTime() - (i + 3) * 61 * 60000);
      const ageDays = (now.getTime() - created.getTime()) / DAY;

      const available = priced.filter((pr) => createdAt(pr) <= created.getTime() && ageDays >= soldOutBefore(pr));
      if (!available.length) continue;
      const weights = available.map((pr) => {
        const sinceDrop = (created.getTime() - createdAt(pr)) / DAY;
        const fresh = sinceDrop < 4 ? 4 : sinceDrop < 12 ? 1.8 : 1;
        const best = pr.badges.includes('bestseller') ? 2.2 : 1;
        // sold-out pieces were the ones that moved fastest
        const gone = pr.stock === 0 ? 1.4 : 1;
        return [pr, Math.sqrt(pr.sold + 6) * fresh * best * gone * (CATEGORY_W[pr.categoryId] ?? 1)] as const;
      });

      const returning = specs.length > 3 && r() < 0.3;
      const customer = returning ? { ...pick(regulars, r) } : person(r);
      const nLines = weighted([[1, 6.5], [2, 2.8], [3, 0.7]] as const, r);
      const cart: CartItem[] = [];
      const used = new Set<string>();
      for (let k = 0; k < nLines; k++) {
        const prod = weighted(weights, r);
        if (used.has(prod.id)) continue;
        used.add(prod.id);
        cart.push(lineFor(prod, customer, r, r() < 0.07 ? 2 : 1));
      }
      // jersey fans often take two (the "2 jerseys −10 %" rule picks it up automatically)
      const clubJerseys = available.filter(isClubJersey);
      const only = cart.length === 1 ? available.find((x) => x.id === cart[0].productId) : undefined;
      if (only && isClubJersey(only) && r() < 0.32 && clubJerseys.length) {
        const other = pick(clubJerseys, r);
        if (other.id === only.id) cart[0].qty = 2;
        else cart.push(lineFor(other, customer, r));
      }

      const first = !customers.has(customer.email);
      customers.add(customer.email);
      // codes people typed: the welcome code on a first order, DROP5 / the summer code while they are live
      const live = (code: string) =>
        discounts.find((d) => d.code === code && d.status === 'active' && new Date(d.startsAt) <= created && (!d.endsAt || new Date(d.endsAt) > created));
      const y = r();
      const codes = first && y < 0.16 && live('MIRESEVINI10') ? ['MIRESEVINI10'] : y > 0.62 && live('DROP5') ? ['DROP5'] : y > 0.7 && live('VERA15') ? ['VERA15'] : [];
      const lang: Lang = r() < 0.08 ? 'en' : 'sq';
      specs.push({ cart, customer, created, pay: r() < 0.21 ? 'card' : 'cod', status: statusFor(ageDays, r), lang, codes });
    }
  }

  // Hand-made orders for the walkthrough: a jersey with a name (order detail + invoice demo), a racing jacket,
  // a Carhartt hoodie, two printed national-team shirts, a NOCTA tracksuit.
  const has = (...ids: string[]) => ids.every((id) => priced.some((p) => p.id === id && p.stock > 0));
  const at = (hoursAgo: number) => new Date(now.getTime() - hoursAgo * 3600000);
  const line = (productId: string, options: Record<string, string>): CartItem => ({ key: '', productId, qty: 1, options, installation: false });
  const showcase: (OrderSpec | null)[] = [
    has('p-3697')
      ? {
          cart: [line('p-3697', { size: 'l', print: 'custom', printName: 'KRASNIQI', printNumber: '10' })],
          customer: { firstName: 'Arben', lastName: 'Krasniqi', email: 'arben.krasniqi@example.com', phone: '+383 44 318 207', city: 'Prishtinë', address: 'Rr. Fehmi Agani 41', country: 'Kosovë', instagram: 'arben.krasniqi10' },
          created: at(0.35),
          pay: 'cod',
          status: 'new',
          lang: 'sq',
        }
      : null,
    has('p-2941')
      ? {
          cart: [line('p-2941', { size: 'm' })],
          customer: { firstName: 'Klea', lastName: 'Gjoni', email: 'klea.gjoni@example.com', phone: '+355 69 412 7730', city: 'Tiranë', address: 'Rr. Myslym Shyri 28', country: 'Shqipëri', instagram: 'klea.gj' },
          created: at(1.6),
          pay: 'card',
          status: 'new',
          lang: 'sq',
        }
      : null,
    has('p-3984')
      ? {
          cart: [line('p-3984', { size: 'm' })],
          customer: { firstName: 'Liridona', lastName: 'Bytyqi', email: 'liridona.bytyqi@example.com', phone: '+383 45 771 204', city: 'Ferizaj', address: 'Rr. Adem Jashari 17', country: 'Kosovë' },
          created: at(4.8),
          pay: 'cod',
          status: 'new',
          lang: 'sq',
        }
      : null,
    has('p-3416', 'p-3388')
      ? {
          cart: [line('p-3416', { size: 'xl', print: 'custom', printName: 'ISENI', printNumber: '7' }), line('p-3388', { size: 'm', print: 'custom', printName: 'ARDIT', printNumber: '9' })],
          customer: { firstName: 'Besart', lastName: 'Iseni', email: 'besart.iseni@example.com', phone: '+389 70 245 118', city: 'Tetovë', address: 'Rr. Iliria 12', country: 'Maqedoni e Veriut', instagram: 'besart_iseni7' },
          created: at(20),
          pay: 'cod',
          status: 'confirmed',
          lang: 'sq',
          note: 'Dy fanella — njëra dhuratë për vëllain (ARDIT 9).',
        }
      : null,
    has('p-2040')
      ? {
          cart: [line('p-2040', { color: 'black', size: 'l' })],
          customer: { firstName: 'Granit', lastName: 'Zeka', email: 'granit.zeka@example.com', phone: '+383 49 602 318', city: 'Gjilan', address: 'Rr. Skënderbeu 63', country: 'Kosovë', instagram: 'granit.z' },
          created: at(27),
          pay: 'cod',
          status: 'processing',
          lang: 'sq',
        }
      : null,
  ];
  for (const s of showcase) if (s) specs.push(s);

  specs.sort((a, b) => a.created.getTime() - b.created.getTime());
  const orders: Order[] = [];
  let seq = 1001;
  const seenCustomers = new Set<string>();
  for (const s of specs) {
    const totals = priceCart(s.cart, products, settings, { lang: s.lang, codes: s.codes, discounts, collections, delivery: 'delivery', city: s.customer.city, now: s.created });
    if (!totals.lines.length) continue;
    const ageDays = (now.getTime() - s.created.getTime()) / DAY;
    const idx = FLOW.indexOf(s.status);
    const timeline: OrderEvent[] = [{ at: s.created.toISOString(), status: 'new', by: 'web' }];
    if (s.status === 'cancelled') {
      timeline.push({ at: new Date(s.created.getTime() + 4 * 3600000).toISOString(), status: 'cancelled', note: pick(CANCEL_NOTES, r), by: 'admin' });
    } else {
      for (let k = 1; k <= idx; k++) {
        const step = Math.min(ageDays / (idx + 1), k === 1 ? 0.12 : 0.9);
        const at = new Date(s.created.getTime() + k * step * DAY);
        timeline.push({ at: at.toISOString(), status: FLOW[k], by: 'admin', ...(k === 1 && s.pay === 'cod' ? { note: 'Konfirmuar me telefon' } : {}) });
      }
    }
    const paid = s.pay === 'card' || s.status === 'completed';
    const hasJersey = totals.lines.some((l) => isJersey(l.product));
    const hasRacing = totals.lines.some((l) => (l.product.tags ?? []).includes('racing'));
    const printed = s.cart.some((c) => c.options.print === 'custom');
    const dropped = totals.lines.some((l) => l.product.badges.includes('new'));
    const repeat = seenCustomers.has(s.customer.email);
    seenCustomers.add(s.customer.email);
    const tags = [...(hasJersey ? ['fanella'] : []), ...(hasRacing ? ['racing'] : []), ...(printed ? ['stampim'] : []), ...(dropped ? ['fresh-drop'] : []), ...(repeat ? ['klient-i-kthyer'] : []), ...(s.tags ?? [])];
    orders.push({
      id: `o_${seq}`,
      number: `${prefix}${seq}`,
      createdAt: s.created.toISOString(),
      status: s.status,
      customer: s.customer,
      items: totals.lines.map((l) => ({
        productId: l.product.id,
        sku: l.product.sku,
        name: lt(l.product.name, s.lang),
        image: l.product.images[0] ?? '',
        unit: l.product.unit,
        packSize: l.product.packSize,
        qty: l.item.qty,
        options: l.optionsLabel,
        unitPrice: l.unitPrice,
        installation: false,
        installationPrice: 0,
        lineTotal: l.lineTotal,
        discount: l.discount,
        allocations: l.allocations,
      })),
      delivery: { method: 'delivery', fee: totals.shipping },
      payment: { method: s.pay, status: s.status === 'cancelled' ? (s.pay === 'card' ? 'refunded' : 'pending') : paid ? 'paid' : 'pending' },
      coupon: totals.coupon ? { code: totals.coupon.code, discount: totals.discount } : null,
      discounts: totals.applied,
      shippingBeforeDiscount: totals.shippingBeforeDiscount,
      subtotal: totals.subtotal,
      installationTotal: 0,
      discount: totals.discount,
      shipping: totals.shipping,
      total: totals.total,
      vat: totals.vat,
      lang: s.lang,
      timeline,
      seen: ageDays > 0.5,
      demo: true,
      ...(tags.length ? { tags } : {}),
      ...(s.note ? { internalNote: s.note } : {}),
      ...(s.status === 'shipped' || s.status === 'completed'
        ? { fulfillment: { shippedAt: timeline.find((e) => e.status === 'shipped')?.at ?? s.created.toISOString(), ...(s.status === 'completed' ? { deliveredAt: timeline[timeline.length - 1].at } : {}) } }
        : {}),
    });
    seq++;
  }
  return orders.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/* ------------------------------------------------------------------ */
/* Contacts inbox                                                      */
/* ------------------------------------------------------------------ */
// The way messages really reach the shop: Instagram DMs typed in by the team ("manual"), the website
// contact form and the "Çmimi në DM" / back-in-stock forms on product pages. Mostly Albanian, a few in
// English and Serbian. `inq_120` (15 club jerseys) and `inq_121` (8 team tracksuits) are the leads behind the quotes.
type Msg = Omit<Inquiry, 'id' | 'createdAt' | 'seen'> & { id: string; hoursAgo: number };

const MESSAGES: Msg[] = [
  {
    id: 'inq_101', hoursAgo: 0.7, type: 'contact', source: 'manual', status: 'new',
    name: 'Leutrim Gashi', phone: '+383 44 562 190', email: 'leutrim.gashi@example.com', city: 'Prishtinë', productId: 'p-3495',
    message: 'Sa kushton fanella CR7 e United, away 2008? E dua në M, me pagesë në dorë në Prishtinë.',
    tags: ['dm', 'cmimi-ne-dm'],
  },
  {
    id: 'inq_102', hoursAgo: 3.2, type: 'contact', source: 'web-form', status: 'new',
    name: 'Albion Shala', phone: '+383 49 731 025', email: 'albion.shala@example.com', city: 'Ferizaj', productId: 'p-2948',
    message: 'Kur vjen Red Bull Infinity F-1 Racing Jacket përsëri? Më duhet në L — më lajmëroni kur të vijë, ju lutem.',
    tags: ['njoftim-stoku'],
  },
  {
    id: 'inq_103', hoursAgo: 7, type: 'contact', source: 'web-form', status: 'new',
    name: 'Erza Morina', phone: '+383 45 207 664', email: 'erza.morina@example.com', city: 'Prizren', productId: 'p-1940',
    message: 'Sa kushton polo e bardhë Red Bull Racing? A e keni në S dhe në L (për mua dhe vëllain)?',
    tags: ['cmimi-ne-dm'],
  },
  {
    id: 'inq_104', hoursAgo: 26, type: 'contact', source: 'manual', status: 'contacted', assignee: 'st-milica',
    name: 'Dafina Rexhepi', phone: '+383 44 980 316', email: 'dafina.rexhepi@example.com', city: 'Gjilan', productId: 'p-3697',
    message: 'A mund ta stampoj emrin në fanellë? E dua Barçën 26/27 me REXHEPI dhe numrin 7 — dhuratë për vëllain, madhësia M.',
    tags: ['dm', 'stampim', 'dhurate'],
  },
  {
    id: 'inq_105', hoursAgo: 31, type: 'contact', source: 'web-form', status: 'contacted', assignee: 'st-drita',
    name: 'Jon Berisha', phone: '+383 43 118 472', email: 'jon.berisha@example.com', city: 'Pejë',
    message: 'Njoftim për drop-in: kur del drop-i i ardhshëm? Dua të më lajmëroni para se të mbarojnë madhësitë.',
    tags: ['drop-njoftim'],
  },
  {
    id: 'inq_120', hoursAgo: 58, type: 'quote', source: 'web-form', status: 'contacted', assignee: 'st-arta',
    name: 'Granit Hoxha', company: 'KF Ylberi — veteranët', phone: '+383 44 671 309', email: 'kf.ylberi@example.com', city: 'Podujevë', productId: 'p-3416',
    message: 'Përshëndetje! Jemi një klub i vogël futbolli (veteranët). Na duhen 15 fanella Brazil 2026 Home me numrat 1–15 dhe mbiemrat në shpinë, madhësitë M–XXL. Sa del çmimi për 15 copë dhe sa kohë ju duhet?',
    tags: ['shumice', 'klub', 'stampim'],
  },
  {
    id: 'inq_121', hoursAgo: 36, type: 'quote', source: 'manual', status: 'contacted', assignee: 'st-gent',
    name: 'Ardit Sadiku', company: 'Ekipi i basketbollit (8 lojtarë)', phone: '+383 45 334 820', email: 'ardit.sadiku@example.com', city: 'Prishtinë', productId: 'p-2095',
    message: 'Jemi 8 veta në një ekip basketbolli — na duhen 8 Nike Solo Swoosh Tracksuit të njëjta për turneun, madhësi të ndryshme. A bëni çmim?',
    tags: ['dm', 'shumice'],
  },
  {
    id: 'inq_106', hoursAgo: 44, type: 'contact', source: 'manual', status: 'contacted', assignee: 'st-milica',
    name: 'Rina Hasani', phone: '+355 68 290 4417', email: 'rina.hasani@example.com', city: 'Tiranë',
    message: 'Më erdhi pak e vogël. A mund ta ndërroj me një numër më të madh?',
    tags: ['dm', 'nderrim-madhesie'],
  },
  {
    id: 'inq_113', hoursAgo: 70, type: 'contact', source: 'web-form', status: 'contacted', assignee: 'st-milica',
    name: 'Arta Xhaferi', phone: '+389 75 330 916', email: 'arta.xhaferi@example.com', city: 'Shkup', productId: 'p-2067',
    message: 'Bayern Munich Hoodie e kuqe kur vjen prapë? E dua në M.',
    tags: ['njoftim-stoku'],
  },
  {
    id: 'inq_115', hoursAgo: 12, type: 'contact', source: 'web-form', status: 'contacted', assignee: 'st-drita',
    name: 'Diellza Hoxha', phone: '+383 44 617 290', email: 'diellza.hoxha@example.com', city: 'Prishtinë',
    message: 'Më njofto kur del drop-i i ri. Më interesojnë trenerkat Terrace Icons, madhësia S.',
    tags: ['drop-njoftim'],
  },
  {
    id: 'inq_117', hoursAgo: 80, type: 'contact', source: 'web-form', status: 'contacted', assignee: 'st-milica',
    name: 'Endrit Gjoni', phone: '+355 69 304 8812', email: 'endrit.gjoni@example.com', city: 'Durrës', productId: 'p-2090',
    message: 'Njoftim stoku: Nike Sherpa Black Jacket në M — më lajmëroni kur të kthehet.',
    tags: ['njoftim-stoku'],
  },
  {
    id: 'inq_107', hoursAgo: 96, type: 'contact', source: 'web-form', status: 'done', assignee: 'st-milica',
    name: 'Kushtrim Bytyqi', phone: '+389 71 548 203', email: 'kushtrim.bytyqi@example.com', city: 'Tetovë',
    message: 'A dërgoni në Tetovë? Sa kushton dërgesa dhe a paguhet në dorë?',
    tags: ['dergesa', 'maqedoni'],
  },
  {
    id: 'inq_108', hoursAgo: 122, type: 'contact', source: 'web-form', status: 'done', assignee: 'st-milica',
    name: 'Arben Zeka', phone: '+383 49 205 831', email: 'arben.zeka@example.com', city: 'Prishtinë', productId: 'p-3320',
    message: 'Hi! I live in Germany — can I order the Ronaldinho Gaucho Washed Tee for my brother in Prishtina and he pays on delivery? Size L.',
    tags: ['diaspora', 'dhurate'],
  },
  {
    id: 'inq_109', hoursAgo: 150, type: 'contact', source: 'web-form', status: 'done', assignee: 'st-arta',
    name: 'Nikola Petrović', phone: '+383 45 611 274', email: 'nikola.petrovic@example.com', city: 'Mitrovicë', productId: 'p-2020',
    message: 'Zdravo, da li imate Barça x Travis Scott crewneck (crni) u veličini L? Može li plaćanje pouzećem?',
    tags: ['madhesia'],
  },
  {
    id: 'inq_110', hoursAgo: 190, type: 'contact', source: 'manual', status: 'done', assignee: 'st-milica',
    name: 'Blerta Iseni', phone: '+389 70 818 452', email: 'blerta.iseni@example.com', city: 'Gostivar', productId: 'p-1935',
    message: 'Sa kushton polo e zezë Red Bull Racing? A e keni në S?',
    tags: ['dm', 'cmimi-ne-dm'],
  },
  {
    id: 'inq_114', hoursAgo: 230, type: 'contact', source: 'manual', status: 'done', assignee: 'st-milica',
    name: 'Valon Ramadani', phone: '+383 44 702 558', email: 'valon.ramadani@example.com', city: 'Vushtrri', productId: 'p-1778',
    message: 'Sa kushton polo e kuqe-blu me stemë, ajo e frymëzuar nga Barcelona?',
    tags: ['dm', 'cmimi-ne-dm'],
  },
  {
    id: 'inq_111', hoursAgo: 262, type: 'contact', source: 'web-form', status: 'done', assignee: 'st-milica',
    name: 'Egzona Musliu', phone: '+355 67 518 2093', email: 'egzona.musliu@example.com', city: 'Durrës', productId: 'p-2095',
    message: 'Si e di cilën madhësi të marr te Nike Solo Swoosh Tracksuit? Jam 1.70 m dhe 60 kg, më pëlqen pak e lirshme.',
    tags: ['madhesia'],
  },
  {
    id: 'inq_116', hoursAgo: 175, type: 'contact', source: 'web-form', status: 'done', assignee: 'st-drita',
    name: 'Lorik Ademi', phone: '+389 71 402 655', email: 'lorik.ademi@example.com', city: 'Kumanovë',
    message: 'Dua njoftim për drop-in e ardhshëm — sidomos jakne racing.',
    tags: ['drop-njoftim'],
  },
  {
    id: 'inq_118', hoursAgo: 290, type: 'contact', source: 'web-form', status: 'done', assignee: 'st-milica',
    name: 'Agnesa Shala', phone: '+383 45 820 173', email: 'agnesa.shala@example.com', city: 'Pejë', productId: 'p-1966',
    message: 'Njoftim stoku: Nike Classic Black Polo Shirt në S.',
    tags: ['njoftim-stoku'],
  },
  {
    id: 'inq_112', hoursAgo: 318, type: 'contact', source: 'web-form', status: 'done', assignee: 'st-milica',
    name: 'Rinor Kryeziu', phone: '+383 49 516 730', email: 'rinor.kryeziu@example.com', city: 'Gjakovë', productId: 'p-1863',
    message: 'Modernist FC Barcelona Polo (oversize) kur kthehet në stok? E dua në XL.',
    tags: ['njoftim-stoku'],
  },
];

export function generateInquiries(now = new Date()): Inquiry[] {
  return MESSAGES.map(({ hoursAgo, ...m }) => ({
    ...m,
    createdAt: new Date(now.getTime() - hoursAgo * 3600000).toISOString(),
    seen: m.status !== 'new',
    ...(m.id === 'inq_120' ? { followUpAt: new Date(now.getTime() + 2 * DAY).toISOString() } : {}),
    ...(m.id === 'inq_121' ? { followUpAt: new Date(now.getTime() + 1 * DAY).toISOString() } : {}),
  })).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
