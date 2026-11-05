import { ArrowRight, Check } from 'lucide-react';
import { Link } from 'react-router';
import { Accent } from '@/components/ui/misc';
import { AdImage } from '@/site/components/AdImage';
import { buttonClass } from '@/components/ui/Button';
import { InstagramIcon } from '@/components/brand/Social';
import { useDict } from '@/i18n';
import { site } from '@/i18n/site';
import { useSettings } from '@/store/hooks';
import { cn } from '@/lib/utils';
import { dmUrl } from '@/site/components/utility/shop';
import { C } from './dict';

/** Ink call-to-action box under posts: Fresh Drop + Instagram DM (the name is kept from the platform). */
export function MeasureCta({ image, className }: { image?: string; className?: string }) {
  const c = useDict(C);
  const t = useDict(site);
  const settings = useSettings();
  const dm = dmUrl(settings);
  const btn = (variant: 'light' | 'outlineLight') => buttonClass({ variant, size: 'lg', shape: 'rounded', className: 'rounded-none! h-14 px-8 uppercase tracking-[0.06em]' });
  return (
    <div className={cn('relative isolate grid overflow-hidden bg-ink text-white lg:grid-cols-[1.12fr_1fr]', className)}>
      <div className="relative z-10 order-last p-7 sm:p-12 lg:order-first lg:p-14">
        <div className="eyebrow text-brand-400!">{c('cta_eyebrow')}</div>
        <h2 className="display mt-4 text-[44px] sm:text-[60px]">
          <Accent text={c('cta_title')} accentClassName="text-brand-500!" />
        </h2>
        <p className="mt-4 max-w-lg text-[16px] leading-relaxed text-white/70">{c('cta_text')}</p>
        <ul className="mt-7 space-y-3">
          {[c('cta_b1'), c('cta_b2'), c('cta_b3')].map((b) => (
            <li key={b} className="flex items-center gap-3 text-[15px] font-medium text-white/90">
              <span className="grid h-5 w-5 shrink-0 place-items-center bg-brand-600 text-white">
                <Check className="h-3 w-3" strokeWidth={3} />
              </span>
              {b}
            </li>
          ))}
        </ul>
        <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Link to="/drop" className={btn('light')}>
            {c('cta_button')} <ArrowRight className="h-4 w-4" />
          </Link>
          {dm && (
            <a href={dm} target="_blank" rel="noreferrer" className={btn('outlineLight')}>
              <InstagramIcon className="h-[18px] w-[18px]" /> {t('dmCta')}
            </a>
          )}
        </div>
      </div>
      {image && (
        <div className="relative min-h-[280px]">
          <AdImage src={image} className="absolute inset-0" />
        </div>
      )}
    </div>
  );
}
