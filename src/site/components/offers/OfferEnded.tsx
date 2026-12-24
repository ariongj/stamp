// Draft / paused / expired / unknown offer → a friendly "this offer has ended" page with the live offers
// (PDF p.28 "Ofertë e skaduar hiqet nga vendet aktive"; p.50 "landing page joaktive trajtohen").
import { ArrowRight, Percent } from 'lucide-react';
import { Reveal } from '@/components/ui/misc';
import { ButtonLink } from '@/components/ui/Button';
import { SectionHeading } from '@/site/components/SectionHeading';
import { PageStage } from '@/site/motion/Stage';
import { LEADS, useCast } from '@/site/motion/cast';
import { CategoryTiles } from '@/site/components/utility/CategoryTiles';
import { useL, useLang } from '@/i18n';
import type { Offer, OfferState } from '@/lib/types';
import { OfferCard } from './parts';
import { longDate } from './model';
import { useOT } from './i18n';

export function OfferEnded({ slug, offer, state, others }: { slug?: string; offer?: Offer; state: OfferState | null; others: Offer[] }) {
  const t = useOT();
  const l = useL();
  const lang = useLang();
  const cast = useCast(LEADS.sale);
  const name = offer ? l(offer.name) : '';
  const soon = state === 'scheduled';
  const expired = state === 'expired' && offer?.endsAt;
  const title = soon ? t('soon_title') : t('ended_title');
  const text = soon ? t('soon_text', { name }) : expired ? t('ended_text', { name, date: longDate(offer!.endsAt!, lang) }) : t('ended_generic');

  return (
    <>
      <PageStage crumbs={slug ? [{ label: `/oferta/${slug}` }] : undefined} eyebrow={t('ended_eyebrow')} title={title} text={text} cast={cast}>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <ButtonLink to="/proizvodi?akcija=1" variant="light" size="lg" shape="rounded" className="h-14 rounded-none!" icon={<Percent className="h-4 w-4" />}>
            {t('onSale')}
          </ButtonLink>
          <ButtonLink to="/proizvodi" size="lg" variant="outlineLight" shape="rounded" className="h-14 rounded-none!" iconRight={<ArrowRight className="h-4 w-4" />}>
            {t('allProducts')}
          </ButtonLink>
        </div>
      </PageStage>

      <section className="container-x pt-14 sm:pt-20">
        {others.length > 0 ? (
          <>
            <Reveal>
              <SectionHeading eyebrow={t('more_eyebrow')} title={t('more_title')} align="center" />
            </Reveal>
            <div className="mx-auto mt-10 grid max-w-5xl gap-5 md:grid-cols-2">
              {others.map((o, i) => (
                <Reveal key={o.id} delay={i * 90}>
                  <OfferCard offer={o} />
                </Reveal>
              ))}
            </div>
          </>
        ) : (
          <>
            <p className="mb-8 text-center text-[15px] text-muted">{t('noActive')}</p>
            <CategoryTiles variant="compact" />
          </>
        )}
      </section>
    </>
  );
}
