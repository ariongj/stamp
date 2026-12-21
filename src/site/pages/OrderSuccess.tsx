import { useEffect } from 'react';
import { Link, useParams } from 'react-router';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Banknote, Copy, CreditCard, Landmark, LayoutDashboard, MessageCircle, PackageSearch, Truck } from 'lucide-react';
import type { ComponentType } from 'react';
import { Img } from '@/components/ui/misc';
import { defineDict, useDict, useLang } from '@/i18n';
import { common } from '@/i18n/common';
import { useDb } from '@/store/db';
import { useSettings } from '@/store/hooks';
import { zoneForCity } from '@/lib/pricing';
import { money } from '@/lib/format';
import { siteDate } from '@/site/components/dates';
import type { Order } from '@/lib/types';
import { cn } from '@/lib/utils';
import { usePageTitle } from '@/site/layout/SiteLayout';
import { CheckoutSteps, TotalsRows, useCopy, useDiscountRows, useItemsLabel } from '@/site/components/checkout/parts';
import { Confetti } from '@/site/components/checkout/Celebrate';
import { ck } from '@/site/components/checkout/dict';
import { zoneLabel } from '@/site/components/checkout/zones';
import { buildDmMessage, DmButtons, dmItemsFromOrder, instagramHandle, LAST_ORDER_KEY } from '@/site/components/dm';

const T = defineDict({
  me: {
    pageTitle: 'Porudžbina primljena',
    thanks: 'Hvala',
    lead: '{name}, porudžbina je primljena. Javljamo ti se uskoro da je potvrdimo.',
    orderNo: 'Broj porudžbine',
    placedAt: 'Poručeno {date}',
    nextTitle: 'Šta sledi',
    n1: 'Potvrda',
    n1text: 'Javljamo ti se na {phone}{ig} da potvrdimo veličinu i adresu.',
    n1ig: ' ili u DM (@{ig})',
    n2: 'Dostava',
    n2text: '{country} · obično {days} radna dana do: {address}.',
    n2textNoDays: 'Dostava na adresu: {address}.',
    n3cod: 'Plaćaš pouzećem',
    n3codText: 'Pripremi {amount} — plaćaš kuriru kad ti stigne paket.',
    n3card: 'Plaćeno karticom',
    n3cardText: 'Plaćanje {amount} je odobreno (demo simulacija).',
    n3bank: 'Uplata na račun',
    n3bankText: 'Podatke za uplatu {amount} šaljemo uz potvrdu porudžbine.',
    dmTitle: 'Pošalji porudžbinu u DM',
    dmText: 'Broj, komadi i ukupno su već u poruci — samo je nalepi na @{handle}.',
    sendDm: 'Pošalji u DM',
    summary: 'Porudžbina',
    continue: 'Nastavi kupovinu',
    demo: 'Demo:',
    demoText: 'porudžbina je upravo stigla u CMS.',
    demoLink: 'Pogledaj u CMS-u',
    nfTitle: 'Porudžbina nije pronađena',
    nfText: 'Proveri link iz potvrde ili nam piši u DM — rado pomažemo.',
    home: 'Početna',
  },
  sq: {
    pageTitle: 'Porosia u pranua',
    thanks: 'Faleminderit',
    lead: '{name}, porosia jote u pranua. Të shkruajmë së shpejti për ta konfirmuar.',
    orderNo: 'Numri i porosisë',
    placedAt: 'Porositur më {date}',
    nextTitle: 'Çka vjen tani',
    n1: 'Konfirmimi',
    n1text: 'Të shkruajmë në {phone}{ig} për ta konfirmuar madhësinë dhe adresën.',
    n1ig: ' ose në DM (@{ig})',
    n2: 'Dërgesa',
    n2text: '{country} · zakonisht {days} ditë pune deri te: {address}.',
    n2textNoDays: 'Dërgesë në adresë: {address}.',
    n3cod: 'Paguan në dorë',
    n3codText: 'Përgatit {amount} — e paguan korrierin kur të vjen pakoja.',
    n3card: 'Paguar me kartelë',
    n3cardText: 'Pagesa prej {amount} u miratua (simulim demo).',
    n3bank: 'Transfer bankar',
    n3bankText: 'Të dhënat për pagesën prej {amount} i dërgojmë me konfirmimin.',
    dmTitle: 'Dërgoja porosinë dyqanit në DM',
    dmText: 'Numri, pjesët dhe totali janë gati në mesazh — vetëm ngjite te @{handle}.',
    sendDm: 'Dërgo në DM',
    summary: 'Porosia',
    continue: 'Vazhdo blerjen',
    demo: 'Demo:',
    demoText: 'porosia sapo arriti në CMS.',
    demoLink: 'Shiko në CMS',
    nfTitle: 'Porosia nuk u gjet',
    nfText: 'Kontrollo linkun nga konfirmimi ose na shkruaj në DM — të ndihmojmë me qejf.',
    home: 'Ballina',
  },
  en: {
    pageTitle: 'Order received',
    thanks: 'Thank you',
    lead: '{name}, your order is in. We’ll be in touch shortly to confirm it.',
    orderNo: 'Order number',
    placedAt: 'Ordered {date}',
    nextTitle: 'What happens next',
    n1: 'Confirmation',
    n1text: 'We contact you on {phone}{ig} to confirm the size and address.',
    n1ig: ' or by DM (@{ig})',
    n2: 'Delivery',
    n2text: '{country} · usually {days} working days to: {address}.',
    n2textNoDays: 'Delivery to: {address}.',
    n3cod: 'Pay on delivery',
    n3codText: 'Have {amount} ready — pay the courier when your parcel arrives.',
    n3card: 'Paid by card',
    n3cardText: 'The payment of {amount} was approved (demo simulation).',
    n3bank: 'Bank transfer',
    n3bankText: 'We send the details for the {amount} transfer with the confirmation.',
    dmTitle: 'Send the order to the shop by DM',
    dmText: 'Number, pieces and total are ready in the message — just paste it to @{handle}.',
    sendDm: 'Send by DM',
    summary: 'Order',
    continue: 'Continue shopping',
    demo: 'Demo:',
    demoText: 'the order has just landed in the CMS.',
    demoLink: 'View in the CMS',
    nfTitle: 'Order not found',
    nfText: 'Check the link from your confirmation or send us a DM — happy to help.',
    home: 'Home',
  },
});

function NotFoundState() {
  const t = useDict(T);
  usePageTitle(t('nfTitle'));
  return (
    <div className="container-x py-20 sm:py-28">
      <div className="mx-auto flex max-w-xl flex-col items-center text-center">
        <span className="grid h-16 w-16 place-items-center rounded-md bg-ink text-paper">
          <PackageSearch className="h-7 w-7" strokeWidth={1.6} />
        </span>
        <h1 className="display mt-6 text-[48px] text-ink sm:text-[64px]">{t('nfTitle')}</h1>
        <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-muted">{t('nfText')}</p>
        <Link to="/" className="mt-8 inline-flex h-12 items-center gap-2 rounded-md bg-ink px-6 text-[13.5px] font-bold uppercase tracking-[0.06em] text-paper hover:bg-ink-soft">
          {t('home')} <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}

function Step({ n, icon: Icon, title, text }: { n: number; icon: ComponentType<{ className?: string }>; title: string; text: string }) {
  return (
    <li className="flex gap-4 border-t border-line py-5 first:border-t-0 first:pt-0">
      <span className="display w-10 shrink-0 text-[40px] leading-[0.8] text-brand-600">0{n}</span>
      <div className="min-w-0">
        <h3 className="flex items-center gap-2 text-[13px] font-bold uppercase tracking-[0.14em] text-ink">
          <Icon className="h-4 w-4" /> {title}
        </h3>
        <p className="mt-1.5 text-[14px] leading-relaxed text-ink-soft">{text}</p>
      </div>
    </li>
  );
}

export default function OrderSuccess() {
  const { id } = useParams();
  const order = useDb((s) => s.orders.find((o) => o.id === id || o.number === id));
  if (!order) return <NotFoundState />;
  return <Success order={order} />;
}

function Success({ order }: { order: Order }) {
  const t = useDict(T);
  const tk = useDict(ck);
  const tc = useDict(common);
  const lang = useLang();
  const settings = useSettings();
  const items = useItemsLabel();
  const copy = useCopy();
  const reduce = useReducedMotion();
  const discountRows = useDiscountRows(order.discounts);
  usePageTitle(t('pageTitle'));

  useEffect(() => {
    try {
      localStorage.setItem(LAST_ORDER_KEY, order.number);
    } catch {
      /* storage blocked — the shortcut is a convenience only */
    }
  }, [order.number]);

  const c = order.customer as Order['customer'] & { instagram?: string };
  const name = c.firstName.replace(/\*/g, '').trim() || c.lastName;
  const zone = zoneForCity(settings, c.city);
  const address = [c.address, c.city].filter(Boolean).join(', ');
  const count = order.items.reduce((s, i) => s + i.qty, 0);
  const amount = money(order.total, lang);
  const handle = instagramHandle(settings);

  const pay = order.payment.method;
  const PayIcon: ComponentType<{ className?: string }> = { cod: Banknote, card: CreditCard, bank: Landmark }[pay];
  const steps = [
    { icon: MessageCircle, title: t('n1'), text: t('n1text', { phone: c.phone, ig: c.instagram ? t('n1ig', { ig: c.instagram }) : '' }) },
    { icon: Truck, title: t('n2'), text: zone?.days ? t('n2text', { country: zoneLabel(zone, lang), days: zone.days, address }) : t('n2textNoDays', { address }) },
    { icon: PayIcon, title: t(`n3${pay}`), text: t(`n3${pay}Text`, { amount }) },
  ];

  const message = () =>
    buildDmMessage({ kind: 'placed', number: order.number, items: dmItemsFromOrder(order), total: order.total, payment: tc(`pay_${pay}`), name: `${c.firstName} ${c.lastName}`.trim(), city: c.city }, lang);

  const rise = (delay: number) => (reduce ? {} : { initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] as const } });

  return (
    <div className="pb-8">
      {/* The moment */}
      <section className="relative overflow-hidden bg-ink text-paper">
        <Confetti />
        <div className="container-x relative pb-14 pt-8 sm:pb-20 sm:pt-10">
          <CheckoutSteps current={4} tone="dark" />
          <motion.h1 {...rise(0.1)} className="display mt-10 text-[16.2vw] leading-[0.82] sm:mt-14 sm:text-[min(16vw,150px)] lg:text-[min(14vw,190px)]">
            {t('thanks')}
            <span className="text-brand-500">.</span>
          </motion.h1>
          <motion.p {...rise(0.25)} className="mt-5 max-w-xl text-[16px] leading-relaxed text-paper/75 sm:text-[17px]">
            {t('lead', { name })}
          </motion.p>
          <motion.div {...rise(0.35)} className="mt-7 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-3 rounded-md border-2 border-paper/80 py-1.5 pl-4 pr-1.5">
              <span className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-paper/60">{t('orderNo')}</span>
              <span className="display text-[28px] leading-none tracking-[0.02em]">{order.number}</span>
              <button type="button" onClick={() => copy(order.number)} className="grid h-9 w-9 place-items-center rounded-sm bg-paper/10 text-paper transition-colors hover:bg-paper hover:text-ink" aria-label={tk('copy')} title={tk('copy')}>
                <Copy className="h-4 w-4" />
              </button>
            </span>
            <span className="text-[12.5px] text-paper/55">{t('placedAt', { date: `${siteDate(order.createdAt, lang)}, ${new Date(order.createdAt).toTimeString().slice(0, 5)}` })}</span>
          </motion.div>
        </div>
      </section>

      <div className="container-x grid items-start gap-8 pt-10 sm:pt-14 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-12 xl:gap-16">
        <div className="min-w-0 space-y-6">
          <section className="rounded-md border border-line bg-white p-5 sm:p-7">
            <h2 className="display text-[34px] leading-none text-ink">{t('nextTitle')}</h2>
            <ol className="mt-6">
              {steps.map((s, i) => (
                <Step key={i} n={i + 1} {...s} />
              ))}
            </ol>
          </section>

          <section className="flex flex-col gap-4 rounded-md bg-ink p-5 text-paper sm:flex-row sm:items-center sm:p-6">
            <div className="min-w-0 flex-1">
              <h2 className="display text-[28px] leading-none tracking-normal">{t('dmTitle')}</h2>
              {handle && <p className="mt-2 text-[13px] leading-snug text-paper/60">{t('dmText', { handle })}</p>}
            </div>
            <DmButtons tone="dark" message={message} label={t('sendDm')} className="sm:w-[240px]" />
          </section>

          <div className="flex flex-wrap gap-2 pt-1">
            <Link to="/drop" className="inline-flex h-13 items-center gap-2 rounded-md bg-ink px-7 text-[14px] font-bold uppercase tracking-[0.06em] text-paper hover:bg-ink-soft">
              {t('continue')} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <Link
            to={`/admin/narudzbe/${order.id}`}
            className="group flex flex-wrap items-center gap-x-3 gap-y-2 rounded-md border border-dashed border-ink/25 px-4 py-3.5 text-[13px] text-muted transition-colors hover:border-ink/50 hover:bg-white/60"
          >
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-sm bg-ink text-paper">
              <LayoutDashboard className="h-4 w-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="font-semibold text-ink-soft">{t('demo')}</span> {t('demoText')}
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-ink group-hover:text-brand-600">
              {t('demoLink')} <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        </div>

        <aside className="lg:sticky lg:top-[96px]">
          <div className="overflow-hidden rounded-md border border-line bg-white">
            <div className="flex items-center justify-between gap-4 border-b border-line px-6 py-4">
              <h2 className="text-[12px] font-bold uppercase tracking-[0.16em] text-ink">
                {t('summary')} <span className="font-medium normal-case tracking-normal text-muted">· {items(count)}</span>
              </h2>
              <span className="text-[13px] font-bold tabular-nums text-ink">{order.number}</span>
            </div>
            <ul className="divide-y divide-line px-6">
              {order.items.map((it, i) => (
                <li key={i} className="flex gap-3.5 py-4">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-sm bg-sand">{it.image && <Img src={it.image} small alt="" className="absolute inset-0 h-full w-full object-cover" />}</div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <p className="line-clamp-2 text-[13.5px] font-semibold leading-snug text-ink">{it.name}</p>
                      <span className="shrink-0 text-[13.5px] font-semibold tabular-nums text-ink">{money(it.lineTotal, lang)}</span>
                    </div>
                    <p className={cn('mt-0.5 text-[12px] text-muted')}>
                      {it.qty} × {money(it.unitPrice, lang)}
                      {it.options && <span className="block">{it.options}</span>}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="border-t border-line bg-paper/60 px-6 py-5">
              <TotalsRows
                big
                v={{
                  subtotal: order.subtotal,
                  installationTotal: 0,
                  discount: order.discount,
                  couponCode: order.coupon?.code,
                  discounts: discountRows,
                  shipping: order.shipping,
                  shippingFree: order.shipping === 0,
                  shippingLabel: tc('shipping'),
                  total: order.total,
                  vat: order.vat,
                }}
              />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
