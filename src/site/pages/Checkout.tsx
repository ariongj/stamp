import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { toast } from 'sonner';
import { ArrowLeft, ArrowRight, Banknote, Check, ChevronDown, CreditCard, Landmark, Lock, ShieldCheck, ShoppingBag, Sparkles, Store, Truck } from 'lucide-react';
import { Checkbox, Input, Select, Textarea } from '@/components/ui/Field';
import { defineDict, useDict, useL, useLang } from '@/i18n';
import { useDb } from '@/store/db';
import { useUi } from '@/store/ui';
import { useCart, useSettings } from '@/store/hooks';
import { money } from '@/lib/format';
import type { Customer, DeliveryMethod, PaymentMethod } from '@/lib/types';
import { cn } from '@/lib/utils';
import { usePageTitle } from '@/site/layout/SiteLayout';
import { CheckoutSteps, CompactLine, CouponBox, TotalsRows, TrustNotes, useItemsLabel, useTotalsView } from '@/site/components/checkout/parts';
import { PaymentSim } from '@/site/components/checkout/PaymentSim';
import { zoneLabel, zonePhoneHint, zonePrefix } from '@/site/components/checkout/zones';
import { buildDmMessage, DmButtons, dmItemsFromTotals } from '@/site/components/dm';

const T = defineDict({
  me: {
    pageTitle: 'Plaćanje',
    title: 'Plaćanje',
    subtitle: 'Još par detalja. Plaćaš pouzećem kad ti stigne paket — porudžbinu ti potvrđujemo telefonom ili u DM.',
    backToCart: 'Nazad u korpu',
    secure: 'Sigurna porudžbina',
    s1: 'Gde šaljemo?',
    s1d: 'Dostavljamo na Kosovo, u Albaniju i Severnu Makedoniju.',
    s2: 'Tvoji podaci',
    s2d: 'Na ovaj broj ili Instagram ti potvrđujemo porudžbinu.',
    s3: 'Plaćanje',
    s3d: 'Bez plaćanja unapred — pouzećem je podrazumevano.',
    demoFill: 'Popuni demo podatke',
    country: 'Zemlja',
    city: 'Grad',
    chooseCity: 'Izaberi grad',
    firstName: 'Ime',
    lastName: 'Prezime',
    phone: 'Telefon',
    phoneHint: 'Sa pozivnim brojem {prefix} — kurir zove pre dostave.',
    instagram: 'Instagram',
    instagramHint: 'Ako više voliš potvrdu u DM.',
    email: 'E-mail',
    emailHint: 'Za potvrdu porudžbine.',
    address: 'Adresa',
    addressPh: 'Ulica, broj, sprat / ulaz',
    note: 'Napomena',
    notePh: 'Npr. najbolje vreme za poziv…',
    optional: 'opciono',
    company: 'Firma',
    pib: 'Poreski broj',
    err_required: 'Obavezno',
    err_phone: 'Upiši ispravan broj',
    err_email: 'Upiši ispravan e-mail',
    err_city: 'Izaberi grad',
    err_terms: 'Prihvati uslove kupovine',
    fixErrors: 'Proveri označena polja',
    days: '{days} radna dana',
    free: 'Besplatno',
    freeOver: 'Besplatno preko {amount}',
    delivery: 'Dostava na adresu',
    pickup: 'Preuzimanje',
    codDesc: 'Plaćaš kuriru u gotovini kad ti stigne paket.',
    bankDesc: 'Podatke za uplatu dobijaš uz potvrdu porudžbine.',
    cardDesc: 'Visa ili Mastercard na sigurnoj stranici banke (u demo verziji simulirano).',
    cardPanel: 'Podatke kartice unosiš samo na stranici banke — prodavnica ih ne vidi i ne čuva.',
    termsPre: 'Prihvatam ',
    termsLink: 'uslove kupovine',
    placeOrder: 'Poruči',
    payNow: 'Plati {amount}',
    afterNote: 'Ništa ne plaćaš sada — samo pouzećem.',
    afterCard: 'Kartica se tereti tek posle potvrde banke (demo).',
    yourOrder: 'Tvoja porudžbina',
    edit: 'Izmeni',
    showSummary: 'Prikaži porudžbinu',
    hideSummary: 'Sakrij porudžbinu',
    dmTitle: 'Više voliš u DM?',
    dmText: 'Ista porudžbina kao poruka na Instagram — sa podacima koje si već upisao.',
    orderDm: 'Poruči u DM',
  },
  sq: {
    pageTitle: 'Pagesa',
    title: 'Pagesa',
    subtitle: 'Edhe pak detaje. Paguan në dorë kur të vjen pakoja — porosinë ta konfirmojmë në telefon ose në DM.',
    backToCart: 'Kthehu te shporta',
    secure: 'Porosi e sigurt',
    s1: 'Ku ta dërgojmë?',
    s1d: 'Dërgojmë në Kosovë, Shqipëri dhe Maqedoni të Veriut.',
    s2: 'Të dhënat e tua',
    s2d: 'Në këtë numër ose Instagram ta konfirmojmë porosinë.',
    s3: 'Pagesa',
    s3d: 'Pa pagesë paraprake — para në dorë është e paracaktuar.',
    demoFill: 'Mbush të dhëna demo',
    country: 'Shteti',
    city: 'Qyteti',
    chooseCity: 'Zgjidh qytetin',
    firstName: 'Emri',
    lastName: 'Mbiemri',
    phone: 'Telefoni',
    phoneHint: 'Me prefiksin {prefix} — korrieri të thërret para dërgesës.',
    instagram: 'Instagram',
    instagramHint: 'Nëse e preferon konfirmimin në DM.',
    email: 'E-mail',
    emailHint: 'Për konfirmimin e porosisë.',
    address: 'Adresa',
    addressPh: 'Rruga, numri, kati / hyrja',
    note: 'Shënim',
    notePh: 'P.sh. koha më e mirë për të të thirrur…',
    optional: 'opsionale',
    company: 'Kompania',
    pib: 'NUI',
    err_required: 'E detyrueshme',
    err_phone: 'Shkruaj një numër të vlefshëm',
    err_email: 'Shkruaj një e-mail të vlefshëm',
    err_city: 'Zgjidh qytetin',
    err_terms: 'Prano kushtet e blerjes',
    fixErrors: 'Kontrollo fushat e shënuara',
    days: '{days} ditë pune',
    free: 'Falas',
    freeOver: 'Falas mbi {amount}',
    delivery: 'Dërgesë në adresë',
    pickup: 'Marrje',
    codDesc: 'Paguan korrierin me para në dorë kur të vjen pakoja.',
    bankDesc: 'Të dhënat për pagesë i merr me konfirmimin e porosisë.',
    cardDesc: 'Visa ose Mastercard në faqen e sigurt të bankës (në demo e simuluar).',
    cardPanel: 'Të dhënat e kartelës i shkruan vetëm në faqen e bankës — dyqani nuk i sheh e nuk i ruan.',
    termsPre: 'I pranoj ',
    termsLink: 'kushtet e blerjes',
    placeOrder: 'Porosit',
    payNow: 'Paguaj {amount}',
    afterNote: 'Asgjë nuk paguan tani — vetëm në dorë.',
    afterCard: 'Kartela ngarkohet vetëm pas konfirmimit të bankës (demo).',
    yourOrder: 'Porosia jote',
    edit: 'Ndrysho',
    showSummary: 'Shfaq porosinë',
    hideSummary: 'Fshih porosinë',
    dmTitle: 'Preferon në DM?',
    dmText: 'E njëjta porosi si mesazh në Instagram — me të dhënat që i ke shkruar.',
    orderDm: 'Porosit në DM',
  },
  en: {
    pageTitle: 'Checkout',
    title: 'Checkout',
    subtitle: 'Just a few details. Pay cash when your parcel arrives — we confirm the order by phone or DM.',
    backToCart: 'Back to cart',
    secure: 'Secure order',
    s1: 'Where do we ship?',
    s1d: 'We deliver to Kosovo, Albania and North Macedonia.',
    s2: 'Your details',
    s2d: 'We confirm the order on this number or Instagram.',
    s3: 'Payment',
    s3d: 'No prepayment — cash on delivery is the default.',
    demoFill: 'Fill in demo details',
    country: 'Country',
    city: 'City',
    chooseCity: 'Choose a city',
    firstName: 'First name',
    lastName: 'Last name',
    phone: 'Phone',
    phoneHint: 'With the {prefix} prefix — the courier calls before delivery.',
    instagram: 'Instagram',
    instagramHint: 'If you’d rather get the confirmation by DM.',
    email: 'E-mail',
    emailHint: 'For the order confirmation.',
    address: 'Address',
    addressPh: 'Street, number, floor / entrance',
    note: 'Note',
    notePh: 'E.g. the best time to call…',
    optional: 'optional',
    company: 'Company',
    pib: 'Business number',
    err_required: 'Required',
    err_phone: 'Enter a valid number',
    err_email: 'Enter a valid e-mail',
    err_city: 'Choose a city',
    err_terms: 'Please accept the terms of sale',
    fixErrors: 'Please check the highlighted fields',
    days: '{days} working days',
    free: 'Free',
    freeOver: 'Free over {amount}',
    delivery: 'Home delivery',
    pickup: 'Pickup',
    codDesc: 'Pay the courier in cash when your parcel arrives.',
    bankDesc: 'Bank details come with your order confirmation.',
    cardDesc: 'Visa or Mastercard on the bank’s secure page (simulated in the demo).',
    cardPanel: 'Card details are entered only at the bank — the shop never sees or stores them.',
    termsPre: 'I accept the ',
    termsLink: 'terms of sale',
    placeOrder: 'Place order',
    payNow: 'Pay {amount}',
    afterNote: 'Nothing to pay now — cash on delivery only.',
    afterCard: 'The card is charged only after the bank confirms (demo).',
    yourOrder: 'Your order',
    edit: 'Edit',
    showSummary: 'Show order',
    hideSummary: 'Hide order',
    dmTitle: 'Prefer a DM?',
    dmText: 'The same order as an Instagram message — with the details you’ve typed.',
    orderDm: 'Order by DM',
  },
});

/* ------------------------------------------------------------------ */
/* Form model                                                          */
/* ------------------------------------------------------------------ */
interface FormState {
  zone: string;
  city: string;
  firstName: string;
  lastName: string;
  phone: string;
  instagram: string;
  email: string;
  address: string;
  company: string;
  pib: string;
  note: string;
}
type FieldKey = 'city' | 'firstName' | 'lastName' | 'phone' | 'email' | 'address' | 'company' | 'terms';
const FIELD_ORDER: FieldKey[] = ['city', 'firstName', 'lastName', 'phone', 'email', 'address', 'company', 'terms'];

const EMPTY: FormState = { zone: '', city: '', firstName: '', lastName: '', phone: '', instagram: '', email: '', address: '', company: '', pib: '', note: '' };

/** Demo customers per country (fictional, @example.com). */
const DEMO: Record<string, Omit<FormState, 'zone' | 'company' | 'pib' | 'note'>> = {
  'z-ks': { city: 'Prizren', firstName: 'Granit', lastName: 'Krasniqi', phone: '+383 44 555 210', instagram: 'granit.k10', email: 'granit.krasniqi@example.com', address: 'Rr. Remzi Ademaj 24' },
  'z-al': { city: 'Tiranë', firstName: 'Erza', lastName: 'Hoxha', phone: '+355 69 412 3377', instagram: 'erza.hx', email: 'erza.hoxha@example.com', address: 'Rr. Myslym Shyri 12, kati 3' },
  'z-mk': { city: 'Tetovë', firstName: 'Besart', lastName: 'Iseni', phone: '+389 70 220 418', instagram: 'besart.iseni', email: 'besart.iseni@example.com', address: 'Rr. Ilinden 8' },
};

const DRAFT_KEY = 'stampwear-checkout-draft';
interface Draft {
  form: FormState;
  payment: PaymentMethod;
}
function loadDraft(): Partial<Draft> {
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY);
    return raw ? (JSON.parse(raw) as Partial<Draft>) : {};
  } catch {
    return {};
  }
}
function saveDraft(d: Draft | null) {
  try {
    if (d) sessionStorage.setItem(DRAFT_KEY, JSON.stringify(d));
    else sessionStorage.removeItem(DRAFT_KEY);
  } catch {
    /* storage unavailable — the draft is a convenience only */
  }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SQUARE = 'rounded-md!';

/* ------------------------------------------------------------------ */
/* Building blocks                                                     */
/* ------------------------------------------------------------------ */
function Section({ n, title, desc, action, children }: { n: number; title: string; desc?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-md border border-line bg-white p-5 sm:p-7">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
        <div className="flex items-start gap-3.5">
          <span className="display grid h-9 w-9 shrink-0 place-items-center rounded-sm bg-ink text-[20px] leading-none text-paper">{n}</span>
          <div className="min-w-0">
            <h2 className="display text-[26px] leading-none tracking-normal text-ink">{title}</h2>
            {desc && <p className="mt-1.5 text-[13px] leading-snug text-muted">{desc}</p>}
          </div>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function Choice({ on, onClick, title, desc, aside, icon }: { on: boolean; onClick: () => void; title: ReactNode; desc?: ReactNode; aside?: ReactNode; icon?: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={cn('flex w-full items-start gap-3 rounded-md border p-4 text-left transition-[border,box-shadow]', on ? 'border-ink shadow-[inset_0_0_0_1px_var(--color-ink)]' : 'border-line hover:border-ink/40')}
    >
      <span className={cn('mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-sm border transition-colors', on ? 'border-ink bg-ink text-paper' : 'border-ink/25 bg-white')}>
        <Check className={cn('h-3.5 w-3.5 transition-transform', on ? 'scale-100' : 'scale-0')} strokeWidth={3} />
      </span>
      {icon && <span className="mt-0.5 shrink-0 text-ink-soft">{icon}</span>}
      <span className="min-w-0 flex-1">
        <span className="block text-[14.5px] font-bold leading-tight text-ink">{title}</span>
        {desc && <span className="mt-1 block text-[12.5px] leading-snug text-muted">{desc}</span>}
      </span>
      {aside && <span className="shrink-0 text-[14px] font-bold tabular-nums text-ink">{aside}</span>}
    </button>
  );
}

function CardBrands() {
  return (
    <div className="flex items-center gap-1.5" aria-hidden>
      <span className="grid h-7 place-items-center rounded-sm bg-white px-2 text-[12px] font-black italic tracking-tight text-[#1a1f71] ring-1 ring-line">VISA</span>
      <span className="flex h-7 items-center rounded-sm bg-white px-2 ring-1 ring-line">
        <span className="h-4 w-4 rounded-full bg-[#eb001b]" />
        <span className="-ml-1.5 h-4 w-4 rounded-full bg-[#f79e1b]/90" />
      </span>
    </div>
  );
}

const reveal = {
  initial: { height: 0, opacity: 0 },
  animate: { height: 'auto', opacity: 1 },
  exit: { height: 0, opacity: 0 },
  transition: { duration: 0.32, ease: [0.16, 1, 0.3, 1] as const },
};

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */
export default function Checkout() {
  const t = useDict(T);
  const l = useL();
  const lang = useLang();
  const items = useItemsLabel();
  const navigate = useNavigate();
  const settings = useSettings();
  const cart = useUi((s) => s.cart);
  const codes = useUi((s) => s.codes);
  const clearCart = useUi((s) => s.clearCart);
  const placeOrder = useDb((s) => s.placeOrder);
  usePageTitle(t('pageTitle'));

  const zones = settings.shippingZones;
  const methods = useMemo(() => {
    const m = (['cod', 'card', 'bank'] as const).filter((k) => settings.payments[k]);
    return m.length ? m : (['cod'] as PaymentMethod[]);
  }, [settings.payments]);
  const pickupOn = !!settings.pickupAddress?.trim();
  const companyMode = settings.checkout?.companyField ?? 'hidden';

  const [draft] = useState(loadDraft);
  const [form, setForm] = useState<FormState>(() => ({ ...EMPTY, zone: zones[0]?.id ?? '', ...draft.form }));
  const [delivery, setDelivery] = useState<DeliveryMethod>('delivery');
  const [payment, setPayment] = useState<PaymentMethod>(() => (draft.payment && methods.includes(draft.payment) ? draft.payment : methods[0]));
  const [terms, setTerms] = useState(false);
  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [phase, setPhase] = useState<'idle' | 'processing' | 'approved'>('idle');
  const [summaryOpen, setSummaryOpen] = useState(false);
  const placed = useRef(false);
  const timers = useRef<number[]>([]);

  const zone = zones.find((z) => z.id === form.zone) ?? zones[0];
  const effDelivery: DeliveryMethod = pickupOn ? delivery : 'delivery';
  // the fee is per country: before a city is picked, price the zone with its first city
  const priceCity = form.city || zone?.cities[0];
  const totals = useCart({ delivery: effDelivery, city: priceCity });
  const view = useTotalsView(totals, { showEstimateHint: true });
  const prefix = zonePrefix(zone);

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);
  useEffect(() => {
    if (!placed.current) saveDraft({ form, payment });
  }, [form, payment]);
  useEffect(() => {
    if (!methods.includes(payment)) setPayment(methods[0]);
  }, [methods, payment]);

  const errors = useMemo(() => {
    const e: Partial<Record<FieldKey, string>> = {};
    if (!form.city) e.city = t('err_city');
    if (!form.firstName.trim()) e.firstName = t('err_required');
    if (!form.lastName.trim()) e.lastName = t('err_required');
    if (!form.phone.trim()) e.phone = t('err_required');
    else if (form.phone.replace(/\D/g, '').length < 8) e.phone = t('err_phone');
    if (form.email.trim() && !EMAIL_RE.test(form.email.trim())) e.email = t('err_email');
    if (effDelivery === 'delivery' && !form.address.trim()) e.address = t('err_required');
    if (companyMode === 'required' && !form.company.trim()) e.company = t('err_required');
    if (!terms) e.terms = t('err_terms');
    return e;
  }, [form, terms, effDelivery, companyMode, t]);

  const err = (k: FieldKey) => (submitted || touched[k] ? errors[k] : undefined);
  const touch = (k: FieldKey) => () => setTouched((s) => (s[k] ? s : { ...s, [k]: true }));
  const set = (k: keyof FormState) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const contactDone = (['city', 'firstName', 'lastName', 'phone', 'email', 'address'] as FieldKey[]).every((k) => !errors[k]);
  const step = phase === 'approved' ? 3 : contactDone ? 2 : 1;

  const pickZone = (id: string) =>
    setForm((f) => {
      const z = zones.find((x) => x.id === id);
      const keepCity = z?.cities.includes(f.city);
      // swap the phone prefix when the shopper hasn't typed more than a prefix yet
      const bare = !f.phone.replace(/^\+\d{3}\s?/, '').trim();
      return { ...f, zone: id, city: keepCity ? f.city : '', phone: bare ? (zonePrefix(z) ? `${zonePrefix(z)} ` : '') : f.phone };
    });

  const fillDemo = () => {
    const d = DEMO[zone?.id ?? ''] ?? DEMO['z-ks'];
    setForm((f) => ({ ...f, ...d, city: zone?.cities.includes(d.city) ? d.city : (zone?.cities[0] ?? '') }));
    setTouched({});
  };

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  const finish = () => {
    const ig = form.instagram.trim().replace(/^@/, '');
    const customer: Customer & { instagram?: string; country?: string } = {
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      city: form.city,
      address: form.address.trim(),
      ...(form.company.trim() ? { company: form.company.trim(), ...(form.pib.trim() ? { pib: form.pib.replace(/\s/g, '') } : {}) } : {}),
      // The CMS shows the note — the Instagram handle goes there too until the order form has its own field
      ...(ig || form.note.trim() ? { note: [ig && `Instagram: @${ig}`, form.note.trim()].filter(Boolean).join(' · ') } : {}),
      ...(ig ? { instagram: ig } : {}),
      ...(zone ? { country: zone.name } : {}),
    };
    const order = placeOrder({ customer, items: cart, delivery: effDelivery, payment, codes, lang });
    placed.current = true;
    saveDraft(null);
    clearCart();
    navigate('/narudzba/' + order.id);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setSubmitted(true);
    const first = FIELD_ORDER.find((k) => errors[k]);
    if (first) {
      const el = document.getElementById('f-' + first);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      later(() => el?.focus({ preventScroll: true }), 450);
      toast.error(t('fixErrors'));
      return;
    }
    setBusy(true);
    if (payment === 'card') {
      setPhase('processing');
      later(() => setPhase('approved'), 1800);
      later(finish, 2900);
    } else later(finish, 750);
  };

  if (!totals.lines.length) {
    return placed.current ? <div className="min-h-[60vh]" /> : <Navigate to="/korpa" replace />;
  }

  const fee = (v: number) => money(v, lang, { decimals: v % 1 !== 0 });
  const payIcon = { cod: Banknote, bank: Landmark, card: CreditCard } as const;
  const payDesc = { cod: t('codDesc'), bank: t('bankDesc'), card: t('cardDesc') } as const;
  const payTitle = { cod: { me: 'Pouzećem', sq: 'Para në dorë', en: 'Cash on delivery' }, bank: { me: 'Uplata na račun', sq: 'Transfer bankar', en: 'Bank transfer' }, card: { me: 'Kartica', sq: 'Kartelë', en: 'Card' } } as const;
  const submitLabel = payment === 'card' ? t('payNow', { amount: money(totals.total, lang) }) : t('placeOrder');
  const dmMessage = () =>
    buildDmMessage(
      {
        kind: 'order',
        items: dmItemsFromTotals(totals, lang),
        shipping: totals.shipping,
        total: totals.total,
        payment: l(payTitle[payment]),
        name: [form.firstName, form.lastName].map((s) => s.trim()).filter(Boolean).join(' '),
        city: [form.city, form.address.trim()].filter(Boolean).join(', '),
        phone: form.phone.replace(/^\+\d{3}\s*$/, ''),
        instagram: form.instagram,
        note: form.note,
      },
      lang,
    );

  const summaryLines = (
    <div className="divide-y divide-line">
      {totals.lines.map((line) => (
        <CompactLine key={line.item.key} line={line} />
      ))}
    </div>
  );
  const submitButton = (cls?: string, formId?: string) => (
    <button
      type="submit"
      form={formId}
      disabled={busy}
      className={cn('inline-flex h-14 w-full items-center justify-center gap-2.5 rounded-md bg-ink text-[14.5px] font-bold uppercase tracking-[0.06em] text-paper transition-colors hover:bg-ink-soft disabled:opacity-60', cls)}
    >
      {busy ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-paper/30 border-t-paper" /> : null}
      {submitLabel}
      {!busy && <ArrowRight className="h-4 w-4" />}
    </button>
  );

  return (
    <div className="pb-8">
      {/* Checkout bar */}
      <div className="border-b border-line">
        <div className="container-x flex h-[56px] items-center justify-between gap-4">
          <Link to="/korpa" className="group hidden items-center gap-2 text-[13px] font-semibold text-ink-soft hover:text-ink md:inline-flex">
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
            {t('backToCart')}
          </Link>
          <CheckoutSteps current={step} className="mx-auto md:mx-0" />
          <span className="hidden items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.12em] text-ink md:inline-flex">
            <Lock className="h-3.5 w-3.5" />
            {t('secure')}
          </span>
        </div>
      </div>

      <div className="container-x pt-7 sm:pt-10">
        <div className="max-w-2xl">
          <h1 className="display text-[64px] text-ink sm:text-[96px]">{t('title')}</h1>
          <p className="mt-2 text-[15px] leading-relaxed text-muted">{t('subtitle')}</p>
        </div>

        {/* Mobile summary toggle */}
        <div className="mt-6 overflow-hidden rounded-md border border-line bg-white lg:hidden">
          <button type="button" onClick={() => setSummaryOpen((o) => !o)} className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left" aria-expanded={summaryOpen}>
            <span className="flex min-w-0 items-center gap-2.5 text-[13.5px] font-semibold text-ink">
              <ShoppingBag className="h-4 w-4 shrink-0" />
              <span className="truncate">{summaryOpen ? t('hideSummary') : t('showSummary')}</span>
              <ChevronDown className={cn('h-4 w-4 shrink-0 text-muted transition-transform duration-300', summaryOpen && 'rotate-180')} />
            </span>
            <span className="shrink-0 text-[15px] font-bold tabular-nums text-ink">{money(totals.total, lang)}</span>
          </button>
          <AnimatePresence initial={false}>
            {summaryOpen && (
              <motion.div {...reveal} className="overflow-hidden">
                <div className="border-t border-line px-4">{summaryLines}</div>
                <div className="border-t border-line bg-paper/60 px-4 py-4">
                  <CouponBox totals={totals} collapsible />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="mt-6 grid items-start gap-8 sm:mt-10 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-10 xl:grid-cols-[minmax(0,1fr)_430px] xl:gap-14">
          <form id="checkout-form" noValidate onSubmit={onSubmit} className="min-w-0">
            <fieldset disabled={busy} className="space-y-4">
              {/* 1 — Country & city */}
              <Section
                n={1}
                title={t('s1')}
                desc={t('s1d')}
                action={
                  <button type="button" onClick={fillDemo} className="inline-flex items-center gap-1.5 rounded-md border border-dashed border-ink/25 px-3 py-1.5 text-[12px] font-semibold text-muted transition-colors hover:border-ink/50 hover:text-ink">
                    <Sparkles className="h-3.5 w-3.5" />
                    {t('demoFill')}
                  </button>
                }
              >
                <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink-soft">{t('country')}</div>
                <div className="mt-2 grid gap-2 sm:grid-cols-3">
                  {zones.map((z) => {
                    const on = z.id === zone?.id;
                    return (
                      <button
                        key={z.id}
                        type="button"
                        onClick={() => pickZone(z.id)}
                        aria-pressed={on}
                        className={cn('flex flex-col rounded-md border px-4 py-3 text-left transition-[border,background,color]', on ? 'border-ink bg-ink text-paper' : 'border-line bg-white text-ink hover:border-ink/40')}
                      >
                        <span className="flex items-center justify-between gap-2">
                          <span className="text-[14.5px] font-bold">{zoneLabel(z, lang)}</span>
                          <span className={cn('text-[11px] font-bold tabular-nums', on ? 'text-paper/60' : 'text-muted')}>{zonePrefix(z)}</span>
                        </span>
                        <span className={cn('mt-1 text-[12px] tabular-nums', on ? 'text-paper/70' : 'text-muted')}>
                          {totals.freeShippingReason ? t('free') : fee(z.fee)}
                          {z.days && ` · ${t('days', { days: z.days })}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {settings.freeShippingThreshold > 0 && <p className="mt-2 text-[12px] font-semibold text-brand-600">{t('freeOver', { amount: fee(settings.freeShippingThreshold) })}</p>}

                <div className="mt-5 grid gap-x-4 gap-y-5 sm:grid-cols-2">
                  <Select id="f-city" label={t('city')} required autoComplete="address-level2" value={form.city} onChange={set('city')} onBlur={touch('city')} error={err('city')} className={SQUARE}>
                    <option value="">{t('chooseCity')}</option>
                    {(zone?.cities ?? []).map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </Select>
                  <Input id="f-address" label={t('address')} required autoComplete="street-address" placeholder={t('addressPh')} value={form.address} onChange={set('address')} onBlur={touch('address')} error={err('address')} className={SQUARE} />
                </div>

                {pickupOn && (
                  <div className="mt-5 grid gap-2 sm:grid-cols-2">
                    <Choice on={delivery === 'delivery'} onClick={() => setDelivery('delivery')} icon={<Truck className="h-[18px] w-[18px]" />} title={t('delivery')} desc={zone ? `${zoneLabel(zone, lang)} · ${t('days', { days: zone.days })}` : undefined} />
                    <Choice on={delivery === 'pickup'} onClick={() => setDelivery('pickup')} icon={<Store className="h-[18px] w-[18px]" />} title={t('pickup')} desc={settings.pickupAddress} aside={<span className="text-brand-600">{t('free')}</span>} />
                  </div>
                )}
              </Section>

              {/* 2 — Contact */}
              <Section n={2} title={t('s2')} desc={t('s2d')}>
                <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
                  <Input id="f-firstName" label={t('firstName')} required autoComplete="given-name" value={form.firstName} onChange={set('firstName')} onBlur={touch('firstName')} error={err('firstName')} className={SQUARE} />
                  <Input id="f-lastName" label={t('lastName')} required autoComplete="family-name" value={form.lastName} onChange={set('lastName')} onBlur={touch('lastName')} error={err('lastName')} className={SQUARE} />
                  <Input
                    id="f-phone"
                    type="tel"
                    inputMode="tel"
                    label={t('phone')}
                    required
                    autoComplete="tel"
                    placeholder={zonePhoneHint(zone) || '+383 4x xxx xxx'}
                    hint={prefix ? t('phoneHint', { prefix }) : undefined}
                    value={form.phone}
                    onFocus={() => !form.phone && prefix && setForm((f) => ({ ...f, phone: `${prefix} ` }))}
                    onChange={set('phone')}
                    onBlur={touch('phone')}
                    error={err('phone')}
                    className={SQUARE}
                  />
                  <Input
                    id="f-instagram"
                    label={
                      <>
                        {t('instagram')} <span className="font-medium text-muted">({t('optional')})</span>
                      </>
                    }
                    autoComplete="off"
                    leading={<span className="text-[15px] font-semibold">@</span>}
                    hint={t('instagramHint')}
                    value={form.instagram}
                    onChange={(e) => setForm((f) => ({ ...f, instagram: e.target.value.replace(/^@/, '').replace(/\s/g, '') }))}
                    className={SQUARE}
                  />
                  <Input
                    id="f-email"
                    type="email"
                    inputMode="email"
                    label={
                      <>
                        {t('email')} <span className="font-medium text-muted">({t('optional')})</span>
                      </>
                    }
                    autoComplete="email"
                    hint={t('emailHint')}
                    value={form.email}
                    onChange={set('email')}
                    onBlur={touch('email')}
                    error={err('email')}
                    className={SQUARE}
                  />
                  {companyMode !== 'hidden' && (
                    <Input
                      id="f-company"
                      label={
                        <>
                          {t('company')}
                          {companyMode === 'optional' && <span className="ml-1 font-medium text-muted">({t('optional')})</span>}
                        </>
                      }
                      required={companyMode === 'required'}
                      autoComplete="organization"
                      value={form.company}
                      onChange={set('company')}
                      onBlur={touch('company')}
                      error={err('company')}
                      className={SQUARE}
                    />
                  )}
                  {companyMode !== 'hidden' && <Input id="f-pib" label={t('pib')} inputMode="numeric" value={form.pib} onChange={set('pib')} className={SQUARE} />}
                </div>
                <Textarea
                  wrapClassName="mt-5"
                  rows={2}
                  label={
                    <>
                      {t('note')} <span className="font-medium text-muted">({t('optional')})</span>
                    </>
                  }
                  placeholder={t('notePh')}
                  value={form.note}
                  onChange={set('note')}
                  className={SQUARE}
                />
              </Section>

              {/* 3 — Payment */}
              <Section n={3} title={t('s3')} desc={t('s3d')}>
                <div className="grid gap-2">
                  {methods.map((m) => {
                    const Icon = payIcon[m];
                    return <Choice key={m} on={payment === m} onClick={() => setPayment(m)} icon={<Icon className="h-[18px] w-[18px]" />} title={l(payTitle[m])} desc={payDesc[m]} aside={m === 'card' ? <CardBrands /> : undefined} />;
                  })}
                </div>
                <AnimatePresence initial={false}>
                  {payment === 'card' && (
                    <motion.div {...reveal} className="overflow-hidden">
                      <p className="mt-3 flex items-start gap-2.5 rounded-md bg-paper px-4 py-3 text-[12.5px] leading-snug text-ink-soft">
                        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-sage" /> {t('cardPanel')}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Section>

              {/* Confirm */}
              <section className="rounded-md border border-line bg-white p-5 sm:p-7">
                <div className="lg:hidden">
                  <TotalsRows v={view} big />
                  <div className="my-5 h-px bg-line" />
                </div>
                <div id="f-terms" tabIndex={-1} className={cn('rounded-md p-4 outline-none ring-1 ring-inset transition-colors', err('terms') ? 'bg-brand-50 ring-brand-300' : 'bg-paper ring-line')}>
                  <Checkbox
                    checked={terms}
                    onChange={(v) => {
                      setTerms(v);
                      setTouched((s) => ({ ...s, terms: true }));
                    }}
                    label={
                      <>
                        {t('termsPre')}
                        <Link to="/stranica/uslovi-kupovine" target="_blank" className="font-semibold text-ink underline decoration-ink/30 underline-offset-[3px] hover:decoration-ink">
                          {t('termsLink')}
                        </Link>
                      </>
                    }
                  />
                  {err('terms') && <p className="mt-2 pl-8 text-xs font-semibold text-brand-600">{err('terms')}</p>}
                </div>
                {submitButton('mt-5')}
                <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[12px] text-muted">
                  <Lock className="h-3.5 w-3.5 shrink-0" />
                  {payment === 'card' ? t('afterCard') : t('afterNote')}
                </p>

                <div className="mt-6 flex flex-col gap-3 rounded-md bg-ink p-4 text-paper sm:flex-row sm:items-center">
                  <div className="min-w-0 flex-1">
                    <p className="display text-[22px] leading-none tracking-normal">{t('dmTitle')}</p>
                    <p className="mt-1.5 text-[12.5px] leading-snug text-paper/60">{t('dmText')}</p>
                  </div>
                  <DmButtons tone="dark" variant="outline" size="sm" message={dmMessage} label={t('orderDm')} className="sm:w-[210px]" />
                </div>
              </section>
            </fieldset>
          </form>

          {/* Sticky summary (desktop) */}
          <aside className="hidden lg:sticky lg:top-[96px] lg:block">
            <div className="overflow-hidden rounded-md border border-line bg-white">
              <div className="flex items-center justify-between gap-4 border-b border-line px-6 py-4">
                <h2 className="text-[12px] font-bold uppercase tracking-[0.16em] text-ink">
                  {t('yourOrder')} <span className="font-medium normal-case tracking-normal text-muted">· {items(totals.count)}</span>
                </h2>
                <Link to="/korpa" className="text-[13px] font-semibold text-ink underline decoration-ink/25 underline-offset-[3px] hover:decoration-ink">
                  {t('edit')}
                </Link>
              </div>
              <div className="no-scrollbar max-h-[280px] overflow-y-auto px-6">{summaryLines}</div>
              <div className="border-t border-line bg-paper/60 px-6 py-5">
                <CouponBox totals={totals} collapsible />
                <div className="my-5 h-px bg-line" />
                <TotalsRows v={view} big />
                {submitButton('mt-5', 'checkout-form')}
              </div>
            </div>
            <TrustNotes compact className="mt-5 px-2" />
          </aside>
        </div>
      </div>

      <PaymentSim phase={phase} amount={totals.total} merchant={settings.legalName} />
    </div>
  );
}

