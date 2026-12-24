// /drop — the current New Drop pieces, a big countdown to the next drop (the homepage `promo` section's `endsAt`,
// so CMS → Online Store controls it) and a "Më njofto" sign-up that lands in CMS → Kontaktet.
import { useMemo } from 'react';
import { ArrowRight, BellRing } from 'lucide-react';
import { usePageTitle } from '@/site/layout/SiteLayout';
import { ProductCard } from '@/site/components/ProductCard';
import { SectionHeading } from '@/site/components/SectionHeading';
import { PageStage, PopBand } from '@/site/motion/Stage';
import { LEADS, castOf } from '@/site/motion/cast';
import { Countdown, dropDate } from '@/site/components/utility/Countdown';
import { NotifyForm } from '@/site/components/utility/NotifyForm';
import { isFreshDrop, nextDropAt, nextFriday20, useDropPromo } from '@/site/components/utility/shop';
import { ButtonLink, buttonClass } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/misc';
import { defineDict, useDict, useL, useLang } from '@/i18n';
import { site } from '@/i18n/site';
import { useActiveProducts } from '@/store/hooks';

const T = defineDict({
  me: {
    eyebrow: 'Ograničene količine',
    title: 'New *Drop*',
    text: 'Novi komadi stižu u dropovima i u ograničenim količinama — kad nestane, nestalo je. Ovo je sve što je trenutno u dropu.',
    nowEyebrow: 'Sada u dropu',
    nowTitle: 'Trenutni *komadi*',
    count: '{n} komada · najnovije prvo',
    allShop: 'Cela prodavnica',
    nextTitle: 'Sledeći drop',
    pieces: '{n} komada',
    notify: 'Obavesti me',
  },
  sq: {
    eyebrow: 'Sasi të kufizuara',
    title: 'New *Drop*',
    text: 'Pjesët e reja vijnë me drop-e dhe në sasi të kufizuara — kur mbarojnë, mbaruan. Kjo është gjithçka që është tani në drop.',
    nowEyebrow: 'Tani në drop',
    nowTitle: 'Pjesët e *tanishme*',
    count: '{n} pjesë · më të rejat së pari',
    allShop: 'Gjithë dyqani',
    nextTitle: 'Drop-i i radhës',
    pieces: '{n} pjesë',
    notify: 'Më njofto',
  },
  en: {
    eyebrow: 'Limited numbers',
    title: 'New *Drop*',
    text: 'New pieces land in drops and in limited numbers — when they’re gone, they’re gone. This is everything in the drop right now.',
    nowEyebrow: 'In the drop now',
    nowTitle: 'Current *pieces*',
    count: '{n} pieces · newest first',
    allShop: 'The whole shop',
    nextTitle: 'Next drop',
    pieces: '{n} pieces',
    notify: 'Notify me',
  },
});

export default function Drop() {
  const t = useDict(T);
  const ts = useDict(site);
  const l = useL();
  const lang = useLang();
  const promo = useDropPromo();
  const products = useActiveProducts();
  const drop = useMemo(() => products.filter(isFreshDrop).sort((a, b) => Number(a.stock <= 0) - Number(b.stock <= 0) || b.createdAt.localeCompare(a.createdAt)), [products]);
  // The CMS date when set; otherwise next Friday 20:00 (same slot the seed uses)
  const endsAt = promo?.endsAt || nextFriday20().toISOString();
  usePageTitle(ts('nav_drop'));
  const cast = useMemo(() => castOf(drop, LEADS.drop), [drop]);
  const at = nextDropAt(endsAt);
  const dropDay = at ? dropDate(at, lang).replace(' · ', ' *') + '*' : t('nextTitle');

  return (
    <>
      <PageStage tall crumbs={[{ label: ts('nav_drop') }]} eyebrow={t('eyebrow')} title={t('title')} count={t('pieces', { n: drop.length })} text={promo ? l(promo.text) || t('text') : t('text')} cast={cast}>
        <Countdown endsAt={endsAt} tone="light" size="lg" className="mt-8" />
        <a
          href="#njofto"
          onClick={(e) => {
            e.preventDefault();
            document.getElementById('njofto')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
          className={buttonClass({ variant: 'light', size: 'lg', shape: 'rounded', className: 'mt-8 h-14 rounded-none! px-8 uppercase tracking-[0.06em]' })}
        >
          <BellRing className="h-4 w-4" /> {t('notify')}
        </a>
      </PageStage>

      <section className="container-x pt-16 sm:pt-24">
        <Reveal>
          <SectionHeading
            eyebrow={t('nowEyebrow')}
            title={t('nowTitle')}
            subtitle={t('count', { n: drop.length })}
            action={
              <ButtonLink to="/proizvodi" variant="outline" shape="rounded" className="rounded-none!" iconRight={<ArrowRight className="h-4 w-4" />}>
                {t('allShop')}
              </ButtonLink>
            }
          />
        </Reveal>
        <div className="mt-10 grid grid-cols-2 gap-x-2 gap-y-8 sm:mt-14 sm:gap-x-3 sm:gap-y-12 md:grid-cols-3 xl:grid-cols-4">
          {drop.map((p, i) => (
            <div key={p.id} className="animate-fade-up motion-reduce:animate-none" style={{ animationDelay: `${Math.min(i, 11) * 40}ms` }}>
              <ProductCard product={p} priority={i < 8} />
            </div>
          ))}
        </div>
      </section>

      <PopBand id="njofto" eyebrow={t('nextTitle')} title={dropDay} model="/images/cut/model-smoke.webp">
        <NotifyForm where="drop" className="mt-8 max-w-xl" />
      </PopBand>
    </>
  );
}
