import type { Badge, Category, L10n, Product, ProductOption, ProductSpec } from '@/lib/types';
import PRODUCTS from './products.json';

// The demo catalogue: original pieces that belong to no brand, club or client. The photos in public/images/p are real
// photographs of real clothes (free commercial licence, see CREDITS.md); prints, crests and patterns on them are our own
// artwork. Everything can be shown, sold as a template and replaced freely. Demo-only values: stock, sold counts, SKUs, prices.
// A price of 0 means "Çmimi në DM" (quoteOnly) — never shown as 0 €.
// The `me` slot holds Serbian (Latin) — the optional third language (off by default).

const T = (me: string, sq: string, en: string): L10n => ({ me, sq, en });
const same = (v: string): L10n => ({ me: v, sq: v, en: v });

type CatKey = 'trenerka' | 'jakne' | 'windbreakers' | 'dresa' | 'duksa' | 'maica';
type Line = 'Core' | 'Matchday' | 'Circuit' | 'Terrace' | 'Archive' | 'Frost' | 'Studio';

export interface CatalogItem {
  id: number;
  name: string;
  line: Line;
  cat: CatKey;
  /** What it is made of and how it is described → MAKES */
  make: MakeKey;
  price: number;
  sale?: number;
  /** 0 = sold out; missing = a demo quantity */
  stock?: number;
  /** Days since the piece was added */
  age: number;
  aud: 'm' | 'f' | 'mf';
  tags?: string[];
  colors: string[];
  sizes: string[];
  best?: boolean;
  new?: boolean;
  quote?: boolean;
  /** Number of photos: /images/p/<id>-1.webp … */
  images: number;
  /** Colour choice → index of its photo (only pieces sold in several colours) */
  swatches?: Record<string, number>;
  /** Jerseys: colour of the name & number print on the blank back (/images/p/<id>-blank.webp) */
  print?: { ink: string; line?: string };
}

const ITEMS = PRODUCTS as CatalogItem[];

/* ------------------------------------------------------------------ */
/* Categories                                                          */
/* ------------------------------------------------------------------ */
const CAT: Record<CatKey, { name: L10n; tagline: L10n; description: L10n; image: string; order: number }> = {
  trenerka: {
    name: T('Trenerke i kompleti', 'Trenerka & sete', 'Tracksuits & sets'),
    tagline: T('Setovi, cargo, joggeri', 'Sete, cargo, joggers', 'Sets, cargos, joggers'),
    description: T(
      'Fleece setovi, cargo pantalone i joggeri — od Terrace linije do svakodnevne Core linije.',
      'Sete fleece, pantallona cargo dhe joggers — nga linja Terrace te Core për çdo ditë.',
      'Fleece sets, cargos and joggers — from the Terrace line to everyday Core.',
    ),
    image: '/images/p/106-1.webp',
    order: 1,
  },
  jakne: {
    name: T('Jakne', 'Jakne', 'Jackets'),
    tagline: T('Racing, puffer, kožne, teksas', 'Racing, puffer, lëkurë, xhins', 'Racing, puffer, leather, denim'),
    description: T(
      'Racing jakne linije Circuit, puffer i sherpa jakne za zimu, kožne i teksas jakne za sve ostalo.',
      'Jakne racing të linjës Circuit, puffer dhe sherpa për dimër, lëkurë dhe xhins për gjithçka tjetër.',
      'Racing jackets from the Circuit line, puffers and shearling for winter, leather and denim for everything else.',
    ),
    image: '/images/p/208-1.webp',
    order: 2,
  },
  windbreakers: {
    name: T('Windbreakeri', 'Windbreakers', 'Windbreakers'),
    tagline: T('Parachute, retro, camo', 'Parachute, retro, camo', 'Parachute, retro, camo'),
    description: T(
      'Lagani windbreakeri i parachute jakne za vetar i kišu — jednobojni, retro i sa dva lica.',
      'Windbreakers dhe jakne parachute të lehta për erë e shi — njëngjyrëshe, retro dhe me dy anë.',
      'Light windbreakers and parachute jackets for wind and rain — plain, retro and reversible.',
    ),
    image: '/images/p/304-1.webp',
    order: 3,
  },
  dresa: {
    name: T('Dresovi', 'Dresa', 'Jerseys'),
    tagline: T('Matchday, City, Archive', 'Matchday, City, Archive', 'Matchday, City, Archive'),
    description: T(
      'Fudbalski dresovi za teren i ulicu: nova Matchday sezona, dresovi gradova i retro linija Archive. Uz štampu imena i broja.',
      'Dresa futbolli për fushë dhe rrugë: sezoni i ri Matchday, dresat e qyteteve dhe linja retro Archive. Me stampim emri dhe numri.',
      'Football shirts for the pitch and the street: the new Matchday season, city jerseys and the retro Archive line. With name and number print.',
    ),
    image: '/images/p/401-1.webp',
    order: 4,
  },
  duksa: {
    name: T('Duksevi', 'Duksa', 'Hoodies & sweatshirts'),
    tagline: T('Hoodie, crewneck, pletivo', 'Hoodie, crewneck, trikotazh', 'Hoodies, crewnecks, knits'),
    description: T(
      'Hoodie i crewneck duksevi od teškog pamuka i mekano pletivo — osnovne boje i komadi sa printom.',
      'Hoodie dhe crewneck prej pambuku të rëndë dhe trikotazh i butë — ngjyra bazë dhe pjesë me print.',
      'Hoodies and crewnecks in heavy cotton plus soft knits — core colours and printed pieces.',
    ),
    image: '/images/p/517-1.webp',
    order: 5,
  },
  maica: {
    name: T('Majice i polo', 'Maica & polo', 'T-shirts & polos'),
    tagline: T('Heavy tee, print, polo', 'Heavy tee, print, polo', 'Heavy tees, prints, polos'),
    description: T(
      'Majice i polo — teške jednobojne majice, komadi sa printom i polo majice.',
      'Maica dhe polo — maica të rënda njëngjyrëshe, pjesë me print dhe polo.',
      'T-shirts and polos — heavy plain tees, printed pieces and polos.',
    ),
    image: '/images/p/617-1.webp',
    order: 6,
  },
};

export const CATEGORIES: Category[] = (Object.keys(CAT) as CatKey[]).map((k) => ({
  id: `cat-${k}`,
  slug: k,
  ...CAT[k],
  featured: true,
}));

/* ------------------------------------------------------------------ */
/* Lines (the shop's own collections; "vendor" in the CMS)             */
/* ------------------------------------------------------------------ */
const LINES: Record<Line, L10n> = {
  Core: T('Osnovni komadi za svaki dan', 'Pjesët bazë për çdo ditë', 'Everyday basics'),
  Matchday: T('Fudbal za teren i ulicu', 'Futboll për fushë dhe rrugë', 'Football for pitch and street'),
  Circuit: T('Inspirisano trkama', 'Frymëzuar nga garat', 'Inspired by racing'),
  Terrace: T('Retro sport sa tribina', 'Sport retro nga tribunat', 'Retro sport from the terraces'),
  Archive: T('Retro dresovi, ponovo krojeni', 'Dresa retro, të qepura sërish', 'Retro jerseys, cut again'),
  Frost: T('Zimska oprema', 'Veshje dimri', 'Winter outerwear'),
  Studio: T('Kratke serije sa printom', 'Seri të shkurtra me print', 'Short printed runs'),
};

/* ------------------------------------------------------------------ */
/* Options, specs, tags                                                */
/* ------------------------------------------------------------------ */
const L = {
  size: T('Veličina', 'Madhësia', 'Size'),
  color: T('Boja', 'Ngjyra', 'Colour'),
  line: T('Linija', 'Linja', 'Line'),
  sizes: T('Veličine', 'Madhësitë', 'Sizes'),
  colors: T('Boje', 'Ngjyrat', 'Colours'),
  audience: T('Za', 'Për', 'For'),
  material: T('Materijal', 'Materiali', 'Material'),
  fit: T('Kroj', 'Prerja', 'Fit'),
  care: T('Održavanje', 'Larja', 'Care'),
  delivery: T('Dostava', 'Dërgesa', 'Delivery'),
  payment: T('Plaćanje', 'Pagesa', 'Payment'),
};

const spec = (label: L10n, value: L10n | string): ProductSpec => ({ label, value: typeof value === 'string' ? same(value) : value });
const delivery = spec(L.delivery, T('Kosovo · Albanija · S. Makedonija', 'Kosovë · Shqipëri · Maqedoni e Veriut', 'Kosovo · Albania · North Macedonia'));
const cod = spec(L.payment, T('Gotovinom pri preuzimanju', 'Para në dorë në pranim', 'Cash on delivery'));

const COLORS: Record<string, { label: L10n; swatch: string }> = {
  black: { label: T('Crna', 'E zezë', 'Black'), swatch: '#1a1a1c' },
  white: { label: T('Bela', 'E bardhë', 'White'), swatch: '#f4f3ef' },
  grey: { label: T('Siva', 'Hiri', 'Grey'), swatch: '#a3a5a8' },
  red: { label: T('Crvena', 'E kuqe', 'Red'), swatch: '#c4161c' },
  burgundy: { label: T('Bordo', 'Bordo', 'Burgundy'), swatch: '#5f1524' },
  blue: { label: T('Plava', 'E kaltër', 'Blue'), swatch: '#2149a8' },
  sky: { label: T('Svetloplava', 'E kaltër e çelët', 'Sky blue'), swatch: '#8cbbdd' },
  navy: { label: T('Teget', 'E kaltër e mbyllët', 'Navy'), swatch: '#1b2540' },
  teal: { label: T('Tirkizna', 'Tirkiz', 'Teal'), swatch: '#1f7f80' },
  green: { label: T('Zelena', 'E gjelbër', 'Green'), swatch: '#1f5138' },
  olive: { label: T('Maslinasta', 'Ulliri', 'Olive'), swatch: '#555a3a' },
  lime: { label: T('Limeta', 'Lime', 'Lime'), swatch: '#c3d63e' },
  yellow: { label: T('Žuta', 'E verdhë', 'Yellow'), swatch: '#e7b52c' },
  orange: { label: T('Narandžasta', 'Portokalli', 'Orange'), swatch: '#dd6323' },
  brown: { label: T('Braon', 'Kafe', 'Brown'), swatch: '#6b4a32' },
  sand: { label: T('Pesak', 'Rërë', 'Sand'), swatch: '#cbb78f' },
  cream: { label: T('Krem', 'Krem', 'Cream'), swatch: '#ece3cf' },
  pink: { label: T('Roze', 'Rozë', 'Pink'), swatch: '#e0a5b5' },
  lilac: { label: T('Lila', 'Lejla', 'Lilac'), swatch: '#a996d2' },
};

/** What a piece is made of. Demo wording — replace with the real composition from the supplier. */
interface Make {
  what: L10n;
  material: L10n;
  fit: L10n;
  care: L10n;
}
const REGULAR = T('Klasičan', 'Normale', 'Regular');
const RELAXED = T('Opušten', 'E lirë', 'Relaxed');
const COLD = T('30 °C, okrenuto naopačke', '30 °C, e kthyer mbrapsht', '30 °C, inside out');
const WIPE = T('Prebrisati vlažnom krpom', 'Pastrim me leckë të lagur', 'Wipe with a damp cloth');
const GENTLE = T('30 °C, delikatno pranje', '30 °C, larje delikate', '30 °C, gentle cycle');
const make = (what: L10n, material: L10n, fit: L10n, care: L10n): Make => ({ what, material, fit, care });
const COTTON_FLEECE = T('Pamučni flis 380 g/m²', 'Fleece pambuku 380 g/m²', 'Cotton fleece, 380 g/m²');
const MAKES = {
  fleeceset: make(T('komplet: gornji deo sa visokom kragnom i jogger pantalone', 'set: pjesa e sipërme me jakë të lartë dhe pantallona jogger', 'a two-piece set: high-neck sweatshirt and joggers'), COTTON_FLEECE, RELAXED, COLD),
  cargo: make(T('cargo pantalone sa bočnim džepovima', 'pantallona cargo me xhepa anësorë', 'cargo pants with side pockets'), T('Pamučni ripstop', 'Ripstop pambuku', 'Cotton ripstop'), RELAXED, COLD),
  joggers: make(T('jogger pantalone sa elastičnim strukom', 'pantallona jogger me bel elastik', 'joggers with an elastic waist'), COTTON_FLEECE, REGULAR, COLD),
  racing: make(T('racing bomber jakna sa brojem, grbom i kariranom trakom', 'xhaketë racing bomber me numër, stemë dhe shirit me kuadrate', 'a racing bomber with number, crest and chequered band'), T('Sjajni najlon, postavljen', 'Najlon me shkëlqim, me astar', 'Satin nylon, lined'), REGULAR, GENTLE),
  puffer: make(T('topla puffer jakna sa visokom kragnom', 'xhaketë puffer e ngrohtë me jakë të lartë', 'a warm puffer with a high collar'), T('Najlon, sintetičko punjenje', 'Najlon, mbushje sintetike', 'Nylon with synthetic fill'), RELAXED, GENTLE),
  leather: make(T('biker jakna sa kosim rajsferšlusom', 'xhaketë biker me zinxhir të pjerrët', 'a biker jacket with an off-centre zip'), T('Veštačka koža, postavljena', 'Lëkurë artificiale, me astar', 'Faux leather, lined'), REGULAR, WIPE),
  quilted: make(T('prošivena jakna sa rajsferšlusom', 'xhaketë e tegelt me zinxhir', 'a quilted zip jacket'), T('Najlon, tanko punjenje', 'Najlon, mbushje e hollë', 'Nylon with a light fill'), REGULAR, GENTLE),
  parka: make(T('jakna sa velikim džepovima za svaki dan', 'xhaketë me xhepa të mëdhenj për çdo ditë', 'an everyday jacket with big patch pockets'), T('Gusti pamučni keper', 'Pambuk keper i dendur', 'Dense cotton twill'), RELAXED, GENTLE),
  shearling: make(T('jakna sa toplom sherpa kragnom i postavom', 'xhaketë me jakë dhe astar të ngrohtë sherpa', 'a jacket with a warm shearling-style collar and lining'), T('Veštačka koža, sherpa postava', 'Lëkurë artificiale, astar sherpa', 'Faux leather, sherpa lining'), REGULAR, WIPE),
  denim: make(T('teksas jakna sa džepovima na grudima', 'xhaketë xhins me xhepa në gjoks', 'a denim jacket with chest pockets'), T('Teksas, 100% pamuk', 'Xhins, 100% pambuk', 'Denim, 100% cotton'), REGULAR, COLD),
  shell: make(T('lagana jakna za vetar i slabu kišu', 'xhaketë e lehtë për erë dhe shi të lehtë', 'a light jacket for wind and light rain'), T('Vodoodbojni najlon', 'Najlon ujëpërzënës', 'Water-repellent nylon'), RELAXED, GENTLE),
  jersey: make(T('fudbalski dres koji diše', 'dres futbolli që merr frymë', 'a breathable football shirt'), T('Mrežasti poliester', 'Poliester mesh', 'Polyester mesh'), REGULAR, COLD),
  hoodie: make(T('hoodie sa kengur džepom', 'hoodie me xhep kangur', 'a hoodie with a front pocket'), COTTON_FLEECE, RELAXED, COLD),
  crew: make(T('crewneck duks', 'duks crewneck', 'a crewneck sweatshirt'), COTTON_FLEECE, RELAXED, COLD),
  knit: make(T('rebrasti džemper opuštenog kroja', 'triko me brinja, prerje e lirë', 'a relaxed ribbed jumper'), T('Mešavina pamuka i akrila', 'Përzierje pambuku dhe akriliku', 'Cotton and acrylic blend'), RELAXED, GENTLE),
  tee: make(T('majica od teškog pamuka', 'maicë prej pambuku të rëndë', 'a heavy cotton T-shirt'), T('Pamuk 240 g/m²', 'Pambuk 240 g/m²', 'Cotton, 240 g/m²'), RELAXED, COLD),
  polo: make(T('polo majica sa dugmadima', 'polo me kopsa', 'a button-up polo'), T('Pamučni pike', 'Pambuk pike', 'Cotton piqué'), REGULAR, COLD),
} satisfies Record<string, Make>;
type MakeKey = keyof typeof MAKES;

/**
 * Name & number print for jerseys ("stampim"). The +5 € is a demo price. The storefront personaliser stores the text
 * itself in the cart line as options.printName / options.printNumber.
 */
const PRINT: ProductOption = {
  id: 'print',
  name: T('Štampa imena i broja', 'Stampim emri & numri', 'Name & number print'),
  type: 'button',
  values: [
    { id: 'none', label: T('Bez štampe', 'Pa stampim', 'No print'), priceDelta: 0 },
    { id: 'custom', label: T('Ime + broj', 'Emër + numër', 'Name + number'), priceDelta: 5 },
  ],
};

/** Deterministic 0…1 from a product id, so demo stock/sold counts stay the same on every reset. */
const rnd = (id: number, salt: number) => {
  const x = Math.sin(id * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

const slugify = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, ' ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function sizeRange(sizes: string[]) {
  if (!sizes.length) return '';
  return sizes.length > 2 ? `${sizes[0]}–${sizes[sizes.length - 1]}` : sizes.join(' · ');
}

const AUDIENCE: Record<CatalogItem['aud'], L10n> = {
  mf: T('Muškarci i žene', 'Meshkuj & femra', 'Men & women'),
  f: T('Žene', 'Femra', 'Women'),
  m: T('Muškarci', 'Meshkuj', 'Men'),
};

const colorNames = (p: CatalogItem): L10n => {
  const j = (lang: keyof L10n) => p.colors.map((c) => COLORS[c]?.label[lang] ?? c).join(' / ');
  return { me: j('me'), sq: j('sq'), en: j('en') };
};

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function texts(p: CatalogItem, m: Make): { short: L10n; description: L10n } {
  const c = CAT[p.cat].name;
  const r = sizeRange(p.sizes);
  const line = LINES[p.line];
  const short = T(
    `${c.me}${r ? ` · veličine ${r}` : ''}`,
    `${c.sq}${r ? ` · madhësitë ${r}` : ''}`,
    `${c.en}${r ? ` · sizes ${r}` : ''}`,
  );
  const description = T(
    `${cap(m.what.me)}. ${m.material.me}, kroj: ${m.fit.me.toLowerCase()}. Deo linije ${p.line} — ${line.me.charAt(0).toLowerCase()}${line.me.slice(1)}. Dostupne veličine: ${p.sizes.join(', ')}. Plaćaš gotovinom kad porudžbina stigne. Nisi siguran za veličinu? Piši nam u DM.`,
    `${cap(m.what.sq)}. ${m.material.sq}, prerja: ${m.fit.sq.toLowerCase()}. Pjesë e linjës ${p.line} — ${line.sq.charAt(0).toLowerCase()}${line.sq.slice(1)}. Madhësitë në dispozicion: ${p.sizes.join(', ')}. Paguan në dorë kur të vjen porosia. Nuk je i sigurt për madhësinë? Na shkruaj në DM.`,
    `${cap(m.what.en)}. ${m.material.en}, ${m.fit.en.toLowerCase()} fit. Part of the ${p.line} line — ${line.en.charAt(0).toLowerCase()}${line.en.slice(1)}. Available sizes: ${p.sizes.join(', ')}. You pay cash when your order arrives. Not sure about the size? Send us a DM.`,
  );
  return { short, description };
}

export const photo = (id: number, n: number | 'blank' = 1) => `/images/p/${id}-${n}.webp`;

function toProduct(p: CatalogItem, now: Date): Product {
  const m: Make = MAKES[p.make];
  const tags = [
    ...(p.aud.includes('m') ? ['meshkuj'] : []),
    ...(p.aud.includes('f') ? ['femra'] : []),
    ...(p.tags ?? []),
    p.line.toLowerCase(),
  ];

  const options: ProductOption[] = [];
  if (p.swatches) {
    options.push({
      id: 'color',
      name: L.color,
      type: 'swatch',
      values: Object.entries(p.swatches).map(([c, i]) => ({ id: c, label: COLORS[c].label, swatch: COLORS[c].swatch, priceDelta: 0, image: photo(p.id, i + 1) })),
    });
  }
  if (p.sizes.length) {
    options.push({ id: 'size', name: L.size, type: 'button', values: p.sizes.map((z) => ({ id: z.toLowerCase(), label: same(z), priceDelta: 0 })) });
  }
  if (p.cat === 'dresa') options.push(structuredClone(PRINT));

  const specs: ProductSpec[] = [
    spec(L.line, p.line),
    spec(L.material, m.material),
    spec(L.fit, m.fit),
    spec(L.sizes, p.sizes.join(' · ')),
    spec(L.colors, colorNames(p)),
    spec(L.audience, AUDIENCE[p.aud]),
    spec(L.care, m.care),
    delivery,
    cod,
  ];

  const badges: Badge[] = [];
  if (p.new) badges.push('new');
  if (p.sale) badges.push('sale');
  if (p.best) badges.push('bestseller');

  const created = new Date(now);
  created.setDate(created.getDate() - p.age);
  created.setHours(10 + Math.floor(rnd(p.id, 4) * 9), Math.floor(rnd(p.id, 5) * 60), 0, 0);
  const at = created.toISOString();
  const { short, description } = texts(p, m);

  return {
    id: `p-${p.id}`,
    slug: slugify(p.name),
    sku: `${BRAND_SKU}${p.id}`,
    categoryId: `cat-${p.cat}`,
    vendor: p.line,
    name: same(p.name),
    short,
    description,
    price: p.quote ? 0 : p.price,
    salePrice: p.sale ?? null,
    ...(p.quote ? { quoteOnly: true, template: 'quote' as const } : {}),
    unit: 'kom',
    stock: p.stock ?? 4 + Math.floor(rnd(p.id, 1) * 21),
    images: Array.from({ length: p.images }, (_, i) => photo(p.id, i + 1)),
    ...(p.print ? { printBack: { image: photo(p.id, 'blank'), ink: p.print.ink, line: p.print.line, ...(CUT_BACKS.includes(p.id) ? { cut: `/images/cut/${p.id}-back.webp` } : {}) } } : {}),
    options,
    specs,
    installation: null,
    badges,
    featured: !!(p.new || p.best),
    // A listing without a photo stays a draft in the CMS ("needs a photo") instead of showing an empty card.
    status: p.images > 0 ? 'active' : 'draft',
    tags,
    sold: Math.floor(rnd(p.id, 2) * (p.best ? 90 : 40)) + (p.best ? 60 : 0),
    createdAt: at,
    updatedAt: at,
  };
}

/** Article numbers printed on labels and invoices: ART-201 … */
const BRAND_SKU = 'ART-';

/** Jerseys whose unprinted back also exists as a cut-out (the live jersey on the homepage). */
const CUT_BACKS = [401, 407, 412, 415];

export function buildProducts(now = new Date()): Product[] {
  return ITEMS.map((p) => toProduct(p, now));
}

/** The shop's own lines, most products first. */
export const SHOP_LINES: string[] = (() => {
  const count = new Map<string, number>();
  for (const p of ITEMS) count.set(p.line, (count.get(p.line) ?? 0) + 1);
  return [...count.entries()].sort((a, b) => b[1] - a[1]).map(([v]) => v);
})();
