// Offer landing — hero: badge, serif title with *accent*, text, countdown to endsAt, CTA + code, photo with the
// offer value disc and a note on how the discount is applied.
import { ArrowDown, CalendarDays, Percent, MessageSquareText, Sparkles, Ticket } from 'lucide-react';
import { Accent, Badge } from '@/components/ui/misc';
import { AdImage } from '@/site/components/AdImage';
import { ButtonLink, buttonClass } from '@/components/ui/Button';
import { Breadcrumbs } from '@/site/components/SectionHeading';
import { useL, useLang } from '@/i18n';
import { cn } from '@/lib/utils';
import type { Discount, Offer } from '@/lib/types';
import { Countdown, CodeBox } from './parts';
import { longDate } from './model';
import { useOT } from './i18n';

export function OfferHero({ offer, discount, value, onCta }: { offer: Offer; discount?: Discount; value: string | null; onCta: () => void }) {
  const t = useOT();
  const l = useL();
  const lang = useLang();
  const title = l(offer.landing.title) || l(offer.name);
  const badge = l(offer.badge);
  const code = discount?.method === 'code' ? discount.code : undefined;
  const auto = discount?.method === 'auto';
  const NoteIcon = code ? Ticket : auto ? Sparkles : MessageSquareText;
  const noteTitle = code ? `${t('codeLabel')} ${code}` : auto ? t('auto_t') : t('freeMeasure');
  const noteText = code ? t('c2_x') : auto ? t('auto_x') : t('e2_x');

  const toProducts = (e: React.MouseEvent) => {
    e.preventDefault();
    onCta();
    document.getElementById('produktet')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section className="relative isolate overflow-hidden border-b-2 border-ink">
      <div className="container-x grid items-center gap-10 pb-14 pt-8 sm:pt-10 lg:grid-cols-[1fr_1.02fr] lg:gap-16 lg:pb-20 lg:pt-12">
        <div className="min-w-0 animate-fade-up">
          <Breadcrumbs items={[{ label: t('crumb'), to: '/proizvodi' }, { label: l(offer.name) }]} />
          <div className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-2">
            {badge && (
              <Badge tone="brand" className="text-[12px]">
                {discount ? <Percent className="h-3 w-3" strokeWidth={3} /> : <Sparkles className="h-3 w-3" strokeWidth={2.6} />}
                {badge}
              </Badge>
            )}
            <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-soft">
              <CalendarDays className="h-3.5 w-3.5 text-brand-600" />
              {offer.endsAt ? t('activeUntil', { date: longDate(offer.endsAt, lang) }) : t('noEnd')}
            </span>
          </div>
          <h1 className="display mt-5 text-[52px] text-ink sm:text-[80px] xl:text-[96px]">
            <Accent text={title} />
          </h1>
          <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-muted">{l(offer.landing.text)}</p>

          {offer.endsAt && <Countdown to={offer.endsAt} className="mt-8" />}

          {code ? (
            // a code offer: the code is the main action, the products follow
            <div className="mt-8 space-y-5">
              <CodeBox code={code} />
              <a href="#produktet" onClick={toProducts} className="link-u inline-flex items-center gap-2 text-[15px] font-semibold text-ink">
                {t('seeProducts')}
                <ArrowDown className="h-4 w-4" />
              </a>
            </div>
          ) : (
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <a href="#produktet" onClick={toProducts} className={buttonClass({ variant: 'dark', size: 'lg', shape: 'rounded', className: 'rounded-none! h-14 uppercase tracking-[0.06em]' })}>
                {t('seeProducts')}
                <ArrowDown className="h-4 w-4" />
              </a>
              <ButtonLink to="/kontakt" variant="outline" size="lg" shape="rounded" className="h-14 rounded-none! uppercase tracking-[0.06em]" icon={<MessageSquareText className="h-4 w-4" />}>
                {t('freeMeasure')}
              </ButtonLink>
            </div>
          )}
        </div>

        <div className="relative min-w-0 animate-fade-up [animation-delay:120ms]">
          <div className="relative aspect-[4/3] overflow-hidden bg-sand lg:aspect-square">
            <AdImage src={offer.image} eager alt={l(offer.name)} className="absolute inset-0" />
          </div>
          {value && (
            <div className="absolute -top-4 left-4 grid h-28 w-28 rotate-[-10deg] place-items-center rounded-full bg-brand-600 p-3 text-center text-white shadow-2xl ring-8 ring-paper sm:-left-6 sm:-top-6 sm:h-36 sm:w-36">
              <span className={cn('display leading-[0.95]', value.length > 5 ? 'text-[19px] sm:text-[24px]' : 'text-[36px] sm:text-[46px]')}>{value}</span>
            </div>
          )}
          <div className="absolute inset-x-4 bottom-4 flex items-start gap-3 bg-white/95 p-4 pr-5 shadow-xl backdrop-blur sm:inset-x-auto sm:bottom-6 sm:right-6 sm:max-w-[320px]">
            <span className="grid h-11 w-11 shrink-0 place-items-center bg-ink text-white">
              <NoteIcon className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-[14.5px] font-bold text-ink">{noteTitle}</span>
              <span className="mt-0.5 block text-[13px] leading-snug text-muted">{noteText}</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
