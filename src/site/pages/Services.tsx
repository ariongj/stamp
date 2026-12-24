// /usluge — "Si porosit": how to order (online or by Instagram DM), delivery & cash on delivery, sizes, the jersey
// print and size swaps. Steps and FAQ come from the CMS homepage blocks; delivery zones and fees from Settings
// (the fees are demo placeholders and say so).
import { useMemo } from 'react';
import { Link } from 'react-router';
import { ArrowRight, Ruler, Shirt, ShoppingBag, Repeat2, Wallet } from 'lucide-react';
import { Accordion, Reveal } from '@/components/ui/misc';
import { buttonClass } from '@/components/ui/Button';
import { InstagramIcon } from '@/components/brand/Social';
import { SectionHeading } from '@/site/components/SectionHeading';
import { PageStage } from '@/site/motion/Stage';
import { LEADS, useCast } from '@/site/motion/cast';
import { usePageTitle } from '@/site/layout/SiteLayout';
import { DmBand } from '@/site/components/company/Blocks';
import { pad2, useHomeData } from '@/site/components/company/data';
import { dmUrl } from '@/site/components/utility/shop';
import { defineDict, useDict, useL, useLang } from '@/i18n';
import { site } from '@/i18n/site';
import { useDb } from '@/store/db';
import { useSettings } from '@/store/hooks';
import { money } from '@/lib/format';
import { cn } from '@/lib/utils';

const T = defineDict({
  me: {
    title: 'Kako poručiti',
    eyebrow: 'Tri koraka. To je to.',
    subtitle: 'Online ili u DM — biraš kako ti je lakše. Dostava na Kosovo, u Albaniju i Severnu Makedoniju, plaćanje pouzećem.',
    stepsEyebrow: 'Korak po korak',
    stepsTitle: 'Od izbora *do vrata*',
    waysEyebrow: 'Dva načina',
    waysTitle: 'Online *ili u DM*',
    onlineTitle: 'Online',
    online1: 'Izaberi veličinu i dodaj u korpu',
    online2: 'Upiši ime, telefon i grad',
    online3: 'Plaćaš pouzećem kad stigne',
    onlineCta: 'Pogledaj prodavnicu',
    dmTitle: 'U DM',
    dm1: 'Dodaj komade u DM listu',
    dm2: 'Poruka se kopira — nalepi je na Instagramu',
    dm3: 'Potvrđujemo cenu, veličinu i dostavu',
    dmCta: 'Piši nam u DM',
    deliveryEyebrow: 'Dostava i plaćanje',
    deliveryTitle: 'Gde *šaljemo*',
    zone: 'Zona',
    fee: 'Dostava',
    free: 'Besplatno od {amount}',
    feeNote: 'Cene dostave su primer za ovaj demo — prodavnica ih potvrđuje.',
    cod: 'Plaćanje pouzećem',
    codText: 'Plaćaš gotovinom kuriru kad ti porudžbina stigne.',
    moreEyebrow: 'Dobro je znati',
    moreTitle: 'Veličine, štampa, *zamena*',
    sizesTitle: 'Veličine',
    sizesText: 'Na svakom komadu vidiš dostupne veličine (XS–XXL, zavisi od komada). Mnogi komadi su oversized.',
    sizesCta: 'Vodič za veličine',
    printTitle: 'Ime i broj na dresu',
    printText: 'Na dresovima možeš dodati ime i broj na leđa — +5 € (cena primer, potvrđuje prodavnica).',
    printCta: 'Pogledaj dresove',
    swapTitle: 'Zamena veličine',
    swapText: 'Piši nam u DM za zamenu veličine — rešićemo zajedno.',
    faqEyebrow: 'Pitanja',
    faqTitle: 'Česta *pitanja*',
  },
  sq: {
    title: 'Si porosit',
    eyebrow: 'Tre hapa. Kaq.',
    subtitle: 'Online ose në DM — zgjidh si të vjen më lehtë. Dërgesë në Kosovë, Shqipëri dhe Maqedoni të Veriut, pagesë në dorë.',
    stepsEyebrow: 'Hap pas hapi',
    stepsTitle: 'Nga zgjedhja *te dera*',
    waysEyebrow: 'Dy mënyra',
    waysTitle: 'Online *ose në DM*',
    onlineTitle: 'Online',
    online1: 'Zgjidh madhësinë dhe shtoje në shportë',
    online2: 'Shkruaj emrin, telefonin dhe qytetin',
    online3: 'Paguan në dorë kur të vjen',
    onlineCta: 'Shiko dyqanin',
    dmTitle: 'Në DM',
    dm1: 'Shtoji pjesët në Listën DM',
    dm2: 'Mesazhi kopjohet — ngjite në Instagram',
    dm3: 'Konfirmojmë çmimin, madhësinë dhe dërgesën',
    dmCta: 'Na shkruaj në DM',
    deliveryEyebrow: 'Dërgesa & pagesa',
    deliveryTitle: 'Ku *dërgojmë*',
    zone: 'Zona',
    fee: 'Dërgesa',
    free: 'Falas nga {amount}',
    feeNote: 'Çmimet e dërgesës janë shembull për këtë demo — i konfirmon dyqani.',
    cod: 'Pagesë në dorë',
    codText: 'Paguan para në dorë te korieri kur të vjen porosia.',
    moreEyebrow: 'Mirë ta dish',
    moreTitle: 'Madhësitë, stampimi, *ndërrimi*',
    sizesTitle: 'Madhësitë',
    sizesText: 'Te çdo pjesë i sheh madhësitë në dispozicion (XS–XXL, sipas pjesës). Shumë pjesë janë oversized.',
    sizesCta: 'Udhëzuesi i madhësive',
    printTitle: 'Emër & numër në dres',
    printText: 'Te dresat mund të shtosh emrin dhe numrin në shpinë — +5 € (çmim shembull, e konfirmon dyqani).',
    printCta: 'Shiko dresat',
    swapTitle: 'Ndërrim madhësie',
    swapText: 'Na shkruaj në DM për ndërrim madhësie — e zgjidhim bashkë.',
    faqEyebrow: 'Pyetje',
    faqTitle: 'Pyetje të *shpeshta*',
  },
  en: {
    title: 'How to order',
    eyebrow: 'Three steps. That’s it.',
    subtitle: 'Online or by DM — whichever is easier. Delivery to Kosovo, Albania and North Macedonia, cash on delivery.',
    stepsEyebrow: 'Step by step',
    stepsTitle: 'From pick *to door*',
    waysEyebrow: 'Two ways',
    waysTitle: 'Online *or by DM*',
    onlineTitle: 'Online',
    online1: 'Pick your size and add it to the bag',
    online2: 'Enter your name, phone and town',
    online3: 'Pay cash when it arrives',
    onlineCta: 'Browse the shop',
    dmTitle: 'By DM',
    dm1: 'Add the pieces to your DM list',
    dm2: 'The message is copied — paste it on Instagram',
    dm3: 'We confirm price, size and delivery',
    dmCta: 'DM us',
    deliveryEyebrow: 'Delivery & payment',
    deliveryTitle: 'Where we *ship*',
    zone: 'Zone',
    fee: 'Delivery',
    free: 'Free from {amount}',
    feeNote: 'Delivery prices are examples for this demo — the shop confirms them.',
    cod: 'Cash on delivery',
    codText: 'You pay the courier in cash when your order arrives.',
    moreEyebrow: 'Good to know',
    moreTitle: 'Sizes, print, *swaps*',
    sizesTitle: 'Sizes',
    sizesText: 'Every piece shows its available sizes (XS–XXL, depending on the piece). Many pieces are oversized.',
    sizesCta: 'Size guide',
    printTitle: 'Name & number on a jersey',
    printText: 'On jerseys you can add a name and number on the back — +€5 (example price, the shop confirms).',
    printCta: 'Shop jerseys',
    swapTitle: 'Size swap',
    swapText: 'DM us about a size swap — we’ll sort it out together.',
    faqEyebrow: 'FAQ',
    faqTitle: 'Frequently *asked*',
  },
});

const btn = (variant: 'dark' | 'outline' | 'light') => buttonClass({ variant, size: 'lg', shape: 'rounded', className: 'rounded-none! h-14 px-7 uppercase tracking-[0.06em]' });

/** Step panels: paper, black, red, white … */
const STEP_TONES = ['bg-sand-2 text-ink', 'bg-ink text-white', 'bg-brand-600 text-white', 'bg-white text-ink ring-1 ring-inset ring-line'];

export default function Services() {
  const t = useDict(T);
  const ts = useDict(site);
  const l = useL();
  const lang = useLang();
  const settings = useSettings();
  const process = useHomeData('process');
  const faq = useHomeData('faq');
  const pages = useDb((s) => s.pages);
  const sizeGuide = useMemo(() => pages.find((p) => p.published && /madhes|size|velic/i.test(p.slug)), [pages]);
  const dm = dmUrl(settings);
  usePageTitle(t('title'));

  const ways = [
    { icon: ShoppingBag, title: t('onlineTitle'), steps: [t('online1'), t('online2'), t('online3')], cta: <Link to="/proizvodi" className={btn('dark')}>{t('onlineCta')} <ArrowRight className="h-4 w-4" /></Link> },
    {
      icon: InstagramIcon,
      title: t('dmTitle'),
      steps: [t('dm1'), t('dm2'), t('dm3')],
      cta: dm ? (
        <a href={dm} target="_blank" rel="noreferrer" className={btn('outline')}>
          <InstagramIcon className="h-[18px] w-[18px]" /> {t('dmCta')}
        </a>
      ) : null,
    },
  ];
  const free = settings.freeShippingThreshold;
  const cast = useCast(LEADS.services);

  return (
    <>
      <PageStage crumbs={[{ label: t('title') }]} eyebrow={t('eyebrow')} title={t('title')} text={t('subtitle')} cast={cast} />

      {process && process.steps.length > 0 && (
        <section className="container-x pt-16 sm:pt-24">
          <Reveal>
            <SectionHeading eyebrow={t('stepsEyebrow')} title={t('stepsTitle')} />
          </Reveal>
          <ol className={cn('mt-10 grid gap-2 sm:mt-14 sm:gap-3', process.steps.length >= 4 ? 'sm:grid-cols-2 lg:grid-cols-4' : 'md:grid-cols-3')}>
            {process.steps.map((s, i) => (
              <Reveal as="li" key={i} delay={i * 90} className={cn('flex min-h-[320px] flex-col justify-between gap-8 p-6 sm:min-h-[420px] sm:p-7', STEP_TONES[i % STEP_TONES.length])}>
                <span className="display text-[150px] leading-[0.74] sm:text-[190px]">{i + 1}</span>
                <div>
                  <h3 className="display text-[36px] sm:text-[42px]">{l(s.title)}</h3>
                  <p className="mt-3 max-w-sm text-[15px] font-medium leading-relaxed">{l(s.text)}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </section>
      )}

      <section className="container-x pt-20 sm:pt-28">
        <Reveal>
          <SectionHeading eyebrow={t('waysEyebrow')} title={t('waysTitle')} />
        </Reveal>
        <div className="mt-10 grid gap-3 sm:mt-14 md:grid-cols-2">
          {ways.map((w, i) => (
            <Reveal key={w.title} delay={i * 90}>
              <div className={cn('flex h-full flex-col p-7 sm:p-10', i === 0 ? 'bg-white ring-1 ring-line' : 'bg-ink text-white')}>
                <w.icon className={cn('h-8 w-8', i === 0 ? 'text-ink' : 'text-white')} />
                <h3 className="display mt-6 text-[48px] sm:text-[60px]">{w.title}</h3>
                <ol className="mt-5 space-y-3">
                  {w.steps.map((s, k) => (
                    <li key={k} className="flex items-baseline gap-4 text-[16px]">
                      <span className={cn('font-display text-[15px] font-extrabold [font-stretch:75%]', i === 0 ? 'text-brand-600' : 'text-brand-400')}>{pad2(k + 1)}</span>
                      <span className={i === 0 ? 'text-ink-soft' : 'text-white/80'}>{s}</span>
                    </li>
                  ))}
                </ol>
                {w.cta && <div className={cn('mt-8', i === 1 && '[&>a]:border-white/40! [&>a]:bg-transparent! [&>a]:text-white! [&>a:hover]:bg-white/10!')}>{w.cta}</div>}
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container-x pt-20 sm:pt-28">
        <Reveal>
          <SectionHeading eyebrow={t('deliveryEyebrow')} title={t('deliveryTitle')} />
        </Reveal>
        <div className="mt-10 grid gap-10 sm:mt-14 lg:grid-cols-[1.3fr_0.7fr] lg:gap-16">
          <Reveal>
            <table className="w-full border-t-2 border-ink text-left">
              <thead>
                <tr className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted">
                  <th className="py-3 font-bold">{t('zone')}</th>
                  <th className="py-3 text-right font-bold">{t('fee')}</th>
                </tr>
              </thead>
              <tbody>
                {settings.shippingZones.map((z) => (
                  <tr key={z.id} className="border-t border-line">
                    <td className="py-5">
                      <div className="display text-[30px] text-ink sm:text-[38px]">{z.name}</div>
                      <div className="mt-1 line-clamp-1 text-[13px] text-muted">{z.cities.slice(0, 6).join(' · ')}…</div>
                    </td>
                    <td className="py-5 text-right align-top">
                      <span className="display text-[30px] text-ink sm:text-[38px]">{money(z.fee, lang, { decimals: z.fee % 1 !== 0 })}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
              {free ? <span className="text-[14px] font-bold text-ink">{t('free', { amount: money(free, lang, { decimals: false }) })}</span> : <span />}
              <span className="text-[12.5px] text-muted">{t('feeNote')}</span>
            </div>
          </Reveal>
          {settings.payments.cod && (
            <Reveal delay={100}>
              <div className="h-full bg-ink p-7 text-white sm:p-9">
                <Wallet className="h-8 w-8 text-brand-500" />
                <h3 className="display mt-6 text-[40px] sm:text-[48px]">{t('cod')}</h3>
                <p className="mt-3 text-[15.5px] leading-relaxed text-white/70">{t('codText')}</p>
              </div>
            </Reveal>
          )}
        </div>
      </section>

      <section className="container-x pt-20 sm:pt-28">
        <Reveal>
          <SectionHeading eyebrow={t('moreEyebrow')} title={t('moreTitle')} />
        </Reveal>
        <div className="mt-10 grid border-t-2 border-ink sm:mt-14 md:grid-cols-3">
          {[
            { icon: Ruler, title: t('sizesTitle'), text: t('sizesText'), link: sizeGuide ? { to: `/stranica/${sizeGuide.slug}`, label: t('sizesCta') } : null },
            { icon: Shirt, title: t('printTitle'), text: t('printText'), link: { to: '/proizvodi/dresa', label: t('printCta') } },
            { icon: Repeat2, title: t('swapTitle'), text: t('swapText'), link: null, dm: true },
          ].map((b, i) => (
            <Reveal key={b.title} delay={i * 80} className="flex flex-col border-b border-line py-8 md:border-b-0 md:py-10 md:pr-8 md:[&:not(:first-child)]:border-l md:[&:not(:first-child)]:pl-8">
              <b.icon className="h-7 w-7 text-brand-600" />
              <h3 className="display mt-5 text-[30px] text-ink sm:text-[34px]">{b.title}</h3>
              <p className="mt-2 flex-1 text-[15px] leading-relaxed text-muted">{b.text}</p>
              {b.link ? (
                <Link to={b.link.to} className="mt-5 inline-flex items-center gap-2 text-[14px] font-bold uppercase tracking-[0.06em] text-ink hover:text-brand-600">
                  {b.link.label} <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                b.dm &&
                dm && (
                  <a href={dm} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 text-[14px] font-bold uppercase tracking-[0.06em] text-ink hover:text-brand-600">
                    {ts('dmCta')} <ArrowRight className="h-4 w-4" />
                  </a>
                )
              )}
            </Reveal>
          ))}
        </div>
      </section>

      {faq && faq.items.length > 0 && (
        <section className="container-x pt-20 sm:pt-28">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <Reveal>
              <SectionHeading eyebrow={t('faqEyebrow')} title={t('faqTitle')} />
            </Reveal>
            <Reveal delay={100}>
              <Accordion items={faq.items.map((it) => ({ title: l(it.q), content: l(it.a) }))} defaultOpen={null} />
            </Reveal>
          </div>
        </section>
      )}

      <DmBand />
    </>
  );
}
