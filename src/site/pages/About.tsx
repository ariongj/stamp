// /o-nama — only what Stamp Wear says about itself: their homepage line (quoted), their campaign slogans, the brands
// in the catalogue, delivery to Kosovo · Albania · North Macedonia, cash on delivery and Instagram. No invented
// history, team, years or numbers (the piece count below is the live catalogue).
import { useMemo } from 'react';
import { Link } from 'react-router';
import { ArrowRight, Send, Truck, Wallet } from 'lucide-react';
import { Img, Reveal } from '@/components/ui/misc';
import { buttonClass } from '@/components/ui/Button';
import { InstagramIcon } from '@/components/brand/Social';
import { Breadcrumbs, SectionHeading } from '@/site/components/SectionHeading';
import { usePageTitle } from '@/site/layout/SiteLayout';
import { DmBand, Slogans } from '@/site/components/company/Blocks';
import { brandHref, brandRows, dmUrl, igHandle, igUrl } from '@/site/components/utility/shop';
import { defineDict, useDict } from '@/i18n';
import { site } from '@/i18n/site';
import { useActiveProducts, useCategories, useSettings } from '@/store/hooks';

const T = defineDict({
  me: {
    title: 'Rreth nesh',
    eyebrow: 'O nama',
    quoteBy: '— Stamp Wear, stamp-wear.com',
    whatEyebrow: 'Šta nosimo',
    whatTitle: 'Tri sveta. *Jedna prodavnica.*',
    howEyebrow: 'Kako radimo',
    howTitle: 'Jednostavno. *Bez komplikacija.*',
    f1t: 'Dostava u tri zemlje',
    f1: 'Kosovo · Albanija · Severna Makedonija.',
    f2t: 'Plaćanje pouzećem',
    f2: 'Plaćaš gotovinom kad ti porudžbina stigne.',
    f3t: 'Porudžbine u DM',
    f3: 'Na Instagramu {ig} — ili online ovde na sajtu.',
    brandsEyebrow: 'Brendovi',
    brandsTitle: 'U prodavnici *sada*',
    brandsText: '{n} komada u {c} kategorija — {list} i drugi.',
    pieces: '{n} kom.',
    shop: 'Pogledaj prodavnicu',
  },
  sq: {
    title: 'Rreth nesh',
    eyebrow: 'Stamp Wear',
    quoteBy: '— Stamp Wear, stamp-wear.com',
    whatEyebrow: 'Çfarë sjellim',
    whatTitle: 'Tre botë. *Një dyqan.*',
    howEyebrow: 'Si punojmë',
    howTitle: 'Thjesht. *Pa komplikime.*',
    f1t: 'Dërgesë në tre shtete',
    f1: 'Kosovë · Shqipëri · Maqedoni e Veriut.',
    f2t: 'Pagesë në dorë',
    f2: 'Paguan para në dorë kur të vjen porosia.',
    f3t: 'Porosi në DM',
    f3: 'Në Instagram {ig} — ose online këtu në faqe.',
    brandsEyebrow: 'Brendet',
    brandsTitle: 'Në dyqan *tani*',
    brandsText: '{n} pjesë në {c} kategori — {list} e të tjera.',
    pieces: '{n} copë',
    shop: 'Shiko dyqanin',
  },
  en: {
    title: 'About us',
    eyebrow: 'Stamp Wear',
    quoteBy: '— Stamp Wear, stamp-wear.com',
    whatEyebrow: 'What we carry',
    whatTitle: 'Three worlds. *One shop.*',
    howEyebrow: 'How we work',
    howTitle: 'Simple. *No hassle.*',
    f1t: 'Delivery to three countries',
    f1: 'Kosovo · Albania · North Macedonia.',
    f2t: 'Cash on delivery',
    f2: 'You pay cash when your order arrives.',
    f3t: 'Orders by DM',
    f3: 'On Instagram {ig} — or online right here.',
    brandsEyebrow: 'Brands',
    brandsTitle: 'In the shop *now*',
    brandsText: '{n} pieces in {c} categories — {list} and more.',
    pieces: '{n} pcs',
    shop: 'Browse the shop',
  },
});

export default function About() {
  const t = useDict(T);
  const ts = useDict(site);
  const settings = useSettings();
  const products = useActiveProducts();
  const cats = useCategories();
  const brands = useMemo(() => brandRows(products).filter((b) => b.count > 0), [products]);
  const handle = igHandle(settings);
  const ig = igUrl(settings);
  const dm = dmUrl(settings);
  usePageTitle(t('title'));

  const facts = [
    { icon: Truck, title: t('f1t'), text: t('f1') },
    ...(settings.payments.cod ? [{ icon: Wallet, title: t('f2t'), text: t('f2') }] : []),
    { icon: Send, title: t('f3t'), text: t('f3', { ig: handle ? `@${handle}` : 'Instagram' }) },
  ];

  return (
    <>
      {/* Hero — the shop's own campaign picture */}
      <section className="relative isolate overflow-hidden bg-ink text-white">
        <div className="relative aspect-[4/3] w-full overflow-hidden sm:aspect-[16/9] lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-1/2">
          <Img src="/images/hero/bestsellers.webp" eager alt="" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-transparent lg:bg-gradient-to-r lg:from-ink lg:via-ink/0 lg:via-25%" />
        </div>
        <div className="container-x relative -mt-16 pb-16 sm:-mt-24 sm:pb-20 lg:mt-0 lg:flex lg:min-h-[640px] lg:flex-col lg:justify-center lg:py-20">
          <div className="lg:max-w-[48%]">
            <Breadcrumbs tone="light" items={[{ label: t('title') }]} />
            <div className="eyebrow mt-10 text-brand-400!">{t('eyebrow')}</div>
            <h1 className="display mt-4 text-[72px] text-white sm:text-[120px] lg:text-[140px]">{t('title')}</h1>
            <p className="mt-6 max-w-md text-[17px] font-medium text-white/75 sm:text-[19px]">
              Streetwear. Football culture. <span className="text-brand-400">Racing heritage.</span>
            </p>
          </div>
        </div>
      </section>

      {/* Their own line, quoted */}
      <section className="border-b-2 border-ink">
        <div className="container-x py-16 sm:py-24">
          <Reveal>
            <blockquote className="max-w-5xl">
              <p className="display text-[36px] text-ink sm:text-[56px] lg:text-[68px]">„{ts('footerAbout')}”</p>
              <footer className="mt-6 text-[12px] font-bold uppercase tracking-[0.2em] text-muted">{t('quoteBy')}</footer>
            </blockquote>
          </Reveal>
        </div>
      </section>

      {/* Streetwear. Football culture. Racing heritage. */}
      <section className="container-x pt-16 sm:pt-24">
        <Reveal>
          <SectionHeading eyebrow={t('whatEyebrow')} title={t('whatTitle')} />
        </Reveal>
        <Slogans className="mt-10 sm:mt-14" />
      </section>

      {/* How we work — facts only */}
      <section className="container-x pt-20 sm:pt-28">
        <Reveal>
          <SectionHeading eyebrow={t('howEyebrow')} title={t('howTitle')} />
        </Reveal>
        <div className="mt-10 grid border-t-2 border-ink sm:mt-14 md:grid-cols-3">
          {facts.map((f, i) => (
            <Reveal key={f.title} delay={i * 80} className="border-b border-line py-8 md:border-b-0 md:py-10 md:pr-8 md:[&:not(:first-child)]:border-l md:[&:not(:first-child)]:pl-8">
              <f.icon className="h-7 w-7 text-brand-600" />
              <h3 className="display mt-5 text-[30px] text-ink sm:text-[34px]">{f.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{f.text}</p>
            </Reveal>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          {dm && (
            <a href={dm} target="_blank" rel="noreferrer" className={buttonClass({ variant: 'dark', size: 'lg', shape: 'rounded', className: 'rounded-none! h-14 px-8 uppercase tracking-[0.06em]' })}>
              <InstagramIcon className="h-[18px] w-[18px]" /> {ts('dmCta')}
            </a>
          )}
          {ig && (
            <a href={ig} target="_blank" rel="noreferrer" className={buttonClass({ variant: 'outline', size: 'lg', shape: 'rounded', className: 'rounded-none! h-14 px-8 uppercase tracking-[0.06em]' })}>
              @{handle}
            </a>
          )}
        </div>
      </section>

      {/* Brands in the live catalogue */}
      <section className="container-x pt-20 sm:pt-28">
        <Reveal>
          <SectionHeading
            eyebrow={t('brandsEyebrow')}
            title={t('brandsTitle')}
            subtitle={t('brandsText', { n: products.length, c: cats.length, list: brands.slice(0, 4).map((b) => b.name).join(', ') })}
            action={
              <Link to="/proizvodi" className={buttonClass({ variant: 'outline', shape: 'rounded', className: 'rounded-none!' })}>
                {t('shop')} <ArrowRight className="h-4 w-4" />
              </Link>
            }
          />
        </Reveal>
        <ul className="mt-10 grid grid-cols-2 border-l border-t border-line sm:grid-cols-3 lg:grid-cols-6">
          {brands.map((b) => (
            <li key={b.name}>
              <Link to={brandHref(b.name)} className="group flex h-full flex-col justify-between gap-6 border-b border-r border-line p-4 transition-colors hover:bg-white sm:p-5">
                <span className="display text-[28px] text-ink transition-colors group-hover:text-brand-600 sm:text-[32px]">{b.name}</span>
                <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted">{t('pieces', { n: b.count })}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <DmBand className="mt-20 sm:mt-28" image="/images/hero/crew.webp" />
    </>
  );
}
