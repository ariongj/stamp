import { useState, type FormEvent } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { InstagramIcon } from '@/components/brand/Social';
import { Input, Select, Textarea } from '@/components/ui/Field';
import { defineDict, useDict, useL, useLang } from '@/i18n';
import { useDb } from '@/store/db';
import { useCategories, useSettings } from '@/store/hooks';
import type { InquiryType } from '@/lib/types';
import { cn } from '@/lib/utils';
import { buildDmMessage, openInstagramDm, useDm } from '@/site/components/dm';

const T = defineDict({
  me: {
    name: 'Ime',
    phone: 'Telefon ili @Instagram',
    email: 'E-mail',
    city: 'Grad',
    chooseCity: 'Izaberi grad',
    topic: 'Za šta pitaš?',
    other: 'Nešto drugo',
    message: 'Poruka',
    messagePh: 'Npr. tražim Archive 94 dres u M, da li stiže nova tura?',
    optional: 'opciono',
    required: 'Obavezno',
    invalid: 'Upiši broj ili Instagram',
    privacy: 'Podatke koristimo samo da ti odgovorimo.',
    submit: 'Pošalji',
    orDm: 'ili piši direktno u DM',
    successTitle: 'Hvala, {name}!',
    successText: 'Poruka je stigla. Javljamo ti se na {phone}.',
    again: 'Nova poruka',
  },
  sq: {
    name: 'Emri',
    phone: 'Telefoni ose @Instagram',
    email: 'E-mail',
    city: 'Qyteti',
    chooseCity: 'Zgjidh qytetin',
    topic: 'Për çka pyet?',
    other: 'Diçka tjetër',
    message: 'Mesazhi',
    messagePh: 'P.sh. po kërkoj fanellën e Barçës në M, a vjen turë e re?',
    optional: 'opsionale',
    required: 'E detyrueshme',
    invalid: 'Shkruaj numrin ose Instagramin',
    privacy: 'Të dhënat i përdorim vetëm për të të kthyer përgjigje.',
    submit: 'Dërgo',
    orDm: 'ose na shkruaj direkt në DM',
    successTitle: 'Faleminderit, {name}!',
    successText: 'Mesazhi arriti. Të shkruajmë në {phone}.',
    again: 'Mesazh i ri',
  },
  en: {
    name: 'Name',
    phone: 'Phone or @Instagram',
    email: 'E-mail',
    city: 'City',
    chooseCity: 'Choose a city',
    topic: 'What’s it about?',
    other: 'Something else',
    message: 'Message',
    messagePh: 'E.g. looking for the Archive 94 jersey in M — is a new batch coming?',
    optional: 'optional',
    required: 'Required',
    invalid: 'Enter a number or your Instagram',
    privacy: 'We only use your details to reply to you.',
    submit: 'Send',
    orDm: 'or DM us directly',
    successTitle: 'Thanks, {name}!',
    successText: 'Message received. We’ll get back to you at {phone}.',
    again: 'New message',
  },
});

const SQUARE = 'rounded-md!';

/**
 * Contact / "ask about a piece" form — submissions land in the CMS contacts inbox instantly.
 * (The name is historical; `type` only sets the inquiry type: contact or quote. `tags` label the inquiry.)
 */
export function MeasureForm({
  type = 'quote',
  productId,
  defaultService,
  defaultMessage,
  tags,
  className,
  onDone,
}: {
  type?: InquiryType;
  productId?: string;
  defaultService?: string;
  defaultMessage?: string;
  tags?: string[];
  className?: string;
  onDone?: () => void;
}) {
  const t = useDict(T);
  const l = useL();
  const lang = useLang();
  const cats = useCategories();
  const settings = useSettings();
  const dm = useDm();
  const addInquiry = useDb((s) => s.addInquiry);
  const [form, setForm] = useState({ name: '', phone: '', email: '', city: '', service: defaultService ?? '', message: defaultMessage ?? '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState<{ name: string; phone: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const err: Record<string, string> = {};
    if (!form.name.trim()) err.name = t('required');
    if (!form.phone.trim()) err.phone = t('required');
    else if (form.phone.replace(/[^\w]/g, '').length < 3) err.phone = t('invalid');
    if (type === 'contact' && !form.message.trim()) err.message = t('required');
    setErrors(err);
    if (Object.keys(err).length) return;
    setBusy(true);
    await new Promise((r) => setTimeout(r, 600));
    addInquiry({
      type: type === 'measurement' ? 'quote' : type,
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim() || undefined,
      city: form.city || undefined,
      service: form.service || undefined,
      productId,
      message: form.message.trim() || '—',
      ...(tags?.length ? { tags } : {}),
    });
    setBusy(false);
    setSent({ name: form.name.trim().split(' ')[0], phone: form.phone.trim() });
    onDone?.();
  };

  if (sent) {
    return (
      <div className={cn('flex flex-col items-center justify-center rounded-md border border-line bg-white p-8 text-center sm:p-10', className)}>
        <span className="grid h-14 w-14 animate-pop place-items-center rounded-md bg-ink text-paper">
          <CheckCircle2 className="h-7 w-7" />
        </span>
        <h3 className="display mt-5 text-[40px] text-ink">{t('successTitle', { name: sent.name })}</h3>
        <p className="mt-2 max-w-sm text-muted">{t('successText', { phone: sent.phone })}</p>
        <button
          type="button"
          className="mt-6 inline-flex h-11 items-center rounded-md border border-ink/80 px-5 text-[13px] font-bold uppercase tracking-[0.06em] text-ink hover:bg-ink hover:text-paper"
          onClick={() => {
            setSent(null);
            setForm({ name: '', phone: '', email: '', city: '', service: defaultService ?? '', message: '' });
          }}
        >
          {t('again')}
        </button>
      </div>
    );
  }

  const opt = (label: string) => (
    <>
      {label} <span className="font-medium text-muted">({t('optional')})</span>
    </>
  );

  return (
    <form onSubmit={submit} noValidate className={cn('rounded-md border border-line bg-white p-6 sm:p-8', className)}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label={t('name')} required value={form.name} onChange={set('name')} error={errors.name} autoComplete="name" className={SQUARE} />
        <Input label={t('phone')} required value={form.phone} onChange={set('phone')} error={errors.phone} placeholder="+383 4x xxx xxx" autoComplete="tel" className={SQUARE} />
        <Select label={opt(t('city'))} value={form.city} onChange={set('city')} className={SQUARE}>
          <option value="">{t('chooseCity')}</option>
          {settings.shippingZones.map((z) => (
            <optgroup key={z.id} label={z.name}>
              {z.cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </optgroup>
          ))}
        </Select>
        <Input label={opt(t('email'))} type="email" value={form.email} onChange={set('email')} autoComplete="email" className={SQUARE} />
        {!productId && (
          <div className="sm:col-span-2">
            <span className="mb-1.5 block text-[13px] font-semibold text-ink-soft">{t('topic')}</span>
            <div className="flex flex-wrap gap-1.5">
              {[...cats.map((c) => l(c.name)), t('other')].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, service: f.service === s ? '' : s }))}
                  aria-pressed={form.service === s}
                  className={cn('rounded-sm border px-3 py-2 text-[12.5px] font-semibold transition-colors', form.service === s ? 'border-ink bg-ink text-paper' : 'border-line bg-white text-ink-soft hover:border-ink/40')}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        <Textarea label={type === 'contact' ? t('message') : opt(t('message'))} rows={3} value={form.message} onChange={set('message')} placeholder={t('messagePh')} error={errors.message} wrapClassName="sm:col-span-2" className={SQUARE} />
      </div>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-xs text-muted sm:max-w-[55%]">
          <p>{t('privacy')}</p>
          {dm.instagram && (
            <button
              type="button"
              onClick={() => openInstagramDm(buildDmMessage({ kind: 'ask', topic: 'general', note: form.message }, lang), { settings })}
              className="mt-1.5 inline-flex items-center gap-1.5 font-semibold text-ink underline decoration-ink/25 underline-offset-[3px] hover:decoration-ink"
            >
              <InstagramIcon className="h-3.5 w-3.5" /> {t('orDm')}
            </button>
          )}
        </div>
        <button type="submit" disabled={busy} className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-md bg-ink px-6 text-[13.5px] font-bold uppercase tracking-[0.06em] text-paper transition-colors hover:bg-ink-soft disabled:opacity-60">
          {busy ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-paper/30 border-t-paper" /> : <Send className="h-4 w-4" />}
          {t('submit')}
        </button>
      </div>
    </form>
  );
}
