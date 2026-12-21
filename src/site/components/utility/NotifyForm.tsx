import { useState } from 'react';
import { ArrowRight, BellRing, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';
import { defineDict, useDict } from '@/i18n';
import { useDb } from '@/store/db';
import { cn } from '@/lib/utils';
import { dropInquiry, parseContact } from './notify';

const T = defineDict({
  me: {
    title: 'Javi mi za drop',
    text: 'Ostavi ime i broj ili Instagram — javljamo ti se čim komadi izađu.',
    name: 'Ime',
    contact: 'Telefon ili @instagram',
    contactPh: '+383 44 123 456 ili @tvoj.nalog',
    size: 'Veličina (opciono)',
    anySize: 'Bilo koja',
    submit: 'Javi mi',
    required: 'Obavezno polje',
    invalid: 'Upiši broj telefona ili Instagram (@ime)',
    doneTitle: 'Na listi si, {name}!',
    doneText: 'Javljamo ti se na {contact} kad izađe sledeći drop.',
    again: 'Dodaj još nekog',
    privacy: 'Kontakt koristimo samo da ti javimo za drop.',
  },
  sq: {
    title: 'Më njofto për drop-in',
    text: 'Lër emrin dhe numrin ose Instagram-in — të shkruajmë sapo të dalin pjesët.',
    name: 'Emri',
    contact: 'Telefoni ose @instagram',
    contactPh: '+383 44 123 456 ose @llogaria.jote',
    size: 'Madhësia (opsionale)',
    anySize: 'Çfarëdo',
    submit: 'Më njofto',
    required: 'Fushë e detyrueshme',
    invalid: 'Shkruaj numrin e telefonit ose Instagram-in (@emri)',
    doneTitle: 'Je në listë, {name}!',
    doneText: 'Të shkruajmë në {contact} kur të dalë drop-i i radhës.',
    again: 'Shto dikë tjetër',
    privacy: 'Kontaktin e përdorim vetëm për të të njoftuar për drop-in.',
  },
  en: {
    title: 'Notify me about the drop',
    text: 'Leave your name and number or Instagram — we’ll message you as soon as the pieces land.',
    name: 'Name',
    contact: 'Phone or @instagram',
    contactPh: '+383 44 123 456 or @your.account',
    size: 'Size (optional)',
    anySize: 'Any',
    submit: 'Notify me',
    required: 'Required',
    invalid: 'Enter a phone number or your Instagram (@name)',
    doneTitle: 'You’re on the list, {name}!',
    doneText: 'We’ll message you on {contact} when the next drop lands.',
    again: 'Add someone else',
    privacy: 'We only use your contact to tell you about the drop.',
  },
});

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];

/** Drop sign-up (name + phone or Instagram handle + optional size) → an inquiry tagged "drop-njoftim" in CMS → Kontaktet. */
export function NotifyForm({ tone = 'light', where = 'drop', className }: { tone?: 'light' | 'dark'; where?: string; className?: string }) {
  const t = useDict(T);
  const addInquiry = useDb((s) => s.addInquiry);
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [size, setSize] = useState('');
  const [errors, setErrors] = useState<{ name?: string; contact?: string }>({});
  const [done, setDone] = useState<{ name: string; contact: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const dark = tone === 'dark';

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const c = parseContact(contact);
    const err = { name: name.trim() ? undefined : t('required'), contact: !contact.trim() ? t('required') : c ? undefined : t('invalid') };
    setErrors(err);
    if (err.name || err.contact || !c) return;
    setBusy(true);
    await new Promise((r) => setTimeout(r, 450));
    addInquiry(dropInquiry({ name, ...c, size, where }));
    setBusy(false);
    setDone({ name: name.trim().split(' ')[0], contact: c.instagram || c.phone });
  };

  const box = cn('p-6 sm:p-8', dark ? 'bg-white/[0.06] ring-1 ring-white/15' : 'bg-white ring-1 ring-line', className);

  if (done)
    return (
      <div className={cn(box, 'flex flex-col items-start')} role="status">
        <CheckCircle2 className="h-8 w-8 text-sage" />
        <h3 className={cn('display mt-4 text-[34px]', dark ? 'text-white' : 'text-ink')}>{t('doneTitle', { name: done.name })}</h3>
        <p className={cn('mt-2 text-[15px]', dark ? 'text-white/70' : 'text-muted')}>{t('doneText', { contact: done.contact })}</p>
        <button type="button" onClick={() => (setDone(null), setName(''), setContact(''), setSize(''))} className={cn('mt-5 text-[14px] font-semibold underline underline-offset-4', dark ? 'text-white' : 'text-ink')}>
          {t('again')}
        </button>
      </div>
    );

  const field = 'rounded-none! h-12 text-[15px]';
  return (
    <form onSubmit={submit} noValidate className={box}>
      <div className={cn('flex items-center gap-2.5', dark ? 'text-white' : 'text-ink')}>
        <BellRing className="h-5 w-5 text-brand-500" />
        <h3 className="display text-[30px]">{t('title')}</h3>
      </div>
      <p className={cn('mt-1.5 text-[14.5px]', dark ? 'text-white/65' : 'text-muted')}>{t('text')}</p>
      <div className={cn('mt-5 grid gap-3', dark && '[&_label]:text-white/80!')}>
        <Input label={t('name')} required value={name} onChange={(e) => setName(e.target.value)} error={errors.name} autoComplete="given-name" className={field} />
        <Input label={t('contact')} required value={contact} onChange={(e) => setContact(e.target.value)} error={errors.contact} placeholder={t('contactPh')} autoComplete="tel" className={field} />
        <div>
          <div className={cn('mb-1.5 text-[13px] font-semibold', dark ? 'text-white/80' : 'text-ink-soft')}>{t('size')}</div>
          <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={t('size')}>
            {['', ...SIZES].map((z) => {
              const on = size === z;
              return (
                <button
                  key={z || 'any'}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setSize(z)}
                  className={cn(
                    'grid h-10 min-w-11 place-items-center border px-2.5 text-[13px] font-bold transition-colors',
                    on ? (dark ? 'border-white bg-white text-ink' : 'border-ink bg-ink text-paper') : dark ? 'border-white/25 text-white hover:border-white' : 'border-line bg-white text-ink hover:border-ink',
                  )}
                >
                  {z || t('anySize')}
                </button>
              );
            })}
          </div>
        </div>
      </div>
      <Button type="submit" loading={busy} variant={dark ? 'light' : 'dark'} size="lg" shape="rounded" className="mt-6 h-14 w-full rounded-none! uppercase tracking-[0.06em]" iconRight={<ArrowRight className="h-4 w-4" />}>
        {t('submit')}
      </Button>
      <p className={cn('mt-3 text-[12px]', dark ? 'text-white/60' : 'text-muted')}>{t('privacy')}</p>
    </form>
  );
}
