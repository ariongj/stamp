import type { HomeSection, L10n } from '@/lib/types';
import { SHOP_LINES } from './catalog';

const T = (me: string, sq: string, en: string): L10n => ({ me, sq, en });
const same = (v: string): L10n => ({ me: v, sq: v, en: v });
const none = same('');

/** The DM button: opens the in-app chat demo, or the shop's real Instagram DM once a handle is set in Settings. */
const DM = '/dm';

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
// Neutral copy for a streetwear shop: drops, football, racing, delivery to Kosovo · Albania · North Macedonia, orders by
// Instagram DM and cash on delivery. No follower counts, reviews or invented numbers.
// Section → storefront block:
//   hero → dark campaign slider · trust → ticker · featured → product grid by mode (new = New Drop,
//   bestsellers = dark bestseller band with the campaign flat-lay, sale = on sale) · promo → next-drop
//   countdown (`endsAt` also drives /drop) · categories → tiles · services → editorial band with product tiles (a tile
//   links to the product whose photo it uses; a /images/hero picture becomes the backdrop) — used twice: Dresa and
//   Racing · process → "Si porosit" · instagram → Instagram band · faq · cta.
//   projects → lookbook (photos and dots live in content.ts → PROJECTS)
// `stats` and `blog` stay in the list for the homepage builder but are switched off.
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
            image: '/images/p/208-1.webp',
            model: '/images/cut/model-puffer.webp',
            pieces: ['204', '401', '504', '305', '511', '412', '601', '506'].map((n) => `/images/cut/${n}.webp`),
            eyebrow: T('New Drop · ograničene količine', 'New Drop · sasi të kufizuara', 'New Drop · limited numbers'),
            title: T('Nosi ono što *drugi traže*', 'Vish atë që *të tjerët kërkojnë*', 'Wear what *others look for*'),
            subtitle: T('Novi komadi svakog petka u 20:00. Kad nestane, nestalo je.', 'Pjesë të reja çdo të premte në 20:00. Kur mbarojnë, mbaruan.', 'New pieces every Friday at 20:00. When they’re gone, they’re gone.'),
            primary: { label: T('Pogledaj drop', 'Shiko drop-in', 'Shop the drop'), href: '/drop' },
            secondary: { label: T('Piši nam u DM', 'Na shkruaj në DM', 'DM us'), href: DM },
          },
          {
            id: 's2',
            image: '/images/hero/smoke.webp',
            model: '/images/cut/model-smoke.webp',
            pieces: ['301', '410', '201', '513', '415', '506', '305', '601'].map((n) => `/images/cut/${n}.webp`),
            eyebrow: T('Streetwear · fudbal · racing', 'Streetwear · futboll · racing', 'Streetwear · football · racing'),
            title: T('Komadi koji *prvi odu*', 'Pjesët që *ikin të parat*', 'The pieces that *go first*'),
            subtitle: T('Racing jakne, retro dresovi i teški duksevi — najprodavaniji komadi ovog meseca.', 'Jakne racing, dresa retro dhe duksa të rënda — më të shiturat e këtij muaji.', 'Racing jackets, retro jerseys and heavy hoodies — this month’s bestsellers.'),
            primary: { label: T('Najprodavanije', 'Shiko më të shiturat', 'Shop bestsellers'), href: '/proizvodi?top=1' },
            secondary: { label: T('Sve sniženo', 'Të gjitha në zbritje', 'Everything on sale'), href: '/proizvodi?akcija=1' },
          },
          {
            id: 's3',
            image: '/images/p/401-2.webp',
            model: '/images/cut/model-ten.webp',
            pieces: ['407', '412', '410', '415', '601', '401', '412', '407'].map((n) => `/images/cut/${n}.webp`),
            eyebrow: T('Dresovi sa štampom · +5 €', 'Dresa me stampim · +5 €', 'Printed jerseys · +€5'),
            title: T('Tvoje ime *na leđima*', 'Emri yt *në shpinë*', 'Your name *on the back*'),
            subtitle: T('Matchday, City i Archive dresovi. Upiši ime i broj i odmah vidi kako izgleda.', 'Dresa Matchday, City dhe Archive. Shkruaj emrin dhe numrin dhe shihe menjëherë.', 'Matchday, City and Archive jerseys. Type a name and number and see it right away.'),
            primary: { label: T('Pogledaj dresove', 'Shiko dresat', 'Shop jerseys'), href: '/proizvodi/dresa' },
            secondary: { label: T('Kolekcija Retro', 'Koleksioni Retro', 'Retro collection'), href: '/kolekcija/retro' },
          },
        ],
      },
    },
    {
      // Ticker: the shop's lines + how it sells (icons are not shown in the ticker)
      id: 'trust',
      type: 'trust',
      enabled: true,
      data: {
        items: [
          ...SHOP_LINES.map((b) => ({ icon: 'Star', title: same(b), text: none })),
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
        eyebrow: T('Upravo stiglo', 'Sapo erdhën', 'Just landed'),
        title: T('New *Drop*', 'New *Drop*', 'New *Drop*'),
        // "new" = pieces with the New Drop badge (newest first)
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
        image: '/images/hero/rack.webp',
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
        eyebrow: T('Streetwear. Fudbal. Racing.', 'Streetwear. Futboll. Racing.', 'Streetwear. Football. Racing.'),
        title: T('Izaberi *stil*', 'Zgjidh *stilin*', 'Pick your *style*'),
        subtitle: none,
      },
    },
    {
      id: 'projects',
      type: 'projects',
      enabled: true,
      data: {
        eyebrow: T('Stil', 'Stili', 'Style'),
        title: T('Kako se *nosi*', 'Si *vishet*', 'How it’s *worn*'),
        subtitle: none,
      },
    },
    {
      id: 'bestsellers',
      type: 'featured',
      enabled: true,
      data: {
        eyebrow: T('Najtraženije ovog meseca', 'Më të kërkuarat e muajit', 'Most wanted this month'),
        title: T('Naj*prodavanije*', 'Më të *shiturat*', 'Best*sellers*'),
        // Pieces with the bestseller badge, in-stock first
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
        eyebrow: T('Dresovi sa štampom', 'Dresa me stampim', 'Printed jerseys'),
        title: T('Tvoje ime. *Tvoj broj.*', 'Emri yt. *Numri yt.*', 'Your name. *Your number.*'),
        subtitle: T(
          'Nova Matchday sezona, dresovi gradova i retro linija Archive. Upiši ime i broj i odmah ih vidi na leđima dresa — štampa +5 €.',
          'Sezoni i ri Matchday, dresat e qyteteve dhe linja retro Archive. Shkruaj emrin dhe numrin dhe shihi menjëherë në shpinën e dresit — stampim +5 €.',
          'The new Matchday season, city jerseys and the retro Archive line. Type a name and number and see them on the back of the shirt right away — print +€5.',
        ),
        items: [
          { image: '/images/p/407-1.webp', title: same('Matchday Black'), text: T('Gostujući dres · 35 €', 'Dresi i udhëtimit · 35 €', 'Away jersey · €35') },
          { image: '/images/p/401-1.webp', title: same('Matchday Crimson'), text: T('Domaći dres · 33 €', 'Dresi i shtëpisë · 33 €', 'Home jersey · €33') },
          { image: '/images/p/412-1.webp', title: same('Archive 94'), text: T('Retro · 45 €', 'Retro · 45 €', 'Retro · €45') },
          { image: '/images/p/415-1.webp', title: same('City 038'), text: T('Prishtina · 35 €', 'Prishtinë · 35 €', 'Prishtina · €35') },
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
              'Nađi komad koji ti se sviđa i izaberi veličinu — od XS do XXL, zavisno od komada.',
              'Gjej pjesën që të pëlqen dhe zgjidh madhësinë — nga XS deri XXL, sipas pjesës.',
              'Find the piece you like and pick your size — from XS to XXL, depending on the piece.',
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
        eyebrow: T('Linija Circuit', 'Linja Circuit', 'The Circuit line'),
        title: T('Sa staze *na ulicu*', 'Nga pista *në rrugë*', 'From the track *to the street*'),
        subtitle: T(
          'Racing bomberi sa brojem, lagani windbreakeri i team majice — inspirisano trkama.',
          'Bomber racing me numër, windbreakers të lehtë dhe maica ekipi — të frymëzuara nga garat.',
          'Racing bombers with numbers, light windbreakers and team tees — inspired by racing.',
        ),
        items: [
          { image: '/images/p/201-1.webp', title: same('Circuit Black'), text: T('Racing jakna · 75 €', 'Xhaketë racing · 75 €', 'Racing jacket · €75') },
          { image: '/images/p/203-1.webp', title: same('Circuit White'), text: T('Racing jakna · 75 €', 'Xhaketë racing · 75 €', 'Racing jacket · €75') },
          { image: '/images/p/614-1.webp', title: same('Team Tee Red'), text: T('Team majica · 24 €', 'Maicë ekipi · 24 €', 'Team tee · €24') },
          { image: '/images/p/305-1.webp', title: same('Circuit Shell Lime'), text: T('Windbreaker · 42 €', 'Windbreaker · 42 €', 'Windbreaker · €42') },
        ],
      },
    },
    {
      id: 'stats',
      type: 'stats',
      enabled: false,
      data: {
        image: '/images/hero/smoke.webp',
        quote: T('Streetwear. Fudbal. Racing.', 'Streetwear. Futboll. Racing.', 'Streetwear. Football. Racing.'),
        items: [
          { value: '3', label: T('zemlje dostave: Kosovo · Albanija · S. Makedonija', 'shtete dërgese: Kosovë · Shqipëri · Maqedoni e Veriut', 'delivery countries: Kosovo · Albania · North Macedonia') },
          { value: '6', label: T('kategorija: trenerke, jakne, windbreakeri, dresovi, duksevi, majice', 'kategori: trenerka, jakne, windbreakers, dresa, duksa, maica', 'categories: tracksuits, jackets, windbreakers, jerseys, hoodies, tees') },
        ],
      },
    },
    {
      id: 'instagram',
      type: 'instagram',
      enabled: true,
      data: {
        title: T('Dropovi prvo stižu *na Instagram*', 'Drop-et dalin së pari *në Instagram*', 'Drops land on *Instagram* first'),
        // Product photos (no posts, likes or follower counts)
        images: ['/images/p/520-1.webp', '/images/p/204-1.webp', '/images/p/208-1.webp', '/images/p/412-1.webp', '/images/p/510-1.webp', '/images/p/214-1.webp'],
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
            q: T('Kako radi štampa imena i broja?', 'Si funksionon stampimi i emrit dhe numrit?', 'How does the name & number print work?'),
            a: T(
              'Kod dresova uključi „Ime i broj”, upiši svoje i odmah vidi kako izgleda na leđima. Doplata je 5 €, a takav dres pripremamo samo za tebe — zato ga ne menjamo.',
              'Te dresat aktivizo „Emër & numër”, shkruaj tëndin dhe e sheh menjëherë si del në shpinë. Kushton +5 €, dhe një dres i tillë përgatitet vetëm për ty — prandaj nuk ndërrohet.',
              'On jerseys, switch on “Name & number”, type yours and see it on the back right away. It costs €5 extra, and that jersey is made just for you — so it can’t be exchanged.',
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
        eyebrow: T('Svakog petka u 20:00', 'Çdo të premte në 20:00', 'Every Friday at 20:00'),
        title: T('Spreman za *sledeći drop*?', 'Gati për *drop-in e radhës*?', 'Ready for *the next drop*?'),
        text: T(
          'Poruči online i plati pouzećem ili nam piši na Instagramu — dostava na Kosovo, u Albaniju i Severnu Makedoniju.',
          'Porosit online dhe paguaj në dorë, ose na shkruaj në Instagram — dërgesë në Kosovë, Shqipëri dhe Maqedoni të Veriut.',
          'Order online and pay on delivery, or message us on Instagram — delivery to Kosovo, Albania and North Macedonia.',
        ),
        image: '/images/hero/night.webp',
      },
    },
  ];
}
