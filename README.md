# STAMP WEAR — e-commerce + CMS demo

A complete, clickable demo of a new online shop for **Stamp Wear** (stamp-wear.com) — *streetwear, football culture,
racing heritage* — with the shop's **real catalogue**: all 184 public products of the current WooCommerce site
(names, prices, sale prices, sizes, colours, stock status, categories and photos, captured 04.11.2026), their SW
monogram and their own campaign banners. It ships to Kosovo, Albania and North Macedonia and takes cash on delivery.
Built on the same platform as our DENISI COLOR (https://ariongj.github.io/DenisiColor/) and SELCA demos.

**Live (after Pages is switched on):** https://ariongj.github.io/stamp/ · CMS https://ariongj.github.io/stamp/admin

## What's in it

**Storefront** (Albanian by default, English switch; Serbian ready but off)
- Dark campaign hero with their own photos and slogans ("OVERSIZED. LIMITED. DIFFERENT."), a brand ticker, Fresh Drop
  (the 16 newest pieces), **Bestsellers of the month** (the pieces on their own banner), category tiles, a Dresa band,
  a Racing heritage band, the 35 real sale items, "Si porosit", Instagram and FAQ.
- **Next-drop countdown** on the homepage and a `/drop` page with a "Më njofto" sign-up that lands in the CMS.
- Shop with filters for size, brand, club/team, racing, retro, price, sale, stock and Meshkuj / Femra (`?tag=`, `?brend=`),
  sorting, "Shfaq më shumë", search, wishlist. Sold-out pieces sort last and show "Sold out".
- Product page: required size chips, colour swatches, real stock line ("Kanë mbetur 3 copë"), **size guide + fit finder**
  (height/weight → suggested size, labelled as an estimate), delivery fees per country, sticky add-to-cart on phones.
- **Jersey personaliser** on all 34 jerseys: name + number with a live back-print preview coloured from the real kit (+5 €).
- **Sold out → "Më njofto kur vjen"**: a stock alert that lands in the CMS (47 pieces are really sold out today).
- **Instagram DM ordering** — how the shop sells today: "Porosit në DM" copies a ready message (product, size, print,
  total) and opens `ig.me/m/stamp.wear`; the **Lista DM** collects several pieces into one message; "Çmimi në DM" for
  pieces without a price. WhatsApp buttons appear automatically once a number is entered in the CMS.
- Checkout: Kosovë / Shqipëri / Maqedoni e Veriut with their cities and fees, **cash on delivery** (default) or card
  (simulated), discount codes, order confirmation `SW-…` with "send it to us in DM".

**CMS** (`/admin`, neutral black/white, Albanian by default)
- Overview with today's sales, new orders and "Kërkojnë vëmendje" (product without photo, 47 sold out, low stock, offer ending…).
- Orders (detail with size + print text, country, Instagram handle, invoice), draft orders from Instagram DMs, size exchanges.
- Products (all 184, with a "Shiko në dyqanin aktual" link to the live WooCommerce page), collections (Fresh Drop,
  Bestsellers, Dresa klubesh, Retro, Racing, Nën 30 €, Meshkuj, Femra, Black Friday), inventory and restock orders.
- Discounts and offers: `MIRESEVINI10`, free delivery over 60 €, 2 jerseys −10 %, `DROP5`, and **Black Friday
  27–30.11.2026 (−20 %) already scheduled** with its slide, banner and announcement.
- Contacts inbox with stock alerts, drop sign-ups, DM price questions and a 15-jersey club quote; customers & segments;
  analytics (demo traffic, Instagram first); homepage builder; menus; markets KS/AL/MK; settings, staff & roles.

Everything runs in the browser (no backend needed for the demo). Data is stored in `localStorage` and every open tab
stays in sync, so an order placed on the storefront appears in the CMS instantly.

## Run it

Requirements: Node.js 20.19+.

```bash
npm install
npm run dev
```

Open http://localhost:5173. The CMS is at http://localhost:5173/admin. **CMS demo login** (pre-filled):
`admin@stamp-wear.com` / `stamp2026`.

Production build: `npm run build` (static files in `dist/`), then `npm run preview`.

## Deploy

- **GitHub Pages**: `.github/workflows/pages.yml` builds with `BASE_PATH=/stamp/` on pushes to `main` or `stamp-wear-demo`
  and publishes `dist/` to the `gh-pages` branch. Turn it on once: repo **Settings → Pages → Build and deployment →
  Deploy from a branch → `gh-pages` / (root)**. It is then served at https://ariongj.github.io/stamp/.
- **Vercel / Netlify**: works as is at the root (`vercel.json` / `public/_redirects`).

## Updating the catalogue

`src/data/snapshot.ts` and `public/images/p/` are generated from a WooCommerce Store API capture (the `dist/` folder of
the earlier redesign on `main`: `catalog.json` + `assets/`):

```bash
python3 -I scripts/import-snapshot.py /path/to/stamp/dist
```

## What is real and what is placeholder

| Real (the shop's own, from stamp-wear.com) | Placeholder / to confirm with the shop |
| --- | --- |
| 184 products: names, prices, the 36 sale prices with their old prices, sizes, colours, categories, in-stock / sold-out status, photos | Stock COUNTS (in-stock items show 2–14), SKUs, sold counts, costs, short descriptions (generated from size/category) |
| The SW monogram (re-traced as vector), their campaign banners and slogans, "Fresh Drop" | The original vector logo file |
| Homepage line "Dyqani yt online për veshje 100% origjinale…", brands, Instagram @stamp.wear, Facebook | Phone, WhatsApp, address, opening hours — **left empty**, so those buttons stay hidden until filled in the CMS; e-mail `info@stamp-wear.com` |
| Delivery to Kosovo, Albania, North Macedonia; orders by DM; cash payment (@stamp.wear) | Delivery fees (3 / 5 / 5 €), free delivery over 60 €, delivery days, exchange terms, NUI / TVSH, VAT 18 % included |
| 4 products captured at 0 € → shown as "Çmimi në DM" | Next-drop date (every Friday 20:00 in the demo), the +5 € name & number print (a proposed service), Black Friday terms |

Orders, customers, messages, quotes and staff are generated demo data (fictional names, `@example.com`).
Card payment is simulated. Fonts: Archivo + Inter Tight (OFL). See `CREDITS.md`.

## Before the meeting (2 minutes)

1. **CMS → Konfigurimet → Të dhënat demo → Rivendos** regenerates the orders and messages relative to today.
2. Put the storefront and `/admin` side by side for the "live order" moment.

See `DEMO_SCRIPT.md` for the walkthrough.

## Path to production

| Demo | Production |
| --- | --- |
| `localStorage` data | Hosted database + API — or keep WooCommerce as the back office and sync products, variation stock and orders |
| Demo login | Real accounts with roles (owner, manager, social media, packing) |
| Simulated card payment | A Kosovo bank's e-commerce gateway, plus cash on delivery |
| Instagram DM by copy + open | Meta Business inbox / WhatsApp Business API, Instagram Shopping catalogue sync |
| Snapshot of 04.11.2026 | Live prices and per-size stock from WooCommerce variations |
| — | Courier integration (KS / AL / MK) with COD reconciliation, ATK fiscalisation, e-mail/SMS notifications, the stamp-wear.com domain, SEO prerendering and redirects from the old product URLs |
