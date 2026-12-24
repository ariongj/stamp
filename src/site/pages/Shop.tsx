import { Fragment, useCallback, useMemo, useState, type ReactNode } from 'react';
import { useParams, useSearchParams } from 'react-router';
import { ArrowRight, Flame, Percent, RotateCcw, SearchX, Zap } from 'lucide-react';
import { ProductCard } from '@/site/components/ProductCard';
import { NotFoundBlock } from '@/site/components/content/NotFoundBlock';
import { CategoryTiles } from '@/site/components/utility/CategoryTiles';
import { usePageTitle } from '@/site/layout/SiteLayout';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Overlay';
import { EmptyState } from '@/components/ui/misc';
import { InstagramIcon } from '@/components/brand/Social';
import { useDict, useL, useLang } from '@/i18n';
import { site } from '@/i18n/site';
import { useActiveProducts, useCategories, useSettings } from '@/store/hooks';
import { money } from '@/lib/format';
import { cn } from '@/lib/utils';
import { T, countLabel } from '@/site/components/shop/dict';
import { EMPTY_FILTERS, activeCount, computeFacets, passes, sortFromParam, sortProducts, sortToParam, type Filters, type MatchCtx, type SortKey } from '@/site/components/shop/filters';
import { AllHeader, CategoryBanner, CategoryChips, shopHref } from '@/site/components/shop/ShopHeader';
import { FilterPanel, SizeChips } from '@/site/components/shop/FilterPanel';
import { FilterButton, FilterPills, SortSelect, type Pill } from '@/site/components/shop/Toolbar';
import { HelpBand } from '@/site/components/shop/HelpBand';
import { DropTile, NextTile, PrintTile } from '@/site/components/shop/StoryTile';
import { dmUrl, tagLabel } from '@/site/components/utility/shop';

const PAGE = 24;

export default function Shop() {
  const { category } = useParams();
  // Remount per category so local filters (sizes, price…) start fresh.
  return <ShopView key={category ?? '*'} slug={category} />;
}

function ShopView({ slug }: { slug?: string }) {
  const t = useDict(T);
  const ts = useDict(site);
  const l = useL();
  const lang = useLang();
  const settings = useSettings();
  const categories = useCategories();
  const products = useActiveProducts();
  const [params, setParams] = useSearchParams();

  const category = slug ? categories.find((c) => c.slug === slug) : undefined;
  // URL state: ?akcija=1 (sale), ?drop=1 (New Drop), ?top=1 (bestsellers), ?brend=Core,Terrace, ?tag=meshkuj,racing, ?sort=…
  const sale = params.get('akcija') === '1';
  const drop = params.get('drop') === '1';
  const top = params.get('top') === '1';
  const brandParam = params.get('brend') ?? '';
  const tagParam = params.get('tag') ?? '';
  const brands = useMemo(() => brandParam.split(',').map((b) => b.trim()).filter(Boolean), [brandParam]);
  const tags = useMemo(() => tagParam.split(',').map((b) => b.trim().toLowerCase()).filter(Boolean), [tagParam]);
  const sort = sortFromParam(params.get('sort'));
  const tagName = (id: string) => (id === 'meshkuj' ? t('men') : id === 'femra' ? t('women') : tagLabel(id));

  usePageTitle(
    category ? l(category.name) : slug ? t('notFoundTitle') : brands.length === 1 ? brands[0] : tags.length === 1 ? tagName(tags[0]) : drop ? ts('nav_drop') : top ? t('topTitle') : sale ? ts('sale') : ts('nav_products'),
  );

  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [drawer, setDrawer] = useState(false);

  const patchParams = useCallback(
    (patch: Record<string, string | null>, replace = false) =>
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const [k, v] of Object.entries(patch)) (v ? next.set(k, v) : next.delete(k));
          return next;
        },
        { replace, preventScrollReset: true },
      ),
    [setParams],
  );
  const setSale = (v: boolean) => patchParams({ akcija: v ? '1' : null });
  const setDrop = (v: boolean) => patchParams({ drop: v ? '1' : null });
  const setTop = (v: boolean) => patchParams({ top: v ? '1' : null });
  const setTags = (v: string[]) => patchParams({ tag: v.length ? v.join(',') : null });
  const setBrands = (v: string[]) => patchParams({ brend: v.length ? v.join(',') : null });
  const setSort = (v: SortKey) => patchParams({ sort: sortToParam(v) }, true);

  /* ---------------------------- Derived ----------------------------- */
  const scope = useMemo(() => (category ? products.filter((p) => p.categoryId === category.id) : products), [products, category]);
  const ctx: MatchCtx = useMemo(() => ({ sale, drop, top, brands, tags }), [sale, drop, top, brands, tags]);
  const results = useMemo(() => sortProducts(scope.filter((p) => passes(p, filters, ctx)), sort, l, lang), [scope, filters, ctx, sort, l, lang]);
  const facets = useMemo(() => computeFacets(scope, filters, ctx, categories), [scope, filters, ctx, categories]);
  const nActive = activeCount(filters, ctx);

  // "Show more" pagination — resets whenever the result set changes
  const sig = `${JSON.stringify(filters)}|${sale}|${drop}|${top}|${brandParam}|${tagParam}|${sort}`;
  const [paging, setPaging] = useState({ sig, n: PAGE });
  const limit = paging.sig === sig ? paging.n : PAGE;
  const shown = results.slice(0, limit);

  // Between the cards, only while nothing is filtered: print your name, the next drop, the next category
  const stories: Record<number, ReactNode> = {};
  if (nActive === 0 && shown.length >= 6) {
    const jersey = scope.find((p) => p.printBack?.cut && p.stock > 0);
    const at = categories.findIndex((c) => c.id === category?.id);
    const next = categories[(at + 1) % categories.length];
    const tiles = [jersey && <PrintTile jersey={jersey} />, <DropTile />].filter(Boolean);
    [4, 10].forEach((i, k) => i < shown.length && (stories[i] = tiles[k]));
    // the last row has a hole of two: fill it with the way on
    if ((shown.length + Object.keys(stories).length * 2) % 4 === 2 && next && next.id !== category?.id) stories[shown.length] = <NextTile category={next} products={products} />;
  }

  const clearAll = () => {
    setFilters(EMPTY_FILTERS);
    patchParams({ akcija: null, drop: null, top: null, brend: null, tag: null });
  };

  /* ------------------------- Active pills --------------------------- */
  const pills: Pill[] = [];
  if (drop) pills.push({ key: 'drop', tone: 'brand', label: <><Zap className="h-3.5 w-3.5" /> {t('freshDrop')}</>, onRemove: () => setDrop(false) });
  if (top) pills.push({ key: 'top', tone: 'brand', label: <><Flame className="h-3.5 w-3.5" /> {t('bestsellers')}</>, onRemove: () => setTop(false) });
  for (const g of tags) pills.push({ key: `t-${g}`, label: tagName(g), onRemove: () => setTags(tags.filter((x) => x !== g)) });
  if (sale) pills.push({ key: 'sale', tone: 'brand', label: <><Percent className="h-3.5 w-3.5" /> {t('onSale')}</>, onRemove: () => setSale(false) });
  for (const b of brands) pills.push({ key: `b-${b}`, label: b, onRemove: () => setBrands(brands.filter((x) => x !== b)) });
  for (const s of filters.sizes) pills.push({ key: `s-${s}`, label: `${t('size')}: ${s}`, onRemove: () => setFilters({ ...filters, sizes: filters.sizes.filter((x) => x !== s) }) });
  for (const id of filters.cats) {
    const c = categories.find((x) => x.id === id);
    if (c) pills.push({ key: `c-${id}`, label: l(c.name), onRemove: () => setFilters({ ...filters, cats: filters.cats.filter((x) => x !== id) }) });
  }
  if (filters.price) {
    const [a, b] = filters.price;
    pills.push({ key: 'price', label: `${money(a, lang, { decimals: false })} – ${money(b, lang, { decimals: false })}`, onRemove: () => setFilters({ ...filters, price: null }) });
  }
  for (const a of filters.avail) pills.push({ key: `a-${a}`, label: t(a === 'stock' ? 'inStock' : 'soldOut'), onRemove: () => setFilters({ ...filters, avail: filters.avail.filter((x) => x !== a) }) });

  /* --------------------------- Not found ---------------------------- */
  if (slug && !category) {
    return (
      <NotFoundBlock
        title={t('notFoundTitle')}
        text={t('notFoundText')}
        actions={
          <ButtonLink to="/proizvodi" variant="light" size="lg" shape="rounded" className="h-14 rounded-none!" iconRight={<ArrowRight className="h-4 w-4" />}>
            {ts('nav_products')}
          </ButtonLink>
        }
      >
        <CategoryTiles />
      </NotFoundBlock>
    );
  }

  const saleEmpty = sale && results.length === 0 && scope.length > 0 && facets.sale === 0 && activeCount(filters, { ...ctx, sale: false }) === 0;
  const dm = dmUrl(settings);

  return (
    <>
      {category ? (
        <CategoryBanner category={category} products={scope} />
      ) : (
        <AllHeader products={products} sale={sale} drop={drop} top={top} brand={brands.length === 1 ? brands[0] : undefined} tag={tags.length === 1 ? tags[0] : undefined} count={results.length} />
      )}
      <CategoryChips
        categories={categories}
        products={products}
        active={category?.id ?? null}
        sale={sale}
        drop={drop}
        params={params}
        onToggleSale={() => setSale(!sale)}
        onToggleDrop={() => setDrop(!drop)}
      />

      {/* the toolbar sticks only as long as there are products beside it */}
      <div>
        {/* Toolbar — sticky under the header */}
        <div className="sticky top-[60px] z-30 border-b border-line bg-paper lg:top-[68px]">
          <div className="container-x flex items-center gap-2 py-2.5 sm:gap-3">
            <FilterButton count={nActive} onClick={() => setDrawer(true)} />
            <SizeChips sizes={facets.sizes} value={filters.sizes} onChange={(sizes) => setFilters({ ...filters, sizes })} className="ml-2 hidden flex-nowrap lg:flex" />
            <p className="ml-auto hidden text-[13px] font-semibold text-muted sm:block" aria-live="polite">
              <span className="text-ink">{countLabel(t, lang, results.length)}</span>
              {nActive > 0 && scope.length !== results.length && <span> / {scope.length}</span>}
            </p>
            <SortSelect value={sort} onChange={setSort} compact className="max-sm:ml-auto max-sm:min-w-0 max-sm:flex-1 sm:w-[230px]" />
          </div>
        </div>

        <section className="container-x pt-5">
          <FilterPills pills={pills} onClear={clearAll} className="mb-5" />

          {results.length > 0 ? (
            <>
              <div key={sort} className="grid grid-flow-row-dense grid-cols-2 gap-x-2 gap-y-8 sm:gap-x-3 sm:gap-y-10 md:grid-cols-3 xl:grid-cols-4">
                {shown.map((p, i) => (
                  <Fragment key={p.id}>
                    {stories[i] && <div className="col-span-2 max-sm:mb-2">{stories[i]}</div>}
                    <div className="animate-fade-up motion-reduce:animate-none" style={{ animationDelay: `${Math.min(i % PAGE, 11) * 40}ms` }}>
                      <ProductCard product={p} priority={i < 8} />
                    </div>
                  </Fragment>
                ))}
                {stories[shown.length] && <div className="col-span-2">{stories[shown.length]}</div>}
              </div>
              {results.length > shown.length && (
                <div className="mt-14 flex flex-col items-center">
                  <p className="text-[13px] font-medium text-muted">{t('shownOf', { a: shown.length, b: results.length })}</p>
                  <div className="mt-3 h-[3px] w-52 overflow-hidden bg-ink/10">
                    <div className="h-full bg-ink transition-[width] duration-500" style={{ width: `${(shown.length / results.length) * 100}%` }} />
                  </div>
                  <Button variant="outline" size="lg" shape="rounded" className="mt-6 rounded-none!" onClick={() => setPaging({ sig, n: limit + PAGE })}>
                    {t('loadMore', { n: Math.min(PAGE, results.length - shown.length) })}
                  </Button>
                </div>
              )}
            </>
          ) : saleEmpty ? (
            <EmptyState
              className="border-2 border-dashed border-line"
              icon={<Percent className="h-6 w-6" />}
              title={t('emptySaleTitle')}
              text={t('emptySaleText')}
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  <Button variant="dark" shape="rounded" className="rounded-none!" onClick={() => setSale(false)}>
                    {t('allInCategory')}
                  </Button>
                  <ButtonLink to={shopHref(null, params, { akcija: '1' })} variant="outline" shape="rounded" className="rounded-none!">
                    {t('allOnSale')}
                  </ButtonLink>
                </div>
              }
            />
          ) : (
            <EmptyState
              className="border-2 border-dashed border-line"
              icon={<SearchX className="h-6 w-6" />}
              title={t('emptyTitle')}
              text={t('emptyText')}
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  <Button variant="dark" shape="rounded" className="rounded-none!" icon={<RotateCcw className="h-4 w-4" />} onClick={clearAll}>
                    {t('resetFilters')}
                  </Button>
                  {dm && (
                    <a href={dm} target="_blank" rel="noreferrer" className={cn('inline-flex h-11 items-center gap-2 border border-ink/20 px-5 text-sm font-semibold text-ink hover:border-ink')}>
                      <InstagramIcon className="h-4 w-4" /> {ts('dmCta')}
                    </a>
                  )}
                </div>
              }
            />
          )}
        </section>
      </div>

      <HelpBand model={category?.id === 'cat-duksa' || tags.includes('femra') ? 'yellow' : 'crew'} />

      {/* Filter drawer (all screen sizes) */}
      <Drawer
        open={drawer}
        onClose={() => setDrawer(false)}
        side="right"
        width="max-w-[420px]"
        title={
          <span className="inline-flex items-center gap-2.5 font-display text-[20px] font-extrabold uppercase tracking-[0.04em] [font-stretch:75%]">
            {t('filters')}
            {nActive > 0 && <span className="grid h-6 min-w-6 place-items-center rounded-full bg-brand-600 px-1.5 font-sans text-[12px] font-bold text-white">{nActive}</span>}
          </span>
        }
        footer={
          <div className="flex gap-2.5 pb-[env(safe-area-inset-bottom)]">
            <Button variant="outline" size="lg" shape="rounded" onClick={clearAll} disabled={nActive === 0} className="rounded-none! px-5">
              {t('clear')}
            </Button>
            <Button variant="dark" size="lg" shape="rounded" className="flex-1 rounded-none!" onClick={() => setDrawer(false)}>
              {t('showResults', { what: countLabel(t, lang, results.length) })}
            </Button>
          </div>
        }
      >
        <div className="px-5 pb-4 sm:px-6">
          <FilterPanel
            filters={filters}
            setFilters={setFilters}
            sale={sale}
            setSale={setSale}
            drop={drop}
            setDrop={setDrop}
            top={top}
            setTop={setTop}
            tags={tags}
            setTags={setTags}
            brands={brands}
            setBrands={setBrands}
            facets={facets}
            categories={categories}
            showCategories={!category}
          />
        </div>
      </Drawer>
    </>
  );
}
