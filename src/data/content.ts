import { BRAND } from '@/config/brand';
import type { CmsPage, Coupon, L10n, Post, Project, Settings } from '@/lib/types';

const T = (me: string, sq: string, en: string): L10n => ({ me, sq, en });

/* ------------------------------------------------------------------ */
/* Settings (placeholders marked in Admin → Postavke)                  */
/* ------------------------------------------------------------------ */
export { buildHome } from './home';

export const DEFAULT_SETTINGS: Settings = {
  companyName: BRAND.name,
  legalName: BRAND.name,
  tagline: T('Streetwear. Fudbal. Racing.', 'Streetwear. Futboll. Racing.', 'Streetwear. Football. Racing.'),
  about: T(
    'Online prodavnica za streetwear, fudbalske dresove i racing jakne. Ograničene količine, novi drop svake nedelje. Dostavljamo na Kosovo, u Albaniju i Severnu Makedoniju, a plaćaš gotovinom pri preuzimanju.',
    'Dyqan online për streetwear, dresa futbolli dhe jakne racing. Sasi të kufizuara, drop i ri çdo javë. Dërgojmë në Kosovë, Shqipëri dhe Maqedoni të Veriut — paguan para në dorë kur të vjen porosia.',
    'An online shop for streetwear, football jerseys and racing jackets. Limited numbers, a new drop every week. We deliver to Kosovo, Albania and North Macedonia, and you pay cash on delivery.',
  ),
  // Neutral demo contacts. An empty phone/WhatsApp hides those buttons; Instagram DM is the second order channel.
  email: BRAND.email,
  phone: '',
  phone2: '',
  whatsapp: '',
  address: '',
  city: '',
  mapUrl: '',
  hours: T('Online 0–24 · odgovaramo u DM', 'Online 0–24 · përgjigjemi në DM', 'Online 24/7 · we reply by DM'),
  pib: 'NUI 81XXXXXXX',
  pdv: 'TVSH 33XXXXXX',
  bankName: 'Banka (shembull)',
  bankAccount: '1110-XXXX-XXXX-XXXX',
  // placeholder handle: DM buttons open the in-app chat demo until a real one is entered (see site/components/dm)
  instagram: `https://www.instagram.com/${BRAND.handle}/`,
  facebook: '',
  currency: 'EUR',
  vatRate: 18,
  freeShippingThreshold: 60,
  // Fees and days are demo values (shembull) — the shop confirms them.
  shippingZones: [
    {
      id: 'z-ks',
      name: 'Kosovë',
      cities: ['Prishtinë', 'Prizren', 'Pejë', 'Gjakovë', 'Ferizaj', 'Gjilan', 'Mitrovicë', 'Vushtrri', 'Podujevë', 'Suharekë', 'Rahovec', 'Fushë Kosovë', 'Lipjan', 'Drenas', 'Malishevë', 'Skenderaj', 'Kamenicë', 'Viti', 'Deçan', 'Istog', 'Klinë', 'Shtime', 'Kaçanik', 'Dragash', 'Obiliq'],
      fee: 3,
      days: '1–2',
    },
    {
      id: 'z-al',
      name: 'Shqipëri',
      cities: ['Tiranë', 'Durrës', 'Shkodër', 'Vlorë', 'Elbasan', 'Korçë', 'Fier', 'Berat', 'Lushnjë', 'Kukës', 'Lezhë', 'Sarandë'],
      fee: 5,
      days: '2–4',
    },
    {
      id: 'z-mk',
      name: 'Maqedoni e Veriut',
      cities: ['Shkup', 'Tetovë', 'Gostivar', 'Kumanovë', 'Strugë', 'Kërçovë', 'Dibër', 'Ohër', 'Manastir'],
      fee: 5,
      days: '2–4',
    },
  ],
  pickupAddress: '',
  payments: { cod: true, bank: false, card: true },
  languages: { me: false, sq: true, en: true },
  announcements: [
    T('Dostava: Kosovo · Albanija · S. Makedonija', 'Dërgesë në Kosovë · Shqipëri · Maqedoni të Veriut', 'Delivery to Kosovo · Albania · North Macedonia'),
    T('Plaćanje gotovinom pri preuzimanju', 'Paguaj para në dorë kur të vjen porosia', 'Pay cash on delivery'),
    T('New Drop — ograničene količine', 'New Drop — sasi të kufizuara', 'New Drop — limited quantities'),
  ],
  brandColor: BRAND.color,
  demoBanner: true,
  seo: {
    title: `${BRAND.name} — Streetwear, dresa futbolli dhe jakne racing`,
    description: `${BRAND.name}: trenerka, jakne racing, dresa dhe duksa në sasi të kufizuara. Drop i ri çdo javë, dërgesë në Kosovë, Shqipëri dhe Maqedoni të Veriut, pagesë në dorë.`,
  },
  adminEmail: `admin@${BRAND.domain}`,

  /* ---- CMS v2 ---- */
  timezone: 'Europe/Belgrade',
  orderPrefix: BRAND.orderPrefix,
  locations: [
    { id: 'loc-online', name: 'Magazina online', address: '', city: '', pickup: false, isDefault: true },
  ],
  notifications: [
    { id: 'nt-order', event: 'order_placed', enabled: true, recipients: 'customer', subject: T('Primili smo vašu porudžbinu {number}', 'E morëm porosinë tënde {number}', 'We received your order {number}') },
    { id: 'nt-confirm', event: 'order_confirmed', enabled: true, recipients: 'customer', subject: T('Porudžbina {number} je potvrđena', 'Porosia {number} u konfirmua', 'Order {number} is confirmed') },
    { id: 'nt-payment', event: 'payment_received', enabled: true, recipients: 'customer', subject: T('Uplata za porudžbinu {number} je evidentirana', 'Pagesa për porosinë {number} u regjistrua', 'Payment for order {number} received') },
    { id: 'nt-shipped', event: 'order_shipped', enabled: true, recipients: 'customer', subject: T('Porudžbina {number} je na putu', 'Porosia {number} është në rrugë', 'Order {number} is on its way') },
    { id: 'nt-return', event: 'return_requested', enabled: true, recipients: 'staff', subject: T('Novi zahtev za zamenu {number}', 'Kërkesë e re për ndërrim {number}', 'New exchange request {number}') },
    { id: 'nt-refund', event: 'return_refunded', enabled: true, recipients: 'customer', subject: T('Povraćaj novca za {number}', 'Rimbursimi për {number}', 'Refund for {number}') },
    { id: 'nt-contact', event: 'contact_received', enabled: true, recipients: 'customer', subject: T('Hvala — javljamo se uskoro', 'Faleminderit — të shkruajmë së shpejti', 'Thanks — we’ll get back to you soon') },
    { id: 'nt-booking', event: 'booking_confirmed', enabled: false, recipients: 'customer', subject: T('Termin {date} je potvrđen', 'Termini {date} u konfirmua', 'Your appointment on {date} is confirmed') },
    { id: 'nt-reminder', event: 'booking_reminder', enabled: false, recipients: 'customer', subject: T('Podsetnik: termin sutra u {time}', 'Kujtesë: termini nesër në {time}', 'Reminder: appointment tomorrow at {time}') },
    { id: 'nt-staff-order', event: 'staff_new_order', enabled: true, recipients: 'staff', subject: T('Nova porudžbina {number} — {total}', 'Porosi e re {number} — {total}', 'New order {number} — {total}') },
    { id: 'nt-staff-inquiry', event: 'staff_new_inquiry', enabled: true, recipients: 'staff', subject: T('Nova poruka: {name}', 'Mesazh i ri: {name}', 'New message: {name}') },
  ],
  integrations: [
    { id: 'int-payment', kind: 'payment', name: 'Pagesa me kartelë (payment gateway)', status: 'test', note: 'Mënyrë testimi — kartelat nuk ngarkohen. Çelësat e prodhimit pas marrëveshjes me bankën.' },
    { id: 'int-courier', kind: 'courier', name: 'Kurier (Kosovë · Shqipëri · Maqedoni e Veriut)', status: 'disconnected', note: 'Pagesa në dorë dhe gjurmimi i dërgesave sipas kurierit që përdor dyqani.' },
    { id: 'int-email', kind: 'email', name: 'E-mail transaksional (SMTP)', status: 'connected', note: 'Konfirmimet e porosive dërgohen nga adresa e dyqanit.' },
    { id: 'int-fiscal', kind: 'fiscal', name: 'Fiskalizimi (ATK)', status: 'disconnected', note: 'Lidhja me sistemin e fiskalizimit të ATK-së — e planifikuar për fazën 2.' },
    { id: 'int-analytics', kind: 'analytics', name: 'Google Analytics 4 + Meta Pixel', status: 'test', note: 'Vizitat nga Instagram dhe konvertimet ndiqen në një property testi.' },
  ],
  markets: [
    { id: 'mk-xk', name: T('Kosovo', 'Kosova', 'Kosovo'), countries: ['XK'], currency: 'EUR', languages: ['sq', 'en'], status: 'active' },
    { id: 'mk-al', name: T('Albanija', 'Shqipëria', 'Albania'), countries: ['AL'], currency: 'EUR', languages: ['sq', 'en'], status: 'active' },
    { id: 'mk-mk', name: T('Severna Makedonija', 'Maqedonia e Veriut', 'North Macedonia'), countries: ['MK'], currency: 'EUR', languages: ['sq', 'en'], status: 'active' },
  ],
  checkout: { guest: true, phoneRequired: true, companyField: 'hidden', marketingOptIn: true },
  privacy: { cookieBanner: true },
};

/* ------------------------------------------------------------------ */
/* Lookbook                                                            */
/* ------------------------------------------------------------------ */
// The big photos of the homepage lookbook. The dots (`hotspots`, in % of the photo) open the piece you see.
const look = (id: string, title: L10n, image: string, hotspots: Project['hotspots']): Project => ({ id: `look-${id}`, title, location: '', year: new Date().getFullYear(), tags: [], summary: T('', '', ''), image, featured: true, hotspots });
export const PROJECTS: Project[] = [
  look('sunday', T('Nedelja', 'E diel', 'Sunday'), '/images/look/sunday.webp', [{ x: 60, y: 27, productId: 'p-106' }]),
  look('frost', T('Prvi mraz', 'Ngrica e parë', 'First frost'), '/images/look/frost.webp', [{ x: 30, y: 45, productId: 'p-212' }]),
  look('citrus', T('Vitamin C', 'Vitamina C', 'Vitamin C'), '/images/look/citrus.webp', [{ x: 50, y: 68, productId: 'p-520' }]),
  look('denim', T('Teksas', 'Xhins', 'Denim days'), '/images/look/denim.webp', [{ x: 60, y: 60, productId: 'p-214' }]),
  look('smoke', T('Pun gas', 'Gaz në fund', 'Full throttle'), '/images/look/smoke.webp', [{ x: 52, y: 80, productId: 'p-510' }]),
];

/* ------------------------------------------------------------------ */
/* CMS pages                                                           */
/* ------------------------------------------------------------------ */
// Fees, delivery times and exchange terms are examples and marked as such — each shop fills in its own. The shop's
// name is left out on purpose, so the texts fit any name set in Settings. Ids are stable (menus and Settings → Privacy link to them); `uslovi-kupovine`
// keeps its slug because the checkout links to it.

export function buildPages(now = new Date()): CmsPage[] {
  const at = (days: number) => new Date(now.getTime() - days * 86400000).toISOString();
  return [
    {
      id: 'pg-dostava',
      slug: 'dergesa',
      title: T('Dostava i plaćanje', 'Dërgesa & pagesa', 'Delivery & payment'),
      body: T(
        `Šaljemo na Kosovo, u Albaniju i Severnu Makedoniju. Poruči ovde na sajtu ili nam piši u DM na [Instagramu](/dm) — plaćaš gotovinom kad ti stigne porudžbina.

> Cene i rokovi dostave ispod su primeri za ovaj demo — svaka prodavnica unosi svoje.

## Gde šaljemo (primer)
- **Kosovo** — 3 € · obično 1–2 radna dana
- **Albanija** — 5 € · obično 2–4 radna dana
- **Severna Makedonija** — 5 € · obično 2–4 radna dana
- Porudžbine preko 60 €: besplatna dostava (primer)

## Kako plaćaš
- **Gotovinom pri preuzimanju** — plaćaš kuriru kad preuzmeš paket
- **Karticom online** — u ovom demou plaćanje karticom je simulirano i nijedna kartica se ne tereti

## Proizvodi „Cena u DM”
Za komade bez objavljene cene (npr. Archive 08 dres ili Circuit Team polo) piši nam u DM — potvrđujemo cenu i veličinu pre nego što pošaljemo porudžbinu.

## Štampa imena i broja
Dresovi sa štampom se pripremaju po imenu i broju koje upišeš u porudžbini. Doplata od +5 € je primer za demo.

## Zamena veličine?
Piši nam u DM sa brojem porudžbine (npr. ${BRAND.orderPrefix}1042) i rešavamo zajedno.`,
        `Dërgojmë në Kosovë, Shqipëri dhe Maqedoni të Veriut. Porosit këtu në faqe ose na shkruaj në DM në [Instagram](/dm) — paguan para në dorë kur të vjen porosia.

> Tarifat dhe afatet e dërgesës më poshtë janë shembuj për këtë demo — çdo dyqan i vendos të vetat.

## Ku dërgojmë (shembull)
- **Kosovë** — 3 € · zakonisht 1–2 ditë pune
- **Shqipëri** — 5 € · zakonisht 2–4 ditë pune
- **Maqedoni e Veriut** — 5 € · zakonisht 2–4 ditë pune
- Porositë mbi 60 €: dërgesë falas (shembull)

## Si paguan
- **Para në dorë** — i paguan korrierit kur e merr pakon
- **Kartelë online** — në këtë demo pagesa me kartelë është e simuluar dhe asnjë kartelë nuk ngarkohet

## Produktet „Çmimi në DM”
Për pjesët pa çmim të publikuar (p.sh. dresi Archive 08 ose polot Circuit Team) na shkruaj në DM — ta konfirmojmë çmimin dhe madhësinë para se ta nisim porosinë.

## Stampimi i emrit dhe numrit
Fanellat me stampim përgatiten me emrin dhe numrin që shkruan në porosi. Tarifa +5 € është shembull për demo.

## Ndërrim madhësie?
Na shkruaj në DM me numrin e porosisë (p.sh. ${BRAND.orderPrefix}1042) dhe e zgjidhim bashkë.`,
        `We ship to Kosovo, Albania and North Macedonia. Order here on the site or send us a DM on [Instagram](/dm) — you pay cash when your order arrives.

> The fees and delivery times below are examples for this demo — every shop enters its own.

## Where we ship (example)
- **Kosovo** — €3 · usually 1–2 working days
- **Albania** — €5 · usually 2–4 working days
- **North Macedonia** — €5 · usually 2–4 working days
- Orders over €60: free delivery (example)

## How you pay
- **Cash on delivery** — pay the courier when you receive the parcel
- **Card online** — in this demo card payment is simulated and no card is charged

## “Price by DM” products
For pieces without a published price (e.g. the Archive 08 jersey or the Circuit Team polos) send us a DM — we confirm the price and size before we ship.

## Name & number print
Printed jerseys are made with the name and number you enter in your order. The +€5 fee is an example for the demo.

## Need a different size?
DM us your order number (e.g. ${BRAND.orderPrefix}1042) and we'll sort it out together.`,
      ),
      published: true,
      showInFooter: true,
      updatedAt: at(3),
    },
    {
      id: 'pg-madhesite',
      slug: 'udhezuesi-i-madhesive',
      title: T('Vodič za veličine', 'Udhëzuesi i madhësive', 'Size guide'),
      body: T(
        `Naše veličine idu od XS do XXL — koje su dostupne vidiš na stranici svakog proizvoda. Tabela ispod je orijentaciona — kroj se razlikuje od modela do modela, pa kad nisi siguran, piši nam u DM.

> Mere su orijentacione (primer za demo) i biće zamenjene merama prodavnice.

## Kako da se izmeriš
- **Grudi** — izmeri oko najšireg dela grudi, sa trakom u ravni
- **Struk** — izmeri oko struka, tamo gde nosiš pantalone
- **Dužina** — uzmi duks koji ti dobro stoji, raširi ga i izmeri od ramena do dole

## Orijentaciona tabela (cm)
- **XS** — grudi 80–88 · struk 65–73
- **S** — grudi 88–96 · struk 73–81
- **M** — grudi 96–104 · struk 81–89
- **L** — grudi 104–112 · struk 89–97
- **XL** — grudi 112–124 · struk 97–109
- **XXL** — grudi 124–136 · struk 109–121

## Trenerke i jakne
Ako si između dve veličine i voliš opušteniji izgled, uzmi veću. Za uži kroj uzmi manju.

## Dresovi
Dresovi obično stoje bliže telu. Ko ih nosi uz farmerke ili preko majice, često uzima broj veće.

## Oversize
Oversize komadi (npr. Contrast Stitch Tee ili teški hoodie) su namerno širokog kroja — uzmi svoju uobičajenu veličinu.

## I dalje nisi siguran?
Piši nam u DM visinu, težinu i kako voliš da ti stoji — pomoći ćemo ti da izabereš.`,
        `Madhësitë tona shkojnë nga XS deri në XXL — cilat janë në dispozicion e sheh te faqja e çdo produkti. Tabela më poshtë është orientuese — prerja ndryshon nga modeli te modeli, ndaj kur s’je i sigurt, na shkruaj në DM.

> Masat janë orientuese (shembull për demo) dhe do të zëvendësohen me masat e dyqanit.

## Si të matesh
- **Gjoksi** — mat rreth pjesës më të gjerë të gjoksit, me shiritin drejt
- **Beli** — mat rreth belit, aty ku i mban pantallonat
- **Gjatësia** — merr një bluzë që të rri mirë, shtrije dhe mat nga supi deri poshtë

## Tabela orientuese (cm)
- **XS** — gjoksi 80–88 · beli 65–73
- **S** — gjoksi 88–96 · beli 73–81
- **M** — gjoksi 96–104 · beli 81–89
- **L** — gjoksi 104–112 · beli 89–97
- **XL** — gjoksi 112–124 · beli 97–109
- **XXL** — gjoksi 124–136 · beli 109–121

## Trenerka dhe jakne
Nëse je mes dy madhësive dhe të pëlqen pamja më e lirshme, merr më të madhen. Për prerje më të ngushtë, merr më të voglën.

## Fanella
Fanellat zakonisht rrinë më afër trupit. Kush i vesh me xhinse ose mbi një bluzë, shpesh merr një numër më të madh.

## Oversize
Pjesët oversize (p.sh. Contrast Stitch Tee ose hoodie i rëndë) janë me prerje të gjerë qëllimisht — merr madhësinë tënde të zakonshme.

## Ende s’je i sigurt?
Na shkruaj në DM gjatësinë, peshën dhe si të pëlqen të të rrijë — të ndihmojmë ta zgjedhësh.`,
        `Our sizes run from XS to XXL — each product page shows which ones are available. The table below is a guide only — the cut varies from model to model, so if you're not sure, send us a DM.

> These measurements are a guide (an example for the demo) and will be replaced with the shop's own.

## How to measure
- **Chest** — around the widest part of your chest, keeping the tape level
- **Waist** — around your waist, where you wear your trousers
- **Length** — lay a top that fits you well flat and measure from the shoulder down

## Guide table (cm)
- **XS** — chest 80–88 · waist 65–73
- **S** — chest 88–96 · waist 73–81
- **M** — chest 96–104 · waist 81–89
- **L** — chest 104–112 · waist 89–97
- **XL** — chest 112–124 · waist 97–109
- **XXL** — chest 124–136 · waist 109–121

## Tracksuits and jackets
Between two sizes and like a looser look? Take the bigger one. For a closer fit, take the smaller one.

## Jerseys
Jerseys usually sit close to the body. If you wear them with jeans or over a tee, many people go one size up.

## Oversize
Oversize pieces (e.g. the Contrast Stitch Tee or the heavy hoodie) are cut wide on purpose — take your usual size.

## Still not sure?
DM us your height, weight and how you like things to fit — we'll help you choose.`,
      ),
      published: true,
      showInFooter: true,
      updatedAt: at(6),
    },
    {
      id: 'pg-uslovi',
      slug: 'uslovi-kupovine',
      title: T('Uslovi korišćenja', 'Kushtet e përdorimit', 'Terms of use'),
      body: T(
        `> **Nacrt — tekst primer.** Konačne uslove piše i potvrđuje prodavnica pre puštanja sajta u rad. Stranica je objavljena samo da bi link iz kase radio u demou.

## Porudžbina
Porudžbina je potvrđena kada je potvrdimo porukom, telefonom ili e-mailom. Za proizvode „Cena u DM” prvo ti šaljemo cenu, a porudžbina važi kad je prihvatiš.

## Cene
Cene su u evrima. Za potvrđenu porudžbinu važi cena iz potvrde.

## Plaćanje i dostava
Načini plaćanja, zone i rokovi opisani su na stranici [Dostava i plaćanje](/stranica/dergesa).

## Zamena veličine
Uslovi zamene još nisu definisani — piši nam u DM sa brojem porudžbine.

## Kontakt
${BRAND.email} · Instagram [Instagram](/dm)`,
        `> **Draft — tekst shembull.** Kushtet përfundimtare i shkruan dhe i konfirmon dyqani para se faqja të dalë live. Faqja është publikuar vetëm që lidhja nga arka të funksionojë në demo.

## Porosia
Porosia konfirmohet kur ta konfirmojmë me mesazh, telefon ose e-mail. Për produktet „Çmimi në DM” fillimisht ta dërgojmë çmimin, dhe porosia vlen pasi ta pranosh.

## Çmimet
Çmimet janë në euro. Për porosinë e konfirmuar vlen çmimi nga konfirmimi.

## Pagesa dhe dërgesa
Mënyrat e pagesës, zonat dhe afatet janë te faqja [Dërgesa & pagesa](/stranica/dergesa).

## Ndërrimi i madhësisë
Kushtet e ndërrimit nuk janë përcaktuar ende — na shkruaj në DM me numrin e porosisë.

## Kontakt
${BRAND.email} · Instagram [Instagram](/dm)`,
        `> **Draft — example text.** The shop writes and confirms the final terms before the site goes live. The page is published only so the checkout link works in the demo.

## Orders
An order is confirmed once we confirm it by message, phone or e-mail. For “Price by DM” products we send you the price first, and the order stands once you accept it.

## Prices
Prices are in euros. A confirmed order keeps the confirmed price.

## Payment and delivery
Payment methods, zones and delivery times are on the [Delivery & payment](/stranica/dergesa) page.

## Size exchanges
Exchange terms are not defined yet — DM us your order number.

## Contact
${BRAND.email} · Instagram [Instagram](/dm)`,
      ),
      published: true,
      showInFooter: true,
      updatedAt: at(9),
    },
    {
      id: 'pg-privatnost',
      slug: 'privatesia',
      title: T('Privatnost', 'Privatësia', 'Privacy'),
      body: T(
        `> **Nacrt — nije objavljeno.** Tekst primer koji prodavnica treba da pregleda (i po potrebi pravni savetnik) pre objavljivanja.

Tvoje podatke koristimo samo da bismo obradili porudžbinu ili poruku i javili ti se u vezi sa njom.

## Koje podatke prikupljamo
- Ime i prezime, telefon i e-mail
- Adresu i grad za dostavu
- Istoriju porudžbina i poruka

## Šta ne radimo
Ne prodajemo tvoje podatke i ne šaljemo reklamne poruke bez tvoje saglasnosti.

## Kolačići i lokalno skladište
Sajt u pregledaču čuva korpu, listu želja i izabrani jezik da bi radio ispravno.

## Tvoja prava
Možeš zatražiti uvid, ispravku ili brisanje svojih podataka na ${BRAND.email}.`,
        `> **Draft — e papublikuar.** Tekst shembull që dyqani duhet ta rishikojë (edhe me një këshilltar ligjor, sipas nevojës) para publikimit.

Të dhënat e tua i përdorim vetëm për ta përpunuar porosinë ose mesazhin dhe për të të kontaktuar për to.

## Çfarë të dhënash mbledhim
- Emrin dhe mbiemrin, telefonin dhe e-mailin
- Adresën dhe qytetin për dërgesë
- Historinë e porosive dhe të mesazheve

## Çfarë nuk bëjmë
Nuk i shesim të dhënat e tua dhe nuk dërgojmë mesazhe reklamuese pa pëlqimin tënd.

## Cookies dhe ruajtja lokale
Faqja ruan në shfletues shportën, listën e dëshirave dhe gjuhën e zgjedhur, që të funksionojë si duhet.

## Të drejtat e tua
Mund të kërkosh qasje, korrigjim ose fshirje të të dhënave të tua në ${BRAND.email}.`,
        `> **Draft — not published.** Example text for the shop to review (with legal advice if needed) before publishing.

We use your data only to process your order or message and to contact you about it.

## What we collect
- Name, phone and e-mail
- Delivery address and town
- Order and message history

## What we don't do
We don't sell your data and we don't send marketing messages without your consent.

## Cookies and local storage
The site stores your cart, wishlist and chosen language in your browser so it works properly.

## Your rights
You can request access to, correction or deletion of your data at ${BRAND.email}.`,
      ),
      published: false,
      showInFooter: true,
      updatedAt: at(9),
    },
  ];
}

/* ------------------------------------------------------------------ */
/* Blog                                                                */
/* ------------------------------------------------------------------ */
// General guides around the demo range — ready to keep or rewrite.
const AUTHOR = 'Ekipi';

export function buildPosts(now = new Date()): Post[] {
  const d = (n: number) => new Date(now.getTime() - n * 86400000).toISOString();
  return [
    {
      id: 'post-madhesia-trenerka',
      slug: 'si-ta-zgjedhesh-madhesine-e-trenerkes',
      title: T(
        'Kako da izabereš veličinu trenerke',
        'Si ta zgjedhësh madhësinë e trenerkës',
        'How to choose your tracksuit size',
      ),
      excerpt: T(
        'Dve mere, jedna trenerka koju već imaš i pitanje kako voliš da ti stoji — to je sve što ti treba.',
        'Dy masa, një trenerkë që e ke tashmë dhe pyetja si të pëlqen të të rrijë — kaq të duhet.',
        'Two measurements, a tracksuit you already own and how you like it to fit — that’s all you need.',
      ),
      body: T(
        `Trenerka koja ti savršeno stoji na fotografiji ne mora isto da stoji i tebi. Evo kratkog, orijentacionog vodiča pre nego što poručiš.

## 1. Kreni od trenerke koju već imaš
Raširi jaknu koja ti dobro stoji i izmeri širinu ispod pazuha i dužinu od ramena do dole. Te dve mere su bolji vodič od same oznake na etiketi.

## 2. Izmeri grudi i struk
Za gornji deo je važna mera grudi, za donji deo struk. Uporedi ih sa [vodičem za veličine](/stranica/udhezuesi-i-madhesive).

## 3. Odluči kako želiš da ti stoji
- **Uži kroj** — tvoja uobičajena veličina
- **Opušteniji izgled** — broj veće, naročito ako ispod nosiš duks
- **Između dve veličine** — za trenerku obično pobeđuje veća

## 4. Donji deo
Gumica i vezica oko struka praštaju malu razliku, dužina ne. Ako si viši, gledaj dužinu nogavice.

> Nisi siguran? Piši nam u DM visinu, težinu i model koji gledaš — reći ćemo ti šta bismo mi uzeli.`,
        `Trenerka që të duket perfekt në foto nuk do të thotë se të rri njësoj edhe ty. Ja një udhëzues i shkurtër, orientues, para se të porositësh.

## 1. Nis nga trenerka që e ke
Shtrije xhaketën që të rri mirë dhe mat gjerësinë poshtë sqetullave dhe gjatësinë nga supi poshtë. Këto dy masa të tregojnë më shumë se etiketa.

## 2. Mat gjoksin dhe belin
Për pjesën e sipërme ka rëndësi gjoksi, për pantallonat beli. Krahasoji me [udhëzuesin e madhësive](/stranica/udhezuesi-i-madhesive).

## 3. Vendos si do të të rrijë
- **Prerje më e ngushtë** — madhësia jote e zakonshme
- **Pamje më e lirshme** — një numër më i madh, sidomos nëse vesh duks poshtë
- **Mes dy madhësive** — te trenerka zakonisht fiton më e madhja

## 4. Pantallonat
Llastiku dhe kordoni te beli e falin një diferencë të vogël, gjatësia jo. Nëse je i gjatë, shiko gjatësinë e këmbës.

> S’je i sigurt? Na shkruaj në DM gjatësinë, peshën dhe modelin që po shikon — të themi çfarë do të merrnim ne.`,
        `A tracksuit that looks perfect in a photo won't necessarily fit you the same way. Here's a short, rough guide before you order.

## 1. Start from a tracksuit you own
Lay the jacket that fits you well flat and measure the width under the arms and the length from shoulder down. Those two numbers tell you more than the label.

## 2. Measure chest and waist
Chest matters for the top, waist for the pants. Compare them with the [size guide](/stranica/udhezuesi-i-madhesive).

## 3. Decide how you want it to fit
- **Closer fit** — your usual size
- **Looser look** — one size up, especially if you wear a hoodie underneath
- **Between two sizes** — for a tracksuit the bigger one usually wins

## 4. The pants
An elastic waist and drawcord forgive a small difference; the length doesn't. If you're tall, check the leg length.

> Not sure? DM us your height, weight and the model you're looking at — we'll tell you what we'd pick.`,
      ),
      cover: '/images/hero/coats.webp',
      tag: T('Vodič', 'Udhëzues', 'Guide'),
      author: AUTHOR,
      readMinutes: 3,
      publishedAt: d(3),
      published: true,
    },
    {
      id: 'post-fanella-retro',
      slug: 'fanella-retro-pse-po-kthehen',
      title: T(
        'Retro dresovi: zašto se vraćaju devedesete',
        'Fanella retro: pse po kthehen vitet ’90',
        'Retro jerseys: why the nineties are back',
      ),
      excerpt: T(
        'Dresovi kakve smo gledali na televiziji kao deca danas se nose uz farmerke i patike — i to nije slučajno.',
        'Fanellat si ato që i shihnim në televizor si fëmijë sot vishen me xhinse dhe atlete — dhe nuk është rastësi.',
        'Shirts like the ones we watched on TV as kids are now worn with jeans and sneakers — and it’s no accident.',
      ),
      body: T(
        `Retro dres više nije samo za tribinu. Nosi se u gradu, uz farmerke, široke pantalone i patike — i postao je jedan od najtraženijih komada ulične mode.

## Nostalgija koja se nosi
Za mnoge je retro dres uspomena: prva velika utakmica koju su gledali, poster na zidu, dres starijeg brata. Nositi ga danas znači nositi tu priču.

## Po čemu se prepoznaje
- **Široke pruge** — jasne iz daleka, kao na Archive 98
- **Glasni printevi** — geometrija devedesetih, kao na Archive 94
- **Mirne boje 2000-ih** — krem i bordo, kao na Archive 07

## Kako da ga nosiš
- Uz široke farmerke i bele patike
- Preko majice dugih rukava kad zahladi
- Broj veći za opušteniji, „vintage” izgled

## Kod nas
Cela linija Archive je u kolekciji [Retro](/kolekcija/retro) — sa štampom imena i broja po želji.`,
        `Fanella retro nuk është më vetëm për tribunë. Vishet në qytet, me xhinse, pantallona të gjera dhe atlete — dhe është bërë një nga pjesët më të kërkuara të modës së rrugës.

## Nostalgji që vishet
Për shumë veta fanella retro është kujtim: ndeshja e parë e madhe që e panë, posteri në mur, fanella e vëllait të madh. Ta veshësh sot do të thotë ta mbash me vete atë histori.

## Si njihet
- **Vija të gjera** — duken që nga larg, si te Archive 98
- **Printe të forta** — gjeometria e viteve ’90, si te Archive 94
- **Ngjyra të qeta të viteve 2000** — krem dhe bordo, si te Archive 07

## Si ta veshësh
- Me xhinse të gjera dhe atlete të bardha
- Mbi një bluzë me mëngë të gjata kur ftohet
- Një numër më i madh për pamje më të lirshme, „vintage”

## Te ne
E gjithë linja Archive është te koleksioni [Retro](/kolekcija/retro) — me stampim emri dhe numri sipas dëshirës.`,
        `A retro jersey isn't just for the stands anymore. It's worn around town with jeans, wide trousers and sneakers — and it has become one of the most wanted pieces in streetwear.

## Nostalgia you can wear
For many people a retro jersey is a memory: the first big match they watched, the poster on the wall, an older brother's shirt. Wearing it today means carrying that story.

## How to spot one
- **Wide stripes** — readable from far away, like our Archive 98
- **Loud prints** — nineties geometry, like our Archive 94
- **Calm 2000s colours** — cream and burgundy, like our Archive 07

## How to wear it
- With wide jeans and white sneakers
- Over a long-sleeve tee when it gets cold
- One size up for a looser, “vintage” look

## In the shop
The whole Archive line is in the [Retro](/kolekcija/retro) collection — with a name & number print if you like.`,
      ),
      cover: '/images/hero/night.webp',
      tag: T('Dresovi', 'Fanella', 'Jerseys'),
      author: AUTHOR,
      readMinutes: 3,
      publishedAt: d(10),
      published: true,
    },
    {
      id: 'post-si-porosit',
      slug: 'si-porosit-online-dhe-ne-dm',
      title: T(
        'Kako se poručuje: online, u DM i plaćanje pri preuzimanju',
        'Si porosit: online, në DM dhe pagesë në dorë',
        'How to order: online, by DM and cash on delivery',
      ),
      excerpt: T(
        'Korpa na sajtu ili poruka na Instagramu — oba puta vode do istog paketa na tvojim vratima.',
        'Shporta në faqe apo një mesazh në Instagram — të dyja rrugët të çojnë te e njëjta pako në derë.',
        'The cart on the site or a message on Instagram — both roads lead to the same parcel at your door.',
      ),
      body: T(
        `Možeš da poručiš na dva načina. Izaberi onaj koji ti je lakši.

## 1. Online, na sajtu
- Izaberi komad i veličinu (kod dresova i štampu imena i broja)
- Dodaj u korpu i upiši ime, telefon i adresu
- Izaberi plaćanje: gotovinom pri preuzimanju ili karticom
- Javljamo ti se da potvrdimo porudžbinu

## 2. U DM na Instagramu
Pošalji nam na [Instagramu](/dm) naziv ili fotografiju komada, veličinu i grad. Na sajtu dugme „Poruči u DM” kopira gotovu poruku — samo je nalepiš u DM.

## „Cena u DM”
Neki komadi nemaju objavljenu cenu. Piši nam i potvrđujemo cenu i dostupne veličine.

## Dostava i plaćanje
Šaljemo na Kosovo, u Albaniju i Severnu Makedoniju i plaćaš kad ti stigne paket. Primeri cena dostave su na stranici [Dostava i plaćanje](/stranica/dergesa).`,
        `Mund të porosisësh në dy mënyra. Zgjidh atë që të vjen më lehtë.

## 1. Online, në faqe
- Zgjidh pjesën dhe madhësinë (te fanellat edhe stampimin e emrit dhe numrit)
- Shtoje në shportë dhe shkruaj emrin, telefonin dhe adresën
- Zgjidh pagesën: para në dorë ose me kartelë
- Të kontaktojmë për ta konfirmuar porosinë

## 2. Në DM në Instagram
Na dërgo në [Instagram](/dm) emrin ose foton e pjesës, madhësinë dhe qytetin. Në faqe, butoni „Porosit në DM” e kopjon mesazhin e gatshëm — ti vetëm e ngjit në DM.

## „Çmimi në DM”
Disa pjesë nuk kanë çmim të publikuar. Na shkruaj dhe ta konfirmojmë çmimin dhe madhësitë që kemi.

## Dërgesa dhe pagesa
Dërgojmë në Kosovë, Shqipëri dhe Maqedoni të Veriut dhe paguan kur të vjen pakoja. Shembujt e tarifave janë te faqja [Dërgesa & pagesa](/stranica/dergesa).`,
        `You can order in two ways. Pick whichever is easier for you.

## 1. Online, on the site
- Choose the piece and your size (for jerseys, the name & number print too)
- Add it to the cart and enter your name, phone and address
- Choose how to pay: cash on delivery or card
- We get in touch to confirm the order

## 2. By DM on Instagram
Message us on [Instagram](/dm) with the name or a photo of the piece, your size and town. On the site, the “Order by DM” button copies a ready message — you just paste it into the DM.

## “Price by DM”
Some pieces have no published price. Message us and we'll confirm the price and the sizes we have.

## Delivery and payment
We ship to Kosovo, Albania and North Macedonia and you pay when the parcel arrives. Example delivery fees are on the [Delivery & payment](/stranica/dergesa) page.`,
      ),
      cover: '/images/hero/rack.webp',
      tag: T('Porudžbina', 'Porosia', 'Ordering'),
      author: AUTHOR,
      readMinutes: 2,
      publishedAt: d(17),
      published: true,
    },
    {
      id: 'post-kujdesi-fanella',
      slug: 'si-kujdesesh-per-fanellen-me-stampim',
      title: T(
        'Kako da održavaš dres sa štampom',
        'Si kujdesesh për fanellën me stampim',
        'How to care for a printed jersey',
      ),
      excerpt: T(
        'Hladna voda, naopako i bez sušilice — tri navike zbog kojih ime i broj ostaju kao novi.',
        'Ujë i ftohtë, së prapthi dhe pa tharëse — tri zakone që e mbajnë emrin dhe numrin si të rinj.',
        'Cold water, inside out and no dryer — three habits that keep the name and number looking new.',
      ),
      body: T(
        `Štampano ime i broj su ono što dres čini tvojim. Uz malo pažnje dugo ostaju oštri. Ovo su opšti saveti — uvek prvo pogledaj etiketu na dresu.

## Pranje
- Okreni dres naopako pre pranja
- Peri na niskoj temperaturi (najviše 30 °C), na nežnom programu
- Bez izbeljivača i omekšivača

## Sušenje
- Suši ga na vešalici ili raširenog, dalje od direktnog sunca
- Izbegavaj mašinu za sušenje — toplota oštećuje štampu

## Peglanje
- Ako baš moraš, pegla na nisku temperaturu i nikad direktno preko štampe
- Okreni dres naopako ili stavi tkaninu preko

## Čuvanje
Čuvaj ga na vešalici ili složenog tako da štampa nije presavijena po sredini.

> Imaš pitanje o konkretnom dresu? Piši nam u DM.`,
        `Emri dhe numri i stampuar janë ato që e bëjnë fanellën tënden. Me pak kujdes rrinë të mprehta për shumë kohë. Këto janë këshilla të përgjithshme — shiko gjithmonë edhe etiketën e fanellës.

## Larja
- Ktheje fanellën së prapthi para larjes
- Laje në temperaturë të ulët (deri në 30 °C), në program të butë
- Pa zbardhues dhe pa zbutës

## Tharja
- Thaje në varëse ose të shtrirë, larg diellit direkt
- Shmange tharësen — nxehtësia e dëmton stampimin

## Hekurosja
- Nëse duhet patjetër, me hekur në temperaturë të ulët dhe kurrë direkt mbi stampim
- Ktheje fanellën së prapthi ose vendos një copë pëlhurë sipër

## Ruajtja
Mbaje në varëse ose palose ashtu që stampimi të mos paloset në mes.

> Ke pyetje për një fanellë të caktuar? Na shkruaj në DM.`,
        `The printed name and number are what make the jersey yours. With a little care they stay sharp for a long time. These are general tips — always check the jersey's own care label first.

## Washing
- Turn the jersey inside out before washing
- Wash at a low temperature (30 °C max) on a gentle cycle
- No bleach and no fabric softener

## Drying
- Dry it on a hanger or flat, out of direct sunlight
- Skip the tumble dryer — heat damages the print

## Ironing
- If you really must, use a low setting and never iron directly over the print
- Turn the jersey inside out or put a cloth on top

## Storing
Keep it on a hanger, or fold it so the print isn't creased down the middle.

> Got a question about a specific jersey? Send us a DM.`,
      ),
      cover: '/images/p/401-2.webp',
      tag: T('Održavanje', 'Kujdesi', 'Care'),
      author: AUTHOR,
      readMinutes: 2,
      publishedAt: d(26),
      published: true,
    },
  ];
}

/* ------------------------------------------------------------------ */
/* Coupons (legacy screen — checkout pricing uses `discounts`)         */
/* ------------------------------------------------------------------ */
export function buildCoupons(now = new Date()): Coupon[] {
  return [
    { id: 'cp-1', code: 'MIRESEVINI10', type: 'percent', value: 10, minTotal: 30, active: true, uses: 0, description: 'Mirë se vjen — 10% në porosinë e parë mbi 30 €' },
    { id: 'cp-2', code: 'DROP5', type: 'fixed', value: 5, minTotal: 50, active: true, uses: 0, expiresAt: new Date(now.getTime() + 9 * 86400000).toISOString(), description: 'New Drop — 5 € zbritje për porosi mbi 50 €' },
    { id: 'cp-3', code: 'VERA15', type: 'percent', value: 15, minTotal: 40, active: false, uses: 0, expiresAt: new Date(now.getTime() - 58 * 86400000).toISOString(), description: 'Vera — 15% mbi 40 € (ka skaduar)' },
  ];
}
