import { useMemo, type ReactNode } from 'react';
import { Link } from 'react-router';
import { toast } from 'sonner';
import { ArrowRight, ArrowUpRight, Copy, Phone } from 'lucide-react';
import type { HomeSection, Product } from '@/lib/types';
import { Accent, Accordion, Img, Reveal } from '@/components/ui/misc';
import { ButtonLink, buttonClass, type ButtonVariant } from '@/components/ui/Button';
import { InstagramIcon, WhatsAppIcon } from '@/components/brand/Social';
import { waHref } from '@/site/components/quote';
import { SectionHeading } from '@/site/components/SectionHeading';
import { ProductCard } from '@/site/components/ProductCard';
import { Countdown } from '@/site/components/utility/Countdown';
import { dmUrl, igHandle, igUrl, isFreshDrop, tagHref } from '@/site/components/utility/shop';
import { defineDict, useDict, useL, useLang } from '@/i18n';
import { site } from '@/i18n/site';
import { useDb } from '@/store/db';
import { useActiveProducts, useCategories, useSettings } from '@/store/hooks';
import { isOnSale } from '@/lib/pricing';
import { siteDate } from '@/site/components/dates';
import { cn } from '@/lib/utils';
import { pluralOne } from '@/site/components/utility/shared';

type DataOf<T extends HomeSection['type']> = Extract<HomeSection, { type: T }>['data'];

const H = defineDict({
  me: {
    useCode: 'Kod za popust',
    copied: 'Kod je kopiran',
    allProducts: 'Sve',
    pieceOne: '{n} komad',
    pieceMany: '{n} komada',
    shopDrop: 'Pogledaj ceo drop',
    shopAll: 'Pogledaj sve',
    shopAllN: 'Svih {n}',
    saleCount: '{n} komada sa pravom starom cenom — dok ima zaliha.',
    see: 'Pogledaj',
    readMore: 'Pročitaj',
    minRead: '{n} min čitanja',
    allPosts: 'Svi tekstovi',
    helpTitle: 'Nisi našao odgovor?',
    helpText: 'Piši nam na Instagramu — tamo primamo porudžbine i pitanja.',
    follow: 'Prati nas',
    seeJerseys: 'Pogledaj dresove',
    personalise: 'Dodaj ime i broj',
    step: 'Korak',
    illustrations: 'Ilustracije komada iz prodavnice — prave fotografije stižu sa Instagrama.',
    dropLive: 'Drop je počeo',
  },
  sq: {
    useCode: 'Kodi për zbritje',
    copied: 'Kodi u kopjua',
    allProducts: 'Të gjitha',
    pieceOne: '{n} pjesë',
    pieceMany: '{n} pjesë',
    shopDrop: 'Shiko gjithë drop-in',
    shopAll: 'Shiko të gjitha',
    shopAllN: 'Të gjitha {n}',
    saleCount: '{n} pjesë me çmimin e vjetër real — derisa të mbarojnë.',
    see: 'Shiko',
    readMore: 'Lexo',
    minRead: '{n} min lexim',
    allPosts: 'Të gjitha shkrimet',
    helpTitle: 'Nuk e gjete përgjigjen?',
    helpText: 'Na shkruaj në Instagram — aty marrim porositë dhe pyetjet.',
    follow: 'Na ndiq',
    seeJerseys: 'Shiko dresat',
    personalise: 'Shto emrin & numrin',
    step: 'Hapi',
    illustrations: 'Ilustrime të pjesëve të dyqanit — fotot reale vijnë nga Instagram-i.',
    dropLive: 'Drop-i nisi',
  },
  en: {
    useCode: 'Discount code',
    copied: 'Code copied',
    allProducts: 'All',
    pieceOne: '{n} piece',
    pieceMany: '{n} pieces',
    shopDrop: 'Shop the whole drop',
    shopAll: 'See all',
    shopAllN: 'All {n}',
    saleCount: '{n} pieces with their real old price — while they last.',
    see: 'Shop',
    readMore: 'Read',
    minRead: '{n} min read',
    allPosts: 'All posts',
    helpTitle: 'Didn’t find your answer?',
    helpText: 'Message us on Instagram — that’s where we take orders and questions.',
    follow: 'Follow us',
    seeJerseys: 'Shop jerseys',
    personalise: 'Add name & number',
    step: 'Step',
    illustrations: 'Illustrations of the shop’s pieces — real photos come from Instagram.',
    dropLive: 'The drop is live',
  },
});

const EXTERNAL = /^(?:https?:|mailto:|tel:)/i;

/** Router link for in-app paths, new tab for anything external (Instagram DM, WhatsApp…). */
function SmartLink({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  return EXTERNAL.test(href) ? (
    <a href={href} target="_blank" rel="noreferrer" className={className}>
      {children}
    </a>
  ) : (
    <Link to={href} className={className}>
      {children}
    </Link>
  );
}

const cta = (variant: ButtonVariant, className?: string) =>
  buttonClass({ variant, size: 'lg', shape: 'rounded', className: cn('rounded-none! h-14 px-8 text-[15px] uppercase tracking-[0.06em]', className) });

/* ------------------------------------------------------------------ */
/* Brand / USP ticker                                                  */
/* ------------------------------------------------------------------ */
export function TrustSection({ data }: { data: DataOf<'trust'>; overlap?: boolean }) {
  const l = useL();
  const items = data.items.filter((it) => l(it.title).trim());
  if (!items.length) return null;
  const reps = Math.max(1, Math.ceil(10 / items.length));
  const row = Array.from({ length: reps }, () => items).flat();
  const render = (k: string) => (
    <div className="flex shrink-0 items-center" aria-hidden={k === 'b' || undefined} inert={k === 'b' || undefined}>
      {row.map((it, i) => (
        <span key={`${k}-${i}`} className="flex shrink-0 items-center gap-8 pr-8 sm:gap-12 sm:pr-12">
          <span className="display whitespace-nowrap text-[30px] text-ink sm:text-[46px]">
            {l(it.title)}
            {l(it.text) && <span className="ml-3 text-ink/40">{l(it.text)}</span>}
          </span>
          <span className="text-[18px] text-brand-600 sm:text-[26px]">✦</span>
        </span>
      ))}
    </div>
  );
  return (
    <section className="group mb-20 overflow-hidden border-b-2 border-ink bg-paper py-4 sm:mb-28 sm:py-6">
      <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused] motion-reduce:animate-none" style={{ animationDuration: `${Math.max(40, row.length * 4)}s` }}>
        {render('a')}
        {render('b')}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Category tiles (4:5)                                                */
/* ------------------------------------------------------------------ */
export function CategoriesSection({ data }: { data: DataOf<'categories'> }) {
  const l = useL();
  const h = useDict(H);
  const lang = useLang();
  const cats = useCategories();
  const products = useActiveProducts();
  return (
    <section className="pb-20 sm:pb-28">
      <div className="container-x">
        <Reveal>
          <SectionHeading
            eyebrow={l(data.eyebrow)}
            title={l(data.title)}
            subtitle={l(data.subtitle)}
            action={
              <ButtonLink to="/proizvodi" variant="outline" shape="rounded" className="rounded-none!" iconRight={<ArrowRight className="h-4 w-4" />}>
                {h('shopAll')}
              </ButtonLink>
            }
          />
        </Reveal>
        <div className="mt-10 grid grid-cols-2 gap-2 sm:mt-14 sm:gap-3 md:grid-cols-3 xl:grid-cols-6">
          {cats.map((c, i) => {
            const n = products.filter((p) => p.categoryId === c.id).length;
            return (
              <Reveal key={c.id} delay={(i % 6) * 60}>
                <Link to={`/proizvodi/${c.slug}`} className="group relative block aspect-[4/5] overflow-hidden bg-sand">
                  <Img src={c.image} small alt={l(c.name)} className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.04]" />
                  <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink/80 via-ink/25 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3.5 text-white sm:p-5">
                    <div className="min-w-0">
                      <div className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-white/70">{h(pluralOne(n, lang) ? 'pieceOne' : 'pieceMany', { n })}</div>
                      <h3 className="display mt-1 text-[22px] min-[400px]:text-[26px] sm:text-[34px] xl:text-[26px]">{l(c.name)}</h3>
                    </div>
                    <span className="mb-1 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-ink transition-transform duration-300 group-hover:-rotate-45 max-sm:hidden xl:hidden 2xl:grid">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Product grid (Fresh Drop by default)                                */
/* ------------------------------------------------------------------ */
type FeatMode = DataOf<'featured'>['mode'];

const newest = (a: Product, b: Product) => b.createdAt.localeCompare(a.createdAt);
const inStockFirst = (a: Product, b: Product) => Number(a.stock <= 0) - Number(b.stock <= 0);

export function pickProducts(products: Product[], mode: FeatMode, ids: string[]) {
  switch (mode) {
    case 'sale':
      return products.filter(isOnSale).sort((a, b) => inStockFirst(a, b) || b.sold - a.sold);
    case 'new': {
      // Fresh Drop = the `new` badge; without any, simply the newest pieces
      const drop = products.filter(isFreshDrop).sort(newest);
      return drop.length ? drop : [...products].sort((a, b) => inStockFirst(a, b) || newest(a, b));
    }
    case 'manual':
      return ids.map((id) => products.find((p) => p.id === id)).filter(Boolean) as Product[];
    default: {
      // Bestsellers of the month = the shop's banner pieces (badge), then the best sellers
      const top = products.filter((p) => p.badges.includes('bestseller'));
      const rest = products.filter((p) => !p.badges.includes('bestseller')).sort((a, b) => inStockFirst(a, b) || b.sold - a.sold);
      return [...top.sort((a, b) => inStockFirst(a, b) || b.sold - a.sold), ...rest];
    }
  }
}

const MORE: Record<FeatMode, string> = { new: '/drop', sale: '/proizvodi?akcija=1', bestsellers: '/proizvodi?top=1', manual: '/proizvodi' };
/** The shop's own "Bestsellers of the month" flat-lay (their banner without the baked-in text). */
const BESTSELLERS_PICTURE = '/images/hero/bestsellers.webp';

export function FeaturedSection({ data }: { data: DataOf<'featured'> }) {
  const l = useL();
  const h = useDict(H);
  const products = useActiveProducts();
  const list = useMemo(() => pickProducts(products, data.mode, data.productIds), [products, data.mode, data.productIds]);
  if (!list.length) return null;
  const more = MORE[data.mode];
  const total = data.mode === 'sale' ? list.length : 0;
  const label = data.mode === 'new' ? h('shopDrop') : total ? h('shopAllN', { n: total }) : h('shopAll');

  if (data.mode === 'bestsellers') {
    const shown = list.slice(0, 4);
    return (
      <section className="pb-20 sm:pb-28">
        <div className="bg-ink py-16 text-white sm:py-24">
          <div className="container-x">
            <Reveal>
              <SectionHeading
                tone="light"
                eyebrow={l(data.eyebrow)}
                title={l(data.title)}
                action={
                  <ButtonLink to={more} variant="light" shape="rounded" className="rounded-none!" iconRight={<ArrowRight className="h-4 w-4" />}>
                    {h('shopAll')}
                  </ButtonLink>
                }
              />
            </Reveal>
            <div className="mt-10 grid grid-cols-2 gap-x-2 gap-y-8 sm:mt-14 sm:gap-x-3 lg:grid-cols-4">
              <Reveal className="col-span-2 lg:row-span-2">
                <Link to={more} className="group relative block aspect-[4/3] overflow-hidden bg-ink-soft lg:aspect-auto lg:h-full">
                  <Img src={BESTSELLERS_PICTURE} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.2s] group-hover:scale-[1.03]" />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
                    <div className="display text-[40px] text-white sm:text-[56px]">Streetwear.</div>
                    <div className="display text-[40px] text-white sm:text-[56px]">Football culture.</div>
                    <div className="display text-[40px] text-brand-500 sm:text-[56px]">Racing heritage.</div>
                  </div>
                </Link>
              </Reveal>
              {shown.map((p, i) => (
                <Reveal key={p.id} delay={(i % 2) * 80}>
                  <ProductCard product={p} tone="light" priority={i < 2} />
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  const shown = list.slice(0, 8);
  return (
    <section className="pb-20 sm:pb-28">
      <div className="container-x">
        <Reveal>
          <SectionHeading
            eyebrow={l(data.eyebrow)}
            title={l(data.title)}
            subtitle={data.mode === 'sale' ? h('saleCount', { n: total }) : undefined}
            action={
              <ButtonLink to={more} variant="dark" shape="rounded" className="rounded-none!" iconRight={<ArrowRight className="h-4 w-4" />}>
                {label}
              </ButtonLink>
            }
          />
        </Reveal>
        <div className="mt-10 grid grid-cols-2 gap-x-2 gap-y-8 sm:mt-14 sm:gap-x-3 sm:gap-y-12 lg:grid-cols-4">
          {shown.map((p, i) => (
            <Reveal key={p.id} delay={(i % 4) * 60}>
              <ProductCard product={p} priority={i < 4} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Next drop — countdown (also read by /drop)                          */
/* ------------------------------------------------------------------ */
export function PromoSection({ data }: { data: DataOf<'promo'> }) {
  const l = useL();
  const h = useDict(H);
  const href = data.cta.href.trim() || '/drop';
  return (
    <section className="pb-20 sm:pb-28">
      <Reveal>
        <div className="relative isolate overflow-hidden bg-ink text-white">
          {data.image && (
            <>
              <Img src={data.image} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-45!" />
              <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/85 to-ink/30" />
            </>
          )}
          <div className="container-x grid gap-10 py-16 sm:py-24 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-16">
            <div className="max-w-2xl">
              <div className="eyebrow text-brand-400!">{l(data.eyebrow)}</div>
              <h2 className="display mt-4 text-[48px] text-white sm:text-[76px] lg:text-[92px]">
                <Accent text={l(data.title)} accentClassName="text-brand-500!" />
              </h2>
              {l(data.text) && <p className="mt-5 max-w-lg text-[16px] leading-relaxed text-white/70">{l(data.text)}</p>}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <SmartLink href={href} className={cta('light', 'max-sm:w-full')}>
                  {l(data.cta.label)} <ArrowRight className="h-4 w-4" />
                </SmartLink>
                {data.code && (
                  <button
                    onClick={() => {
                      void navigator.clipboard?.writeText(data.code);
                      toast.success(h('copied'), { description: data.code });
                    }}
                    className="group inline-flex h-14 items-center gap-3 border border-dashed border-white/40 px-5 text-left text-white transition hover:border-white"
                    title={h('useCode')}
                  >
                    <span className="text-[11px] font-semibold uppercase leading-tight tracking-[0.14em] text-white/55">{h('useCode')}</span>
                    <span className="font-mono text-[15px] font-bold tracking-wider">{data.code}</span>
                    <Copy className="h-4 w-4 opacity-60 group-hover:opacity-100" />
                  </button>
                )}
              </div>
            </div>
            {data.endsAt && <Countdown endsAt={data.endsAt} tone="light" size="lg" liveLabel={h('dropLive')} />}
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Editorial band with product tiles (services section: Dresa, Racing) */
/* ------------------------------------------------------------------ */
// A tile links to the product whose photo it uses (any photo of it). An item with a /images/hero picture becomes the
// band's backdrop instead of a tile. The main button goes to what the tiles have in common: one category → that
// category, all racing → the racing tag, otherwise the shop.
export function ServicesSection({ data }: { data: DataOf<'services'> }) {
  const l = useL();
  const h = useDict(H);
  const products = useActiveProducts();
  const cats = useCategories();
  const cover = data.items.find((it) => it.image.includes('/images/hero/'));
  const tiles = useMemo(
    () =>
      data.items
        .filter((it) => it !== cover)
        .map((it) => {
          const base = it.image.replace(/-sm(\.webp)$/, '$1');
          return { ...it, product: products.find((x) => x.images.includes(base)) };
        }),
    [data.items, cover, products],
  );
  const linked = tiles.map((x) => x.product).filter(Boolean) as Product[];
  const catIds = [...new Set(linked.map((p) => p.categoryId))];
  const cat = catIds.length === 1 ? cats.find((c) => c.id === catIds[0]) : undefined;
  const racing = linked.length > 0 && linked.every((p) => p.tags?.includes('racing'));
  const main = cat ? { to: `/proizvodi/${cat.slug}`, label: `${h('see')} ${l(cat.name)}` } : racing ? { to: tagHref('racing'), label: `${h('see')} Racing` } : { to: '/proizvodi', label: h('shopAll') };
  const personalise = linked.find((p) => p.options.some((o) => o.id === 'print') && !p.quoteOnly && p.stock > 0);

  return (
    <section className="pb-20 sm:pb-28">
      <div className="relative isolate overflow-hidden bg-ink text-white">
        {cover && (
          <>
            <Img src={cover.image} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-50!" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/80 to-ink/30" />
          </>
        )}
        <div className="container-x grid gap-12 py-16 sm:py-24 lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:gap-16">
          <Reveal>
            <div className="eyebrow text-brand-400!">{l(data.eyebrow)}</div>
            <h2 className="display mt-4 text-[52px] text-white sm:text-[80px] lg:text-[92px]">
              <Accent text={l(data.title)} accentClassName="text-brand-500!" />
            </h2>
            {l(data.subtitle) && <p className="mt-5 max-w-md text-[16px] leading-relaxed text-white/70">{l(data.subtitle)}</p>}
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to={main.to} className={cta('light', 'max-sm:w-full')}>
                {main.label} <ArrowRight className="h-4 w-4" />
              </Link>
              {personalise && (
                <Link to={`/proizvod/${personalise.slug}`} className={cta('outlineLight', 'max-sm:w-full')}>
                  {h('personalise')}
                </Link>
              )}
            </div>
          </Reveal>
          {tiles.length > 0 && (
            <div className="grid grid-cols-2 gap-2 sm:gap-3">
              {tiles.slice(0, 4).map((it, i) => (
                <Reveal key={i} delay={i * 70}>
                  <Link to={it.product ? `/proizvod/${it.product.slug}` : main.to} className="group block">
                    <div className="relative aspect-square overflow-hidden bg-sand">
                      <Img src={it.image} small alt={l(it.title)} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                      {it.product && it.product.stock <= 0 && (
                        <span className="absolute left-2 top-2 bg-ink px-2 py-1 font-display text-[11px] font-extrabold uppercase text-white [font-stretch:75%]">Sold out</span>
                      )}
                    </div>
                    <div className="mt-2.5 flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="display truncate text-[20px] text-white sm:text-[26px]">{l(it.title)}</div>
                        {l(it.text) && <div className="mt-0.5 truncate text-[12.5px] text-white/60 sm:text-[13px]">{l(it.text)}</div>}
                      </div>
                      <ArrowUpRight className="mt-1 h-5 w-5 shrink-0 text-white/40 transition-colors group-hover:text-white" />
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* "Si porosit" — three steps                                          */
/* ------------------------------------------------------------------ */
export function ProcessSection({ data }: { data: DataOf<'process'> }) {
  const l = useL();
  const h = useDict(H);
  return (
    <section className="pb-20 sm:pb-28">
      <div className="container-x">
        <Reveal>
          <SectionHeading eyebrow={l(data.eyebrow)} title={l(data.title)} />
        </Reveal>
        <ol className={cn('mt-10 grid border-t-2 border-ink sm:mt-14', data.steps.length === 4 ? 'md:grid-cols-2 lg:grid-cols-4' : 'md:grid-cols-3')}>
          {data.steps.map((s, i) => (
            <Reveal as="li" key={i} delay={i * 100} className="border-b border-line py-8 md:border-b-0 md:py-10 md:pr-8 md:[&:not(:first-child)]:border-l md:[&:not(:first-child)]:pl-8">
              <div className="flex items-baseline justify-between">
                <span className="display text-[88px] leading-[0.8] text-ink sm:text-[112px]">{String(i + 1).padStart(2, '0')}</span>
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted">
                  {h('step')} {i + 1}
                </span>
              </div>
              <h3 className="display mt-6 text-[30px] text-ink sm:text-[34px]">{l(s.title)}</h3>
              <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-muted">{l(s.text)}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/** No project gallery for a streetwear shop — the section renders nothing (kept for the homepage builder). */
export function ProjectsSection(_props: { data: DataOf<'projects'> }) {
  return null;
}

/* ------------------------------------------------------------------ */
/* Stats — big facts next to a picture (off by default; no invented numbers) */
/* ------------------------------------------------------------------ */
export function StatsSection({ data }: { data: DataOf<'stats'> }) {
  const l = useL();
  return (
    <section className="pb-20 sm:pb-28">
      <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <Reveal className="relative">
          <div className="aspect-[4/5] overflow-hidden bg-sand">
            <Img src={data.image} alt="" className="h-full w-full object-cover" />
          </div>
        </Reveal>
        <div>
          {l(data.quote) && <p className="display text-[40px] text-ink sm:text-[56px]">{l(data.quote)}</p>}
          <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-10">
            {data.items.map((s, i) => (
              <Reveal key={i} delay={i * 90} className="border-t-2 border-ink pt-5">
                <div className="display text-[64px] leading-none text-ink sm:text-[84px]">{s.value}</div>
                <p className="mt-3 max-w-[22ch] text-[14.5px] leading-snug text-muted">{l(s.label)}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
export function BlogSection({ data }: { data: DataOf<'blog'> }) {
  const l = useL();
  const lang = useLang();
  const h = useDict(H);
  const all = useDb((s) => s.posts);
  const posts = useMemo(() => all.filter((p) => p.published).slice(0, 3), [all]);
  if (!posts.length) return null;
  return (
    <section className="pb-20 sm:pb-28">
      <div className="container-x">
        <Reveal>
          <SectionHeading
            eyebrow={l(data.eyebrow)}
            title={l(data.title)}
            action={
              <ButtonLink to="/savjeti" variant="outline" shape="rounded" className="rounded-none!" iconRight={<ArrowRight className="h-4 w-4" />}>
                {h('allPosts')}
              </ButtonLink>
            }
          />
        </Reveal>
        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {posts.map((p, i) => (
            <Reveal key={p.id} delay={i * 90}>
              <Link to={`/savjeti/${p.slug}`} className="group block">
                <div className="aspect-[4/3] overflow-hidden bg-sand">
                  <Img src={p.cover} small alt="" className="h-full w-full object-cover transition-transform duration-[1.2s] group-hover:scale-105" />
                </div>
                <div className="mt-4 flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
                  <span className="text-ink">{l(p.tag)}</span>
                  <span>{siteDate(p.publishedAt, lang, { short: true })}</span>
                  <span>·</span>
                  <span>{h('minRead', { n: p.readMinutes })}</span>
                </div>
                <h3 className="display mt-2 text-[30px] text-ink transition-colors group-hover:text-brand-600">{l(p.title)}</h3>
                <p className="mt-2 line-clamp-2 text-[15px] leading-relaxed text-muted">{l(p.excerpt)}</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
export function FaqSection({ data }: { data: DataOf<'faq'> }) {
  const l = useL();
  const h = useDict(H);
  const t = useDict(site);
  const settings = useSettings();
  const dm = dmUrl(settings);
  const phone = (settings.phone ?? '').trim();
  const wa = (settings.whatsapp ?? '').trim();
  return (
    <section className="pb-20 sm:pb-28">
      <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.35fr] lg:gap-20">
        <Reveal>
          <SectionHeading eyebrow={l(data.eyebrow)} title={l(data.title)} />
          <div className="mt-10 border-2 border-ink p-6 sm:p-7">
            <h3 className="display text-[28px] text-ink">{h('helpTitle')}</h3>
            <p className="mt-2 text-[15px] text-muted">{h('helpText')}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {dm && (
                <a href={dm} target="_blank" rel="noreferrer" className={buttonClass({ variant: 'dark', shape: 'rounded', className: 'rounded-none!' })}>
                  <InstagramIcon className="h-4 w-4" /> {t('dmCta')}
                </a>
              )}
              {/* Phone / WhatsApp only once the shop adds them in CMS → Konfigurimet */}
              {wa && (
                <a href={waHref(settings, t('waGeneral'))} target="_blank" rel="noreferrer" className={buttonClass({ variant: 'outline', shape: 'rounded', className: 'rounded-none!' })}>
                  <WhatsAppIcon className="h-4 w-4" /> WhatsApp
                </a>
              )}
              {phone && (
                <a href={`tel:${phone.replace(/\s/g, '')}`} className={buttonClass({ variant: 'outline', shape: 'rounded', className: 'rounded-none!' })}>
                  <Phone className="h-4 w-4" /> {phone}
                </a>
              )}
            </div>
          </div>
        </Reveal>
        <Reveal delay={120}>
          <Accordion items={data.items.map((it) => ({ title: l(it.q), content: l(it.a) }))} />
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Instagram band — our own garment illustrations, no posts / likes / follower counts */
/* ------------------------------------------------------------------ */
export function InstagramSection({ data }: { data: DataOf<'instagram'> }) {
  const l = useL();
  const h = useDict(H);
  const settings = useSettings();
  const url = igUrl(settings);
  const handle = igHandle(settings);
  const images = data.images.filter(Boolean);
  if (!url || !images.length) return null;
  return (
    <section className="pb-20 sm:pb-28">
      <div className="container-x">
        <Reveal>
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <a href={url} target="_blank" rel="noreferrer" className="display inline-flex items-center gap-3 text-[44px] text-ink transition-colors hover:text-brand-600 sm:text-[72px] lg:text-[88px]">
                @{handle}
              </a>
              {l(data.title) && (
                <p className="mt-2 text-[17px] font-semibold text-ink-soft">
                  <Accent text={l(data.title)} accentClassName="font-sans! font-semibold" />
                </p>
              )}
            </div>
            <a href={url} target="_blank" rel="noreferrer" className={cta('dark', 'self-start md:self-auto')}>
              <InstagramIcon className="h-[18px] w-[18px]" /> {h('follow')}
            </a>
          </div>
        </Reveal>
        <div className="mt-10 grid grid-cols-3 gap-1.5 sm:gap-2 md:grid-cols-6">
          {images.map((src, i) => (
            <Reveal key={i} delay={i * 50}>
              <a href={url} target="_blank" rel="noreferrer" className="group relative block aspect-[4/5] overflow-hidden bg-sand" aria-label={`Instagram @${handle}`}>
                <Img src={src} small alt="" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <span className="absolute inset-0 grid place-items-center bg-ink/0 text-white opacity-0 transition group-hover:bg-ink/45 group-hover:opacity-100">
                  <InstagramIcon className="h-7 w-7" />
                </span>
              </a>
            </Reveal>
          ))}
        </div>
        <p className="mt-3 text-[12px] text-muted">{h('illustrations')}</p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Final call to action                                                */
/* ------------------------------------------------------------------ */
export function CtaSection({ data }: { data: DataOf<'cta'> }) {
  const l = useL();
  const t = useDict(site);
  const settings = useSettings();
  const dm = dmUrl(settings);
  return (
    <section id="kerkesa" className="scroll-mt-28">
      <Reveal>
        <div className="container-x">
          <div className="relative isolate grid overflow-hidden border-2 border-ink bg-paper lg:grid-cols-[1.15fr_0.85fr]">
            <div className="relative z-10 p-7 sm:p-12 lg:p-16">
              <div className="eyebrow">{l(data.eyebrow)}</div>
              <h2 className="display mt-4 text-[52px] text-ink sm:text-[80px] lg:text-[96px]">
                <Accent text={l(data.title)} />
              </h2>
              {l(data.text) && <p className="mt-5 max-w-md text-[16px] leading-relaxed text-muted">{l(data.text)}</p>}
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/drop" className={cta('dark', 'max-sm:w-full')}>
                  {t('nav_drop')} <ArrowRight className="h-4 w-4" />
                </Link>
                {dm && (
                  <a href={dm} target="_blank" rel="noreferrer" className={cta('outline', 'max-sm:w-full')}>
                    <InstagramIcon className="h-[18px] w-[18px]" /> {t('dmCta')}
                  </a>
                )}
              </div>
            </div>
            {data.image && (
              <div className="relative min-h-[300px] border-ink max-lg:border-t-2 lg:border-l-2">
                <Img src={data.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
              </div>
            )}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
