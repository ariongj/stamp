import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Img } from '@/components/ui/misc';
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

/**
 * Top-of-page hero for secondary pages. With `image`: an ink-black band with the giant condensed title on the left
 * and the picture on the right (portrait garment illustrations sit on their sand card; /images/hero|misc graphics fill
 * the band). Without an image: a calm paper header with a hard bottom rule.
 */
export function PageHero({ eyebrow, title, subtitle, image, crumbs, children }: { eyebrow?: string; title: string; subtitle?: string; image?: string; crumbs?: { label: string; to?: string }[]; children?: ReactNode }) {
  if (image) {
    const backdrop = /\/images\/(hero|misc)\//.test(image);
    return (
      <section className="relative isolate overflow-hidden bg-ink text-white">
        {backdrop && (
          <>
            <Img src={image} eager alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-55!" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/80 to-ink/10" />
          </>
        )}
        <div className="container-x grid items-end gap-10 pb-12 pt-8 sm:pb-16 sm:pt-10 lg:grid-cols-[1fr_auto] lg:pb-20">
          <div className="min-w-0">
            {crumbs && <Breadcrumbs items={crumbs} tone="light" />}
            {eyebrow && <div className="eyebrow mb-4 mt-10 text-brand-400! sm:mt-14">{eyebrow}</div>}
            <h1 className={cn('display max-w-4xl text-[52px] text-white sm:text-[84px] lg:text-[112px]', !eyebrow && 'mt-10 sm:mt-14')}>
              <Kinetic text={title} accentClassName="text-brand-500" />
            </h1>
            {subtitle && <p className="mt-6 max-w-2xl text-[16px] leading-relaxed text-white/70 sm:text-[17px]">{subtitle}</p>}
            {children}
          </div>
          {!backdrop && (
            <div className="relative hidden w-[280px] lg:block xl:w-[320px]">
              <div className="aspect-[4/5] overflow-hidden bg-sand">
                <Img src={image} eager alt="" className="h-full w-full object-cover" />
              </div>
            </div>
          )}
        </div>
      </section>
    );
  }
  return (
    <section className="border-b-2 border-ink bg-paper">
      <div className="container-x pb-10 pt-8 sm:pb-14 sm:pt-10">
        {crumbs && <Breadcrumbs items={crumbs} />}
        {eyebrow && <div className="eyebrow mb-4 mt-10 sm:mt-14">{eyebrow}</div>}
        <h1 className={cn('display max-w-4xl text-[52px] text-ink sm:text-[84px] lg:text-[104px]', !eyebrow && 'mt-10 sm:mt-14')}>
          <Kinetic text={title} />
        </h1>
        {subtitle && <p className="mt-5 max-w-2xl text-[16px] leading-relaxed text-muted sm:text-[17px]">{subtitle}</p>}
        {children}
      </div>
    </section>
  );
}
