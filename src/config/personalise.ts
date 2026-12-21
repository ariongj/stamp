/**
 * Personalised demo links: `/?brand=Urban%20Lab&color=1f4aa8&ig=urban.lab` shows the whole shop and CMS under the
 * prospect's name, colour and Instagram handle — logo, page titles, invoices, e-mail addresses, everything.
 * The values are plain text, length-limited and only stored in the visitor's own browser; `?brand=reset` brings the
 * neutral demo back. The parameters disappear from the address bar once they are applied.
 */
export interface Personalisation {
  brand?: string;
  color?: string;
  ig?: string;
}

const KEY = 'shopdemo-brand';
const PARAMS = ['brand', 'color', 'ig'] as const;

const clean = (v: unknown, max: number) =>
  String(v ?? '')
    .normalize('NFC')
    .replace(/[^\p{L}\p{N} .&'’+_-]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)
    .trim();

function parse(get: (k: (typeof PARAMS)[number]) => unknown): Personalisation {
  const out: Personalisation = {};
  const brand = clean(get('brand'), 24);
  if (brand) out.brand = brand;
  const color = String(get('color') ?? '').replace(/^#/, '').trim();
  if (/^[0-9a-f]{6}$/i.test(color)) out.color = `#${color.toLowerCase()}`;
  const ig = String(get('ig') ?? '').replace(/^@/, '').trim();
  if (/^[a-z0-9._]{1,30}$/i.test(ig)) out.ig = ig;
  return out;
}

/** "Urban Lab" → "urbanlab.example" (".example" can never be a real site). */
export function brandDomain(name: string) {
  const slug = name.normalize('NFD').replace(/[^a-z0-9]/gi, '').toLowerCase();
  return `${slug || 'dyqani'}.example`;
}

function readStored(): Personalisation {
  try {
    const o: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? '{}');
    return o && typeof o === 'object' ? parse((k) => (o as Record<string, unknown>)[k]) : {};
  } catch {
    return {};
  }
}

/** Demo data that already exists in this browser keeps its orders and edits; only the old domain is swapped. */
function swapDomain(from: string, to: string) {
  if (from === to) return;
  for (let i = 0; i < window.localStorage.length; i++) {
    const k = window.localStorage.key(i);
    if (!k?.startsWith('shopdemo-') || k === KEY) continue;
    const v = window.localStorage.getItem(k);
    if (v?.includes(from)) window.localStorage.setItem(k, v.split(from).join(to));
  }
}

/**
 * Runs once, while config/brand.ts loads — before any store or seed data exists.
 * `changed` tells the app to write the new name, colour and handle into the settings of an existing demo.
 */
export function loadPersonalisation(neutralName: string): { value: Personalisation; changed: boolean } {
  if (typeof window === 'undefined') return { value: {}, changed: false };
  const stored = readStored();
  const url = new URL(window.location.href);
  if (!url.searchParams.has('brand')) return { value: stored, changed: false };

  const link = parse((k) => url.searchParams.get(k));
  const value: Personalisation = link.brand?.toLowerCase() === 'reset' ? {} : link.brand ? link : stored;
  try {
    if (Object.keys(value).length) window.localStorage.setItem(KEY, JSON.stringify(value));
    else window.localStorage.removeItem(KEY);
    swapDomain(brandDomain(stored.brand ?? neutralName), brandDomain(value.brand ?? neutralName));
  } catch {
    /* private mode — the name still applies to this visit */
  }
  for (const k of PARAMS) url.searchParams.delete(k);
  window.history.replaceState(window.history.state, '', url);
  return { value, changed: true };
}

/** Link to send to a prospect. */
export function personalLink(p: Personalisation, origin: string, base: string) {
  const v = parse((k) => p[k]);
  const q = new URLSearchParams();
  if (v.brand) q.set('brand', v.brand);
  if (v.color) q.set('color', v.color.slice(1));
  if (v.ig) q.set('ig', v.ig);
  const s = q.toString();
  return `${origin}${base}${s ? `?${s}` : ''}`;
}
