import type { HomeSection, L10n } from '@/lib/types';
import { SHOP_BRANDS } from './catalog';

const T = (me: string, sq: string, en: string): L10n => ({ me, sq, en });
const same = (v: string): L10n => ({ me: v, sq: v, en: v });
const none = same('');

/** Instagram DM thread of the shop (ig.me cannot pre-fill a message). */
const DM = 'https://ig.me/m/stamp.wear';

/** Next Friday 20:00 in the browser's local time — the seeded "next drop" (the shop sets the real one in the CMS). */
function nextFriday20(now: Date) {
  const d = new Date(now);
  d.setHours(20, 0, 0, 0);
  d.setDate(d.getDate() + ((5 - d.getDay() + 7) % 7));
  if (d.getTime() <= now.getTime()) d.setDate(d.getDate() + 7);
  return d;
}

/* ------------------------------------------------------------------ */
/* Homepage sections                                                   */
/* ------------------------------------------------------------------ */
// Built from what Stamp Wear actually publishes: their campaign pictures and English slogans ("OVERSIZED. LIMITED.
// DIFFERENT.", "Bestsellers of the month", "Streetwear. Football culture. Racing heritage."), their homepage line
// (quoted), the real catalogue (Fresh Drop / bestseller / sale badges), delivery to Kosovo · Albania · North
// Macedonia, orders by Instagram DM and cash on delivery. No follower counts, reviews or invented numbers.
// Section → storefront block:
//   hero → dark campaign slider · trust → brand ticker · featured → product grid by mode (new = Fresh Drop,
//   bestsellers = dark "Bestsellers of the month" band with the campaign flat-lay, sale = on sale) · promo → next-drop
//   countdown (`endsAt` also drives /drop) · categories → tiles · services → editorial band with product tiles (a tile
//   links to the product whose photo it uses; a /images/hero picture becomes the backdrop) — used twice: Dresa and
//   Racing heritage · process → "Si porosit" · instagram → @stamp.wear band · faq · cta.
// `projects`, `stats` and `blog` stay in the list for the homepage builder but are switched off.
export function buildHome(now = new Date()): HomeSection[] {
  return [
    {
      id: 'hero',
      type: 'hero',
      enabled: true,
      data: {
        autoplay: true,
        slides: [
          {
            id: 's1',
            image: '/images/hero/crew.webp',
            eyebrow: T('Fresh Drop · ograničene količine', 'Fresh Drop · sasi të kufizuara', 'Fresh Drop · limited numbers'),
            title: same('Oversized. Limited. *Different.*'),
            subtitle: same('The pieces everyone asks about.'),
            primary: { label: T('Pogledaj drop', 'Shiko drop-in', 'Shop the drop'), href: '/drop' },
            secondary: { label: T('Piši nam u DM', 'Na shkruaj në DM', 'DM us'), href: DM },
          },
          {
            id: 's2',
            image: '/images/hero/bestsellers.webp',
            eyebrow: T('Streetwear · fudbal · racing', 'Streetwear · futboll · racing', 'Streetwear · football · racing'),
            title: same('Bestsellers *of the month*'),
            subtitle: same('The pieces everyone keeps coming back for.'),
            primary: { label: T('Pogledaj bestsellere', 'Shiko bestseller-at', 'Shop bestsellers'), href: '/proizvodi?top=1' },
            secondary: { label: T('Sve sniženo', 'Të gjitha në zbritje', 'Everything on sale'), href: '/proizvodi?akcija=1' },
          },
        ],
      },
    },
    {
      // Brand ticker: the catalogue's brands + how the shop sells (icons are not shown in the ticker)
      id: 'trust',
      type: 'trust',
      enabled: true,
      data: {
        items: [
          ...SHOP_BRANDS.slice(0, 8).map((b) => ({ icon: 'Star', title: same(b), text: none })),
          { icon: 'Truck', title: T('Dostava KS · AL · MK', 'Dërgesë KS · AL · MK', 'Delivery KS · AL · MK'), text: none },
          { icon: 'Award', title: T('Plaćanje pouzećem', 'Pagesë në dorë', 'Cash on delivery'), text: none },
        ],
      },
    },
    {
      id: 'featured',
      type: 'featured',
      enabled: true,
      data: {
        eyebrow: same('Oversized. Limited. Different.'),
        title: T('Fresh *Drop*', 'Fresh *Drop*', 'Fresh *Drop*'),
        // "new" = pieces with the Fresh Drop badge (newest first)
        mode: 'new',
        productIds: [],
      },
    },
    {
      id: 'promo',
      type: 'promo',
      enabled: true,
      data: {
        eyebrow: T('Sledeći drop', 'Drop-i i radhës', 'Next drop'),
        title: T('Novi komadi *uskoro*', 'Pjesët e reja *së shpejti*', 'New pieces *soon*'),
        text: T(
          'Dropovi stižu u ograničenim količinama — kad nestane, nestalo je. Ostavi broj ili Instagram i javljamo ti se prvom.',
          'Drop-et vijnë në sasi të kufizuara — kur mbarojnë, mbaruan. Lër numrin ose Instagram-in dhe të njoftojmë të parin.',
          'Drops land in limited numbers — when they’re gone, they’re gone. Leave your number or Instagram and you’ll hear first.',
        ),
        image: '',
        cta: { label: T('Javi mi', 'Më njofto', 'Notify me'), href: '/drop' },
        // Demo slot: next Friday 20:00 local time. The storefront rolls it forward weekly once it has passed.
        endsAt: nextFriday20(now).toISOString(),
        code: '',
      },
    },
    {
      id: 'categories',
      type: 'categories',
      enabled: true,
      data: {
        eyebrow: same('Streetwear. Football culture. Racing heritage.'),
        title: T('Izaberi *stil*', 'Zgjidh *stilin*', 'Pick your *style*'),
        subtitle: none,
      },
    },
    {
      id: 'bestsellers',
      type: 'featured',
      enabled: true,
      data: {
        eyebrow: same('The pieces everyone keeps coming back for.'),
        title: same('Bestsellers *of the month*'),
        // Pieces with the bestseller badge (the shop's own banner), in-stock first
        mode: 'bestsellers',
        productIds: [],
      },
    },
    {
      id: 'sale',
      type: 'featured',
      enabled: true,
      data: {
        eyebrow: T('Prave stare cene, prava sniženja', 'Çmime të vjetra reale, zbritje reale', 'Real old prices, real discounts'),
        title: T('Na *sniženju*', 'Në *zbritje*', 'On *sale*'),
        mode: 'sale',
        productIds: [],
      },
    },
    {
      // Jersey band. Tiles link to the product whose photo they use.
      id: 'services',
      type: 'services',
      enabled: true,
      data: {
        eyebrow: same('Football culture'),
        title: T('Tvoje ime. *Tvoj broj.*', 'Emri yt. *Numri yt.*', 'Your name. *Your number.*'),
        subtitle: T(
          'Dresovi sezone 26/27, reprezentacije za 2026 i retro klasici. Dodaj ime i broj na leđa — štampa +5 € (cena primer, potvrđuje prodavnica).',
          'Dresa të sezonit 26/27, kombëtare për 2026 dhe klasikë retro. Shto emrin dhe numrin në shpinë — stampim +5 € (çmim shembull, e konfirmon dyqani).',
          'Season 26/27 shirts, national teams for 2026 and retro classics. Add a name and number on the back — print +€5 (example price, the shop confirms).',
        ),
        items: [
          { image: '/images/p/3646-1.webp', title: same('Real Madrid 26/27'), text: T('Domaći dres · 33 €', 'Dresi i shtëpisë · 33 €', 'Home jersey · €33') },
          { image: '/images/p/3697-1.webp', title: same('FC Barcelona 26/27'), text: T('Domaći dres · 35 €', 'Dresi i shtëpisë · 35 €', 'Home jersey · €35') },
          { image: '/images/p/3693-1.webp', title: same('Inter 1998'), text: T('UEFA Cup · retro · 45 €', 'UEFA Cup · retro · 45 €', 'UEFA Cup · retro · €45') },
          { image: '/images/p/3591-1.webp', title: same('Arsenal 07/08'), text: T('Treći dres · retro · 35 €', 'Dresi i tretë · retro · 35 €', 'Third shirt · retro · €35') },
        ],
      },
    },
    {
      id: 'process',
      type: 'process',
      enabled: true,
      data: {
        eyebrow: T('Kako poručiti', 'Si porosit', 'How to order'),
        title: T('Tri koraka. *To je to.*', 'Tre hapa. *Kaq.*', 'Three steps. *That’s it.*'),
        steps: [
          {
            title: T('Izaberi veličinu', 'Zgjidh madhësinë', 'Pick your size'),
            text: T(
              'Nađi komad koji ti se sviđa i izaberi veličinu — od XS do XXXL, zavisno od komada.',
              'Gjej pjesën që të pëlqen dhe zgjidh madhësinë — nga XS deri XXXL, sipas pjesës.',
              'Find the piece you like and pick your size — from XS to XXXL, depending on the piece.',
            ),
          },
          {
            title: T('Poruči online ili u DM', 'Porosit online ose në DM', 'Order online or by DM'),
            text: T(
              'Dodaj u korpu i završi porudžbinu ovde — ili nam piši na Instagramu, kako ti je lakše.',
              'Shtoje në shportë dhe përfundo porosinë këtu — ose na shkruaj në Instagram, si të vjen më lehtë.',
              'Add it to your bag and check out here — or message us on Instagram, whichever is easier.',
            ),
          },
          {
            title: T('Plati kad stigne', 'Paguaj në dorë kur të vjen', 'Pay when it arrives'),
            text: T(
              'Dostavljamo na Kosovo, u Albaniju i Severnu Makedoniju. Plaćaš gotovinom pri preuzimanju.',
              'Dërgojmë në Kosovë, Shqipëri dhe Maqedoni të Veriut. Paguan para në dorë kur ta marrësh.',
              'We deliver to Kosovo, Albania and North Macedonia. You pay cash when it arrives.',
            ),
          },
        ],
      },
    },
    {
      id: 'racing',
      type: 'services',
      enabled: true,
      data: {
        eyebrow: same('Racing heritage'),
        title: T('Sa staze *na ulicu*', 'Nga pista *në rrugë*', 'From the track *to the street*'),
        subtitle: T(
          'Ferrari, Red Bull, BMW i MotoGP — racing jakne, parachute windbreakeri i team polo majice.',
          'Ferrari, Red Bull, BMW dhe MotoGP — jakne racing, windbreakers parachute dhe polo ekipesh.',
          'Ferrari, Red Bull, BMW and MotoGP — racing jackets, parachute windbreakers and team polos.',
        ),
        items: [
          { image: '/images/p/2941-1.webp', title: same('Black Ferrari'), text: T('Vintage racing jakna · 75 €', 'Xhaketë racing vintage · 75 €', 'Vintage racing jacket · €75') },
          { image: '/images/p/2954-1.webp', title: same('BMW M Power'), text: T('F1 team jakna · 75 €', 'Xhaketë F1 team · 75 €', 'F1 team jacket · €75') },
          { image: '/images/p/3727-1.webp', title: same('Scuderia Ferrari'), text: T('Team polo · 35 €', 'Polo ekipi · 35 €', 'Team polo · €35') },
          { image: '/images/p/2192-1.webp', title: same('Ferrari F1 Parachute'), text: T('Windbreaker · 27 €', 'Windbreaker · 27 €', 'Windbreaker · €27') },
        ],
      },
    },
    {
      id: 'stats',
      type: 'stats',
      enabled: false,
      data: {
        image: '/images/hero/crew.webp',
        quote: same('Streetwear. Football culture. Racing heritage.'),
        items: [
          { value: '3', label: T('zemlje dostave: Kosovo · Albanija · S. Makedonija', 'shtete dërgese: Kosovë · Shqipëri · Maqedoni e Veriut', 'delivery countries: Kosovo · Albania · North Macedonia') },
          { value: '6', label: T('kategorija: trenerke, jakne, windbreakeri, dresovi, duksevi, majice', 'kategori: trenerka, jakne, windbreakers, dresa, duksa, maica', 'categories: tracksuits, jackets, windbreakers, jerseys, hoodies, tees') },
        ],
      },
    },
    {
      id: 'projects',
      type: 'projects',
      enabled: false,
      data: {
        eyebrow: T('Stil', 'Stili', 'Style'),
        title: T('Kako se *nosi*', 'Si *vishet*', 'How it’s *worn*'),
        subtitle: none,
      },
    },
    {
      id: 'instagram',
      type: 'instagram',
      enabled: true,
      data: {
        title: T('Dropovi prvo stižu *na Instagram*', 'Drop-et dalin së pari *në Instagram*', 'Drops land on *Instagram* first'),
        // The shop's own product photos (no posts, likes or follower counts)
        images: ['/images/p/3320-1.webp', '/images/p/2020-1.webp', '/images/p/2310-1.webp', '/images/p/3053-1.webp', '/images/p/4079-1.webp', '/images/p/3693-1.webp'],
      },
    },
    {
      id: 'blog',
      type: 'blog',
      enabled: false,
      data: {
        eyebrow: T('Blog', 'Blog', 'Blog'),
        title: T('Iz *prodavnice*', 'Nga *dyqani*', 'From *the shop*'),
      },
    },
    {
      id: 'faq',
      type: 'faq',
      enabled: true,
      data: {
        eyebrow: T('Pitanja', 'Pyetje', 'FAQ'),
        title: T('Sve što *pitaš*', 'Gjithçka që *pyet*', 'Everything you *ask*'),
        items: [
          {
            q: T('Gde dostavljate?', 'Ku dërgoni?', 'Where do you deliver?'),
            a: T(
              'Na Kosovo, u Albaniju i Severnu Makedoniju. Cena dostave za tvoj grad se vidi u korpi pre nego što poručiš.',
              'Në Kosovë, Shqipëri dhe Maqedoni të Veriut. Kostoja e dërgesës për qytetin tënd shfaqet në shportë para se të porosisësh.',
              'To Kosovo, Albania and North Macedonia. The delivery cost for your town shows in the bag before you order.',
            ),
          },
          {
            q: T('Kako plaćam?', 'Si paguaj?', 'How do I pay?'),
            a: T('Gotovinom pri preuzimanju — plaćaš kad ti porudžbina stigne.', 'Para në dorë — paguan kur të vjen porosia.', 'Cash on delivery — you pay when your order arrives.'),
          },
          {
            q: T('Kako da izaberem veličinu?', 'Si ta zgjedh madhësinë?', 'How do I pick a size?'),
            a: T(
              'Na svakom komadu vidiš dostupne veličine. Mnogi komadi su oversized — ako si između dve veličine, piši nam u DM visinu i težinu i pomoći ćemo ti.',
              'Te çdo pjesë i sheh madhësitë në dispozicion. Shumë pjesë janë oversized — nëse je mes dy madhësive, na shkruaj në DM gjatësinë dhe peshën dhe të ndihmojmë.',
              'Every piece shows its available sizes. Many pieces are oversized — if you’re between two sizes, DM us your height and weight and we’ll help.',
            ),
          },
          {
            q: T('Da li je originalno?', 'A është origjinale?', 'Is it original?'),
            a: T(
              'Stamp Wear to kaže ovako: „Tvoja online prodavnica za 100% originalnu i unikatnu odeću najvećih svetskih brendova!” Za pitanja o konkretnom komadu piši nam u DM.',
              'Stamp Wear e thotë kështu: „Dyqani yt online për veshje 100% origjinale dhe unike nga brendet më të mëdha në botë!” Për pyetje për një pjesë të caktuar, na shkruaj në DM.',
              'In Stamp Wear’s own words: “Your online shop for 100% original, one-of-a-kind clothing from the biggest brands in the world!” For questions about a specific piece, DM us.',
            ),
          },
          {
            q: T('Šta znači „Cena u DM”?', 'Çfarë do të thotë „Çmimi në DM”?', 'What does “Price by DM” mean?'),
            a: T(
              'Za neke komade cenu potvrđujemo porukom. Klikni „Poruči u DM” ili ih dodaj u DM listu — poruka se kopira, ti je samo nalepiš na Instagramu i javljamo ti cenu i veličine.',
              'Për disa pjesë çmimin e konfirmojmë me mesazh. Kliko „Porosit në DM” ose shtoji në Listën DM — mesazhi kopjohet gati, ti vetëm e ngjit në Instagram dhe të kthejmë çmimin dhe madhësitë.',
              'For some pieces we confirm the price by message. Tap “Order by DM” or add them to your DM list — the message is copied for you, paste it on Instagram and we reply with price and sizes.',
            ),
          },
          {
            q: T('Šta znači „Sold out”?', 'Çfarë do të thotë „Sold out”?', 'What does “Sold out” mean?'),
            a: T(
              'Taj komad je trenutno rasprodat. Piši nam u DM ili ostavi kontakt kod „Javi mi” — javljamo ti se kad stigne nova tura.',
              'Ajo pjesë për momentin është shitur. Na shkruaj në DM ose lër kontaktin te „Më njofto” — të shkruajmë kur të vijë tura e re.',
              'That piece is sold out right now. DM us or leave your contact under “Notify me” — we’ll message you when the next batch lands.',
            ),
          },
          {
            q: T('Mogu li da zamenim veličinu?', 'A mund ta ndërroj madhësinë?', 'Can I swap the size?'),
            a: T('Piši nam u DM za zamenu veličine — rešićemo zajedno.', 'Na shkruaj në DM për ndërrim madhësie — e zgjidhim bashkë.', 'DM us about a size swap — we’ll sort it out together.'),
          },
        ],
      },
    },
    {
      id: 'cta',
      type: 'cta',
      enabled: true,
      data: {
        eyebrow: same('Oversized. Limited. Different.'),
        title: T('Spreman za *sledeći drop*?', 'Gati për *drop-in e radhës*?', 'Ready for *the next drop*?'),
        text: T(
          'Poruči online i plati pouzećem ili nam piši na Instagramu — dostava na Kosovo, u Albaniju i Severnu Makedoniju.',
          'Porosit online dhe paguaj në dorë, ose na shkruaj në Instagram — dërgesë në Kosovë, Shqipëri dhe Maqedoni të Veriut.',
          'Order online and pay on delivery, or message us on Instagram — delivery to Kosovo, Albania and North Macedonia.',
        ),
        image: '/images/p/3320-1.webp',
      },
    },
  ];
}
