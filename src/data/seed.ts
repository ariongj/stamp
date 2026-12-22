import type { Db, MediaItem } from '@/lib/types';
import { CATEGORIES, buildProducts } from './catalog';
import { DEFAULT_SETTINGS, PROJECTS, buildCoupons, buildHome, buildPages, buildPosts } from './content';
import { generateInquiries, generateOrders } from './demo';
import {
  ARCHIVED_PRODUCT, SEGMENTS, SERVICES, STAFF, buildAudit, buildCollections, buildContentModels, buildDiscounts, buildDrafts,
  buildHomeHistory, buildMenus, buildMovements, buildOffers, buildPlacements, buildPurchaseOrders, buildQuotes, buildReturns,
  countDiscountUses, enrichProducts, linkExchangeInquiry,
} from './cms';

/** Bump to force every browser to reload fresh demo data. */
export const DB_VERSION = 12;

/** Bundled graphics exposed in the CMS media library (product photos are added from the catalogue). */
const IMAGE_PATHS = [
  'hero/smoke', 'hero/rack', 'hero/coats', 'hero/night', 'hero/kick', 'look/sunday', 'look/frost', 'look/citrus', 'look/denim', 'look/smoke', 'look/kick', 'cut/model-puffer', 'cut/model-smoke', 'cut/model-ten',
];

// Folder keys are the ids MediaDrawer's FOLDER_LABELS translates (sq: Hero · Të tjera · Kategoritë · Produktet).
const FOLDER: Record<string, string> = { hero: 'Hero', look: 'Lookbook', cut: 'Hero', misc: 'Ostalo', cat: 'Kategorije', p: 'Proizvodi' };

function buildMedia(productImages: string[], now: Date): MediaItem[] {
  const all = [...IMAGE_PATHS.map((p) => `/images/${p}.webp`), ...productImages];
  const unique = Array.from(new Set(all));
  return unique.map((url, i) => {
    const seg = url.split('/')[2] ?? 'misc';
    const name = url.split('/').pop()!.replace('.webp', '');
    return {
      id: `m_${i + 1}`,
      url,
      name: `${name}.webp`,
      alt: name.replace(/-\d$/, '').replace(/-/g, ' '),
      folder: FOLDER[seg] ?? 'Ostalo',
      uploaded: false,
      createdAt: new Date(now.getTime() - (unique.length - i) * 3600000).toISOString(),
    };
  });
}

export function createSeed(now = new Date()): Db {
  const catalog = enrichProducts(buildProducts(now));
  const settings = structuredClone(DEFAULT_SETTINGS);
  const collections = buildCollections(now);
  const home = buildHome(now);

  // Orders go through the real discount engine (with each order's date), then uses are recounted.
  const generated = generateOrders(catalog, settings, buildDiscounts(now), collections, now);
  const { returns, orders } = buildReturns(now, generated, catalog);
  const discounts = countDiscountUses(buildDiscounts(now), orders);

  // A discontinued line: archived after it had sales (orders keep their copy of it).
  const products = catalog.map((p) => (p.id === ARCHIVED_PRODUCT ? { ...p, status: 'archived' as const, featured: false } : p));

  // The size-exchange DM in the inbox quotes the order behind RT-1002.
  const inquiries = linkExchangeInquiry(generateInquiries(now), returns, orders);

  return {
    version: DB_VERSION,
    settings,
    categories: structuredClone(CATEGORIES),
    products,
    orders,
    inquiries,
    coupons: buildCoupons(now),
    pages: buildPages(now),
    posts: buildPosts(now),
    projects: structuredClone(PROJECTS),
    media: buildMedia(products.flatMap((p) => p.images), now),
    home,
    seededAt: now.toISOString(),

    collections,
    discounts,
    offers: buildOffers(now, discounts, orders),
    placements: buildPlacements(home),
    staff: structuredClone(STAFF),
    services: structuredClone(SERVICES),
    // appointments make no sense for an online clothing shop: the module stays, empty and hidden
    bookings: [],
    segments: structuredClone(SEGMENTS),
    movements: buildMovements(now, orders, returns),
    purchaseOrders: buildPurchaseOrders(now, products),
    drafts: buildDrafts(now, products),
    returns,
    quotes: buildQuotes(now),
    menus: buildMenus(),
    contentModels: buildContentModels(home, settings.locations.length),
    audit: buildAudit(now, orders),
    homeDraft: null,
    homeHistory: buildHomeHistory(now, home),
  };
}
