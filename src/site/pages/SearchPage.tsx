import { useReducedMotion } from 'motion/react';
import { useDeferredValue, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router';
import { ArrowRight, ArrowUpRight, ChevronDown, Search, SearchX, Sparkles, X } from 'lucide-react';
import type { Product } from '@/lib/types';
import { Accent, Img } from '@/components/ui/misc';
import { ButtonLink } from '@/components/ui/Button';
import { Breadcrumbs } from '@/site/components/SectionHeading';
import { Burst, Rays } from '@/site/motion/Burst';
import { LEADS, castOf } from '@/site/motion/cast';
import { usePageTitle } from '@/site/layout/SiteLayout';
import { CategoryTiles } from '@/site/components/utility/CategoryTiles';
import { ProductGrid } from '@/site/components/utility/ProductGrid';
import { PopBand } from '@/site/motion/Stage';
import { POPULAR_SEARCHES, diverseBestsellers, pluralOne } from '@/site/components/utility/shared';
import { priceByDm } from '@/site/components/Price';
import { InstagramIcon } from '@/components/brand/Social';
import { dmUrl } from '@/site/components/utility/shop';
import { buttonClass } from '@/components/ui/Button';
import { defineDict, useDict, useL, useLang } from '@/i18n';
import { site } from '@/i18n/site';
import { useActiveProducts, useCategories, useSettings } from '@/store/hooks';
import { searchProducts } from '@/lib/search';
import { basePrice } from '@/lib/pricing';
import { cn } from '@/lib/utils';

const T = defineDict({
  me: {
    title: 'Pretraga',
    eyebrow: 'Pretraži prodavnicu',
    placeholder: 'Šta tražiš?',
    submit: 'Traži',
    clear: 'Obriši pretragu',
    resultOne: '{n} rezultat',
    resultMany: '{n} rezultata',
    forQuery: 'za „{q}”',
    productOne: '{n} komad',
    productMany: '{n} komada',
    startCount: 'Pretraži {count} — trenerke, jakne, windbreakere, dresove, dukseve i majice.',
    inCategories: 'Kategorije',
    all: 'Sve',
    wholeCategory: 'Cela kategorija',
    sortLabel: 'Sortiraj',
    sort_relevance: 'Najrelevantnije',
    sort_popular: 'Najprodavanije',
    sort_priceAsc: 'Cena: od najniže',
    sort_priceDesc: 'Cena: od najviše',
    popular: 'Najtraženije',
    startTitle: 'Odakle *krećeš*?',
    startText: 'Izaberi popularnu pretragu ili kreni od kategorije.',
    browse: 'Kategorije',
    allProducts: 'Sve',
    noTitle: 'Ništa za *to*',
    noText: 'Za „{q}” trenutno nemamo komad. Proveri pravopis ili probaj kraći pojam — npr. boju ili liniju.',
    tryPopular: 'Probaj nešto od najtraženijeg',
    bestsellers: 'Bestsellers *of the month*',
    related: 'Možda ti se *sviđa* i ovo',
    customEyebrow: 'Nisi našao?',
    customTitle: 'Piši nam u DM — *možda ga imamo*',
    customText: 'Nije sve na sajtu. Pošalji nam ime ili sliku komada na Instagramu i javljamo ti cenu i veličine.',
    customCta: 'Kontakt',
  },
  sq: {
    title: 'Kërkimi',
    eyebrow: 'Kërko në dyqan',
    placeholder: 'Çfarë kërkon?',
    submit: 'Kërko',
    clear: 'Pastro kërkimin',
    resultOne: '{n} rezultat',
    resultMany: '{n} rezultate',
    forQuery: 'për „{q}”',
    productOne: '{n} pjesë',
    productMany: '{n} pjesë',
    startCount: 'Kërko mes {count} — trenerka, jakne, windbreakers, dresa, duksa dhe maica.',
    inCategories: 'Kategoritë',
    all: 'Të gjitha',
    wholeCategory: 'Gjithë kategoria',
    sortLabel: 'Rendit',
    sort_relevance: 'Më të përshtatshmet',
    sort_popular: 'Më të shiturat',
    sort_priceAsc: 'Çmimi: nga më i ulëti',
    sort_priceDesc: 'Çmimi: nga më i larti',
    popular: 'Më të kërkuarat',
    startTitle: 'Nga *fillon*?',
    startText: 'Zgjidh një kërkim popullor ose nis nga një kategori.',
    browse: 'Kategoritë',
    allProducts: 'Të gjitha',
    noTitle: 'Asgjë për *këtë*',
    noText: 'Për „{q}” nuk kemi pjesë tani. Kontrollo drejtshkrimin ose provo një fjalë më të shkurtër — p.sh. ngjyrën ose linjën.',
    tryPopular: 'Provo diçka nga më të kërkuarat',
    bestsellers: 'Bestsellers *of the month*',
    related: 'Mund të të *pëlqejë* edhe',
    customEyebrow: 'Nuk e gjete?',
    customTitle: 'Na shkruaj në DM — *ndoshta e kemi*',
    customText: 'Jo gjithçka është në faqe. Na dërgo emrin ose foton e pjesës në Instagram dhe të kthejmë çmimin dhe madhësitë.',
    customCta: 'Kontakt',
  },
  en: {
    title: 'Search',
    eyebrow: 'Search the shop',
    placeholder: 'What are you looking for?',
    submit: 'Search',
    clear: 'Clear search',
    resultOne: '{n} result',
    resultMany: '{n} results',
    forQuery: 'for “{q}”',
    productOne: '{n} piece',
    productMany: '{n} pieces',
    startCount: 'Search {count} — tracksuits, jackets, windbreakers, jerseys, hoodies and tees.',
    inCategories: 'Categories',
    all: 'All',
    wholeCategory: 'Whole category',
    sortLabel: 'Sort',
    sort_relevance: 'Best match',
    sort_popular: 'Bestselling',
    sort_priceAsc: 'Price: lowest first',
    sort_priceDesc: 'Price: highest first',
    popular: 'Popular searches',
    startTitle: 'Where do you *start*?',
    startText: 'Pick a popular search or start from a category.',
    browse: 'Categories',
    allProducts: 'All',
    noTitle: 'Nothing for *that*',
    noText: 'We don’t have anything for “{q}” right now. Check the spelling or try a shorter term — a colour or a line, for example.',
    tryPopular: 'Try one of the popular searches',
    bestsellers: 'Bestsellers *of the month*',
    related: 'You might *also like*',
    customEyebrow: 'Not found?',
    customTitle: 'DM us — *we might have it*',
    customText: 'Not everything is on the site. Send us the name or a photo of the piece on Instagram and we’ll reply with price and sizes.',
    customCta: 'Contact',
  },
});

type Sort = 'relevance' | 'popular' | 'priceAsc' | 'priceDesc';
const SORTS: Sort[] = ['relevance', 'popular', 'priceAsc', 'priceDesc'];

function sortProducts(list: Product[], sort: Sort) {
  // Sold-out pieces always after the ones you can buy
  const soldLast = (a: Product, b: Product) => Number(a.stock <= 0) - Number(b.stock <= 0);
  switch (sort) {
    case 'popular':
      return [...list].sort((a, b) => soldLast(a, b) || b.sold - a.sold);
    // "Price by DM" items (no price) go after the priced ones in both directions
    case 'priceAsc':
      return [...list].sort((a, b) => Number(priceByDm(a)) - Number(priceByDm(b)) || basePrice(a) - basePrice(b));
    case 'priceDesc':
      return [...list].sort((a, b) => Number(priceByDm(a)) - Number(priceByDm(b)) || basePrice(b) - basePrice(a));
    default:
      return [...list].sort(soldLast);
  }
}

/** Two-way sync between the search box and `?q=` (debounced, replaces history). */
function useQueryParam() {
  const [params, setParams] = useSearchParams();
  const urlQ = params.get('q') ?? '';
  const [value, setValue] = useState(urlQ);
  const [pushed, setPushed] = useState(urlQ);
  const [seen, setSeen] = useState(urlQ);

  // The URL changed from outside (header search overlay, back button) → adopt it.
  if (urlQ !== seen) {
    setSeen(urlQ);
    if (urlQ !== pushed) {
      setPushed(urlQ);
      setValue(urlQ);
    }
  }

  useEffect(() => {
    const v = value.trim();
    if (v === pushed) return;
    const id = window.setTimeout(() => {
      setPushed(v);
      setParams(v ? { q: v } : {}, { replace: true, preventScrollReset: true });
    }, 280);
    return () => window.clearTimeout(id);
  }, [value, pushed, setParams]);

  return { value, setValue, urlQ };
}

export default function SearchPage() {
  const t = useDict(T);
  const ts = useDict(site);
  const l = useL();
  const lang = useLang();
  const settings = useSettings();
  const products = useActiveProducts();
  const cats = useCategories();
  const { value, setValue, urlQ } = useQueryParam();
  const input = useRef<HTMLInputElement>(null);
  const [sort, setSort] = useState<Sort>('relevance');
  const [catFilter, setCatFilter] = useState<string | null>(null);

  usePageTitle(urlQ ? `${t('title')}: ${urlQ}` : t('title'));

  const q = useDeferredValue(value.trim());
  const results = useMemo(() => searchProducts(products, cats, q, lang), [products, cats, q, lang]);

  // Categories the results fall into, most hits first
  const groups = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of results) m.set(p.categoryId, (m.get(p.categoryId) ?? 0) + 1);
    return cats.filter((c) => m.has(c.id)).map((c) => ({ cat: c, n: m.get(c.id)! })).sort((a, b) => b.n - a.n);
  }, [results, cats]);

  const activeCat = groups.find((g) => g.cat.id === catFilter)?.cat ?? null;
  const shown = useMemo(
    () => sortProducts(activeCat ? results.filter((p) => p.categoryId === activeCat.id) : results, sort),
    [results, activeCat, sort],
  );

  const popular = useMemo(
    () => POPULAR_SEARCHES[lang].map((term) => ({ term, n: searchProducts(products, cats, term, lang).length })).filter((s) => s.n > 0),
    [products, cats, lang],
  );
  const bestsellers = useMemo(() => {
    const top = products.filter((p) => p.badges.includes('bestseller') && p.stock > 0);
    return [...top, ...diverseBestsellers(products.filter((p) => !top.includes(p) && p.stock > 0), 8)].slice(0, 4);
  }, [products]);
  // Few hits → suggest neighbours from the same categories so the page never feels thin
  const related = useMemo(() => {
    if (results.length === 0 || results.length >= 8) return [];
    const ids = new Set(results.map((p) => p.id));
    const catIds = new Set(results.map((p) => p.categoryId));
    return products.filter((p) => catIds.has(p.categoryId) && !ids.has(p.id)).sort((a, b) => b.sold - a.sold).slice(0, 4);
  }, [results, products]);

  const count = (n: number, one: 'resultOne' | 'productOne', many: 'resultMany' | 'productMany') => t(pluralOne(n, lang) ? one : many, { n });

  const pickSuggestion = (term: string) => {
    setValue(term);
    setCatFilter(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const hasQuery = q.length > 0;
  const still = !!useReducedMotion();
  const found = useMemo(() => castOf(results.length ? results : products, results.length ? [] : LEADS.top), [results, products]);
  const noResults = hasQuery && results.length === 0;

  return (
    <>
      {/* ---------------------------------------------------------------- Search header */}
      <section className="relative isolate overflow-hidden bg-ink text-white">
        {/* what is found flies around; every new search is a new explosion */}
        <div className="absolute inset-y-0 right-0 -z-10 w-[46%] max-lg:hidden">
          <div className="absolute inset-0 overflow-hidden">
            <Rays still={still} className="opacity-70" />
            <div className="absolute inset-0 bg-gradient-to-r from-ink to-transparent to-45%" />
          </div>
          <Burst pieces={found.pieces} model={found.model} front={found.front} burstKey={`${found.model}${found.front}${found.pieces.join()}`} still={still} />
        </div>
        <div className="container-x pb-10 pt-5 sm:pb-14 sm:pt-7 lg:min-h-[420px] lg:pr-[44%]">
          <Breadcrumbs tone="light" items={[{ label: t('title') }]} />
          <h1 className="sr-only">{urlQ ? `${t('title')}: ${urlQ}` : t('title')}</h1>
          <div className="eyebrow mb-4 mt-12 text-brand-400! sm:mt-20">{t('eyebrow')}</div>

          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              input.current?.blur();
            }}
            className="group flex items-center gap-3 border-b-2 border-white/70 pb-3 transition-colors focus-within:border-white sm:gap-5 sm:pb-4"
          >
            <Search className="h-6 w-6 shrink-0 text-white/60 transition-colors group-focus-within:text-white sm:h-9 sm:w-9" strokeWidth={1.75} />
            <input
              ref={input}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={t('placeholder')}
              aria-label={t('placeholder')}
              autoFocus={!value}
              enterKeyHint="search"
              autoComplete="off"
              spellCheck={false}
              className="display min-w-0 flex-1 bg-transparent text-[36px] leading-tight text-white outline-none placeholder:text-white/45 sm:text-[60px] lg:text-[72px]"
            />
            {value && (
              <button
                type="button"
                onClick={() => {
                  setValue('');
                  input.current?.focus();
                }}
                aria-label={t('clear')}
                title={t('clear')}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-white transition-colors hover:bg-white/15 sm:h-12 sm:w-12"
              >
                <X className="h-5 w-5 sm:h-6 sm:w-6" />
              </button>
            )}
            <button
              type="submit"
              className="hidden h-12 shrink-0 items-center gap-2 bg-paper px-6 font-display text-[15px] font-extrabold uppercase tracking-[0.06em] text-ink transition-colors [font-stretch:75%] hover:bg-white sm:inline-flex"
            >
              {t('submit')}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Summary + sort */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <p className="text-[15px] text-white/75" aria-live="polite">
              {hasQuery ? (
                <>
                  <span className="font-bold text-white">{count(results.length, 'resultOne', 'resultMany')}</span> {t('forQuery', { q })}
                </>
              ) : (
                t('startCount', { count: count(products.length, 'productOne', 'productMany') })
              )}
            </p>
            {results.length > 1 && (
              <label className="relative inline-flex items-center gap-2 text-[13.5px] text-white/75">
                <span className="hidden sm:inline">{t('sortLabel')}:</span>
                <select
                  aria-label={t('sortLabel')}
                  value={sort}
                  onChange={(e) => setSort(e.target.value as Sort)}
                  className="h-10 cursor-pointer appearance-none border border-line bg-white pl-4 pr-10 text-[13.5px] font-semibold text-ink outline-none transition-colors hover:border-ink/30 focus:border-ink/40"
                >
                  {SORTS.map((s) => (
                    <option key={s} value={s}>
                      {t(`sort_${s}`)}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3.5 h-4 w-4 text-muted" />
              </label>
            )}
          </div>

          {/* Matching categories */}
          {groups.length > 0 && (
            <div className="no-scrollbar -mx-4 mt-6 flex items-center gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
              <span className="mr-1 hidden shrink-0 text-[11px] font-bold uppercase tracking-[0.18em] text-white/70 sm:inline">{t('inCategories')}</span>
              <Chip active={!activeCat} onClick={() => setCatFilter(null)}>
                {t('all')} <span className="tabular-nums">{results.length}</span>
              </Chip>
              {groups.map(({ cat, n }) => (
                <Chip key={cat.id} active={activeCat?.id === cat.id} onClick={() => setCatFilter(activeCat?.id === cat.id ? null : cat.id)} image={cat.image}>
                  {l(cat.name)} <span className="tabular-nums">{n}</span>
                </Chip>
              ))}
              {activeCat && (
                <Link to={`/proizvodi/${activeCat.slug}`} className="ml-1 inline-flex shrink-0 items-center gap-1 text-[13.5px] font-semibold text-white hover:text-brand-400">
                  {t('wholeCategory')} <ArrowUpRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ---------------------------------------------------------------- Body */}
      <div className="container-x pt-12 sm:pt-16">
        {hasQuery && !noResults && <ProductGrid products={shown} />}

        {related.length > 0 && (
          <section className="mt-16 border-t border-line pt-12 sm:mt-20 sm:pt-16">
            <h2 className="display mb-8 text-[30px] leading-[1.05] text-ink sm:text-[40px]">
              <Accent text={t('related')} />
            </h2>
            <ProductGrid products={related} />
          </section>
        )}

        {noResults && (
          <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="animate-fade-up lg:col-span-5">
              <span className="grid h-14 w-14 place-items-center bg-ink text-white">
                <SearchX className="h-6 w-6" />
              </span>
              <h2 className="display mt-6 text-[38px] leading-[1.04] text-ink sm:text-[48px]">
                <Accent text={t('noTitle')} />
              </h2>
              <p className="mt-4 max-w-md text-[16px] leading-relaxed text-muted">{t('noText', { q })}</p>
            </div>
            <div className="animate-fade-up border-2 border-ink bg-white p-5 [animation-delay:80ms] sm:p-8 lg:col-span-7">
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-muted">
                <Sparkles className="h-3.5 w-3.5 text-brand-600" /> {t('tryPopular')}
              </div>
              <Suggestions items={popular} onPick={pickSuggestion} className="mt-5" />
            </div>
          </div>
        )}

        {!hasQuery && (
          <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <h2 className="display text-[34px] leading-[1.05] text-ink sm:text-[44px]">
                <Accent text={t('startTitle')} />
              </h2>
              <p className="mt-3 max-w-md text-[16px] leading-relaxed text-muted">{t('startText')}</p>
            </div>
            <div className="lg:col-span-7">
              <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted">{t('popular')}</div>
              <Suggestions items={popular} onPick={pickSuggestion} className="mt-4" />
            </div>
          </div>
        )}

        {(noResults || !hasQuery) && (
          <section className="mt-16 sm:mt-20">
            <div className="mb-7 flex items-end justify-between gap-4">
              <h2 className="display text-[30px] leading-[1.05] text-ink sm:text-[40px]">
                <Accent text={t('browse')} />
              </h2>
              <Link to="/proizvodi" className="inline-flex shrink-0 items-center gap-1.5 text-[14px] font-semibold text-ink hover:text-brand-700">
                {t('allProducts')} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <CategoryTiles />
          </section>
        )}

        {(noResults || !hasQuery) && bestsellers.length > 0 && (
          <section className="mt-16 sm:mt-20">
            <h2 className="display mb-8 text-[30px] leading-[1.05] text-ink sm:text-[40px]">
              <Accent text={t('bestsellers')} />
            </h2>
            <ProductGrid products={bestsellers} />
          </section>
        )}

      </div>
      <PopBand eyebrow={t('customEyebrow')} title={t('customTitle')} text={t('customText')} model="/images/cut/model-crew.webp">
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                {dmUrl(settings) && (
                  <a href={dmUrl(settings)} target="_blank" rel="noreferrer" className={buttonClass({ variant: 'light', size: 'lg', shape: 'rounded', className: 'rounded-none! h-14 uppercase tracking-[0.06em]' })}>
                    <InstagramIcon className="h-[18px] w-[18px]" /> {ts('dmCta')}
                  </a>
                )}
                <ButtonLink to="/kontakt" variant="outlineLight" size="lg" shape="rounded" className="h-14 rounded-none! uppercase tracking-[0.06em]" iconRight={<ArrowRight className="h-4 w-4" />}>
                  {t('customCta')}
                </ButtonLink>
        </div>
      </PopBand>
    </>
  );
}

/* ------------------------------------------------------------------ */
function Chip({ active, onClick, image, children }: { active: boolean; onClick: () => void; image?: string; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'inline-flex h-10 shrink-0 items-center gap-2 border text-[13.5px] font-semibold transition-colors',
        image ? 'pl-1 pr-4' : 'px-4',
        active ? 'border-brand-600 bg-brand-600 text-white' : 'border-line bg-white text-ink hover:border-ink/30',
      )}
    >
      {image && (
        <span className="h-8 w-8 shrink-0 overflow-hidden bg-sand">
          <Img src={image} small alt="" className="h-full w-full object-cover" />
        </span>
      )}
      {children}
    </button>
  );
}

function Suggestions({ items, onPick, className }: { items: { term: string; n: number }[]; onPick: (term: string) => void; className?: string }) {
  return (
    <div className={cn('flex flex-wrap gap-2', className)}>
      {items.map(({ term, n }) => (
        <button
          key={term}
          type="button"
          onClick={() => onPick(term)}
          className="group inline-flex h-10 items-center gap-2 border border-line bg-white pl-3.5 pr-1.5 text-[13.5px] font-semibold sm:h-11 sm:gap-2.5 sm:pl-4 sm:pr-2 sm:text-[14px] text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"
        >
          <Search className="h-3.5 w-3.5 text-muted transition-colors group-hover:text-paper/70" />
          {term}
          <span className="grid h-7 min-w-7 place-items-center bg-paper px-1.5 max-sm:h-6 max-sm:min-w-6 text-[11.5px] font-bold tabular-nums text-muted ring-1 ring-line transition-colors group-hover:bg-white/15 group-hover:text-paper group-hover:ring-transparent">
            {n}
          </span>
        </button>
      ))}
    </div>
  );
}
