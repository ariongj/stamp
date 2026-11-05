// /drop — the current Fresh Drop pieces, a big countdown to the next drop (the homepage `promo` section's `endsAt`,
// so CMS → Online Store controls it) and a "Më njofto" sign-up that lands in CMS → Kontaktet.
import { useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import { usePageTitle } from '@/site/layout/SiteLayout';
import { ProductCard } from '@/site/components/ProductCard';
import { Breadcrumbs, SectionHeading } from '@/site/components/SectionHeading';
import { HelpBand } from '@/site/components/shop/HelpBand';
import { Countdown } from '@/site/components/utility/Countdown';
import { NotifyForm } from '@/site/components/utility/NotifyForm';
import { isFreshDrop, nextFriday20, useDropPromo } from '@/site/components/utility/shop';
import { ButtonLink } from '@/components/ui/Button';
import { Accent, Img, Reveal } from '@/components/ui/misc';
import { defineDict, useDict, useL } from '@/i18n';
import { site } from '@/i18n/site';
import { useActiveProducts } from '@/store/hooks';

const T = defineDict({
  me: {
    eyebrow: 'Oversized. Limited. Different.',
    title: 'Fresh *Drop*',
    text: 'Novi komadi stižu u dropovima i u ograničenim količinama — kad nestane, nestalo je. Ovo je sve što je trenutno u dropu.',
    nowEyebrow: 'Sada u dropu',
    nowTitle: 'Trenutni *komadi*',
    count: '{n} komada · najnovije prvo',
    allShop: 'Cela prodavnica',
    nextTitle: 'Sledeći drop',
  },
  sq: {
    eyebrow: 'Oversized. Limited. Different.',
    title: 'Fresh *Drop*',
    text: 'Pjesët e reja vijnë me drop-e dhe në sasi të kufizuara — kur mbarojnë, mbaruan. Kjo është gjithçka që është tani në drop.',
    nowEyebrow: 'Tani në drop',
    nowTitle: 'Pjesët e *tanishme*',
    count: '{n} pjesë · më të rejat së pari',
    allShop: 'Gjithë dyqani',
    nextTitle: 'Drop-i i radhës',
  },
  en: {
    eyebrow: 'Oversized. Limited. Different.',
    title: 'Fresh *Drop*',
    text: 'New pieces land in drops and in limited numbers — when they’re gone, they’re gone. This is everything in the drop right now.',
    nowEyebrow: 'In the drop now',
    nowTitle: 'Current *pieces*',
    count: '{n} pieces · newest first',
    allShop: 'The whole shop',
    nextTitle: 'Next drop',
  },
});

export default function Drop() {
  const t = useDict(T);
  const ts = useDict(site);
  const l = useL();
  const promo = useDropPromo();
  const products = useActiveProducts();
  const drop = useMemo(() => products.filter(isFreshDrop).sort((a, b) => Number(a.stock <= 0) - Number(b.stock <= 0) || b.createdAt.localeCompare(a.createdAt)), [products]);
  // The CMS date when set; otherwise next Friday 20:00 (same slot the seed uses)
  const endsAt = promo?.endsAt || nextFriday20().toISOString();
  usePageTitle(ts('nav_drop'));

  return (
    <>
      <section className="relative isolate overflow-hidden bg-ink text-white">
        <Img src="/images/hero/crew.webp" eager alt="" className="absolute inset-0 -z-10 h-full w-full object-cover object-[70%_30%] opacity-30!" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/90 to-ink/40" />
        <div className="container-x pb-14 pt-8 sm:pb-20 sm:pt-10">
          <Breadcrumbs tone="light" items={[{ label: ts('nav_drop') }]} />
          <div className="mt-10 grid gap-12 lg:mt-14 lg:grid-cols-[1.25fr_0.75fr] lg:items-end lg:gap-16">
            <div className="min-w-0">
              <div className="eyebrow text-brand-300!">{t('eyebrow')}</div>
              <h1 className="display mt-4 text-[68px] text-white sm:text-[120px] lg:text-[150px]">
                <Accent text={t('title')} accentClassName="text-brand-500!" />
              </h1>
              <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-white/70 sm:text-[17px]">{promo ? l(promo.text) || t('text') : t('text')}</p>
              <Countdown endsAt={endsAt} tone="light" size="xl" className="mt-10 sm:mt-14" />
            </div>
            <NotifyForm tone="dark" where="drop" />
          </div>
        </div>
      </section>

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

      <HelpBand />
    </>
  );
}
