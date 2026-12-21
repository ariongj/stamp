import { Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Square − n + stepper (product page, sticky bar, cart lines). */
export function QuantityPicker({ value, onChange, min = 1, max = 10, size = 'md', className, label }: { value: number; onChange: (n: number) => void; min?: number; max?: number; size?: 'sm' | 'md' | 'lg'; className?: string; label?: string }) {
  const h = { sm: 'h-9', md: 'h-12', lg: 'h-14' }[size];
  const w = { sm: 'w-8', md: 'w-10', lg: 'w-11' }[size];
  return (
    <div className={cn('inline-flex shrink-0 items-stretch overflow-hidden rounded-md border border-line bg-white', h, className)} role="group" aria-label={label}>
      <button type="button" aria-label="−" disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))} className={cn('grid place-items-center text-ink-soft transition-colors hover:bg-paper hover:text-ink disabled:opacity-30', w)}>
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span className={cn('grid min-w-7 place-items-center text-[14px] font-bold tabular-nums text-ink', size === 'sm' && 'text-[13px]')} aria-live="polite">
        {value}
      </span>
      <button type="button" aria-label="+" disabled={value >= max} onClick={() => onChange(Math.min(max, value + 1))} className={cn('grid place-items-center text-ink-soft transition-colors hover:bg-paper hover:text-ink disabled:opacity-30', w)}>
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
