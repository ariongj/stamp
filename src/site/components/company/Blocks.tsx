import { Link } from 'react-router';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Img, Reveal } from '@/components/ui/misc';
import { PopBand } from '@/site/motion/Stage';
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

/** Streetwear · football · racing: three big panels, each with a piece that jumps at you, and a link into the shop. */
export function Slogans({ className }: { className?: string }) {
  const c = useDict(C);
  const cols = [
    { title: 'Streetwear.', text: c('streetwear'), to: '/proizvodi/duksa', image: '/images/cut/505.webp', tone: 'bg-sand-2 text-ink' },
    { title: c('t_football'), text: c('football'), to: '/proizvodi/dresa', image: '/images/cut/412.webp', tone: 'bg-brand-600 text-white' },
    { title: 'Racing.', text: c('racing'), to: tagHref('racing'), image: '/images/cut/201.webp', tone: 'bg-ink text-white' },
  ];
  return (
    <div className={cn('grid gap-2 sm:gap-3 md:grid-cols-3', className)}>
      {cols.map((col, i) => (
        <Reveal key={col.title} delay={i * 90} className="h-full">
          <Link to={col.to} className={cn('group relative flex h-full min-h-[440px] flex-col overflow-hidden p-6 [container-type:inline-size] sm:p-7 lg:min-h-[620px]', col.tone)}>
            <div className="relative min-h-[230px] flex-1">
              <div className="absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:-rotate-3 group-hover:scale-[1.12]">
                <Img src={col.image} small alt="" className="h-full w-full object-contain" style={{ filter: 'drop-shadow(0 22px 26px rgb(0 0 0 / .38))' }} />
              </div>
            </div>
            <div className="relative mt-5 flex items-end justify-between gap-3">
              <h3 className="display text-[min(16.5cqw,84px)]">{col.title}</h3>
              <ArrowUpRight className="mb-1 h-8 w-8 shrink-0 transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" />
            </div>
            <p className="relative mt-3 max-w-sm text-[15px] font-medium leading-relaxed">{col.text}</p>
          </Link>
        </Reveal>
      ))}
    </div>
  );
}

/** Closing band: Instagram DM first, New Drop second. */
export function DmBand({ model = 'smoke' }: { /** public/images/cut/model-*.webp */ model?: string }) {
  const c = useDict(C);
  const t = useDict(site);
  const settings = useSettings();
  const dm = dmUrl(settings);
  return (
    <PopBand eyebrow={c('ctaEyebrow')} title={c('ctaTitle')} text={c('ctaText')} model={`/images/cut/model-${model}.webp`}>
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
    </PopBand>
  );
}
