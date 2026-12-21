import { ArrowRight, Check } from 'lucide-react';
import { Link } from 'react-router';
import { Accent, Reveal } from '@/components/ui/misc';
import { buttonClass } from '@/components/ui/Button';
import { InstagramIcon } from '@/components/brand/Social';
import { useDict } from '@/i18n';
import { site } from '@/i18n/site';
import { useSettings } from '@/store/hooks';
import { dmUrl } from '@/site/components/utility/shop';
import { T } from './dict';

/** "Can't find your size or brand?" band under the product grid — the answer is an Instagram DM. */
export function HelpBand() {
  const t = useDict(T);
  const ts = useDict(site);
  const settings = useSettings();
  const dm = dmUrl(settings);
  const btn = (variant: 'light' | 'outlineLight') => buttonClass({ variant, size: 'lg', shape: 'rounded', className: 'rounded-none! h-14 px-8 uppercase tracking-[0.06em]' });
  return (
    <section className="container-x mt-20 sm:mt-28">
      <Reveal>
        <div className="relative overflow-hidden bg-ink p-8 text-white sm:p-12 lg:p-16">
          <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <div>
              <div className="eyebrow text-brand-400!">{t('helpEyebrow')}</div>
              <h2 className="display mt-4 max-w-2xl text-[44px] text-white sm:text-[64px]">
                <Accent text={t('helpTitle')} accentClassName="text-brand-500!" />
              </h2>
              <p className="mt-5 max-w-lg text-[16px] leading-relaxed text-white/70">{t('helpText')}</p>
              <ul className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-x-6">
                {[t('helpPoint1'), t('helpPoint2'), t('helpPoint3')].map((p) => (
                  <li key={p} className="flex items-center gap-2.5 text-[14.5px] font-semibold text-white">
                    <span className="grid h-5 w-5 place-items-center bg-brand-600 text-white">
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                    {p}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-stretch">
              {dm && (
                <a href={dm} target="_blank" rel="noreferrer" className={btn('light')}>
                  <InstagramIcon className="h-[18px] w-[18px]" /> {ts('dmCta')}
                </a>
              )}
              <Link to="/usluge" className={btn('outlineLight')}>
                {ts('nav_services')} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
