// /o-nama — the shop's intro (Settings → about), what it carries, its lines, delivery to Kosovo · Albania · North Macedonia, cash on delivery and Instagram. No invented
// history, team, years or numbers (the piece count below is the live catalogue).
import { useMemo } from 'react';
import { Link } from 'react-router';
import { ArrowRight, ArrowUpRight, Send, Truck, Wallet } from 'lucide-react';
import { Accent, Img, Reveal } from '@/components/ui/misc';
import { buttonClass } from '@/components/ui/Button';
import { InstagramIcon } from '@/components/brand/Social';
import { SectionHeading } from '@/site/components/SectionHeading';
import { Kinetic } from '@/site/motion/Kinetic';
import { PageStage } from '@/site/motion/Stage';
import { LEADS, useCast } from '@/site/motion/cast';
import { usePageTitle } from '@/site/layout/SiteLayout';
import { DmBand, Slogans } from '@/site/components/company/Blocks';
import { brandHref, brandRows, dmUrl, igHandle, igUrl } from '@/site/components/utility/shop';
import { defineDict, useDict, useL } from '@/i18n';
import { site } from '@/i18n/site';
import { useActiveProducts, useCategories, useSettings } from '@/store/hooks';
import { cn } from '@/lib/utils';

const T = defineDict({
  me: {
    title: 'O nama',
    intro: 'Streetwear. Fudbal. *Racing.*',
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
    brandsEyebrow: 'Linije',
    brandsTitle: 'U prodavnici *sada*',
    brandsText: '{n} komada u {c} kategorija — {list} i drugi.',
    pieces: '{n} kom.',
    shop: 'Pogledaj prodavnicu',
  },
  sq: {
    title: 'Rreth nesh',
    intro: 'Streetwear. Futboll. *Racing.*',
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
    brandsEyebrow: 'Linjat',
    brandsTitle: 'Në dyqan *tani*',
    brandsText: '{n} pjesë në {c} kategori — {list} e të tjera.',
    pieces: '{n} copë',
    shop: 'Shiko dyqanin',
  },
  en: {
    title: 'About us',
    intro: 'Streetwear. Football. *Racing.*',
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
    brandsEyebrow: 'Lines',
    brandsTitle: 'In the shop *now*',
    brandsText: '{n} pieces in {c} categories — {list} and more.',
    pieces: '{n} pcs',
    shop: 'Browse the shop',
  },
});

export default function About() {
  const t = useDict(T);
  const ts = useDict(site);
  const l = useL();
  const settings = useSettings();
  const products = useActiveProducts();
  const cats = useCategories();
  const brands = useMemo(() => brandRows(products).filter((b) => b.count > 0), [products]);
  const handle = igHandle(settings);
  const ig = igUrl(settings);
  const dm = dmUrl(settings);
  usePageTitle(t('title'));
  const cast = useCast(LEADS.about);

  const facts = [
    { icon: Truck, title: t('f1t'), text: t('f1') },
    ...(settings.payments.cod ? [{ icon: Wallet, title: t('f2t'), text: t('f2') }] : []),
    { icon: Send, title: t('f3t'), text: t('f3', { ig: handle ? `@${handle}` : 'Instagram' }) },
  ];

  return (
    <>
      <PageStage tall crumbs={[{ label: t('title') }]} eyebrow={settings.companyName} title={t('title')} cast={cast}>
        <p className="display mt-4 text-[30px] text-white sm:text-[40px]">
          <Accent text={t('intro')} accentClassName="text-brand-500!" />
        </p>
      </PageStage>

      {/* The shop in two sentences — Settings → About text */}
      <section className="container-x py-20 sm:py-32">
        <p className="display text-[40px] leading-[1.02] text-ink sm:text-[64px] lg:text-[84px] xl:text-[96px]">
          <Kinetic text={l(settings.about)} />
        </p>
      </section>

      {/* Streetwear · football · racing */}
      <section className="container-x">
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
        <div className="mt-10 grid gap-2 sm:mt-14 sm:gap-3 md:grid-cols-3">
          {facts.map((f, i) => (
            <Reveal key={f.title} delay={i * 80} className={cn('flex min-h-[260px] flex-col justify-between gap-10 p-6 sm:p-7 lg:min-h-[340px]', ['bg-ink text-white', 'bg-brand-600 text-white', 'bg-sand-2 text-ink'][i % 3])}>
              <f.icon className="h-14 w-14" strokeWidth={1.4} />
              <div>
                <h3 className="display text-[36px] sm:text-[44px]">{f.title}</h3>
                <p className="mt-3 text-[15.5px] font-medium leading-relaxed">{f.text}</p>
              </div>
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

      {/* Lines in the live catalogue */}
      <section className="container-x overflow-x-clip pt-20 sm:pt-28">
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
        <ul className="mt-10 border-t-2 border-ink sm:mt-14">
          {brands.map((b) => (
            <li key={b.name} className="border-b border-line">
              <Link to={brandHref(b.name)} className="group relative flex items-center gap-4 py-3 sm:gap-8 sm:py-4">
                <span aria-hidden className="absolute inset-y-0 -left-[50vw] -right-[50vw] origin-left bg-ink transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] [transform:scaleX(0)] group-hover:[transform:scaleX(1)] group-focus-visible:[transform:scaleX(1)]" />
                <span className="display relative min-w-0 flex-1 truncate text-[52px] text-ink transition-colors duration-300 group-hover:text-white group-focus-visible:text-white sm:text-[84px] xl:text-[112px]">{b.name}</span>
                <span className="relative hidden gap-1.5 sm:flex">
                  {products
                    .filter((p) => p.vendor === b.name && p.images[0])
                    .slice(0, 5)
                    .map((p, i) => (
                      <span key={p.id} className={cn('h-20 w-16 overflow-hidden bg-sand lg:h-28 lg:w-[88px]', i > 2 && 'max-lg:hidden', i > 3 && 'max-xl:hidden')}>
                        <Img src={p.images[0]} small alt="" className="h-full w-full object-cover" />
                      </span>
                    ))}
                </span>
                <span className="relative min-w-12 shrink-0 whitespace-nowrap text-right text-[13px] font-bold tabular-nums text-muted transition-colors duration-300 group-hover:text-white group-focus-visible:text-white sm:min-w-16">{t('pieces', { n: b.count })}</span>
                <ArrowUpRight className="relative h-6 w-6 shrink-0 text-ink transition-colors duration-300 group-hover:text-white group-focus-visible:text-white max-sm:hidden" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <DmBand model="leather" />
    </>
  );
}
