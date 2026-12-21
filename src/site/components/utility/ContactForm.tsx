import { useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Field';
import { useDict } from '@/i18n';
import { site } from '@/i18n/site';
import { useDb } from '@/store/db';
import { cn } from '@/lib/utils';
import { parseContact } from './notify';

/** "Let's get in touch" form: name + phone or @instagram + message → an inquiry in CMS → Kontaktet. */
export function ContactForm({ className, defaultMessage = '' }: { className?: string; defaultMessage?: string }) {
  const t = useDict(site);
  const addInquiry = useDb((s) => s.addInquiry);
  const [form, setForm] = useState({ name: '', contact: '', email: '', message: defaultMessage });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState<{ name: string; contact: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const c = parseContact(form.contact);
    const err: Record<string, string> = {};
    if (!form.name.trim()) err.name = t('f_required');
    if (!form.contact.trim()) err.contact = t('f_required');
    else if (!c) err.contact = t('newsInvalid');
    if (!form.message.trim()) err.message = t('f_required');
    if (form.email.trim() && !/^\S+@\S+\.\S+$/.test(form.email.trim())) err.email = t('f_invalidEmail');
    setErrors(err);
    if (Object.keys(err).length || !c) return;
    setBusy(true);
    await new Promise((r) => setTimeout(r, 500));
    addInquiry({
      type: 'contact',
      name: form.name.trim(),
      phone: c.phone,
      email: form.email.trim() || undefined,
      message: [form.message.trim(), c.instagram && `Instagram: ${c.instagram}`].filter(Boolean).join(' · '),
    });
    setBusy(false);
    setSent({ name: form.name.trim().split(' ')[0], contact: c.instagram || c.phone });
  };

  if (sent)
    return (
      <div className={cn('flex flex-col items-start bg-white p-7 ring-1 ring-line sm:p-10', className)} role="status">
        <CheckCircle2 className="h-9 w-9 text-sage" />
        <h3 className="display mt-4 text-[38px] text-ink">{t('f_successTitle', { name: sent.name })}</h3>
        <p className="mt-2 max-w-sm text-muted">{t('f_successText', { phone: sent.contact })}</p>
        <Button variant="outline" shape="rounded" className="mt-6 rounded-none!" onClick={() => (setSent(null), setForm({ name: '', contact: '', email: '', message: '' }))}>
          {t('f_newRequest')}
        </Button>
      </div>
    );

  const field = 'rounded-none! h-12';
  return (
    <form onSubmit={submit} noValidate className={cn('bg-white p-6 ring-1 ring-line sm:p-8', className)}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label={t('f_name')} required value={form.name} onChange={set('name')} error={errors.name} autoComplete="name" className={field} />
        <Input label={t('newsPlaceholder')} required value={form.contact} onChange={set('contact')} error={errors.contact} placeholder="+383 44 123 456 / @…" autoComplete="tel" className={field} />
        <Input label={`${t('f_email')} (${t('optional')})`} type="email" value={form.email} onChange={set('email')} error={errors.email} autoComplete="email" wrapClassName="sm:col-span-2" className={field} />
        <Textarea label={t('f_message')} required rows={5} value={form.message} onChange={set('message')} error={errors.message} placeholder={t('f_messagePh')} wrapClassName="sm:col-span-2" className="rounded-none!" />
      </div>
      <Button type="submit" loading={busy} variant="dark" size="lg" shape="rounded" className="mt-6 h-14 w-full rounded-none! uppercase tracking-[0.06em] sm:w-auto sm:px-10" iconRight={<ArrowRight className="h-4 w-4" />}>
        {t('f_submit')}
      </Button>
      <p className="mt-3 text-[12px] text-muted">{t('f_privacy')}</p>
    </form>
  );
}
