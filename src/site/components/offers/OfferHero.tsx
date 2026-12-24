// Offer landing — hero: badge, serif title with *accent*, text, countdown to endsAt, CTA + code, photo with the
// offer value disc and a note on how the discount is applied.
import { useMemo } from 'react';
import { ArrowDown, CalendarDays, Percent, MessageSquareText, Sparkles, Ticket } from 'lucide-react';
import { Badge } from '@/components/ui/misc';
import { ButtonLink, buttonClass } from '@/components/ui/Button';
import { PageStage } from '@/site/motion/Stage';
import { LEADS, castOf } from '@/site/motion/cast';
import { useL, useLang } from '@/i18n';
import type { Discount, Offer, Product } from '@/lib/types';
import { Countdown, CodeBox } from './parts';
import { longDate } from './model';
import { useOT } from './i18n';

export function OfferHero({ offer, products, discount, value, onCta }: { offer: Offer; products: Product[]; discount?: Discount; value: string | null; onCta: () => void }) {
  const t = useOT();
  const l = useL();
  const lang = useLang();
  const title = l(offer.landing.title) || l(offer.name);
  const badge = l(offer.badge);
  const cast = useMemo(() => castOf(products, LEADS.sale), [products]);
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
    <PageStage
      tall
      crumbs={[{ label: t('crumb'), to: '/proizvodi' }, { label: l(offer.name) }]}
      eyebrow={
        <>
          <CalendarDays className="h-3.5 w-3.5 text-brand-500" />
          {offer.endsAt ? t('activeUntil', { date: longDate(offer.endsAt, lang) }) : t('noEnd')}
        </>
      }
      title={title}
      count={value ?? undefined}
      text={l(offer.landing.text)}
      cast={cast}
      image={offer.image}
    >
      {badge && (
        <Badge tone="brand" className="mt-5 text-[12px]">
          {discount ? <Percent className="h-3 w-3" strokeWidth={3} /> : <Sparkles className="h-3 w-3" strokeWidth={2.6} />}
          {badge}
        </Badge>
      )}
      {offer.endsAt && <Countdown to={offer.endsAt} className="mt-6" />}
      <p className="mt-6 flex max-w-md items-center gap-3 text-[14px] leading-snug text-white/80">
        <NoteIcon className="h-5 w-5 shrink-0 text-brand-500" />
        <span>
          <b className="text-white">{noteTitle}</b> — {noteText}
        </span>
      </p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        {code && <CodeBox code={code} />}
        <a href="#produktet" onClick={toProducts} className={buttonClass({ variant: 'light', size: 'lg', shape: 'rounded', className: 'rounded-none! h-14 uppercase tracking-[0.06em]' })}>
          {t('seeProducts')}
          <ArrowDown className="h-4 w-4" />
        </a>
        {!code && (
          <ButtonLink to="/kontakt" variant="outlineLight" size="lg" shape="rounded" className="h-14 rounded-none! uppercase tracking-[0.06em]" icon={<MessageSquareText className="h-4 w-4" />}>
            {t('freeMeasure')}
          </ButtonLink>
        )}
      </div>
    </PageStage>
  );
}
