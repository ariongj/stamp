// Delivery zones = countries for Stamp Wear (Kosovë · Shqipëri · Maqedoni e Veriut). The zone names in the CMS are
// Albanian; known zone ids get a translated label and the country's phone prefix, anything else falls back to the name.
import type { Lang, Settings } from '@/lib/types';

type Zone = Settings['shippingZones'][number];

const KNOWN: Record<string, { name: Record<Lang, string>; prefix: string; phone: string }> = {
  'z-ks': { name: { me: 'Kosovo', sq: 'Kosovë', en: 'Kosovo' }, prefix: '+383', phone: '+383 4x xxx xxx' },
  'z-al': { name: { me: 'Albanija', sq: 'Shqipëri', en: 'Albania' }, prefix: '+355', phone: '+355 6x xxx xxxx' },
  'z-mk': { name: { me: 'Severna Makedonija', sq: 'Maqedoni e Veriut', en: 'North Macedonia' }, prefix: '+389', phone: '+389 7x xxx xxx' },
};

/** Country name of a zone in the shopper's language. */
export const zoneLabel = (z: Pick<Zone, 'id' | 'name'>, lang: Lang) => KNOWN[z.id]?.name[lang] ?? z.name;

/** "+383" — '' for zones we don't know. */
export const zonePrefix = (z: Pick<Zone, 'id'> | null | undefined) => (z ? (KNOWN[z.id]?.prefix ?? '') : '');

/** Phone placeholder in the country's format, e.g. "+355 6x xxx xxxx". */
export const zonePhoneHint = (z: Pick<Zone, 'id'> | null | undefined) => (z ? (KNOWN[z.id]?.phone ?? '') : '');
