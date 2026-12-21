// CMS v2 demo data — collections, discounts, offers, placements, staff, segments, inventory, purchasing,
// drafts, returns, quotes, menus, content models and the audit log.
// Everything is relative to `now` so the demo always looks current, and coherent with the demo
// catalogue (tracksuits, jackets, football jerseys, polos — new drops in limited numbers) of a shop that ships
// to Kosovo, Albania and North Macedonia, takes cash on delivery and sells through Instagram DM.
// People, clubs, suppliers, orders and quotes are fictional; "Çmimi në DM" products never get a price here
// except inside an internal quote the shop itself would write.
import type {
  AuditEntry, Collection, ContentModel, Discount, DraftOrder, HomeSection, HomeVersion, Inquiry, InventoryMovement, L10n,
  Menu, Offer, Order, Placement, Product, PurchaseOrder, Quote, ReturnRequest, Segment, Service, Staff,
} from '@/lib/types';
import { BRAND } from '@/config/brand';
import { refundForLines } from '@/lib/orders';
import { round2 } from '@/lib/utils';

const T = (me: string, sq: string, en: string): L10n => ({ me, sq, en });
const E = (): L10n => ({ me: '', sq: '', en: '' });
const DAY = 86400000;
const iso = (now: Date, days: number, hours = 0) => new Date(now.getTime() + days * DAY + hours * 3600000).toISOString();
const plain = (s: string) => s.replace(/\*/g, '');
/** Document numbers carry the current year, so the demo never looks dated. */
const YEAR = new Date().getFullYear();

/* ================================================================== */
/* Weekend sale window                                                 */
/* ================================================================== */
/**
 * The scheduled campaign of the demo: the next Friday 00:00 → Monday 23:59 (local time), always at least two days
 * ahead, so every fresh demo shows a campaign that is planned but not live yet.
 */
export function weekendSaleWindow(now: Date) {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() + ((5 - start.getDay() + 7) % 7));
  if (start.getTime() - now.getTime() < 2 * DAY) start.setDate(start.getDate() + 7);
  const end = new Date(start);
  end.setDate(end.getDate() + 3);
  end.setHours(23, 59, 59, 0);
  return { start: start.toISOString(), end: end.toISOString() };
}

/* ================================================================== */
/* Products — tags, costs, barcodes, incoming                          */
/* ================================================================== */
/** Purchase cost as a share of the regular price, per category (demo margins — the shop's real costs are not known). */
const COST_FACTOR: Record<string, number> = {
  'cat-trenerka': 0.5,
  'cat-jakne': 0.5,
  'cat-windbreakers': 0.45,
  'cat-dresa': 0.4,
  'cat-duksa': 0.45,
  'cat-maica': 0.42,
};

/** Units on their way — the outstanding lines of the sent / partial purchase orders below. */
const INCOMING: Record<string, number> = { 'p-202': 12, 'p-504': 10, 'p-611': 10, 'p-402': 10, 'p-215': 4, 'p-214': 1 };
/** Pieces held back (damaged / set aside) — "E bllokuar" in the inventory. */
const UNAVAILABLE: Record<string, number> = { 'p-401': 1 };
/** Extra internal tags on top of the catalogue's own (audience, football, racing, retro, line). */
const EXTRA_TAGS: Record<string, string[]> = {
  'p-202': ['njoftim-stoku'],
  'p-611': ['njoftim-stoku'],
  'p-504': ['njoftim-stoku'],
  'p-616': ['pa-foto'],
};

/**
 * EAN-13 demo barcode with a valid check digit, in the "200" in-store range (restricted circulation) —
 * real codes come from the supplier's labels.
 */
function ean13(n: number) {
  const body = `200${String(100000000 + n * 7919).slice(-9)}`;
  const sum = body.split('').reduce((s, d, i) => s + Number(d) * (i % 2 ? 3 : 1), 0);
  return body + ((10 - (sum % 10)) % 10);
}

/** Cost per piece (demo) — never above 85 % of the price the piece sells for today. */
export function demoCost(p: Pick<Product, 'id' | 'categoryId' | 'price' | 'salePrice' | 'quoteOnly'>) {
  if (p.quoteOnly || !p.price) return undefined;
  const selling = p.salePrice != null && p.salePrice > 0 && p.salePrice < p.price ? p.salePrice : p.price;
  return round2(Math.min(p.price * (COST_FACTOR[p.categoryId] ?? 0.45), selling * 0.85));
}

/** Adds CMS v2 fields to the catalogue (cost, internal tags, barcode, incoming, channels, template). */
export function enrichProducts(products: Product[]): Product[] {
  return products.map((p, i): Product => ({
    ...p,
    cost: demoCost(p),
    tags: [...new Set([...(p.tags ?? []), ...(EXTRA_TAGS[p.id] ?? [])])],
    barcode: ean13(i + 1),
    incoming: INCOMING[p.id] ?? 0,
    unavailable: UNAVAILABLE[p.id] ?? 0,
    template: p.quoteOnly ? 'quote' : 'standard',
    // online shop only — Instagram DM orders are entered as draft orders
    channels: ['online'],
  }));
}

/** Every catalogue piece is a current listing of the shop, so nothing is archived (the filter shows its empty state). */
export const ARCHIVED_PRODUCT: string | null = null;

/* ================================================================== */
/* Collections                                                         */
/* ================================================================== */
// The weekend sale pieces: in-stock, full-price heavy hitters (no double discount on items already on sale).
export const WEEKEND_IDS = ['p-201', 'p-203', 'p-503', 'p-101', 'p-206', 'p-207', 'p-213', 'p-301', 'p-505', 'p-401', 'p-402', 'p-614'];
/** Winter jackets for the draft editorial offer. */
const WINTER_JACKETS = ['p-206', 'p-207', 'p-208', 'p-209', 'p-211', 'p-213', 'p-210', 'p-308'];

export function buildCollections(now: Date): Collection[] {
  const smart = (rules: Collection['rules'], match: Collection['match'] = 'all') => ({ kind: 'smart' as const, productIds: [], match, rules });
  return [
    {
      id: 'col-new-drop',
      slug: 'new-drop',
      title: T('New Drop', 'New Drop', 'New Drop'),
      description: T(
        'Najnoviji komadi u prodavnici, u ograničenim količinama.',
        'Pjesët më të reja në dyqan, në sasi të kufizuara.',
        'The newest pieces in the shop, in limited numbers.',
      ),
      image: '/images/hero/crew.webp',
      ...smart([{ field: 'badge', op: 'eq', value: 'new' }]),
      sort: 'newest',
      published: true,
      seo: { title: 'New Drop — pjesët më të reja', description: 'Trenerka dhe track jacket Terrace, dresa Matchday, jakne puffer dhe sherpa — në sasi të kufizuara.' },
      createdAt: iso(now, -40),
    },
    {
      id: 'col-bestsellers',
      slug: 'bestsellers',
      title: T('Najprodavanije', 'Më të shiturat', 'Bestsellers'),
      description: T(
        'Komadi koji se najbrže rasprodaju — i vraćaju prvi.',
        'Pjesët që shiten më shpejt — dhe kthehen të parat.',
        'The pieces that sell out fastest — and come back first.',
      ),
      image: '/images/hero/bestsellers.webp',
      ...smart([{ field: 'badge', op: 'eq', value: 'bestseller' }]),
      sort: 'bestselling',
      published: true,
      createdAt: iso(now, -25),
    },
    {
      id: 'col-dresa',
      slug: 'dresa-futbolli',
      title: T('Fudbalski dresovi', 'Dresa futbolli', 'Football jerseys'),
      description: T(
        'Matchday, City i Archive, sa štampom imena i broja. Dva dresa u korpi = −10 % automatski.',
        'Matchday, City dhe Archive, me stampim emri dhe numri. Dy dresa në shportë = −10 % automatikisht.',
        'Matchday, City and Archive, with name & number print. Two jerseys in the cart = −10 % automatically.',
      ),
      image: '/images/p/401-1.webp',
      ...smart([
        { field: 'category', op: 'eq', value: 'cat-dresa' },
        { field: 'tag', op: 'eq', value: 'futboll' },
      ]),
      sort: 'bestselling',
      published: true,
      seo: { title: 'Dresa futbolli me emër dhe numër', description: 'Matchday, dresat e qyteteve dhe retro — me emrin dhe numrin tënd. Dërgesë në Kosovë, Shqipëri dhe Maqedoni të Veriut.' },
      createdAt: iso(now, -70),
    },
    {
      id: 'col-retro',
      slug: 'retro',
      title: T('Retro', 'Retro', 'Retro'),
      description: T(
        'Linije Terrace i Archive — trenerke i dresovi u duhu devedesetih i dvehiljaditih.',
        'Linjat Terrace dhe Archive — trenerka dhe dresa në frymën e viteve ’90 dhe 2000.',
        'The Terrace and Archive lines — tracksuits and jerseys in the spirit of the nineties and noughties.',
      ),
      image: '/images/p/410-1.webp',
      ...smart([{ field: 'tag', op: 'eq', value: 'retro' }]),
      sort: 'bestselling',
      published: true,
      createdAt: iso(now, -80),
    },
    {
      id: 'col-racing',
      slug: 'racing',
      title: T('Racing', 'Racing', 'Racing'),
      description: T(
        'Linija Circuit — jakne sa panelima, windbreakeri i team polo majice inspirisane trkama.',
        'Linja Circuit — jakne me panele, windbreakers dhe polo ekipi të frymëzuara nga garat.',
        'The Circuit line — panelled jackets, windbreakers and team polos inspired by racing.',
      ),
      image: '/images/p/201-1.webp',
      ...smart([{ field: 'tag', op: 'eq', value: 'racing' }]),
      sort: 'bestselling',
      published: true,
      createdAt: iso(now, -60),
    },
    {
      id: 'col-nen-30',
      slug: 'nen-30',
      title: T('Ispod 30 €', 'Nën 30 €', 'Under €30'),
      description: T(
        'Sve na stanju do 30 € — lista se ažurira sama kad se promeni cena ili zaliha.',
        'Gjithçka në stok deri në 30 € — lista përditësohet vetë kur ndryshon çmimi ose stoku.',
        'Everything in stock up to €30 — the list updates itself when a price or the stock changes.',
      ),
      image: '/images/p/601-1.webp',
      // price > 0 keeps the "Çmimi në DM" pieces (price 0) out; stock > 0 hides what is sold out
      ...smart([
        { field: 'price', op: 'lt', value: '30' },
        { field: 'price', op: 'gt', value: '0' },
        { field: 'stock', op: 'gt', value: '0' },
      ]),
      sort: 'price-asc',
      published: true,
      createdAt: iso(now, -30),
    },
    {
      id: 'col-meshkuj',
      slug: 'meshkuj',
      title: T('Muškarci', 'Meshkuj', 'Men'),
      description: T('Sve za muškarce — trenerke, jakne, dresovi, duksevi i majice.', 'Gjithçka për meshkuj — trenerka, jakne, dresa, duksa dhe maica.', 'Everything for men — tracksuits, jackets, jerseys, hoodies and tees.'),
      image: '/images/p/216-1.webp',
      ...smart([{ field: 'tag', op: 'eq', value: 'meshkuj' }]),
      sort: 'newest',
      published: true,
      createdAt: iso(now, -120),
    },
    {
      id: 'col-femra',
      slug: 'femra',
      title: T('Žene', 'Femra', 'Women'),
      description: T('Komadi za žene — hoodie, sherpa, puffer i dresovi.', 'Pjesë për femra — hoodie, sherpa, puffer dhe dresa.', 'Pieces for women — hoodies, sherpa, puffers and jerseys.'),
      image: '/images/p/211-1.webp',
      ...smart([{ field: 'tag', op: 'eq', value: 'femra' }]),
      sort: 'newest',
      published: true,
      createdAt: iso(now, -120),
    },
    {
      id: 'col-jakne-dimri',
      slug: 'jakne-dimri',
      title: T('Zimske jakne', 'Jakne dimri', 'Winter jackets'),
      description: T('Puffer, sherpa i fleece za hladne dane.', 'Puffer, sherpa dhe fleece për ditët e ftohta.', 'Puffer, sherpa and fleece for cold days.'),
      image: '/images/p/206-1.webp',
      kind: 'manual',
      productIds: WINTER_JACKETS,
      match: 'all',
      rules: [],
      sort: 'manual',
      published: true,
      createdAt: iso(now, -14),
    },
    {
      id: 'col-weekend',
      slug: 'fundjava',
      title: T('Vikend −20 %', 'Fundjava −20 %', 'Weekend −20 %'),
      description: T(
        'Komadi sa −20 % za vikend akciju — objavljuje se na dan akcije.',
        'Pjesët me −20 % për fundjavën me zbritje — publikohet ditën e ofertës.',
        'The pieces at −20 % for the weekend sale — published on the day.',
      ),
      image: '/images/hero/bestsellers.webp',
      kind: 'manual',
      productIds: WEEKEND_IDS,
      match: 'all',
      rules: [],
      sort: 'manual',
      published: false,
      createdAt: iso(now, -2),
    },
  ];
}

/* ================================================================== */
/* Discounts — only priced products can carry a discount               */
/* ================================================================== */
const ALL_LINES = { scope: 'all' as const, ids: [] };
const NO_MIN = { type: 'none' as const, value: 0 };
const EVERYONE = { type: 'all' as const };

/** End of the DROP5 code — the New Drop week. */
export const dropCodeEnd = (now: Date) => new Date(now.getTime() + 9 * DAY + 5 * 3600000).toISOString();

export function buildDiscounts(now: Date): Discount[] {
  const wk = weekendSaleWindow(now);
  return [
    {
      id: 'd-mireseardhje',
      title: 'Mirë se vjen — MIRESEVINI10 (porosia e parë)',
      publicTitle: T('Dobrodošlica −10 %', 'Mirë se vjen −10 %', 'Welcome −10 %'),
      kind: 'order',
      method: 'code',
      code: 'MIRESEVINI10',
      valueType: 'percent',
      value: 10,
      appliesTo: ALL_LINES,
      minimum: { type: 'amount', value: 30 },
      audience: EVERYONE,
      combines: { products: true, order: false, shipping: true },
      oncePerCustomer: true,
      startsAt: iso(now, -120),
      status: 'active',
      uses: 0,
      createdAt: iso(now, -121),
      tags: ['mireseardhje'],
    },
    {
      id: 'd-dostava60',
      title: 'Transport falas mbi 60 €',
      publicTitle: T('Besplatna dostava preko 60 €', 'Transport falas mbi 60 €', 'Free delivery over €60'),
      kind: 'shipping',
      method: 'auto',
      valueType: 'percent',
      value: 100,
      appliesTo: ALL_LINES,
      minimum: { type: 'amount', value: 60 },
      shipping: { zoneIds: [] },
      audience: EVERYONE,
      combines: { products: true, order: true, shipping: false },
      startsAt: iso(now, -150),
      status: 'active',
      uses: 0,
      createdAt: iso(now, -150),
    },
    {
      id: 'd-2fanella',
      title: '2 dresa → −10 % (automatike)',
      publicTitle: T('2 dresa → −10 %', '2 dresa → −10 %', '2 jerseys → −10 %'),
      kind: 'products',
      method: 'auto',
      valueType: 'percent',
      value: 10,
      appliesTo: { scope: 'collections', ids: ['col-dresa'] },
      minimum: { type: 'qty', value: 2 },
      audience: EVERYONE,
      combines: { products: false, order: true, shipping: true },
      startsAt: iso(now, -45),
      status: 'active',
      uses: 0,
      createdAt: iso(now, -46),
      tags: ['dresa'],
    },
    {
      id: 'd-drop5',
      title: 'New Drop — DROP5 (5 € mbi 50 €)',
      publicTitle: T('New Drop −5 €', 'New Drop −5 €', 'New Drop −€5'),
      kind: 'order',
      method: 'code',
      code: 'DROP5',
      valueType: 'fixed',
      value: 5,
      appliesTo: ALL_LINES,
      minimum: { type: 'amount', value: 50 },
      audience: EVERYONE,
      combines: { products: true, order: false, shipping: true },
      startsAt: iso(now, -12, -3),
      endsAt: dropCodeEnd(now),
      status: 'active',
      uses: 0,
      createdAt: iso(now, -13),
      tags: ['new-drop'],
    },
    {
      id: 'd-weekend',
      title: 'Fundjava me zbritje — −20 % (e planifikuar)',
      publicTitle: T('Vikend −20 %', 'Fundjava −20 %', 'Weekend −20 %'),
      kind: 'products',
      method: 'auto',
      valueType: 'percent',
      value: 20,
      appliesTo: { scope: 'collections', ids: ['col-weekend'] },
      minimum: NO_MIN,
      audience: EVERYONE,
      // no codes on top of the weekend sale; free shipping over 60 € still applies
      combines: { products: false, order: false, shipping: true },
      startsAt: wk.start,
      endsAt: wk.end,
      status: 'active',
      uses: 0,
      createdAt: iso(now, -2),
      tags: ['fundjava'],
    },
    {
      id: 'd-vera15',
      title: 'Vera — VERA15 (ka skaduar)',
      publicTitle: T('Leto −15 %', 'Vera −15 %', 'Summer −15 %'),
      kind: 'order',
      method: 'code',
      code: 'VERA15',
      valueType: 'percent',
      value: 15,
      appliesTo: ALL_LINES,
      minimum: { type: 'amount', value: 40 },
      audience: EVERYONE,
      combines: { products: true, order: false, shipping: true },
      startsAt: iso(now, -150),
      endsAt: iso(now, -58),
      status: 'active',
      uses: 0,
      createdAt: iso(now, -151),
      tags: ['vera'],
    },
    {
      id: 'd-vip15',
      title: 'VIP — VIP15 për klientët më besnikë (draft)',
      publicTitle: T('VIP −15 %', 'VIP −15 %', 'VIP −15 %'),
      kind: 'order',
      method: 'code',
      code: 'VIP15',
      valueType: 'percent',
      value: 15,
      appliesTo: ALL_LINES,
      minimum: { type: 'amount', value: 40 },
      audience: { type: 'segment', segmentId: 'seg-vip' },
      combines: { products: true, order: false, shipping: true },
      oncePerCustomer: true,
      startsAt: iso(now, 0),
      status: 'draft',
      uses: 0,
      createdAt: iso(now, -1),
      tags: ['vip'],
    },
  ];
}

/** Recount uses from the generated orders (cancelled orders excluded). */
export function countDiscountUses(discounts: Discount[], orders: Order[]): Discount[] {
  const uses = new Map<string, number>();
  for (const o of orders) {
    if (o.status === 'cancelled') continue;
    for (const a of o.discounts ?? []) uses.set(a.id, (uses.get(a.id) ?? 0) + 1);
  }
  return discounts.map((d) => ({ ...d, uses: uses.get(d.id) ?? 0 }));
}

/* ================================================================== */
/* Offers                                                              */
/* ================================================================== */
const ZERO = { visits: 0, ctaClicks: 0, codeUses: 0, orders: 0, revenue: 0, discountTotal: 0 };

export function buildOffers(now: Date, discounts: Discount[], orders: Order[]): Offer[] {
  const d = (id: string) => discounts.find((x) => x.id === id)!;
  const metrics = (discountId: string, visitsPerOrder: number, baseVisits: number) => {
    const list = orders.filter((o) => o.status !== 'cancelled' && o.discounts?.some((a) => a.id === discountId));
    const discountTotal = round2(list.reduce((s, o) => s + (o.discounts?.find((a) => a.id === discountId)?.amount ?? 0), 0));
    const visits = baseVisits + list.length * visitsPerOrder;
    return {
      visits,
      ctaClicks: Math.round(visits * 0.19),
      codeUses: list.filter((o) => o.discounts?.some((a) => a.id === discountId && a.code)).length,
      orders: list.length,
      revenue: round2(list.reduce((s, o) => s + o.total, 0)),
      discountTotal,
    };
  };
  const wk = weekendSaleWindow(now);
  return [
    {
      id: 'of-new-drop',
      slug: 'new-drop',
      name: T('Novi drop — DROP5', 'New Drop — DROP5', 'New Drop — DROP5'),
      description: T(
        'Nedelja dropa: kod DROP5 daje 5 € na porudžbine od 50 €. Prikazuje se na početnoj, u traci obaveštenja i u katalogu.',
        'Java e drop-it: kodi DROP5 jep 5 € zbritje për porosi nga 50 €. Shfaqet në ballinë, në shiritin e njoftimeve dhe në katalog.',
        'Drop week: code DROP5 takes €5 off orders from €50. Shown on the homepage, in the announcement bar and in the catalogue.',
      ),
      status: 'active',
      startsAt: d('d-drop5').startsAt,
      endsAt: d('d-drop5').endsAt,
      discountId: 'd-drop5',
      collectionId: 'col-new-drop',
      productIds: [],
      badge: T('−5 € uz DROP5', '−5 € me DROP5', '−€5 with DROP5'),
      image: '/images/hero/crew.webp',
      landing: {
        title: T('Novi drop. *Mali broj komada.*', 'Drop i ri. *Pak copë.*', 'New drop. *Few pieces.*'),
        text: T(
          'Terrace trenerke i track jakne, novi Matchday dresovi i zimske jakne — u ograničenim količinama. Sa kodom DROP5 imaš 5 € popusta na porudžbine od 50 €.',
          'Trenerka dhe track jacket Terrace, dresa të reja Matchday dhe jakne dimri — në sasi të kufizuara. Me kodin DROP5 ke 5 € zbritje për porosi nga 50 €.',
          'Terrace tracksuits and track jackets, new Matchday jerseys and winter jackets — in limited numbers. Code DROP5 gives you €5 off orders from €50.',
        ),
      },
      placements: ['hero', 'announcement', 'banner'],
      owner: 'st-drita',
      utm: 'utm_source=instagram&utm_medium=story&utm_campaign=new-drop',
      metrics: metrics('d-drop5', 41, 380),
      createdAt: iso(now, -13),
    },
    {
      id: 'of-2fanella',
      slug: '2-dresa-10',
      name: T('2 dresa → −10 %', '2 dresa → −10 %', '2 jerseys → −10 %'),
      description: T(
        'Automatski −10 % kad su u korpi dva fudbalska dresa — bez koda. Za ekipe od 10+ dresova šalje se ponuda.',
        'Automatikisht −10 % kur në shportë janë dy dresa futbolli — pa kod. Për ekipe me 10+ dresa dërgohet ofertë.',
        'Automatic −10 % when two football jerseys are in the cart — no code. Teams ordering 10+ jerseys get a quote.',
      ),
      status: 'active',
      startsAt: d('d-2fanella').startsAt,
      discountId: 'd-2fanella',
      collectionId: 'col-dresa',
      productIds: [],
      badge: T('2 dresa −10 %', '2 dresa −10 %', '2 jerseys −10 %'),
      image: '/images/p/401-1.webp',
      landing: {
        title: T('Dva dresa, *−10 %*', 'Dy dresa, *−10 %*', 'Two jerseys, *−10 %*'),
        text: T(
          'Uzmi dva dresa — za sebe, za brata ili za ceo tim — i popust od 10 % vidiš odmah u korpi. Štampa imena i broja po želji.',
          'Merr dy dresa — për vete, për vëllain ose për gjithë ekipin — dhe zbritjen 10 % e sheh menjëherë në shportë. Stampimi i emrit dhe numrit sipas dëshirës.',
          'Take two jerseys — for you, your brother or the whole team — and you see the 10 % off straight away in the cart. Name & number print optional.',
        ),
      },
      placements: ['banner', 'home-block'],
      owner: 'st-arta',
      utm: 'utm_source=site&utm_medium=banner&utm_campaign=2-dresa',
      metrics: metrics('d-2fanella', 30, 260),
      createdAt: iso(now, -46),
    },
    {
      id: 'of-mireseardhje',
      slug: 'mire-se-vjen',
      name: T('Dobrodošlica — MIRESEVINI10', 'Mirë se vjen — MIRESEVINI10', 'Welcome — MIRESEVINI10'),
      description: T(
        'Kod MIRESEVINI10 daje 10 % na prvu porudžbinu od 30 €. U traci obaveštenja i u Instagram biografiji.',
        'Kodi MIRESEVINI10 jep 10 % në porosinë e parë nga 30 €. Në shiritin e njoftimeve dhe në bio të Instagramit.',
        'Code MIRESEVINI10 gives 10 % on a first order from €30. In the announcement bar and the Instagram bio.',
      ),
      status: 'active',
      startsAt: d('d-mireseardhje').startsAt,
      discountId: 'd-mireseardhje',
      productIds: [],
      badge: T('−10 % prva porudžbina', '−10 % porosia e parë', '−10 % first order'),
      image: '/images/hero/bestsellers.webp',
      landing: {
        title: T('Prva porudžbina? *−10 %*', 'Porosia e parë? *−10 %*', 'First order? *−10 %*'),
        text: T(
          'Upiši MIRESEVINI10 u korpi i dobijaš 10 % na prvu porudžbinu od 30 €. Plaćaš gotovinom kad ti stigne paket.',
          'Shkruaj MIRESEVINI10 në shportë dhe merr 10 % në porosinë e parë nga 30 €. Paguan para në dorë kur të vjen pakoja.',
          'Enter MIRESEVINI10 in the cart and get 10 % off your first order from €30. Pay cash when your parcel arrives.',
        ),
      },
      placements: ['announcement'],
      owner: 'st-drita',
      utm: 'utm_source=instagram&utm_medium=bio&utm_campaign=mireseardhje',
      metrics: metrics('d-mireseardhje', 26, 510),
      createdAt: iso(now, -121),
    },
    {
      id: 'of-weekend',
      slug: 'fundjava',
      name: T('Vikend akcija −20 %', 'Fundjava −20 %', 'Weekend sale −20 %'),
      description: T(
        'Zakazano: od petka u 00:00 do ponedeljka u 23:59 −20 % na kolekciju Vikend. Slajd, baner i traka se uključuju i isključuju sami.',
        'E planifikuar: nga e premtja 00:00 deri të hënën 23:59, −20 % në koleksionin Fundjava. Slide-i, baneri dhe shiriti ndizen dhe fiken vetë.',
        'Scheduled: from Friday 00:00 to Monday 23:59, −20 % on the Weekend collection. The slide, banner and bar switch on and off by themselves.',
      ),
      status: 'active',
      startsAt: wk.start,
      endsAt: wk.end,
      discountId: 'd-weekend',
      collectionId: 'col-weekend',
      productIds: [],
      badge: T('−20 % vikend', '−20 % fundjava', '−20 % weekend'),
      image: '/images/hero/bestsellers.webp',
      landing: {
        title: T('Vikend akcija: *−20 %*', 'Fundjava: *−20 %*', 'Weekend sale: *−20 %*'),
        text: T(
          'Četiri dana, −20 % na izabrane racing jakne, trenerke, dresove i duksere. Količine su ograničene — popust vidiš odmah u korpi.',
          'Katër ditë, −20 % në jakne racing, trenerka, dresa dhe duksa të zgjedhura. Sasitë janë të kufizuara — zbritjen e sheh menjëherë në shportë.',
          'Four days, −20 % on selected racing jackets, tracksuits, jerseys and sweatshirts. Quantities are limited — you see the discount straight away in the cart.',
        ),
      },
      placements: ['hero', 'banner', 'announcement'],
      owner: 'st-drita',
      utm: 'utm_source=instagram&utm_medium=story&utm_campaign=fundjava',
      metrics: { ...ZERO },
      createdAt: iso(now, -2),
    },
    {
      id: 'of-jakne',
      slug: 'jakne-dimri',
      name: T('Zimske jakne', 'Jakne dimri', 'Winter jackets'),
      description: T(
        'Editorijalna kampanja bez popusta: puffer, sherpa i fleece jakne za hladne dane.',
        'Fushatë editoriale pa zbritje: jakne puffer, sherpa dhe fleece për ditët e ftohta.',
        'Editorial campaign without a discount: puffer, sherpa and fleece jackets for cold days.',
      ),
      status: 'draft',
      startsAt: iso(now, 7),
      collectionId: 'col-jakne-dimri',
      productIds: [],
      badge: T('Novo', 'E re', 'New'),
      image: '/images/p/206-1.webp',
      landing: {
        title: T('Spremni za *zimu*', 'Gati për *dimër*', 'Ready for *winter*'),
        text: T(
          'Frost puffer jakne, topla sherpa i jakna sa dva lica — sve za zimu, u ograničenim količinama.',
          'Jakne puffer Frost, sherpa e ngrohtë dhe xhaketë me dy anë — gjithçka për dimër, në sasi të kufizuara.',
          'Frost puffers, warm sherpa and a reversible shell — everything for winter, in limited numbers.',
        ),
      },
      placements: ['hero', 'home-block'],
      owner: 'st-ana',
      utm: 'utm_source=site&utm_medium=hero&utm_campaign=jakne-dimri',
      metrics: { ...ZERO },
      createdAt: iso(now, -1),
    },
  ];
}

/* ================================================================== */
/* Placements — hero slides, catalogue banners, announcement bar       */
/* ================================================================== */
export function buildPlacements(home: HomeSection[]): Placement[] {
  const hero = home.find((h) => h.type === 'hero');
  const slides = hero && hero.type === 'hero' ? hero.data.slides : [];
  const base = { textAlign: 'left' as const, status: 'active' as const };
  const fromHero: Placement[] = slides.map((s, i) => ({
    ...base,
    id: `pl-${s.id}`,
    kind: 'slide',
    position: 'home-hero',
    name: `Hero — ${plain(s.title.sq).replace(/\.$/, '').slice(0, 40) || i + 1}`,
    eyebrow: s.eyebrow,
    title: s.title,
    subtitle: s.subtitle,
    cta: s.primary,
    secondary: s.secondary,
    image: s.image,
    alt: T(plain(s.title.me), plain(s.title.sq), plain(s.title.en)),
    overlay: 35,
    order: i + 1,
  }));
  const ann = (id: string, order: number, title: L10n, offerId?: string, href = '', status: 'active' | 'draft' = 'active'): Placement => ({
    ...base,
    status,
    id,
    kind: 'announcement',
    position: 'bar',
    name: `Shiriti — ${title.sq.slice(0, 34)}`,
    eyebrow: E(),
    title,
    subtitle: E(),
    cta: { label: E(), href },
    image: '',
    alt: E(),
    overlay: 0,
    order,
    ...(offerId ? { offerId } : {}),
  });
  return [
    ...fromHero,
    {
      ...base,
      id: 'pl-s4',
      kind: 'slide',
      position: 'home-hero',
      name: 'Hero — Fundjava −20 %',
      eyebrow: T('Vikend akcija · pet–pon', 'Fundjava · pre–hën', 'Weekend sale · Fri–Mon'),
      title: T('Ceo vikend *−20 %*.', 'Gjithë fundjavën *−20 %*.', 'All weekend *−20 %*.'),
      subtitle: T(
        'Četiri dana, izabrane racing jakne, trenerke i dresovi uz −20 %. Popust se vidi odmah u korpi.',
        'Katër ditë, jakne racing, trenerka dhe dresa të zgjedhura me −20 %. Zbritja shihet menjëherë në shportë.',
        'Four days, selected racing jackets, tracksuits and jerseys at −20 %. The discount shows straight away in the cart.',
      ),
      cta: { label: T('Pogledaj ponudu', 'Shiko ofertën', 'See the offer'), href: '/oferta/fundjava' },
      secondary: { label: T('New Drop', 'New Drop', 'New Drop'), href: '/drop' },
      image: '/images/hero/bestsellers.webp',
      alt: T('Najprodavaniji komadi na tamnoj podlozi', 'Pjesët më të shitura në sfond të errët', 'Bestselling pieces on a dark background'),
      overlay: 30,
      offerId: 'of-weekend',
      order: 4,
    },
    {
      ...base,
      id: 'pl-s5',
      kind: 'slide',
      position: 'home-hero',
      status: 'draft',
      name: 'Hero — Jakne dimri (draft)',
      eyebrow: T('Zimske jakne', 'Jakne dimri', 'Winter jackets'),
      title: T('Spremni za *zimu*.', 'Gati për *dimër*.', 'Ready for *winter*.'),
      subtitle: T(
        'Frost puffer, sherpa i fleece — u ograničenim količinama.',
        'Puffer Frost, sherpa dhe fleece — në sasi të kufizuara.',
        'Frost puffer, sherpa and fleece — in limited numbers.',
      ),
      cta: { label: T('Pogledaj jakne', 'Shiko jaknet', 'See the jackets'), href: '/kolekcija/jakne-dimri' },
      image: '/images/p/206-1.webp',
      alt: T('Crna Frost puffer jakna', 'Jakne puffer Frost e zezë', 'Black Frost puffer jacket'),
      textAlign: 'center',
      overlay: 40,
      offerId: 'of-jakne',
      order: 5,
    },
    {
      ...base,
      id: 'pl-b1',
      kind: 'banner',
      position: 'catalog',
      name: 'Katalogu — 2 dresa −10 %',
      eyebrow: T('Fudbalski dresovi', 'Dresa futbolli', 'Football jerseys'),
      title: T('2 dresa → *−10 %*', '2 dresa → *−10 %*', '2 jerseys → *−10 %*'),
      subtitle: T('Popust se obračunava automatski u korpi — bez koda.', 'Zbritja llogaritet automatikisht në shportë — pa kod.', 'The discount is applied automatically in the cart — no code.'),
      cta: { label: T('Pogledaj dresove', 'Shiko dresat', 'Shop jerseys'), href: '/kolekcija/dresa-futbolli' },
      image: '/images/p/401-1.webp',
      alt: T('Crveni Matchday dres', 'Dresi i kuq Matchday', 'Crimson Matchday jersey'),
      overlay: 35,
      offerId: 'of-2fanella',
      order: 1,
    },
    {
      ...base,
      id: 'pl-b2',
      kind: 'banner',
      position: 'catalog',
      name: 'Katalogu — New Drop DROP5',
      eyebrow: T('New Drop', 'New Drop', 'New Drop'),
      title: T('−5 € uz kod *DROP5*', '−5 € me kodin *DROP5*', '−€5 with code *DROP5*'),
      subtitle: T('Na porudžbine od 50 € — dok traje drop nedelja.', 'Për porosi nga 50 € — gjatë javës së drop-it.', 'On orders from €50 — during drop week.'),
      cta: { label: T('New Drop', 'New Drop', 'New Drop'), href: '/drop' },
      image: '/images/hero/crew.webp',
      alt: T('Racing jakna, dres i hoodie iz nove kolekcije', 'Jakne racing, dres dhe hoodie nga koleksioni i ri', 'Racing jacket, jersey and hoodie from the new collection'),
      overlay: 40,
      offerId: 'of-new-drop',
      order: 2,
    },
    {
      ...base,
      id: 'pl-b3',
      kind: 'banner',
      position: 'catalog',
      name: 'Katalogu — Fundjava −20 %',
      eyebrow: T('Vikend akcija', 'Fundjava', 'Weekend sale'),
      title: T('Ceo vikend *−20 %*', 'Gjithë fundjavën *−20 %*', 'All weekend *−20 %*'),
      subtitle: T('Od petka do ponedeljka, na izabrane komade.', 'Nga e premtja deri të hënën, në pjesët e zgjedhura.', 'Friday to Monday, on selected pieces.'),
      cta: { label: T('Pogledaj ponudu', 'Shiko ofertën', 'See the offer'), href: '/oferta/fundjava' },
      image: '/images/hero/bestsellers.webp',
      alt: T('Najprodavaniji komadi', 'Pjesët më të shitura', 'Bestselling pieces'),
      overlay: 30,
      offerId: 'of-weekend',
      order: 3,
    },
    ann('pl-a1', 1, T('Dostava: Kosovo · Albanija · S. Makedonija — plaćanje pri preuzimanju', 'Dërgesë në Kosovë · Shqipëri · Maqedoni të Veriut — paguan në dorë', 'Delivery to Kosovo · Albania · North Macedonia — pay on delivery'), undefined, '/stranica/dergesa'),
    ann('pl-a2', 2, T('Besplatna dostava za porudžbine preko 60 €', 'Transport falas për porosi mbi 60 €', 'Free delivery on orders over €60'), undefined, '/proizvodi'),
    ann('pl-a3', 3, T('Prva porudžbina? MIRESEVINI10 = −10 %', 'Porosia e parë? MIRESEVINI10 = −10 %', 'First order? MIRESEVINI10 = −10 %'), 'of-mireseardhje', '/oferta/mire-se-vjen'),
    ann('pl-a4', 4, T('New Drop: −5 € uz DROP5 na porudžbine od 50 €', 'New Drop: −5 € me DROP5 për porosi nga 50 €', 'New Drop: −€5 with DROP5 on orders from €50'), 'of-new-drop', '/drop'),
    ann('pl-a5', 5, T('Vikend akcija: −20 % od petka do ponedeljka', 'Fundjava: −20 % nga e premtja deri të hënën', 'Weekend sale: −20 % from Friday to Monday'), 'of-weekend', '/oferta/fundjava'),
  ];
}

/* ================================================================== */
/* Staff                                                               */
/* ================================================================== */
/**
 * Fictional team (placeholder names until the shop adds its own people). Ids and role ids are stable —
 * permissions, the role switcher and other screens reference them.
 */
export const STAFF: Staff[] = [
  { id: 'st-gent', name: 'Gent Mehmeti', email: `admin@${BRAND.domain}`, role: 'owner', color: '#1a1a1a', active: true, phone: '+383 44 210 334', title: T('Vlasnik', 'Pronar', 'Owner') },
  { id: 'st-arta', name: 'Era Kelmendi', email: `era@${BRAND.domain}`, role: 'manager', color: '#4b5563', active: true, phone: '+383 45 318 207', title: T('Menadžerka prodaje', 'Menaxhere e shitjes', 'Sales manager') },
  { id: 'st-drita', name: 'Drita Shehu', email: `social@${BRAND.domain}`, role: 'marketing', color: '#6b5b95', active: true, title: T('Društvene mreže i dropovi', 'Rrjete sociale & drop-et', 'Social media & drops') },
  { id: 'st-milica', name: 'Lirim Haliti', email: `dm@${BRAND.domain}`, role: 'reception', color: '#2f7d6d', active: true, phone: '+383 49 506 912', title: T('Instagram DM i kupci', 'Instagram DM & klientët', 'Instagram DMs & customers') },
  { id: 'st-blerim', name: 'Blerim Thaçi', email: `magazina@${BRAND.domain}`, role: 'orders', color: '#b26b00', active: true, phone: '+383 44 330 118', title: T('Magacin i pakovanje', 'Magazina & paketimi', 'Warehouse & packing') },
  { id: 'st-ana', name: 'Ana Lika', email: `ana@${BRAND.domain}`, role: 'editor', color: '#9c6644', active: false, title: T('Sajt i sadržaj (honorarno)', 'Uebfaqja & përmbajtja (me honorar)', 'Website & content (freelance)') },
];

/** No appointments for an online clothing shop — the module stays in the code but is hidden and empty. */
export const SERVICES: Service[] = [];

/* ================================================================== */
/* Segments                                                            */
/* ================================================================== */
const AL_CITIES = ['Tiranë', 'Durrës', 'Shkodër', 'Vlorë', 'Elbasan', 'Korçë', 'Fier', 'Berat', 'Lushnjë', 'Kukës', 'Lezhë', 'Sarandë'];
const MK_CITIES = ['Shkup', 'Tetovë', 'Gostivar', 'Kumanovë', 'Strugë', 'Kërçovë', 'Dibër', 'Ohër', 'Manastir'];

export const SEGMENTS: Segment[] = [
  {
    id: 'seg-vip',
    name: T('VIP', 'VIP', 'VIP'),
    description: T('Potrošili više od 150 € — najverniji kupci.', 'Kanë shpenzuar mbi 150 € — klientët më besnikë.', 'Spent more than €150 — the most loyal customers.'),
    match: 'all',
    rules: [{ field: 'spent', op: 'gt', value: '150' }],
  },
  {
    id: 'seg-povratni',
    name: T('Povratni kupci', 'Klientë që kthehen', 'Returning customers'),
    description: T('Više od jedne porudžbine.', 'Më shumë se një porosi.', 'More than one order.'),
    match: 'all',
    rules: [{ field: 'orders', op: 'gt', value: '1' }],
  },
  {
    id: 'seg-shqiperi',
    name: T('Albanija', 'Shqipëri', 'Albania'),
    description: T('Kupci iz gradova zone dostave Albanija.', 'Klientë nga qytetet e zonës së dërgesës Shqipëri.', 'Customers in the Albania delivery zone.'),
    match: 'any',
    rules: AL_CITIES.map((c) => ({ field: 'city' as const, op: 'eq' as const, value: c })),
  },
  {
    id: 'seg-maqedoni',
    name: T('Severna Makedonija', 'Maqedoni e Veriut', 'North Macedonia'),
    description: T('Kupci iz gradova zone dostave Severna Makedonija.', 'Klientë nga qytetet e zonës së dërgesës Maqedoni e Veriut.', 'Customers in the North Macedonia delivery zone.'),
    match: 'any',
    rules: MK_CITIES.map((c) => ({ field: 'city' as const, op: 'eq' as const, value: c })),
  },
  {
    id: 'seg-fanella',
    name: T('Ljubitelji dresova', 'Fansat e fanellave', 'Jersey fans'),
    description: T('Kupili su bar jedan dres — za nove dresove i štampu.', 'Kanë blerë të paktën një fanellë — për fanellat e reja dhe stampimin.', 'Bought at least one jersey — for new jerseys and prints.'),
    match: 'all',
    rules: [{ field: 'tag', op: 'eq', value: 'fanella' }],
  },
];

/* ================================================================== */
/* Purchasing & inventory movements                                    */
/* ================================================================== */
/** PO line at the demo cost of the product. */
function poLine(products: Product[], productId: string, ordered: number, received = 0, rejected = 0) {
  const p = products.find((x) => x.id === productId);
  return { productId, ordered, received, rejected, cost: p ? (demoCost(p) ?? 0) : 0 };
}

export function buildPurchaseOrders(now: Date, products: Product[]): PurchaseOrder[] {
  const line = (id: string, ordered: number, received = 0, rejected = 0) => poLine(products, id, ordered, received, rejected);
  const keep = (po: PurchaseOrder) => ({ ...po, lines: po.lines.filter((l) => products.some((p) => p.id === l.productId)) });
  return [
    {
      id: 'po-021',
      number: `PO-${YEAR}-021`,
      supplier: 'Furnitori — drop-i i fundit',
      location: 'loc-online',
      status: 'sent',
      lines: [line('p-202', 12), line('p-504', 10), line('p-611', 10), line('p-402', 10)],
      reference: 'DN-1126',
      note: `Rimbushje për pjesët e shitura: Circuit Racing Jacket Navy (bestseller), Terrace Hoodie e kuqe, Terrace Polo — klientët në listën e njoftimit të stokut lajmërohen kur të vijnë. Fanellat Matchday Yellow janë për ofertën Q-${YEAR}-031 (Ekipi i Lagjes, 15 copë).`,
      expectedAt: iso(now, 6),
      createdAt: iso(now, -3),
    },
    {
      id: 'po-020',
      number: `PO-${YEAR}-020`,
      supplier: 'Furnitori — drop-i i fundit',
      location: 'loc-online',
      status: 'partial',
      lines: [line('p-214', 10, 9), line('p-216', 4, 4), line('p-215', 6, 2), line('p-206', 8, 7, 1)],
      reference: 'DN-1104',
      note: 'Terrace: 1 track jacket Red dhe 4 track jacket Sky vijnë me pakon e dytë. 1 Frost Puffer u refuzua — zinxhir i dëmtuar.',
      expectedAt: iso(now, -2),
      createdAt: iso(now, -9),
    },
    {
      id: 'po-019',
      number: `PO-${YEAR}-019`,
      supplier: 'Furnitori — drop-i i kaluar',
      location: 'loc-online',
      status: 'closed',
      lines: [line('p-501', 10, 10), line('p-508', 8, 8), line('p-512', 6, 6), line('p-213', 8, 8)],
      reference: 'DT-0921',
      expectedAt: iso(now, -14),
      createdAt: iso(now, -24),
    },
    {
      id: 'po-022',
      number: `PO-${YEAR}-022`,
      supplier: 'Furnitori — rimbushje',
      location: 'loc-online',
      status: 'draft',
      lines: [line('p-212', 8), line('p-610', 12), line('p-609', 8)],
      note: 'Para dërgimit: kontrollo sa kërkesa ka për Sherpa Jacket Black dhe polot klasike (të shitura) në listën e njoftimit të stokut.',
      expectedAt: iso(now, 14),
      createdAt: iso(now, -1),
    },
  ].map((po) => keep(po as PurchaseOrder));
}

export function buildMovements(now: Date, orders: Order[], returns: ReturnRequest[]): InventoryMovement[] {
  const mv = (id: string, productId: string, delta: number, reason: InventoryMovement['reason'], days: number, by: string, note?: string, ref?: string): InventoryMovement => ({
    id,
    productId,
    delta,
    reason,
    at: iso(now, days),
    by,
    ...(note ? { note } : {}),
    ...(ref ? { ref } : {}),
  });
  const list: InventoryMovement[] = [
    mv('mv-1', 'p-214', 9, 'received', -2, 'st-blerim', 'Furnitori — drop-i i fundit (pakoja 1 nga 2)', `PO-${YEAR}-020`),
    mv('mv-2', 'p-216', 4, 'received', -2, 'st-blerim', 'Furnitori — drop-i i fundit', `PO-${YEAR}-020`),
    mv('mv-3', 'p-215', 2, 'received', -2, 'st-blerim', 'Furnitori — drop-i i fundit (pakoja 1 nga 2)', `PO-${YEAR}-020`),
    mv('mv-4', 'p-206', 7, 'received', -2, 'st-blerim', '1 copë e refuzuar — zinxhir i dëmtuar', `PO-${YEAR}-020`),
    mv('mv-5', 'p-401', -1, 'damaged', -6, 'st-blerim', 'Njollë në pëlhurë — e hequr nga shitja'),
    mv('mv-6', 'p-505', -1, 'count', -9, 'st-arta', 'Numërim i stokut — 1 copë më pak në raft'),
    mv('mv-7', 'p-601', 1, 'count', -9, 'st-arta', 'Numërim i stokut — u gjet 1 copë në kutinë e drop-it'),
    mv('mv-8', 'p-501', 10, 'received', -14, 'st-blerim', 'Furnitori — drop-i i kaluar', `PO-${YEAR}-019`),
    mv('mv-9', 'p-508', 8, 'received', -14, 'st-blerim', 'Furnitori — drop-i i kaluar', `PO-${YEAR}-019`),
    mv('mv-10', 'p-512', 6, 'received', -14, 'st-blerim', 'Furnitori — drop-i i kaluar', `PO-${YEAR}-019`),
    mv('mv-11', 'p-213', 8, 'received', -14, 'st-blerim', 'Furnitori — drop-i i kaluar', `PO-${YEAR}-019`),
    mv('mv-12', 'p-201', -1, 'correction', -11, 'st-gent', 'Copë për fotot e Instagramit'),
  ];
  // restocked returns (size exchanges)
  for (const r of returns) {
    if (!r.restocked) continue;
    const rec = r.timeline.find((t) => t.status === 'received');
    for (const l of r.lines) list.push({ id: `mv-${r.id}-${l.productId}`, productId: l.productId, delta: l.qty, reason: 'return', at: rec?.at ?? r.createdAt, by: rec?.by ?? 'st-blerim', note: 'Ndërrim madhësie — e kthyer e paveshur, me etiketë', ref: r.number });
  }
  // the most recent web orders as 'sale' movements
  let n = 20;
  for (const o of orders.filter((x) => x.status !== 'cancelled').slice(0, 8)) {
    for (const l of o.items) {
      if (!l.productId) continue;
      list.push({ id: `mv-${n++}`, productId: l.productId, delta: -l.qty, reason: 'sale', at: o.createdAt, by: 'web', ref: o.number });
    }
  }
  return list.sort((a, b) => b.at.localeCompare(a.at));
}

/* ================================================================== */
/* Draft orders (Instagram DM), returns (size exchanges), quotes       */
/* ================================================================== */
const cartKey = (id: string, o: Record<string, string>) =>
  `${id}|${Object.keys(o)
    .sort()
    .map((k) => `${k}=${o[k]}`)
    .join('&')}|`;
const item = (productId: string, options: Record<string, string>, qty = 1) => ({ key: cartKey(productId, options), productId, qty, options, installation: false });

export function buildDrafts(now: Date, products: Product[]): DraftOrder[] {
  const has = (id: string) => products.some((p) => p.id === id);
  const drafts: DraftOrder[] = [
    {
      id: 'dr-1001',
      number: 'D-1001',
      createdAt: iso(now, 0, -2),
      customer: { firstName: 'Arta', lastName: 'Kuçi', email: 'arta.kuci@example.com', phone: '+383 45 402 187', city: 'Ferizaj', address: 'Rr. Dëshmorët e Kombit 9', country: 'Kosovë', instagram: 'arta.k' } as DraftOrder['customer'],
      items: [item('p-101', { size: 'm' }), item('p-501', { color: 'navy', size: 's' })],
      customLines: [],
      discountCodes: ['DROP5'],
      delivery: 'delivery',
      payment: 'cod',
      note: 'Porosi nga Instagram DM — @arta.k. Shkroi: “Trenerkën Core të zezë në M dhe hoodie navy në S, me pagesë në dorë.” Konfirmo adresën me telefon para nisjes.',
      tags: ['instagram', 'dm'],
      status: 'open',
      createdBy: 'st-milica',
      lang: 'sq',
    },
    {
      id: 'dr-1002',
      number: 'D-1002',
      createdAt: iso(now, -1, -5),
      customer: { firstName: 'Dardan', lastName: 'Hasani', email: 'dardan.hasani@example.com', phone: '+389 72 318 640', city: 'Shkup', address: 'Rr. Skënderbeu 31', country: 'Maqedoni e Veriut', instagram: 'dardan.h11' } as DraftOrder['customer'],
      items: [
        item('p-404', { size: 'l', print: 'custom', printName: 'HASANI', printNumber: '11' }),
        item('p-410', { size: 'l', print: 'custom', printName: 'HASANI', printNumber: '11' }),
      ],
      customLines: [],
      discountCodes: [],
      delivery: 'delivery',
      payment: 'cod',
      note: 'Porosi nga Instagram DM — @dardan.h11. Dy dresa (Navy Hoops dhe Archive 98) me HASANI 11. Konfirmimi u dërgua në DM — pret përgjigjen.',
      tags: ['instagram', 'dm', 'stampim'],
      status: 'invoice_sent',
      createdBy: 'st-milica',
      lang: 'sq',
    },
  ];
  return drafts.filter((d) => d.items.every((i) => has(i.productId)));
}

/**
 * Two size exchanges on real generated orders (never a printed jersey — that one is personalised):
 * one already received back into stock, one just requested by DM.
 */
export function buildReturns(now: Date, orders: Order[], products: Product[] = []): { returns: ReturnRequest[]; orders: Order[] } {
  const age = (o: Order) => (now.getTime() - new Date(o.createdAt).getTime()) / DAY;
  // jerseys (cat-dresa) are left out: a printed one is personalised
  const jerseys = new Set(products.filter((p) => p.categoryId === 'cat-dresa').map((p) => p.id));
  const plainLine = (o: Order) => o.items.find((l) => l.productId && !jerseys.has(l.productId) && l.qty === 1);
  const old = orders.find((o) => o.status === 'completed' && age(o) > 12 && age(o) < 40 && plainLine(o));
  const recent = orders.find((o) => o !== old && (o.status === 'shipped' || o.status === 'completed') && age(o) < 9 && plainLine(o));
  const returns: ReturnRequest[] = [];
  if (old) {
    const line = plainLine(old)!;
    const lines = [{ productId: line.productId, qty: 1 }];
    const t0 = new Date(Math.min(now.getTime() - 6 * DAY, new Date(old.createdAt).getTime() + 4 * DAY));
    const at = (h: number) => new Date(t0.getTime() + h * 3600000).toISOString();
    returns.push({
      id: 'rt-1001',
      number: 'RT-1001',
      orderId: old.id,
      lines,
      reason: 'Ndërrim madhësie — i rri e madhe, kërkon një numër më të vogël (e kërkoi në DM)',
      status: 'received',
      refundAmount: refundForLines(old, lines),
      restock: true,
      restocked: true,
      createdAt: at(0),
      timeline: [
        { at: at(0), status: 'requested', by: 'st-milica', note: 'Kërkesë në Instagram DM' },
        { at: at(3), status: 'approved', by: 'st-arta', note: 'Madhësia tjetër është në stok — dërgohet me kthimin e kësaj' },
        { at: at(52), status: 'received', by: 'st-blerim', note: 'U mor nga korrieri, e paveshur — u kthye në stok' },
      ],
    });
  }
  if (recent) {
    const line = plainLine(recent)!;
    const lines = [{ productId: line.productId, qty: 1 }];
    const at = iso(now, 0, -20);
    returns.push({
      id: 'rt-1002',
      number: 'RT-1002',
      orderId: recent.id,
      lines,
      reason: 'Ndërrim madhësie — i vjen e vogël, kërkon një numër më të madh',
      status: 'requested',
      refundAmount: refundForLines(recent, lines),
      restock: true,
      createdAt: at,
      timeline: [{ at, status: 'requested', by: 'st-milica', note: 'Kërkesë në Instagram DM me numrin e porosisë' }],
    });
  }
  return { returns, orders };
}

/** The size-exchange DM in the inbox quotes the order of RT-1002. */
export function linkExchangeInquiry(inquiries: Inquiry[], returns: ReturnRequest[], orders: Order[]): Inquiry[] {
  const rt = returns.find((r) => r.id === 'rt-1002');
  const o = rt && orders.find((x) => x.id === rt.orderId);
  if (!o) return inquiries;
  const line = o.items.find((l) => l.productId === rt!.lines[0].productId);
  return inquiries.map((q) =>
    q.id === 'inq_106'
      ? {
          ...q,
          name: `${o.customer.firstName} ${o.customer.lastName}`,
          phone: o.customer.phone,
          email: o.customer.email,
          city: o.customer.city,
          productId: line?.productId,
          message: `Porosia ${o.number}: ${line?.name ?? 'pjesa'} më erdhi pak e vogël. A mund ta ndërroj me një numër më të madh?`,
        }
      : q,
  );
}

export function buildQuotes(now: Date): Quote[] {
  const terms = T(
    'Cene su u evrima. Ponuda važi do navedenog datuma; rok isporuke potvrđujemo pri porudžbini. Štampa imena i brojeva po spisku koji nam pošaljete. Plaćanje gotovinom pri preuzimanju ili po dogovoru.',
    'Çmimet janë në euro. Oferta vlen deri në datën e shënuar; afati i dërgesës konfirmohet me porosinë. Stampimi i emrave dhe numrave sipas listës që na dërgoni. Pagesa në dorë në dorëzim ose sipas marrëveshjes.',
    'Prices are in euros. The quote is valid until the date shown; delivery time is confirmed with the order. Names and numbers printed from the list you send us. Payment cash on delivery or as agreed.',
  );
  return [
    {
      id: 'q-031',
      number: `Q-${YEAR}-031`,
      inquiryId: 'inq_120',
      customer: { name: 'Granit Hoxha', company: 'Ekipi i Lagjes — veteranët', email: 'ekipi.lagjes@example.com', phone: '+383 44 671 309' },
      lines: [
        { productId: 'p-402', title: 'Matchday Home — Yellow — madhësi M–XXL sipas listës', qty: 15, price: 30 },
        { title: 'Stampim mbiemër + numër (1–15) në shpinë', qty: 15, price: 4 },
      ],
      validUntil: iso(now, 10),
      terms,
      version: 2,
      status: 'sent',
      createdAt: iso(now, -2),
      owner: 'st-arta',
    },
    {
      id: 'q-032',
      number: `Q-${YEAR}-032`,
      inquiryId: 'inq_121',
      customer: { name: 'Ardit Sadiku', company: 'Ekipi i basketbollit (8 lojtarë)', email: 'ardit.sadiku@example.com', phone: '+383 45 334 820' },
      lines: [{ productId: 'p-101', title: 'Core Tracksuit — Black — 2 × M, 4 × L, 2 × XL', qty: 8, price: 45 }],
      validUntil: iso(now, 14),
      terms,
      version: 1,
      status: 'draft',
      createdAt: iso(now, -1),
      owner: 'st-gent',
    },
  ];
}

/* ================================================================== */
/* Menus & content models                                              */
/* ================================================================== */
export function buildMenus(): Menu[] {
  const cat = (id: string, catId: string, label: L10n) => ({ id, label, type: 'category' as const, target: catId });
  const col = (id: string, colId: string, label: L10n) => ({ id, label, type: 'collection' as const, target: colId });
  const url = (id: string, label: L10n, target: string, children?: Menu['items']) => ({ id, label, type: 'url' as const, target, ...(children ? { children } : {}) });
  const page = (id: string, label: L10n, target: string) => ({ id, label, type: 'page' as const, target });
  const L = {
    drop: T('New Drop', 'New Drop', 'New Drop'),
    men: T('Muškarci', 'Meshkuj', 'Men'),
    women: T('Žene', 'Femra', 'Women'),
    tracksuits: T('Trenerke', 'Trenerka', 'Tracksuits'),
    jackets: T('Jakne', 'Jakne', 'Jackets'),
    windbreakers: T('Windbreakeri', 'Windbreakers', 'Windbreakers'),
    jerseys: T('Dresovi', 'Dresa', 'Jerseys'),
    hoodies: T('Duksevi', 'Duksa', 'Hoodies'),
    tees: T('Majice i polo', 'Maica & polo', 'Tees & polos'),
    how: T('Kako poručiti', 'Si porosit', 'How to order'),
    contact: T('Kontakt', 'Kontakt', 'Contact'),
  };
  // Pages are linked by id — a draft page (Privatësia) is simply hidden from the storefront menu.
  return [
    {
      id: 'menu-main',
      handle: 'main',
      title: 'Menyja kryesore',
      items: [
        // the storefront header folds links past 5 (lg) / 7 (xl) into "Më shumë" and adds "Linjat" itself
        url('mi-drop', L.drop, '/drop'),
        url('mi-meshkuj', L.men, '/proizvodi?tag=meshkuj'),
        url('mi-femra', L.women, '/proizvodi?tag=femra'),
        url('mi-produktet', T('Proizvodi', 'Produktet', 'Products'), '/proizvodi', [
          cat('mi-trenerka', 'cat-trenerka', L.tracksuits),
          cat('mi-jakne', 'cat-jakne', L.jackets),
          cat('mi-windbreakers', 'cat-windbreakers', L.windbreakers),
          cat('mi-dresa-cat', 'cat-dresa', L.jerseys),
          cat('mi-duksa', 'cat-duksa', L.hoodies),
          cat('mi-maica', 'cat-maica', L.tees),
        ]),
        cat('mi-dresa', 'cat-dresa', L.jerseys),
        url('mi-racing', T('Racing', 'Racing', 'Racing'), '/proizvodi?tag=racing'),
        url('mi-how', L.how, '/usluge'),
        url('mi-contact', L.contact, '/kontakt'),
      ],
    },
    {
      id: 'menu-footer',
      handle: 'footer',
      title: 'Fundi i faqes',
      items: [
        url('mi-f-shop', T('Kupovina', 'Dyqani', 'Shop'), '/proizvodi', [
          url('mi-f-drop', L.drop, '/drop'),
          col('mi-f-best', 'col-bestsellers', T('Najprodavanije', 'Më të shiturat', 'Bestsellers')),
          cat('mi-f-trenerka', 'cat-trenerka', L.tracksuits),
          cat('mi-f-jakne', 'cat-jakne', L.jackets),
          cat('mi-f-windbreakers', 'cat-windbreakers', L.windbreakers),
          cat('mi-f-dresa', 'cat-dresa', L.jerseys),
          cat('mi-f-duksa', 'cat-duksa', L.hoodies),
          cat('mi-f-maica', 'cat-maica', L.tees),
          col('mi-f-nen30', 'col-nen-30', T('Ispod 30 €', 'Nën 30 €', 'Under €30')),
        ]),
        url('mi-f-brand', T('Prodavnica', 'Rreth dyqanit', 'The shop'), '/o-nama', [
          url('mi-f-about', T('O nama', 'Rreth nesh', 'About'), '/o-nama'),
          url('mi-f-how', L.how, '/usluge'),
          url('mi-f-blog', T('Blog', 'Blog', 'Blog'), '/savjeti'),
          url('mi-f-contact', L.contact, '/kontakt'),
          url('mi-f-ig', T('Instagram', 'Instagram', 'Instagram'), '/dm'),
        ]),
        url('mi-f-help', T('Pomoć', 'Ndihmë', 'Help'), '', [
          page('mi-pg-dostava', T('Dostava i plaćanje', 'Dërgesa & pagesa', 'Delivery & payment'), 'pg-dostava'),
          page('mi-pg-madhesite', T('Vodič za veličine', 'Udhëzuesi i madhësive', 'Size guide'), 'pg-madhesite'),
          page('mi-pg-uslovi', T('Uslovi korišćenja', 'Kushtet e përdorimit', 'Terms of use'), 'pg-uslovi'),
          page('mi-pg-privatnost', T('Privatnost', 'Privatësia', 'Privacy'), 'pg-privatnost'),
        ]),
      ],
    },
  ];
}

export function buildContentModels(home: HomeSection[], locations: number): ContentModel[] {
  const faq = home.find((h) => h.type === 'faq');
  // several homepage sections can share a type (A: the "Dresa" and "Racing" tile bands are both `services`)
  const tiles = home.flatMap((h) => (h.type === 'services' ? h.data.items : []));
  const models: ContentModel[] = [
    {
      id: 'cm-faq',
      name: T('Česta pitanja', 'Pyetje të shpeshta', 'FAQ'),
      source: 'home.faq',
      fields: [
        { key: 'q', label: T('Pitanje', 'Pyetja', 'Question'), type: 'text' },
        { key: 'a', label: T('Odgovor', 'Përgjigjja', 'Answer'), type: 'text' },
      ],
      entries: faq && faq.type === 'faq' ? faq.data.items.length : 0,
    },
  ];
  if (tiles.length) {
    models.push({
      id: 'cm-usluge',
      name: T('Trake sa pločicama (dresovi · racing)', 'Bandat me pllaka (dresa · racing)', 'Tile bands (jerseys · racing)'),
      source: 'home.services',
      fields: [
        { key: 'image', label: T('Slika', 'Imazhi', 'Image'), type: 'image' },
        { key: 'title', label: T('Naslov', 'Titulli', 'Title'), type: 'text' },
        { key: 'text', label: T('Opis', 'Përshkrimi', 'Description'), type: 'text' },
      ],
      entries: tiles.length,
    });
  }
  models.push({
    id: 'cm-lokacije',
    name: T('Lokacije', 'Lokacionet', 'Locations'),
    source: 'settings.locations',
    fields: [
      { key: 'name', label: T('Naziv', 'Emri', 'Name'), type: 'text' },
      { key: 'address', label: T('Adresa', 'Adresa', 'Address'), type: 'text' },
      { key: 'city', label: T('Grad', 'Qyteti', 'City'), type: 'text' },
      { key: 'pickup', label: T('Preuzimanje', 'Marrje në vend', 'Pickup'), type: 'boolean' },
      { key: 'map', label: T('Mapa', 'Harta', 'Map'), type: 'link' },
    ],
    entries: locations,
  });
  return models;
}

/* ================================================================== */
/* Homepage history & audit log                                        */
/* ================================================================== */
export function buildHomeHistory(now: Date, home: HomeSection[]): HomeVersion[] {
  const v1 = structuredClone(home).map((s) => (s.type === 'instagram' ? { ...s, enabled: false } : s));
  const v2 = structuredClone(home)
    .filter((s) => s.type !== 'promo')
    .map((s) => (s.type === 'blog' ? { ...s, enabled: false } : s));
  return [
    { at: iso(now, -4, -6), by: 'st-drita', sections: v1 },
    { at: iso(now, -12, -2), by: 'st-drita', sections: v2 },
  ];
}

export function buildAudit(now: Date, orders: Order[]): AuditEntry[] {
  const o = (i: number) => orders[Math.min(i, orders.length - 1)];
  const a = (id: number, hours: number, actor: string, action: AuditEntry['action'], object: AuditEntry['object'], objectId: string, detail?: string): AuditEntry => ({
    id: `au-${id}`,
    at: new Date(now.getTime() - hours * 3600000).toISOString(),
    actor,
    action,
    object,
    objectId,
    ...(detail ? { detail } : {}),
  });
  if (!orders.length) return [a(1, 0.4, 'st-gent', 'login', 'staff', 'st-gent', 'Hyrje në CMS')];
  return [
    a(1, 0.4, 'st-gent', 'login', 'staff', 'st-gent', 'Hyrje në CMS'),
    a(2, 1.1, 'st-milica', 'create', 'draft', 'dr-1001', 'D-1001 — Porosi nga Instagram DM (@arta.k)'),
    a(3, 2.5, 'st-arta', 'status', 'order', o(3).id, `${o(3).number}: new → confirmed`),
    a(4, 5, 'st-milica', 'assign', 'inquiry', 'inq_104', 'Dafina Rexhepi → Lirim Haliti'),
    a(5, 20, 'st-blerim', 'fulfil', 'order', o(6).id, o(6).number),
    a(6, 24, 'st-milica', 'create', 'draft', 'dr-1002', 'D-1002 — Porosi nga Instagram DM (@dardan.h11)'),
    a(7, 26, 'st-gent', 'create', 'quote', 'q-032', `Q-${YEAR}-032 — 8 Core Tracksuit`),
    a(8, 46, 'st-drita', 'create', 'offer', 'of-weekend', 'Fundjava −20 %'),
    a(9, 47, 'st-drita', 'create', 'discount', 'd-weekend', 'Fundjava me zbritje — −20 %'),
    a(10, 47.5, 'st-drita', 'create', 'collection', 'col-weekend', 'Fundjava (e papublikuar)'),
    a(11, 48, 'st-drita', 'create', 'placement', 'pl-s4', 'Hero — Fundjava −20 %'),
    a(12, 49, 'st-arta', 'send', 'quote', 'q-031', `Q-${YEAR}-031 v2 — Ekipi i Lagjes, 15 dresa Matchday Yellow`),
    a(13, 72, 'st-arta', 'create', 'purchaseOrder', 'po-021', `PO-${YEAR}-021 — Furnitori — drop-i i fundit`),
    a(14, 100, 'st-drita', 'publish', 'home', 'home', 'Ballina — New Drop'),
    a(15, 50, 'st-blerim', 'receive', 'purchaseOrder', 'po-020', `PO-${YEAR}-020: +22`),
    a(16, 144, 'st-blerim', 'adjust', 'inventory', 'p-401', 'ART-401 −1 (damaged)'),
    a(17, 150, 'st-gent', 'update', 'page', 'pg-dostava', 'Dërgesa & pagesa'),
    a(18, 220, 'st-arta', 'adjust', 'inventory', 'p-505', 'ART-505 −1 (count)'),
    a(19, 290, 'st-drita', 'publish', 'offer', 'of-new-drop', 'New Drop — DROP5'),
    a(20, 292, 'st-drita', 'create', 'discount', 'd-drop5', 'New Drop — DROP5'),
    a(21, 400, 'st-gent', 'update', 'settings', 'settings', 'shippingZones'),
    a(22, 1090, 'st-arta', 'publish', 'offer', 'of-2fanella', '2 dresa → −10 %'),
    a(23, 3, 'st-gent', 'update', 'product', 'p-616', 'Colour Block Tee — mungon fotoja, mbetet draft'),
  ];
}
