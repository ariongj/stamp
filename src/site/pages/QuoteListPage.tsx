import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { toast } from 'sonner';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, CheckCircle2, ClipboardList, RotateCcw, Send, ShieldCheck, Trash2 } from 'lucide-react';
import { Accent, Img } from '@/components/ui/misc';
import { InstagramIcon } from '@/components/brand/Social';
import { Breadcrumbs } from '@/site/components/SectionHeading';
import { ProductGrid } from '@/site/components/utility/ProductGrid';
import { needsQuote, quoteRef } from '@/site/components/quote';
import { DmButtons, instagramHandle } from '@/site/components/dm';
import { QL } from '@/site/components/quotelist/dict';
import { QuoteLine } from '@/site/components/quotelist/QuoteLine';
import { inquiryLines, listMessage, listSummary, missingSize, summaryText, useQuoteLines, type QuoteLineView } from '@/site/components/quotelist/shared';
import { usePageTitle } from '@/site/layout/SiteLayout';
import { useDict, useL, useLang } from '@/i18n';
import { useUi } from '@/store/ui';
import { useDb } from '@/store/db';
import { useActiveProducts, useSettings } from '@/store/hooks';
import { allCities, optionsLabel } from '@/lib/pricing';
import { num } from '@/lib/format';
import type { Product } from '@/lib/types';
import { cn } from '@/lib/utils';
import { lineImage } from '@/lib/images';

interface Sent {
  ref: string;
  name: string;
  phone: string;
  lines: QuoteLineView[];
  city: string;
}

const EMPTY_FORM = { name: '', phone: '', instagram: '', city: '', message: '' };
type Form = typeof EMPTY_FORM;

/** /lista-ofertes — "Lista DM": pieces with size + qty (+ print), sent as ONE DM or one request to the CMS inbox. */
export default function QuoteListPage() {
  const tq = useDict(QL);
  const lang = useLang();
  const lines = useQuoteLines();
  const [sent, setSent] = useState<Sent | null>(null);
  const [form, setForm] = useState<Form>(EMPTY_FORM);
  usePageTitle(tq('listTitle'));

  const clearAll = () => {
    const prev = useUi.getState().quoteList;
    useUi.getState().clearQuote();
    toast(tq('cleared'), { action: { label: tq('undo'), onClick: () => useUi.setState({ quoteList: prev }) } });
  };

  const empty = lines.length === 0;

  return (
    <>
      <section className="border-b border-line">
        <div className="container-x pb-8 pt-6 sm:pb-12 sm:pt-8">
          <Breadcrumbs items={[{ label: tq('listTitle') }]} />
          <div className="mt-8 flex flex-col gap-6 sm:mt-10 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <div className="mb-3 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-brand-600">
                <InstagramIcon className="h-3.5 w-3.5" /> {tq('eyebrow')}
              </div>
              <h1 className="display flex flex-wrap items-end gap-x-4 gap-y-2 text-[64px] text-ink sm:text-[96px]">
                <Accent text={tq('title')} />
                {!empty && !sent && <span className="mb-[0.18em] rounded-sm bg-ink px-2.5 py-1 font-sans text-[13px] font-bold normal-case tracking-normal text-paper sm:text-[14px]">{listSummary(lines, lang)}</span>}
              </h1>
              <p className="mt-4 text-[15.5px] leading-relaxed text-muted">{tq('subtitle')}</p>
            </div>
            {!empty && !sent && (
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <button type="button" onClick={clearAll} className="inline-flex h-11 items-center gap-2 rounded-md px-3 text-[13.5px] font-semibold text-ink-soft transition-colors hover:bg-ink/5 hover:text-ink max-md:-ml-3">
                  <Trash2 className="h-4 w-4" /> {tq('clearAll')}
                </button>
                <Link to="/proizvodi" className="inline-flex h-11 items-center gap-2 rounded-md border border-ink/80 px-4 text-[13px] font-bold uppercase tracking-[0.06em] text-ink transition-colors hover:bg-ink hover:text-paper">
                  {tq('keepBrowsing')} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="container-x pb-8 pt-8 sm:pt-12">
        {sent ? (
          <Success sent={sent} onRestore={() => setSent(null)} />
        ) : empty ? (
          <Empty />
        ) : (
          <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10 xl:gap-14">
            <div className="min-w-0 lg:col-span-7">
              <ListCard lines={lines} />
              <p className="mt-4 flex items-start gap-3 text-[13px] leading-relaxed text-muted">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-ink" />
                {tq('honest')}
              </p>
              <HowItWorks className="mt-10 max-lg:hidden" />
            </div>
            <div className="min-w-0 space-y-4 lg:col-span-5">
              <DmPanel lines={lines} form={form} />
              <RequestForm lines={lines} form={form} setForm={setForm} onSent={setSent} />
            </div>
            <HowItWorks className="lg:hidden" />
          </div>
        )}
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
function ListCard({ lines }: { lines: QuoteLineView[] }) {
  const tq = useDict(QL);
  const lang = useLang();
  return (
    <section className="rounded-md border border-line bg-white">
      <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3.5 sm:px-6">
        <h2 className="text-[12px] font-bold uppercase tracking-[0.16em] text-ink">{tq('itemsTitle')}</h2>
        <span className="text-[13px] font-semibold tabular-nums text-muted">{listSummary(lines, lang)}</span>
      </header>
      <div className="divide-y divide-line px-4 sm:px-6">
        <AnimatePresence initial={false}>
          {lines.map((line) => (
            <motion.div key={line.item.key} layout exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">
              <QuoteLine line={line} size="page" />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <footer className="border-t border-line px-4 py-3.5 sm:px-6">
        <Link to="/proizvodi" className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-soft hover:text-ink">
          + {tq('keepBrowsing')}
        </Link>
      </footer>
    </section>
  );
}

function HowItWorks({ className }: { className?: string }) {
  const tq = useDict(QL);
  const steps = [tq('how1'), tq('how2'), tq('how3')];
  return (
    <section className={cn('lg:col-span-7', className)}>
      <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted">{tq('howTitle')}</h2>
      <ol className="mt-4 grid gap-px overflow-hidden rounded-md bg-line ring-1 ring-line sm:grid-cols-3">
        {steps.map((s, i) => (
          <li key={i} className="bg-white p-4">
            <span className="display block text-[40px] leading-none text-brand-600">0{i + 1}</span>
            <span className="mt-2 block text-[13.5px] font-semibold leading-snug text-ink">{s}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/** Primary path: the whole list as one Instagram DM (name / city / IG from the form are added when typed). */
function DmPanel({ lines, form }: { lines: QuoteLineView[]; form: Form }) {
  const tq = useDict(QL);
  const lang = useLang();
  const settings = useSettings();
  const handle = instagramHandle(settings);
  const guard = () => {
    if (!missingSize(lines).length) return true;
    toast.error(tq('missingSize'));
    return false;
  };
  return (
    <section className="rounded-md bg-ink p-5 text-paper sm:p-6">
      <h2 className="display text-[34px] leading-none tracking-normal">{tq('dmTitle')}</h2>
      {handle && <p className="mt-2 text-[13.5px] leading-snug text-paper/65">{tq('dmText', { handle })}</p>}
      <DmButtons
        tone="dark"
        size="lg"
        label={tq('sendDm')}
        guard={guard}
        message={() => listMessage(lines, lang, { name: form.name, city: form.city, instagram: form.instagram, note: form.message })}
        className="mt-5"
      />
    </section>
  );
}

function RequestForm({ lines, form, setForm, onSent }: { lines: QuoteLineView[]; form: Form; setForm: (f: (prev: Form) => Form) => void; onSent: (s: Sent) => void }) {
  const tq = useDict(QL);
  const settings = useSettings();
  const addInquiry = useDb((s) => s.addInquiry);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const set = (k: keyof Form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const cities = useMemo(() => allCities(settings), [settings]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const err: Record<string, string> = {};
    if (!form.name.trim()) err.name = tq('required');
    if (!form.phone.trim()) err.phone = tq('required');
    else if (form.phone.replace(/\D/g, '').length < 8) err.phone = tq('invalidPhone');
    setErrors(err);
    if (Object.keys(err).length) return;
    if (missingSize(lines).length) {
      toast.error(tq('missingSize'));
      return;
    }
    setBusy(true);
    await new Promise((r) => setTimeout(r, 600));
    // The shop reads the summary in Albanian; the structured lines drive the CMS table.
    const ig = form.instagram.trim().replace(/^@/, '');
    const inq = addInquiry({
      type: 'quote',
      name: form.name.trim(),
      phone: form.phone.trim(),
      city: form.city || undefined,
      message: [form.message.trim(), ig && `Instagram: @${ig}`, `${QL.sq.m_request}:\n${summaryText(lines, 'sq')}`].filter(Boolean).join('\n\n'),
      lines: inquiryLines(lines, 'sq'),
      source: 'quote',
      tags: ['lista-dm'],
    });
    const snapshot = lines.map((x) => ({ item: { ...x.item }, product: x.product }));
    useUi.getState().clearQuote();
    setBusy(false);
    onSent({ ref: quoteRef(inq.id), name: form.name.trim().split(' ')[0], phone: form.phone.trim(), lines: snapshot, city: form.city });
  };

  const input = (invalid?: boolean) =>
    cn('h-12 w-full rounded-md border bg-white px-3.5 text-[14.5px] text-ink outline-none transition placeholder:text-muted/70 focus:border-ink', invalid ? 'border-brand-600' : 'border-line');
  const label = (text: string, optional?: boolean) => (
    <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-ink-soft">
      {text}
      {optional && <span className="ml-1 font-medium normal-case tracking-normal text-muted">({tq('optional')})</span>}
    </span>
  );

  return (
    <form onSubmit={submit} noValidate className="rounded-md border border-line bg-white p-5 sm:p-6">
      <h2 className="display text-[28px] leading-none tracking-normal text-ink">{tq('formTitle')}</h2>
      <p className="mt-2 text-[13.5px] leading-snug text-muted">{tq('formText')}</p>
      <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
        <label className="block">
          {label(tq('f_name'))}
          <input value={form.name} onChange={set('name')} autoComplete="name" className={input(!!errors.name)} aria-invalid={!!errors.name || undefined} />
          {errors.name && <span className="mt-1 block text-[12px] font-semibold text-brand-600">{errors.name}</span>}
        </label>
        <label className="block">
          {label(tq('f_phone'))}
          <input type="tel" inputMode="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" placeholder="+383 4x xxx xxx" className={input(!!errors.phone)} aria-invalid={!!errors.phone || undefined} />
          {errors.phone && <span className="mt-1 block text-[12px] font-semibold text-brand-600">{errors.phone}</span>}
        </label>
        <label className="block">
          {label(tq('f_city'), true)}
          <select value={form.city} onChange={set('city')} className={cn(input(), 'appearance-none bg-[length:16px] bg-[right_12px_center] bg-no-repeat pr-9')} style={{ backgroundImage: CHEVRON }}>
            <option value="">{tq('f_chooseCity')}</option>
            {settings.shippingZones.map((z) => (
              <optgroup key={z.id} label={z.name}>
                {z.cities.filter((c) => cities.includes(c)).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
        <label className="block">
          {label(tq('f_ig'), true)}
          <span className="relative block">
            <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-[14.5px] font-semibold text-muted">@</span>
            <input value={form.instagram} onChange={(e) => setForm((f) => ({ ...f, instagram: e.target.value.replace(/^@/, '').replace(/\s/g, '') }))} autoComplete="off" className={cn(input(), 'pl-8')} />
          </span>
        </label>
        <label className="block sm:col-span-2">
          {label(tq('f_message'), true)}
          <textarea rows={3} value={form.message} onChange={set('message')} placeholder={tq('f_messagePh')} className="w-full rounded-md border border-line bg-white px-3.5 py-3 text-[14.5px] text-ink outline-none transition placeholder:text-muted/70 focus:border-ink" />
        </label>
      </div>
      <button type="submit" disabled={busy} className="mt-5 inline-flex h-13 w-full items-center justify-center gap-2.5 rounded-md border border-ink bg-white text-[14px] font-bold uppercase tracking-[0.06em] text-ink transition-colors hover:bg-ink hover:text-paper disabled:opacity-60">
        <Send className="h-4 w-4" /> {tq('submit')}
      </button>
      <ul className="mt-4 space-y-1.5 text-[12px] text-muted">
        <li className="flex items-center gap-2">
          <CheckCircle2 className="h-3.5 w-3.5 text-sage" /> {tq('free')}
        </li>
        <li className="flex items-start gap-2">
          <ShieldCheck className="mt-px h-3.5 w-3.5 shrink-0 text-sage" /> {tq('privacy')}
        </li>
      </ul>
    </form>
  );
}

const CHEVRON = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23676763' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`;

/* ------------------------------------------------------------------ */
function Success({ sent, onRestore }: { sent: Sent; onRestore: () => void }) {
  const tq = useDict(QL);
  const l = useL();
  const lang = useLang();
  const steps = [tq('next1'), tq('next2'), tq('next3')];
  const ref = useRef<HTMLDivElement>(null);

  // Bring the confirmation into view (the form may have been far down the page, especially on phones)
  useEffect(() => {
    const el = ref.current;
    if (el) window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - 96), behavior: 'smooth' });
  }, []);

  const restore = () => {
    const keys = new Set(sent.lines.map((x) => x.item.key));
    useUi.setState((s) => ({ quoteList: [...s.quoteList.filter((q) => !keys.has(q.key)), ...sent.lines.map((x) => x.item)] }));
    toast.success(tq('restored'));
    onRestore();
  };

  return (
    <div ref={ref} className="mx-auto max-w-5xl animate-fade-up">
      <div className="overflow-hidden rounded-md border border-line bg-white">
        <div className="bg-ink px-6 py-10 text-center text-paper sm:px-10 sm:py-12">
          <span className="mx-auto grid h-14 w-14 animate-pop place-items-center rounded-md bg-brand-600 text-white">
            <CheckCircle2 className="h-7 w-7" />
          </span>
          <h2 className="display mt-5 text-[48px] sm:text-[64px]">{tq('successTitle', { name: sent.name })}</h2>
          <p className="mx-auto mt-3 max-w-xl text-[15px] leading-relaxed text-paper/70">{tq('successText', { phone: sent.phone })}</p>
          <div className="mt-6 inline-flex flex-col items-center rounded-md border border-dashed border-paper/40 px-6 py-3">
            <span className="text-[10.5px] font-bold uppercase tracking-[0.22em] text-paper/55">{tq('ref')}</span>
            <span className="display mt-1 text-[32px] tracking-[0.04em] text-white">{sent.ref}</span>
            <span className="mt-0.5 text-[12px] text-paper/55">{tq('refHint')}</span>
          </div>
        </div>

        <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[1fr_1.15fr] lg:gap-10">
          <section>
            <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted">{tq('nextTitle')}</h3>
            <ol className="mt-4 space-y-4">
              {steps.map((s, i) => (
                <li key={i} className="flex items-start gap-3.5">
                  <span className="display w-8 shrink-0 text-[28px] leading-none text-brand-600">0{i + 1}</span>
                  <span className="pt-1 text-[14.5px] font-semibold leading-snug text-ink">{s}</span>
                </li>
              ))}
            </ol>
            <p className="mt-6 flex items-start gap-2.5 text-[12.5px] leading-relaxed text-muted">
              <ShieldCheck className="mt-px h-4 w-4 shrink-0 text-ink" />
              {tq('honest')}
            </p>
          </section>

          <section>
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted">{tq('sentCopy')}</h3>
              <span className="text-[12.5px] font-semibold tabular-nums text-ink-soft">{listSummary(sent.lines, lang)}</span>
            </div>
            <ul className="mt-3 divide-y divide-line rounded-md border border-line">
              {sent.lines.map(({ item, product: p }) => {
                const opts = optionsLabel(p, item.options, lang);
                return (
                  <li key={item.key} className="flex items-center gap-3 px-3.5 py-3">
                    <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-sm bg-sand">
                      <Img src={lineImage(p, item.options)} small alt="" className="absolute inset-0 h-full w-full object-cover" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13.5px] font-semibold text-ink">{l(p.name)}</span>
                      {(opts || item.note) && <span className="block truncate text-[12px] text-muted">{[opts, item.note && `${tq('note')}: ${item.note}`].filter(Boolean).join(' · ')}</span>}
                    </span>
                    <span className="shrink-0 text-[13.5px] font-bold tabular-nums text-ink">{tq('pcs', { n: num(item.qty, lang) })}</span>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>

        <div className="flex flex-col gap-2 border-t border-line p-5 sm:flex-row sm:flex-wrap sm:items-center sm:px-8">
          <Link to="/proizvodi" className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-ink px-5 text-[13.5px] font-bold uppercase tracking-[0.06em] text-paper hover:bg-ink-soft">
            {tq('backShop')} <ArrowRight className="h-4 w-4" />
          </Link>
          <DmButtons variant="outline" label={tq('dmCopy')} message={() => `${listMessage(sent.lines, lang, { name: sent.name, city: sent.city })}\nRef. ${sent.ref}`} className="sm:w-auto" />
          <button type="button" onClick={restore} className="inline-flex h-11 items-center justify-center gap-2 rounded-md px-3 text-[13.5px] font-semibold text-ink-soft hover:bg-ink/5 hover:text-ink sm:ml-auto">
            <RotateCcw className="h-4 w-4" /> {tq('restore')}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
function Empty() {
  const tq = useDict(QL);
  const products = useActiveProducts();
  // "Çmimi në DM" pieces first (New Drop on top), then anything else
  const suggestions = useMemo(() => {
    const dm = [...products.filter((p) => needsQuote(p) && p.stock > 0)].sort((a, b) => Number(b.badges.includes('new')) - Number(a.badges.includes('new')) || Number(b.featured) - Number(a.featured));
    return dm.slice(0, 4) as Product[];
  }, [products]);
  return (
    <>
      <div className="mx-auto flex max-w-xl animate-fade-up flex-col items-center py-6 text-center sm:py-10">
        <span className="grid h-16 w-16 place-items-center rounded-md bg-ink text-paper">
          <ClipboardList className="h-7 w-7" strokeWidth={1.6} />
        </span>
        <h2 className="display mt-6 text-[44px] text-ink sm:text-[60px]">
          <Accent text={tq('emptyHeading')} />
        </h2>
        <p className="mt-3 text-[15.5px] leading-relaxed text-muted">{tq('emptyText')}</p>
        <Link to="/proizvodi" className="mt-8 inline-flex h-13 items-center gap-2 rounded-md bg-ink px-7 text-[14px] font-bold uppercase tracking-[0.06em] text-paper hover:bg-ink-soft">
          {tq('emptyCta')} <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      {suggestions.length > 0 && (
        <section className="mt-16 border-t border-line pt-12 sm:mt-20 sm:pt-16">
          <h2 className="display mb-8 text-[40px] text-ink sm:text-[56px]">
            <Accent text={tq('popular')} />
          </h2>
          <ProductGrid products={suggestions} />
        </section>
      )}
    </>
  );
}
