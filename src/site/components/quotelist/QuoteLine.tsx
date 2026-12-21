import { useState } from 'react';
import { Link } from 'react-router';
import { MessageSquarePlus, X } from 'lucide-react';
import { Img } from '@/components/ui/misc';
import { needsQuote } from '@/site/components/quote';
import { QuantityPicker } from '@/site/components/product/QuantityPicker';
import { useDict, useL, useLang } from '@/i18n';
import { useUi } from '@/store/ui';
import { basePrice, optionsLabel } from '@/lib/pricing';
import { money } from '@/lib/format';
import { cn } from '@/lib/utils';
import { lineImage } from '@/lib/images';
import { QL } from './dict';
import { MAX_QTY, setQuoteSize, type QuoteLineView } from './shared';

/** One piece in the DM list: 4:5 thumb, name, size chips, print/colour, quantity, an optional note and remove. */
export function QuoteLine({ line, size = 'drawer', onNavigate }: { line: QuoteLineView; size?: 'drawer' | 'page'; onNavigate?: () => void }) {
  const t = useDict(QL);
  const l = useL();
  const lang = useLang();
  const setQty = useUi((s) => s.setQuoteQty);
  const setNote = useUi((s) => s.setQuoteNote);
  const remove = useUi((s) => s.removeFromQuote);
  const { item, product: p } = line;
  const [noteOpen, setNoteOpen] = useState(!!item.note);
  const sizes = p.options.find((o) => o.id === 'size');
  const rest = optionsLabel(p, { ...item.options, size: '' }, lang);
  const href = `/proizvod/${p.slug}`;
  const big = size === 'page';
  const noSize = !!sizes && !item.options.size;

  return (
    <div className={cn('flex gap-4', big ? 'py-5 sm:gap-5' : 'py-4')}>
      <Link to={href} onClick={onNavigate} className={cn('relative shrink-0 overflow-hidden rounded-sm bg-sand', big ? 'h-[100px] w-[100px] sm:h-[120px] sm:w-[120px]' : 'h-20 w-20')}>
        <Img src={lineImage(p, item.options)} small alt={l(p.name)} className="absolute inset-0 h-full w-full object-cover" />
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link to={href} onClick={onNavigate} className={cn('line-clamp-2 font-semibold leading-snug text-ink hover:underline', big ? 'text-[15.5px]' : 'text-[14px]')}>
              {l(p.name)}
            </Link>
            <p className={cn('mt-0.5 flex flex-wrap items-center gap-x-2 text-[12.5px] font-bold', needsQuote(p) ? 'text-brand-600' : 'text-ink-soft')}>
              {needsQuote(p) ? t('priceOnRequest') : t('catalogPrice', { price: money(basePrice(p), lang) })}
              {p.stock <= 0 && <span className="rounded-sm border border-brand-600 px-1 py-px text-[10px] uppercase tracking-[0.08em] text-brand-600">{t('soldOut')}</span>}
            </p>
            {rest && <p className="mt-0.5 text-[12px] leading-snug text-muted">{rest}</p>}
          </div>
          <button type="button" onClick={() => remove(item.key)} className="-mr-1 grid h-8 w-8 shrink-0 place-items-center rounded-md text-muted transition-colors hover:bg-ink/5 hover:text-ink" aria-label={t('remove')} title={t('remove')}>
            <X className="h-4 w-4" />
          </button>
        </div>

        {sizes && (
          <div className="mt-2.5">
            <div className="flex flex-wrap gap-1" role="group" aria-label={t('size')}>
              {sizes.values.map((v) => {
                const on = item.options.size === v.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setQuoteSize(item.key, v.id)}
                    aria-pressed={on}
                    className={cn(
                      'h-8 min-w-9 rounded-sm border px-1.5 text-[12px] font-bold transition-colors',
                      on ? 'border-ink bg-ink text-paper' : noSize ? 'border-brand-600/50 bg-white text-ink hover:border-ink' : 'border-line bg-white text-ink-soft hover:border-ink hover:text-ink',
                    )}
                  >
                    {l(v.label)}
                  </button>
                );
              })}
            </div>
            {noSize && <p className="mt-1 text-[11.5px] font-semibold text-brand-600">{t('chooseSize')}</p>}
          </div>
        )}

        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          <QuantityPicker size="sm" value={item.qty} max={MAX_QTY} onChange={(v) => setQty(item.key, v)} label={t('qty')} />
          {!noteOpen && (
            <button type="button" onClick={() => setNoteOpen(true)} className="inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-[12px] font-semibold text-ink-soft transition-colors hover:bg-ink/5 hover:text-ink">
              <MessageSquarePlus className="h-3.5 w-3.5" /> {t('addNote')}
            </button>
          )}
        </div>
        {noteOpen && (
          <label className="mt-2.5 block">
            <span className="sr-only">{t('note')}</span>
            <input
              value={item.note ?? ''}
              onChange={(e) => setNote(item.key, e.target.value)}
              onBlur={(e) => !e.target.value.trim() && setNoteOpen(false)}
              autoFocus={!item.note}
              maxLength={160}
              placeholder={t('notePh')}
              className="h-9 w-full rounded-md border border-line bg-white px-3 text-[13px] text-ink outline-none transition placeholder:text-muted/80 focus:border-ink"
            />
          </label>
        )}
      </div>
    </div>
  );
}
