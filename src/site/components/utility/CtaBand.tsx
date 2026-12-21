import type { ReactNode } from 'react';
import { Accent } from '@/components/ui/misc';
import { AdImage } from '@/site/components/AdImage';
import { cn } from '@/lib/utils';

/** Ink call-to-action band (optional picture on the left) used at the bottom of utility pages. */
export function CtaBand({
  eyebrow,
  title,
  text,
  image,
  actions,
  className,
}: {
  eyebrow?: string;
  title: string;
  text?: string;
  image?: string;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('relative grid overflow-hidden bg-ink text-white md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]', className)}>
      {image && (
        <div className="relative min-h-[220px] overflow-hidden md:min-h-[320px]">
          <AdImage src={image} className="absolute inset-0" />
        </div>
      )}
      <div className={cn('relative flex flex-col justify-center p-7 sm:p-10 lg:p-14', !image && 'md:col-span-2')}>
        {eyebrow && <div className="eyebrow text-brand-400!">{eyebrow}</div>}
        <h2 className="display mt-3 max-w-xl text-[40px] text-white sm:text-[56px]">
          <Accent text={title} accentClassName="text-brand-500!" />
        </h2>
        {text && <p className="mt-4 max-w-lg text-[15.5px] leading-relaxed text-white/70">{text}</p>}
        {actions && <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">{actions}</div>}
      </div>
    </div>
  );
}
