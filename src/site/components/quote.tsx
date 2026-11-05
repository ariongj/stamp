// "Çmimi në DM" helpers. Stamp Wear publishes prices for part of the catalogue; the rest are `quoteOnly` with
// price 0 and must never show "0 €" — they show "Çmimi në DM" and are reserved by Instagram DM (see ./dm) or
// collected in the DM list (/lista-ofertes). WhatsApp appears only once the shop sets a number in the CMS.
import type { Product, Settings } from '@/lib/types';
import { basePrice } from '@/lib/pricing';
import { useSettings } from '@/store/hooks';
import { defineDict, useDict, useL } from '@/i18n';
import { WhatsAppIcon } from '@/components/brand/Social';
import { cn } from '@/lib/utils';

const T = defineDict({
  me: { ask: 'Pitaj na WhatsApp-u', general: 'Zdravo Stamp Wear! Imam jedno pitanje.', product: 'Zdravo Stamp Wear! Zanima me: {name}. Da li je dostupno?' },
  sq: { ask: 'Pyet në WhatsApp', general: 'Përshëndetje Stamp Wear! Kam një pyetje.', product: 'Përshëndetje Stamp Wear! Më intereson: {name}. A është në stok?' },
  en: { ask: 'Ask on WhatsApp', general: 'Hi Stamp Wear! I have a question.', product: 'Hi Stamp Wear! I’m interested in: {name}. Is it in stock?' },
});

/** Product without a public price → "Çmimi në DM" everywhere. */
export const needsQuote = (p: Product) => !!p.quoteOnly || basePrice(p) <= 0;

/**
 * Short reference for a request from the DM list ("DM-4F7Q2A"), shown to the shopper on the success screen and
 * next to the request in the CMS. Derived from the inquiry id, so both sides always agree.
 */
export const quoteRef = (inquiryId: string) => `DM-${inquiryId.replace(/^[a-z]+_/i, '').slice(0, 6).toUpperCase()}`;

/** Digits of the shop's WhatsApp number — empty until the shop types one in CMS → Konfigurimet (no phone fallback). */
export const waDigits = (s: Pick<Settings, 'whatsapp'>) => (s.whatsapp || '').replace(/\D/g, '');

/** https://wa.me/<number>?text=… */
export function waHref(s: Pick<Settings, 'whatsapp'>, text?: string) {
  const n = waDigits(s);
  return `https://wa.me/${n}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}

/** WhatsApp link builder bound to the shop settings + a prefilled message for a product. */
export function useWhatsApp() {
  const settings = useSettings();
  const t = useDict(T);
  const l = useL();
  return {
    enabled: !!waDigits(settings),
    general: waHref(settings, t('general')),
    product: (p: Product) => waHref(settings, t('product', { name: l(p.name) })),
  };
}

/** "Pyet në WhatsApp" link — renders nothing while the shop has no WhatsApp number. */
export function WhatsAppLink({ product, className, size = 'md', label }: { product?: Product; className?: string; size?: 'sm' | 'md' | 'lg'; label?: string }) {
  const wa = useWhatsApp();
  const t = useDict(T);
  if (!wa.enabled) return null;
  const sizes = { sm: 'h-9 px-4 text-[13px] gap-1.5', md: 'h-11 px-5 text-sm gap-2', lg: 'h-13 px-7 text-[15px] gap-2.5' };
  return (
    <a
      href={product ? wa.product(product) : wa.general}
      target="_blank"
      rel="noreferrer"
      className={cn(
        'inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-md bg-[#1f9d55] font-semibold text-white transition-colors hover:bg-[#178246] active:scale-[0.98]',
        sizes[size],
        className,
      )}
    >
      <WhatsAppIcon className={size === 'sm' ? 'h-4 w-4' : 'h-[18px] w-[18px]'} />
      {label ?? t('ask')}
    </a>
  );
}
