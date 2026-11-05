// Two customer fields the checkout stores beyond the shared `Customer` type: `country` (the shipping zone's
// name, e.g. "Shqipëri") and `instagram` (the handle, without @). Older orders have neither — the country then
// comes from the city's shipping zone.
import type { Customer, Lang, Settings } from '@/lib/types';
import { lt } from '@/i18n';
import { zoneForCity } from '@/lib/pricing';
import { COUNTRIES, ZONE_COUNTRY } from '@/admin/components/analytics/markets';

export type CustomerX = Partial<Customer> & { country?: string; instagram?: string };

/** Country of the delivery address, in the CMS language (Kosovë · Shqipëri · Maqedoni e Veriut). */
export function customerCountry(c: CustomerX, settings: Pick<Settings, 'shippingZones'>, lang: Lang): string {
  const zone = (c.city ? zoneForCity(settings as Settings, c.city) : null) ?? settings.shippingZones.find((z) => !!c.country && z.name === c.country);
  if (zone) {
    const code = ZONE_COUNTRY[zone.id];
    // Albanian keeps the shop's own zone name; the other languages use the country name
    if (lang === 'sq' || !code) return zone.name;
    return lt(COUNTRIES[code], lang);
  }
  return c.country ?? '';
}

/** "@handle" → "handle"; empty when the customer gave none. */
export const instagramHandle = (c: CustomerX) => (c.instagram ?? '').trim().replace(/^@+/, '');
export const instagramUrl = (handle: string) => `https://www.instagram.com/${encodeURIComponent(handle)}/`;
