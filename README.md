# Stamp Wear redesign

A separate, private storefront design built from the public catalog at [stamp-wear.com](https://stamp-wear.com/). The original domain and WooCommerce installation were not modified.

## Run locally

Requires Node.js 24 or compatible Node.js 22+. No dependency installation or build step is required.

```sh
git clone https://github.com/ariongj/stamp.git
cd stamp
npm start
```

Open http://127.0.0.1:3390. This is the assigned port in `C:\Users\A\Documents\PROJECT_PORTS.md`. Stop a foreground server with Ctrl+C. Do not stop another project's process.

```powershell
node --check dist/app.js
node scripts/check.mjs
```

## Included

- Albanian and English storefront, editorial homepage and three selectable campaign looks.
- All 184 public catalog products captured on 4 November 2026, with original names, prices, listed size options, and official product links.
- Search, collection/audience/type/size/price/stock/sale filters, sorting, and incremental loading.
- Product dialogs, image galleries, size validation, favorites, and a persistent browser-local bag with bounded quantities.
- A style finder that maps the visitor's preferred collection and budget to actual catalog results.
- Mobile navigation, filters, dialog layouts, keyboard focus behavior, reduced-motion support, and useful empty/error states.
- Locally served product assets and open-source fonts. No application analytics, marketing tags, external font calls, or newsletter collection.
- Help pages with direct official-store and Instagram links, without fabricated shipping or return promises.

## Commerce boundary

This is a working design preview, not a production checkout. Prices and product-level stock are a dated snapshot; declared size options are not per-variation stock guarantees. The bag neither reserves inventory nor creates orders. It is stored only in this browser, as is the wishlist and language preference. There are no shared customer accounts or server-side order records.

The purchase action clearly explains the boundary and links each selected item to its original product page. It does not silently transfer the bag, submit an order, or request payment details.

To replace the production store, connect the approved WooCommerce installation, fetch current variation stock and prices, and implement server-validated carts, shipping, tax, order creation, payment-provider configuration, fulfillment, and the owner's verified commercial policies. Test those workflows in staging before changing the live domain. No production access or deployment authorization for stamp-wear.com was supplied in this task.

## Files and data

`dist/` is the complete static deployment artifact. `dist/catalog.json` is the normalized source snapshot. The site runs entirely from the committed files; raw capture evidence is not needed to start or test it.

`capture-catalog.mjs` normalizes previously captured Store API responses and downloads catalog assets using public GET requests. It expects `evidence/products-page-1.json` and `evidence/products-page-2.json`, originally retrieved from `https://stamp-wear.com/wp-json/wc/store/v1/products?per_page=100&page=1` and `page=2`. Raw capture evidence is excluded from the source repository and deployment. Recheck the API's pagination before a new capture and review all resulting data/asset changes before publication.

`dist/core.js` contains catalog filtering and bag validation. `dist/app.js` contains the interface. `dist/style.css` is the responsive design system. `scripts/check.mjs` checks asset integrity and meaningful filtering/cart edge cases. `qa/` contains local verification records and screenshots and is ignored by source publication.

The new Site ID is recorded in `.openai/hosting.json`. No credentials are stored in source. Sites publishing credentials are used transiently over stdin by the official Sites source workflow helper.

This preview deliberately uses `noindex` and disallows crawling. Before a production-domain launch, add indexable product/category routes, update metadata and canonical URLs, generate a sitemap, verify robots policies, and review real-domain headers, TLS, caching, and redirects. Do not assume source `_headers` rules are deployed until read back from the host.

Font license notices are in `dist/assets/Barlow-OFL.txt` and `dist/assets/Manrope-OFL.txt`. Product images and brand names are sourced from the supplied Stamp Wear site for this private redesign.
