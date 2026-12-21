import { useMemo } from 'react';
import { Link } from 'react-router';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Img } from '@/components/ui/misc';
import { defineDict, useDict, useL, useLang } from '@/i18n';
import { useActiveProducts, useCategories } from '@/store/hooks';
import { cn } from '@/lib/utils';
import { pluralOne } from './shared';

const T = defineDict({
  me: { one: '{n} komad', many: '{n} komada' },
  sq: { one: '{n} pjesë', many: '{n} pjesë' },
  en: { one: '{n} piece', many: '{n} pieces' },
});

/**
 * Category links with photos.
 * - `tile`: square photo tiles with the condensed name (search start / no results)
 * - `compact`: white rows with a thumbnail, name and tagline (404 page)
 */
export function CategoryTiles({ variant = 'tile', limit, className }: { variant?: 'tile' | 'compact'; limit?: number; className?: string }) {
  const t = useDict(T);
  const l = useL();
  const lang = useLang();
  const cats = useCategories();
  const products = useActiveProducts();
  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of products) m.set(p.categoryId, (m.get(p.categoryId) ?? 0) + 1);
    return m;
  }, [products]);
  const list = limit ? cats.slice(0, limit) : cats;
  const count = (id: string) => {
    const n = counts.get(id) ?? 0;
    return t(pluralOne(n, lang) ? 'one' : 'many', { n });
  };

  if (variant === 'compact') {
    return (
      <div className={cn('grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3', className)}>
        {list.map((c) => (
          <Link
            key={c.id}
            to={`/proizvodi/${c.slug}`}
            className="group flex items-center gap-4 border border-line bg-white p-2 pr-4 transition-colors duration-300 hover:border-ink"
          >
            <span className="relative h-[72px] w-[72px] shrink-0 overflow-hidden bg-sand">
              <Img src={c.image} small alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-display text-[19px] font-extrabold uppercase leading-tight text-ink [font-stretch:75%]">{l(c.name)}</span>
              <span className="mt-0.5 block truncate text-[13px] text-muted">{l(c.tagline)}</span>
              <span className="mt-1 block text-[11px] font-bold uppercase tracking-[0.14em] text-muted/80">{count(c.id)}</span>
            </span>
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line text-ink-soft transition-colors duration-300 group-hover:border-ink group-hover:bg-ink group-hover:text-white">
              <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        ))}
      </div>
    );
  }

  return (
    <div className={cn('grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 xl:grid-cols-6', className)}>
      {list.map((c) => (
        <Link key={c.id} to={`/proizvodi/${c.slug}`} className="group flex flex-col">
          <span className="relative block aspect-square overflow-hidden bg-sand">
            <Img src={c.image} small alt={l(c.name)} className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.05]" />
            <span className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-ink opacity-0 shadow-sm transition-all duration-300 group-hover:opacity-100 max-md:hidden">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </span>
          <span className="block pt-2.5">
            <span className="block truncate font-display text-[20px] font-extrabold uppercase leading-tight text-ink [font-stretch:75%] group-hover:text-brand-600">{l(c.name)}</span>
            <span className="mt-1 block text-[10.5px] font-bold uppercase tracking-[0.16em] text-muted">{count(c.id)}</span>
          </span>
        </Link>
      ))}
    </div>
  );
}
