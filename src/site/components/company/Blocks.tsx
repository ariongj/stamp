import { Link } from 'react-router';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Accent, Img, Reveal } from '@/components/ui/misc';
import { buttonClass } from '@/components/ui/Button';
import { InstagramIcon } from '@/components/brand/Social';
import { defineDict, useDict } from '@/i18n';
import { site } from '@/i18n/site';
import { useSettings } from '@/store/hooks';
import { cn } from '@/lib/utils';
import { dmUrl, tagHref } from '@/site/components/utility/shop';

/** Strings shared by the company pages (about, how to order, contact). */
export const C = defineDict({
  me: {
    ctaEyebrow: 'Odgovaramo brzo',
    ctaTitle: 'Pitanje? *Piši nam u DM.*',
    ctaText: 'Na Instagramu primamo porudžbine i pitanja — o veličini, ceni ili komadu koji ne vidiš na sajtu.',
    streetwear: 'Duksevi, trenerke i majice — oversized krojevi i komadi koje ne viđaš na svakom ćošku.',
    football: 'Nova Matchday sezona, dresovi gradova i retro linija Archive — sa imenom i brojem po želji.',
    racing: 'Linija Circuit — jakne sa prišivenim panelima, windbreakeri i team polo majice.',
    t_football: 'Fudbal.',
  },
  sq: {
    ctaEyebrow: 'Përgjigjemi shpejt',
    ctaTitle: 'Ke pyetje? *Na shkruaj në DM.*',
    ctaText: 'Në Instagram marrim porositë dhe pyetjet — për madhësinë, çmimin ose një pjesë që nuk e sheh në faqe.',
    streetwear: 'Duksa, trenerka dhe maica — prerje oversized dhe pjesë që nuk i sheh në çdo cep.',
    football: 'Sezoni i ri Matchday, dresat e qyteteve dhe linja retro Archive — me emër dhe numër sipas dëshirës.',
    racing: 'Linja Circuit — jakne me panele të qepura, windbreakers dhe polo ekipi.',
    t_football: 'Futboll.',
  },
  en: {
    ctaEyebrow: 'We reply fast',
    ctaTitle: 'Got a question? *DM us.*',
    ctaText: 'On Instagram we take orders and questions — about sizes, prices or a piece you can’t see on the site.',
    streetwear: 'Hoodies, tracksuits and tees — oversized cuts and pieces you won’t see on every corner.',
    football: 'The new Matchday season, city jerseys and the retro Archive line — with a name and number if you like.',
    racing: 'The Circuit line — jackets with sewn panels, windbreakers and team polos.',
    t_football: 'Football.',
  },
});

const btn = (variant: 'light' | 'outlineLight' | 'dark' | 'outline') => buttonClass({ variant, size: 'lg', shape: 'rounded', className: 'rounded-none! h-14 px-8 uppercase tracking-[0.06em]' });

/** Streetwear · football · racing as three columns, each with a real photo and a link into the shop. */
export function Slogans({ className }: { className?: string }) {
  const c = useDict(C);
  const cols = [
    { title: 'Streetwear.', text: c('streetwear'), to: '/proizvodi/duksa', image: '/images/p/505-1.webp' },
    { title: c('t_football'), text: c('football'), to: '/proizvodi/dresa', image: '/images/p/412-1.webp' },
    { title: 'Racing.', text: c('racing'), to: tagHref('racing'), image: '/images/p/201-1.webp' },
  ];
  return (
    <div className={cn('grid gap-8 md:grid-cols-3 md:gap-3', className)}>
      {cols.map((col, i) => (
        <Reveal key={col.title} delay={i * 90}>
          <Link to={col.to} className="group block">
            <div className="relative aspect-square overflow-hidden bg-sand">
              <Img src={col.image} small alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
            </div>
            <div className="mt-4 flex items-start justify-between gap-3">
              <h3 className={cn('display text-[40px] sm:text-[48px]', i === 2 ? 'text-brand-600' : 'text-ink')}>{col.title}</h3>
              <ArrowUpRight className="mt-2 h-6 w-6 shrink-0 text-ink/30 transition-colors group-hover:text-ink" />
            </div>
            <p className="mt-2 max-w-sm text-[15px] leading-relaxed text-muted">{col.text}</p>
          </Link>
        </Reveal>
      ))}
    </div>
  );
}

/** Ink closing band: Instagram DM first, New Drop second. */
export function DmBand({ className, image = '/images/hero/bestsellers.webp' }: { className?: string; image?: string }) {
  const c = useDict(C);
  const t = useDict(site);
  const settings = useSettings();
  const dm = dmUrl(settings);
  return (
    <section className={cn('container-x', className)}>
      <Reveal>
        <div className="relative isolate overflow-hidden bg-ink text-white">
          {image && (
            <>
              <Img src={image} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-40!" />
              <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/85 to-ink/30" />
            </>
          )}
          <div className="max-w-2xl p-8 sm:p-12 lg:p-16">
            <div className="eyebrow text-brand-400!">{c('ctaEyebrow')}</div>
            <h2 className="display mt-4 text-[44px] text-white sm:text-[68px]">
              <Accent text={c('ctaTitle')} accentClassName="text-brand-500!" />
            </h2>
            <p className="mt-5 max-w-lg text-[16px] leading-relaxed text-white/70">{c('ctaText')}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              {dm && (
                <a href={dm} target="_blank" rel="noreferrer" className={btn('light')}>
                  <InstagramIcon className="h-[18px] w-[18px]" /> {t('dmCta')}
                </a>
              )}
              <Link to="/drop" className={btn('outlineLight')}>
                {t('nav_drop')} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
