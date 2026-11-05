import { useState, type ReactNode } from 'react';
import { Check, ChevronDown, Flame, Percent, Zap } from 'lucide-react';
import type { Category } from '@/lib/types';
import { useDict, useL } from '@/i18n';
import { useSettings } from '@/store/hooks';
import { cn } from '@/lib/utils';
import { TAGLINE_BRANDS, dmUrl, tagLabel, type TagGroup } from '@/site/components/utility/shop';
import { T } from './dict';
import { PriceRange } from './PriceRange';
import { AVAILS, TAG_GROUPS, type FacetData, type Filters } from './filters';

export function toggle<V>(list: V[], v: V) {
  return list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
}

function Section({ title, children, defaultOpen = true }: { title: string; children: ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-line py-5 last:border-b-0">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-center justify-between gap-3 text-left">
        <span className="font-display text-[16px] font-extrabold uppercase tracking-[0.05em] text-ink [font-stretch:75%]">{title}</span>
        <ChevronDown className={cn('h-4 w-4 shrink-0 text-muted transition-transform duration-300', open && 'rotate-180')} />
      </button>
      <div className={cn('grid transition-[grid-template-rows,opacity] duration-300 ease-out', open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0')}>
        <div className="-mx-1.5 min-h-0 overflow-hidden px-1.5">
          <div className="pb-1 pt-4">{children}</div>
        </div>
      </div>
    </div>
  );
}

function CheckRow({ checked, onChange, label, count, icon }: { checked: boolean; onChange: (v: boolean) => void; label: ReactNode; count: number; icon?: ReactNode }) {
  const disabled = count === 0 && !checked;
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="group flex w-full items-center gap-3 py-[7px] text-left text-[14.5px] disabled:cursor-default disabled:opacity-40"
    >
      <span className={cn('grid h-[18px] w-[18px] shrink-0 place-items-center border transition-colors', checked ? 'border-ink bg-ink text-paper' : 'border-ink/30 bg-white group-hover:border-ink')}>
        <Check className={cn('h-3 w-3 transition-transform duration-200', checked ? 'scale-100' : 'scale-0')} strokeWidth={3.2} />
      </span>
      {icon && <span className="-mx-0.5 text-muted">{icon}</span>}
      <span className={cn('min-w-0 flex-1 truncate transition-colors', checked ? 'font-semibold text-ink' : 'text-ink-soft group-hover:text-ink')}>{label}</span>
      <span className={cn('text-[12.5px] tabular-nums', checked ? 'font-semibold text-ink' : 'text-muted')}>{count}</span>
    </button>
  );
}

/** Square size chips (S M L XL XXL) — also used inline in the toolbar on desktop. */
export function SizeChips({ sizes, value, onChange, className }: { sizes: { id: string; count: number }[]; value: string[]; onChange: (v: string[]) => void; className?: string }) {
  return (
    <div className={cn('flex flex-wrap gap-1.5', className)}>
      {sizes.map(({ id, count }) => {
        const on = value.includes(id);
        return (
          <button
            key={id}
            type="button"
            aria-pressed={on}
            disabled={count === 0 && !on}
            onClick={() => onChange(toggle(value, id))}
            className={cn(
              'grid h-10 min-w-12 place-items-center border px-2.5 text-[13px] font-bold transition-colors disabled:cursor-default disabled:opacity-35',
              on ? 'border-ink bg-ink text-paper' : 'border-line bg-white text-ink enabled:hover:border-ink',
            )}
          >
            {id}
          </button>
        );
      })}
    </div>
  );
}

export interface FilterPanelProps {
  filters: Filters;
  setFilters: (f: Filters) => void;
  sale: boolean;
  setSale: (v: boolean) => void;
  drop: boolean;
  setDrop: (v: boolean) => void;
  top: boolean;
  setTop: (v: boolean) => void;
  tags: string[];
  setTags: (v: string[]) => void;
  brands: string[];
  setBrands: (v: string[]) => void;
  facets: FacetData;
  categories: Category[];
  /** Category facet is only offered on the all-products view */
  showCategories: boolean;
}

export function FilterPanel({ filters, setFilters, sale, setSale, drop, setDrop, top, setTop, tags, setTags, brands, setBrands, facets, categories, showCategories }: FilterPanelProps) {
  const t = useDict(T);
  const l = useL();
  const settings = useSettings();
  const dm = dmUrl(settings);
  const set = (patch: Partial<Filters>) => setFilters({ ...filters, ...patch });
  const catById = new Map(categories.map((c) => [c.id, c]));
  // Brands of the shop's tagline without a piece here → "ask by DM"
  const missing = TAGLINE_BRANDS.filter((b) => !facets.brands.some((x) => x.id.toLowerCase() === b.toLowerCase()));
  const groupTitle: Record<TagGroup, string> = { audience: t('g_audience'), club: t('g_club'), racing: t('g_racing'), style: t('g_style') };
  const tagText = (id: string) => (id === 'meshkuj' ? t('men') : id === 'femra' ? t('women') : tagLabel(id));

  return (
    <div>
      {(sale || drop || top || facets.sale > 0 || facets.drop > 0 || facets.top > 0) && (
        <Section title={t('offer')}>
          <div className="flex flex-col">
            {(drop || facets.drop > 0) && <CheckRow checked={drop} onChange={setDrop} label={t('freshDrop')} count={facets.drop} icon={<Zap className="h-3.5 w-3.5 text-brand-600" />} />}
            {(top || facets.top > 0) && <CheckRow checked={top} onChange={setTop} label={t('bestsellers')} count={facets.top} icon={<Flame className="h-3.5 w-3.5 text-brand-600" />} />}
            {(sale || facets.sale > 0) && <CheckRow checked={sale} onChange={setSale} label={t('onSale')} count={facets.sale} icon={<Percent className="h-3.5 w-3.5 text-brand-600" />} />}
          </div>
        </Section>
      )}

      {facets.sizes.length > 0 && (
        <Section title={t('size')}>
          <SizeChips sizes={facets.sizes} value={filters.sizes} onChange={(sizes) => set({ sizes })} />
        </Section>
      )}

      {facets.tags.audience.length > 0 && (
        <Section title={groupTitle.audience}>
          <div className="flex flex-wrap gap-1.5">
            {facets.tags.audience.map(({ id, count }) => {
              const on = tags.includes(id);
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={on}
                  disabled={count === 0 && !on}
                  onClick={() => setTags(toggle(tags, id))}
                  className={cn(
                    'inline-flex h-10 items-center gap-2 border px-4 text-[13.5px] font-bold transition-colors disabled:opacity-35',
                    on ? 'border-ink bg-ink text-paper' : 'border-line bg-white text-ink enabled:hover:border-ink',
                  )}
                >
                  {tagText(id)}
                  <span className={cn('text-[11.5px] font-medium tabular-nums', on ? 'text-paper/60' : 'text-muted')}>{count}</span>
                </button>
              );
            })}
          </div>
        </Section>
      )}

      {showCategories && (
        <Section title={t('category')}>
          <div className="flex flex-col">
            {facets.cats.map(({ id, count }) => {
              const c = catById.get(id);
              if (!c) return null;
              return <CheckRow key={id} checked={filters.cats.includes(id)} onChange={() => set({ cats: toggle(filters.cats, id) })} label={l(c.name)} count={count} />;
            })}
          </div>
        </Section>
      )}

      {(facets.brands.length > 0 || missing.length > 0) && (
        <Section title={t('brand')}>
          <div className="flex flex-col">
            {facets.brands.map(({ id, count }) => (
              <CheckRow key={id} checked={brands.includes(id)} onChange={() => setBrands(toggle(brands, id))} label={id} count={count} />
            ))}
          </div>
          {missing.length > 0 &&
            (dm ? (
              <a href={dm} target="_blank" rel="noreferrer" className="mt-2 block text-[12.5px] font-semibold leading-snug text-brand-600 underline-offset-4 hover:underline">
                {t('brandsAsk', { list: missing.join(', ') })}
              </a>
            ) : (
              <p className="mt-2 text-[12.5px] leading-snug text-muted">{t('brandsAsk', { list: missing.join(', ') })}</p>
            ))}
        </Section>
      )}

      {TAG_GROUPS.filter((g) => g !== 'audience' && facets.tags[g].length > 0).map((g) => (
        <Section key={g} title={groupTitle[g]} defaultOpen={g !== 'club' || tags.some((x) => facets.tags.club.some((c) => c.id === x))}>
          <div className={cn('flex flex-col', g === 'club' && 'max-h-[260px] overflow-y-auto pr-1 [scrollbar-width:thin]')}>
            {facets.tags[g].map(({ id, count }) => (
              <CheckRow key={id} checked={tags.includes(id)} onChange={() => setTags(toggle(tags, id))} label={tagText(id)} count={count} />
            ))}
          </div>
        </Section>
      ))}

      {/* Price slider only when there is something to compare ("Price by DM" items have no price) */}
      {(facets.prices.length > 1 || filters.price) && (
        <Section title={t('price')}>
          <PriceRange bounds={facets.bounds} value={filters.price} onChange={(price) => set({ price })} prices={facets.prices} />
          <p className="mt-3 text-[12px] leading-snug text-muted">{t('priceNote')}</p>
        </Section>
      )}

      <Section title={t('availability')}>
        <div className="flex flex-col">
          {AVAILS.map((a) => (
            <CheckRow
              key={a}
              checked={filters.avail.includes(a)}
              onChange={() => set({ avail: toggle(filters.avail, a) })}
              label={
                <span className="inline-flex items-center gap-2">
                  <span className={cn('h-2 w-2 rounded-full', a === 'stock' ? 'bg-sage' : 'bg-brand-600')} />
                  {t(a === 'stock' ? 'inStock' : 'soldOut')}
                </span>
              }
              count={facets.avail[a]}
            />
          ))}
        </div>
      </Section>
    </div>
  );
}
