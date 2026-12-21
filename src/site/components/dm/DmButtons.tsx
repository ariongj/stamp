import type { ReactNode } from 'react';
import { InstagramIcon, WhatsAppIcon } from '@/components/brand/Social';
import { useDict } from '@/i18n';
import { useSettings } from '@/store/hooks';
import { cn } from '@/lib/utils';
import { DM } from './dict';
import { instagramDmUrl, openInstagramDm, openWhatsApp, whatsappDigits } from './channels';

/** Bound to the live settings: is Instagram / WhatsApp available, and open a message on either. */
export function useDm() {
  const settings = useSettings();
  return {
    instagram: !!instagramDmUrl(settings),
    whatsapp: !!whatsappDigits(settings),
    open: (message: string) => openInstagramDm(message, { settings }),
    openWhatsApp: (message: string) => openWhatsApp(message, { settings }),
  };
}

const SIZES = { sm: 'h-10 px-4 text-[13px] gap-2', md: 'h-12 px-5 text-[14px] gap-2.5', lg: 'h-14 px-6 text-[15px] gap-2.5' } as const;

/**
 * "Porosit në DM" — Instagram is the primary action (copy message → open ig.me), WhatsApp a secondary one that
 * appears only when the shop has a WhatsApp number. `message` may be a function so it is built at click time;
 * `guard` can stop the send (e.g. "Zgjidh madhësinë" first).
 */
export function DmButtons({
  message,
  label,
  size = 'md',
  tone = 'light',
  variant = 'solid',
  layout = 'row',
  hint = false,
  guard,
  onSent,
  className,
}: {
  message: string | (() => string);
  label?: ReactNode;
  size?: keyof typeof SIZES;
  /** light = on paper/white backgrounds, dark = on ink sections */
  tone?: 'light' | 'dark';
  /** solid = filled primary, outline = secondary next to another primary CTA */
  variant?: 'solid' | 'outline';
  layout?: 'row' | 'stack';
  hint?: boolean;
  guard?: () => boolean;
  onSent?: (channel: 'instagram' | 'whatsapp') => void;
  className?: string;
}) {
  const t = useDict(DM);
  const dm = useDm();
  const text = () => (typeof message === 'function' ? message() : message);
  const send = (channel: 'instagram' | 'whatsapp') => {
    if (guard && !guard()) return;
    const m = text();
    if (channel === 'instagram') dm.open(m);
    else dm.openWhatsApp(m);
    onSent?.(channel);
  };
  if (!dm.instagram && !dm.whatsapp) return null;

  const base = 'inline-flex min-w-0 items-center justify-center whitespace-nowrap rounded-md font-semibold transition-[background,color,border,transform] duration-200 active:scale-[0.98]';
  const primary =
    variant === 'outline'
      ? tone === 'dark'
        ? 'border border-white/35 text-white hover:border-white hover:bg-white/10'
        : 'border border-ink/80 bg-transparent text-ink hover:bg-ink hover:text-paper'
      : tone === 'dark'
        ? 'bg-white text-ink hover:bg-paper'
        : 'bg-ink text-paper hover:bg-ink-soft';
  const secondary = tone === 'dark' ? 'border border-white/25 text-white hover:bg-white/10' : 'border border-line bg-white text-ink hover:border-ink/40';

  return (
    <div className={className}>
      <div className={cn('flex gap-2', layout === 'stack' ? 'flex-col' : 'flex-wrap')}>
        {dm.instagram && (
          <button type="button" onClick={() => send('instagram')} className={cn(base, SIZES[size], primary, layout === 'row' ? 'flex-1 basis-48' : 'w-full')}>
            <InstagramIcon className={cn('shrink-0', size === 'sm' ? 'h-4 w-4' : 'h-[18px] w-[18px]')} />
            <span className="truncate">{label ?? t('orderDm')}</span>
          </button>
        )}
        {dm.whatsapp && (
          <button
            type="button"
            onClick={() => send('whatsapp')}
            className={cn(base, SIZES[size], dm.instagram ? secondary : primary, layout === 'row' ? (dm.instagram ? 'shrink-0' : 'flex-1') : 'w-full')}
            aria-label={dm.instagram ? t('whatsapp') : undefined}
          >
            <WhatsAppIcon className={cn('shrink-0 text-[#1f9d55]', size === 'sm' ? 'h-4 w-4' : 'h-[18px] w-[18px]', !dm.instagram && variant === 'solid' && 'text-current')} />
            {(!dm.instagram || layout === 'stack') && <span className="truncate">{dm.instagram ? t('whatsapp') : (label ?? t('orderDm'))}</span>}
            {dm.instagram && layout === 'row' && <span className="max-sm:sr-only">{t('whatsapp')}</span>}
          </button>
        )}
      </div>
      {hint && dm.instagram && <p className={cn('mt-2 text-[11.5px] leading-snug', tone === 'dark' ? 'text-white/55' : 'text-muted')}>{t('hint')}</p>}
    </div>
  );
}
