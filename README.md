# KONCEPT: streetwear shop + CMS, ready for any name

An unbranded online shop with a full CMS, built to be shown to clients and sold as a concept. It ships with its own
catalogue of 92 pieces shown in real photographs, so nothing in it belongs to another brand. It is in Albanian by default, with English
one click away and Serbian ready to switch on. Delivery is set up for Kosovo, Albania and North Macedonia with cash on
delivery.

- **Shop:** https://ariongj.github.io/stamp/
- **CMS:** https://ariongj.github.io/stamp/admin (login is filled in: `admin@koncept.example` / `demo2026`)

## Show it under a client's name

Open **CMS → Konfigurimet → Të dhënat demo → Link me emrin e klientit**, type the shop's name, pick a colour, copy the
link and send it. It looks like this:

```
https://ariongj.github.io/stamp/?brand=Urban+Lab&color=1f4aa8&ig=urban.lab
```

Whoever opens it sees the whole shop and CMS as *Urban Lab*: logo, colour, page titles, e-mail addresses, invoices. Any colour works, even yellow or black: buttons and accents get readable shades on their own.
Nothing is sent anywhere and other visitors still see the neutral version. `?brand=reset` goes back to neutral.

To change the default for everyone, edit `NEUTRAL` in `src/config/brand.ts`. For a client's real logo, replace the
drawing in `src/components/brand/Logo.tsx` and `public/favicon.svg`.

The text and picture a chat app shows for the link are in `index.html`. They carry no shop name, so they fit every
client. Hosting somewhere else than GitHub Pages: build with `VITE_ORIGIN=https://your-domain` so the picture loads.

## What is in it

**Shop**
- Homepage that opens with an explosion: models and garments burst out of the page and fly past while scrolling. Then
  New Drop, countdown, bestsellers, sale, a jersey you can type your name on, racing and a lookbook with tappable pieces.
- Everything calms down by itself for visitors who ask their device for less motion.
- Filters by size, line, style, price and stock; search; wishlist; size guide with a fit finder.
- **Name & number on jerseys** with a live preview printed on the photo (+5 €).
- Colour choice that switches the photo; "notify me" for sold-out pieces.
- **Order by DM:** the message is written for the customer (piece, size, print, total). While no Instagram is set, the
  button opens a chat demo at `/dm`; once a handle is set it opens the shop's real Instagram chat. WhatsApp buttons
  appear when a number is added.
- Checkout for three countries with cities and delivery fees, cash on delivery or simulated card, discount codes.

**CMS**
- Overview, orders, drafts, returns, invoices; a new order appears in an open CMS tab within a second.
- Products, variants, collections, inventory, restocking, CSV import and export.
- Discounts and offers with scheduling, customers and segments, analytics, inbox, quotes.
- Homepage editor with draft, preview and publish; pages, blog, menus, media, staff and roles.
- Lookbook: upload a photo, click on it to add a dot, pick the piece the dot opens.

Everything runs in the browser and is saved in `localStorage`, so each visitor has their own copy and can't break
anyone else's. **Rivendos demon** in Settings brings the original data back.

## Run and deploy

Node.js 20.19 or newer.

```bash
npm install
npm run dev
```

The shop opens at http://localhost:5173 and the CMS at http://localhost:5173/admin. `npm run build` writes the finished
site to `dist/`.

- **GitHub Pages:** `.github/workflows/pages.yml` builds each push to `concept` or `main` and publishes it to the
  `gh-pages` branch. The address follows the repository's name.
- **Vercel or Netlify:** works as is.

## Before a client goes live

| In the concept | Needed for a real shop |
| --- | --- |
| Data in the browser | Database and API |
| Demo login | Real accounts and passwords |
| Simulated card payment | A bank's payment gateway |
| Stock photos of clothes and models | Photos of the client's own products |
| Sample delivery fees, terms and policies | The client's own, checked by them |
| Hidden from Google (`robots`) | Remove the line in `index.html` and `public/robots.txt` |

See `DEMO_SCRIPT.md` for a 10-minute walkthrough, `scripts/photos/` for how the pictures are made and `CREDITS.md` for
licences.
