import type { ReactNode } from 'react';
import { ChevronDown, SlidersHorizontal, X } from 'lucide-react';
import { useDict } from '@/i18n';
import { cn } from '@/lib/utils';
import { T } from './dict';
import { SORTS, type SortKey } from './filters';

const SORT_LABEL = { popular: 'sort_popular', new: 'sort_new', priceAsc: 'sort_priceAsc', priceDesc: 'sort_priceDesc', name: 'sort_name' } as const;

export interface Pill {
  key: string;
  label: ReactNode;
  onRemove: () => void;
  tone?: 'brand';
}

export function SortSelect({ value, onChange, className, compact }: { value: SortKey; onChange: (v: SortKey) => void; className?: string; compact?: boolean }) {
  const t = useDict(T);
  return (
    <label
      className={cn(
        'relative inline-flex h-11 min-w-0 cursor-pointer items-center border border-line bg-white pl-4 pr-10 text-[14px] transition-colors focus-within:border-ink hover:border-ink',
        className,
      )}
    >
      <span className={cn('mr-1.5 shrink-0 text-[11px] font-bold uppercase tracking-[0.14em] text-muted', compact && 'sr-only')}>{t('sortBy')}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as SortKey)}
        className="min-w-0 flex-1 cursor-pointer appearance-none truncate bg-transparent font-semibold text-ink outline-none focus-visible:outline-none"
      >
        {SORTS.map((s) => (
          <option key={s.key} value={s.key}>
            {t(SORT_LABEL[s.key])}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3.5 h-4 w-4 text-muted" />
    </label>
  );
}

export function FilterButton({ count, onClick, className }: { count: number; onClick: () => void; className?: string }) {
  const t = useDict(T);
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'inline-flex h-11 shrink-0 items-center justify-center gap-2 bg-ink px-5 font-display text-[15px] font-extrabold uppercase tracking-[0.06em] text-paper transition-colors [font-stretch:75%] hover:bg-ink-soft',
        className,
      )}
    >
      <SlidersHorizontal className="h-4 w-4" />
      {t('filters')}
      {count > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-brand-600 px-1.5 font-sans text-[11px] font-bold text-white">{count}</span>}
    </button>
  );
}

export function FilterPills({ pills, onClear, className }: { pills: Pill[]; onClear: () => void; className?: string }) {
  const t = useDict(T);
  if (!pills.length) return null;
  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      {pills.map((p) => (
        <button
          key={p.key}
          type="button"
          onClick={p.onRemove}
          title={t('removeFilter')}
          className={cn(
            'group inline-flex h-8 animate-fade-in items-center gap-1.5 pl-3 pr-2 text-[13px] font-semibold transition-colors',
            p.tone === 'brand' ? 'bg-brand-600 text-white hover:bg-brand-700' : 'bg-white text-ink ring-1 ring-inset ring-line hover:ring-ink',
          )}
        >
          {p.label}
          <X className="h-3.5 w-3.5 opacity-70 group-hover:opacity-100" strokeWidth={2.6} />
        </button>
      ))}
      <button type="button" onClick={onClear} className="ml-1 h-8 px-1 text-[13px] font-semibold text-ink underline decoration-ink/25 underline-offset-4 transition-colors hover:text-brand-600 hover:decoration-brand-600">
        {t('clearAll')}
      </button>
    </div>
  );
}
