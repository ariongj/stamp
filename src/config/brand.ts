import { brandDomain, loadPersonalisation } from './personalise';

/**
 * The one place the demo's identity lives. Everything visible (logo, footer wordmark, invoices, messages, page titles,
 * e-mail addresses) comes from here, so the shop can carry a client's name in three ways:
 *   1. NEUTRAL below          → the default for everyone who opens the demo
 *   2. a link with ?brand=…   → for one prospect, e.g. /?brand=Urban%20Lab&color=1f4aa8&ig=urban.lab (CMS → Settings →
 *                               Demo data makes these links; see personalise.ts)
 *   3. CMS → Settings         → by hand, for the browser you present from
 */
export const NEUTRAL = {
  name: 'KONCEPT',
  color: '#d0241b',
  /** Placeholder Instagram handle. While it is unchanged, DM buttons open the in-app chat demo instead of Instagram. */
  handle: 'dyqani.yt',
} as const;

const personal = loadPersonalisation(NEUTRAL.name);
const name = personal.value.brand ?? NEUTRAL.name;
const domain = brandDomain(name);

export const BRAND = {
  name,
  /** Uses the reserved ".example" ending, so no address in the demo can belong to a real company. */
  domain,
  email: `info@${domain}`,
  handle: personal.value.ig ?? NEUTRAL.handle,
  color: personal.value.color ?? NEUTRAL.color,
  orderPrefix: 'K-',
  demoPassword: 'demo2026',
};

/** The visitor just opened a personalised link: main.tsx writes it into the settings of an already existing demo. */
export const BRAND_CHANGED = personal.changed;
