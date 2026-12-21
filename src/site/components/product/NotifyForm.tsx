import { useState, type FormEvent } from 'react';
import { BellRing, CheckCircle2 } from 'lucide-react';
import { useDb } from '@/store/db';
import { interpolate, useDict, useL } from '@/i18n';
import { optionsLabel } from '@/lib/pricing';
import { cn } from '@/lib/utils';
import { PD } from './dict';
import type { Configurator } from './useConfigurator';

/**
 * Sold out → "Më njofto kur vjen": an inquiry in the CMS contacts inbox with the product + size,
 * tagged `njoftim-stoku` so the shop can filter the waiting list.
 */
export function NotifyForm({ cfg }: { cfg: Configurator }) {
  const t = useDict(PD);
  const l = useL();
  const addInquiry = useDb((s) => s.addInquiry);
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [errors, setErrors] = useState<{ name?: string; contact?: string }>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const p = cfg.product;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const sizeOk = cfg.requireSize();
    const err: typeof errors = {};
    if (!name.trim()) err.name = t('required');
    if (contact.replace(/[^\w@.]/g, '').length < 3) err.contact = t('required');
    setErrors(err);
    if (!sizeOk || Object.keys(err).length) return;
    setBusy(true);
    await new Promise((r) => setTimeout(r, 500));
    const value = contact.trim();
    // a phone number has 7+ digits; anything else is taken as an Instagram handle
    const ig = value.replace(/\D/g, '').length >= 7 ? '' : `@${value.replace(/^@/, '')}`;
    // The shop reads the inbox in Albanian
    const msg = interpolate(PD.sq.notifyMsg, { name: l(p.name), size: cfg.sizeLabel });
    addInquiry({
      type: 'contact',
      name: name.trim(),
      phone: ig || value,
      productId: p.id,
      message: [msg, ig && `Instagram: ${ig}`, optionsLabel(p, cfg.lineOptions, 'sq')].filter(Boolean).join('\n'),
      source: 'web-form',
      tags: ['njoftim-stoku'],
    });
    setBusy(false);
    setDone(cfg.sizeLabel);
  };

  if (done) {
    return (
      <div className="rounded-md border border-ink bg-white p-4">
        <p className="flex items-start gap-2.5 text-[14px] font-semibold text-ink">
          <CheckCircle2 className="mt-0.5 h-[18px] w-[18px] shrink-0 text-sage" />
          {t('notifyDone', { size: done })}
        </p>
        <button type="button" onClick={() => setDone(null)} className="mt-2 pl-7 text-[12.5px] font-semibold text-ink-soft underline decoration-ink/25 underline-offset-[3px] hover:text-ink">
          {t('notifyAgain')}
        </button>
      </div>
    );
  }

  const field = 'h-12 w-full rounded-md border bg-white px-3.5 text-[14.5px] text-ink outline-none transition placeholder:text-muted/70 focus:border-ink';
  return (
    <form onSubmit={submit} noValidate className="rounded-md bg-ink p-4 text-paper sm:p-5">
      <div className="flex items-center gap-2.5">
        <BellRing className="h-[18px] w-[18px] text-brand-400" />
        <h3 className="display text-[22px] leading-none tracking-normal">{t('notifyTitle')}</h3>
      </div>
      <p className="mt-2 text-[13px] leading-snug text-paper/65">{t('notifyText')}</p>
      <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
        <label className="block">
          <span className="sr-only">{t('notifyName')}</span>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t('notifyName')} autoComplete="given-name" aria-invalid={!!errors.name || undefined} className={cn(field, errors.name ? 'border-brand-500' : 'border-transparent')} />
        </label>
        <label className="block">
          <span className="sr-only">{t('notifyContact')}</span>
          <input value={contact} onChange={(e) => setContact(e.target.value)} placeholder={t('notifyContact')} autoComplete="tel" aria-invalid={!!errors.contact || undefined} className={cn(field, errors.contact ? 'border-brand-500' : 'border-transparent')} />
        </label>
      </div>
      <button type="submit" disabled={busy} className="mt-2.5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-md bg-paper text-[14.5px] font-bold text-ink transition-colors hover:bg-white disabled:opacity-60">
        <BellRing className="h-4 w-4" />
        {cfg.size ? `${t('notifyBtn')} · ${cfg.sizeLabel}` : t('notifyBtn')}
      </button>
    </form>
  );
}
