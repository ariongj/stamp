import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Kinetic } from '@/site/motion/Kinetic';
import { useDict } from '@/i18n';
import { site } from '@/i18n/site';
import { common } from '@/i18n/common';
import { cn } from '@/lib/utils';

/** Eyebrow + big condensed display title (supports *accent* in stamp red) + optional subtitle and action. */
export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  action,
  align = 'left',
  className,
  tone = 'dark',
  size = 'lg',
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  action?: ReactNode;
  align?: 'left' | 'center';
  className?: string;
  tone?: 'dark' | 'light';
  size?: 'md' | 'lg';
}) {
  const light = tone === 'light';
  return (
    <div className={cn('flex flex-col gap-6', align === 'center' ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between', className)}>
      <div className={cn('max-w-3xl', align === 'center' && 'mx-auto')}>
        {eyebrow && <div className={cn('eyebrow mb-3', light && 'text-brand-400!')}>{eyebrow}</div>}
        <h2
          className={cn(
            'display',
            size === 'lg' ? 'text-[44px] sm:text-[64px] lg:text-[80px]' : 'text-[36px] sm:text-[48px] lg:text-[56px]',
            light ? 'text-white' : 'text-ink',
          )}
        >
          <Kinetic text={title} accentClassName={light ? 'text-brand-500' : undefined} />
        </h2>
        {subtitle && <p className={cn('mt-4 max-w-xl text-[15.5px] leading-relaxed sm:text-[16.5px]', light ? 'text-white/65' : 'text-muted', align === 'center' && 'mx-auto')}>{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function Breadcrumbs({ items, tone = 'dark' }: { items: { label: string; to?: string }[]; tone?: 'dark' | 'light' }) {
  const t = useDict(site);
  const tc = useDict(common);
  const all = [{ label: t('home'), to: '/' }, ...items];
  const light = tone === 'light';
  return (
    <nav aria-label={tc('breadcrumb')} className={cn('flex min-w-0 items-center gap-x-2 whitespace-nowrap text-[11px] font-bold uppercase leading-[17px] tracking-[0.16em]', light ? 'text-white/50' : 'text-muted')}>
      {all.map((it, i) => (
        <span key={i} className={cn('inline-flex items-center gap-2', i === all.length - 1 ? 'min-w-0' : 'shrink-0')}>
          {i > 0 && <span aria-hidden className="opacity-50">/</span>}
          {it.to && i < all.length - 1 ? (
            <Link to={it.to} className={cn('transition-colors', light ? 'hover:text-white' : 'hover:text-ink')}>
              {it.label}
            </Link>
          ) : (
            <span className={cn('truncate', light ? 'text-white' : 'text-ink')}>{it.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
