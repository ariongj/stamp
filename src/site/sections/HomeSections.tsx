import { useMemo, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { toast } from 'sonner';
import { useInView, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'motion/react';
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
import { discountPct, isOnSale } from '@/lib/pricing';
import { pctLabel } from '@/site/components/Price';
import { Burst, Rays } from '@/site/motion/Burst';
import { Kinetic } from '@/site/motion/Kinetic';
import { Tape } from '@/site/motion/Tape';
import { DropRail } from './DropRail';
import { LiveJersey } from './LiveJersey';
import { Lookbook } from './Lookbook';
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
    dropLive: 'The drop is live',
  },
});

/** Text on a strip in the shop's own colour: brand-500 always keeps 4.5 : 1 against ink (lib/color.ts). */
const TAPE_TEXT = 'text-ink';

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
  return (
    <section className="relative z-10 mb-16 sm:mb-24">
      <Tape className="border-y-2 border-ink bg-brand-500 py-3 sm:py-4" speed={2.4}>
        {row.map((it, i) => (
          <span key={i} className="flex shrink-0 items-center gap-8 pr-8 sm:gap-12 sm:pr-12">
            <span className={cn('display whitespace-nowrap text-[34px] sm:text-[54px]', TAPE_TEXT)}>
              {l(it.title)}
              {l(it.text) && <span className="ml-3 opacity-60">{l(it.text)}</span>}
            </span>
            <span className={cn('text-[18px] sm:text-[26px]', TAPE_TEXT)}>✦</span>
          </span>
        ))}
      </Tape>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Categories: one panel is always open, the others are squeezed        */
/* ------------------------------------------------------------------ */
export function CategoriesSection({ data }: { data: DataOf<'categories'> }) {
  const l = useL();
  const h = useDict(H);
  const cats = useCategories();
  const products = useActiveProducts();
  const lang = useLang();
  const [open, setOpen] = useState(0);
  const list = useRef<HTMLUListElement>(null);
  // Phones: the panel in the middle of the screen opens by itself while scrolling (the list keeps its height)
  const { scrollYProgress } = useScroll({ target: list, offset: ['start 45%', 'end 65%'] });
  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    if (window.matchMedia('(max-width: 1023px)').matches) setOpen(Math.min(cats.length - 1, Math.max(0, Math.floor(p * cats.length))));
  });
  return (
    <section className="pb-20 sm:pb-28">
      <div className="container-x">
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
      </div>
      <div className="cats-box mt-8 px-1.5 sm:mt-12">
        <ul ref={list} className="cats" style={{ ['--n' as string]: cats.length }}>
          {cats.map((c, i) => {
            const n = products.filter((p) => p.categoryId === c.id).length;
            const on = i === open;
            return (
              <li key={c.id} style={{ ['--i' as string]: i, ['--len' as string]: l(c.name).length }} data-open={on || undefined} data-after={i > open || undefined} onMouseEnter={() => setOpen(i)} onFocus={() => setOpen(i)}>
                <Link to={`/proizvodi/${c.slug}`} className="group relative block h-full overflow-hidden bg-ink text-white">
                  <span className="cats-photo absolute inset-0">
                    <Img src={c.image} alt="" className="h-full w-full object-cover" />
                  </span>
                  <span className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/10 to-transparent" />
                  <span className={cn('absolute inset-0 bg-ink/50 transition-opacity duration-500', on && 'opacity-0')} />
                  <h3 className="sr-only">{l(c.name)}</h3>
                  <span aria-hidden className="cats-label display absolute left-4 top-0 flex h-[84px] items-end whitespace-nowrap pb-4 sm:left-6 lg:hidden">
                    {l(c.name)}
                  </span>
                  <span aria-hidden className={cn('cats-wide display absolute bottom-6 left-6 hidden whitespace-nowrap transition-opacity duration-300 lg:block', on ? 'delay-150' : 'opacity-0')}>
                    {l(c.name)}
                  </span>
                  <span aria-hidden className={cn('cats-tall display absolute bottom-6 left-6 hidden rotate-180 whitespace-nowrap transition-opacity duration-300 [writing-mode:vertical-rl] lg:block', on ? 'opacity-0' : 'delay-150')}>
                    {l(c.name)}
                  </span>
                  <span className={cn('absolute right-0 top-0 flex items-center p-4 transition-opacity duration-300 sm:p-6', on ? 'delay-200' : 'opacity-0')}>
                    <span className="grid h-12 place-items-center bg-ink/80 px-4 text-[12px] font-bold uppercase tracking-[0.14em] max-sm:hidden">{h(pluralOne(n, lang) ? 'pieceOne' : 'pieceMany', { n })}</span>
                    <span className="grid h-12 w-12 place-items-center bg-brand-500 text-ink">
                      <ArrowRight className="h-6 w-6 transition-transform duration-300 group-hover:-rotate-45" />
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Product grid (New Drop by default)                                */
/* ------------------------------------------------------------------ */
type FeatMode = DataOf<'featured'>['mode'];

const newest = (a: Product, b: Product) => b.createdAt.localeCompare(a.createdAt);
const inStockFirst = (a: Product, b: Product) => Number(a.stock <= 0) - Number(b.stock <= 0);

export function pickProducts(products: Product[], mode: FeatMode, ids: string[]) {
  switch (mode) {
    case 'sale':
      return products.filter(isOnSale).sort((a, b) => inStockFirst(a, b) || b.sold - a.sold);
    case 'new': {
      // New Drop = the `new` badge; without any, simply the newest pieces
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
/** The big picture beside the bestsellers. */
const BESTSELLERS_PICTURE = '/images/look/kick.webp';

/** Two crossing tapes with every reduced piece and its real discount. */
function SaleTapes({ products }: { products: Product[] }) {
  const l = useL();
  const row = products.filter((p) => discountPct(p) > 0);
  if (!row.length) return null;
  const items = Array.from({ length: Math.max(1, Math.ceil(8 / row.length)) }, () => row).flat();
  const strip = (cls: string) =>
    items.map((p, i) => (
      <span key={i} className={cn('display flex shrink-0 items-center gap-4 whitespace-nowrap pr-10 text-[30px] sm:text-[46px]', cls)}>
        {l(p.name)} <span className="bg-ink px-2 text-white">{pctLabel(discountPct(p))}</span>
      </span>
    ));
  return (
    <div className="relative mb-14 h-[170px] overflow-hidden sm:mb-20 sm:h-[260px]" aria-hidden>
      <Tape reverse speed={2.6} className="absolute -inset-x-4 top-1/2 -mt-[30px] rotate-[4deg] bg-ink py-3 sm:-mt-[42px] sm:py-4">
        {strip('text-white [&>span]:bg-brand-500 [&>span]:text-ink')}
      </Tape>
      <Tape speed={2.6} className="absolute -inset-x-4 top-1/2 -mt-[30px] -rotate-[3deg] bg-brand-500 py-3 sm:-mt-[42px] sm:py-4">
        {strip(TAPE_TEXT)}
      </Tape>
    </div>
  );
}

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

  if (data.mode === 'new') return <DropRail products={list.slice(0, 9)} eyebrow={l(data.eyebrow)} title={l(data.title)} href={more} label={label} />;

  const shown = list.slice(0, 8);
  return (
    <section className="pb-20 sm:pb-28">
      {data.mode === 'sale' && <SaleTapes products={list} />}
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
  const still = !!useReducedMotion();
  const href = data.cta.href.trim() || '/drop';
  return (
    <section className="mb-20 sm:mb-28">
      <div className="relative isolate overflow-hidden bg-ink text-white">
        {data.image ? (
          <>
            <Img src={data.image} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-55!" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/60 to-ink/70" />
          </>
        ) : (
          <Rays still={still} className="-z-10 opacity-45" />
        )}
        <div className="container-x flex flex-col items-center py-20 text-center sm:py-28">
          <div className="eyebrow text-brand-400!">{l(data.eyebrow)}</div>
          <h2 className="display mt-3 text-[52px] text-white sm:text-[92px] lg:text-[128px]">
            <Kinetic text={l(data.title)} accentClassName="text-brand-500" />
          </h2>
          {data.endsAt && <Countdown endsAt={data.endsAt} tone="light" size="xl" bare liveLabel={h('dropLive')} className="mt-8 flex flex-col items-center sm:mt-10" />}
          {l(data.text) && <p className="mt-7 max-w-lg text-[16px] leading-relaxed text-white/80">{l(data.text)}</p>}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 max-sm:w-full">
            <SmartLink href={href} className={cta('light', 'max-sm:w-full')}>
              {l(data.cta.label)} <ArrowRight className="h-4 w-4" />
            </SmartLink>
            {data.code && (
              <button
                onClick={() => {
                  void navigator.clipboard?.writeText(data.code);
                  toast.success(h('copied'), { description: data.code });
                }}
                className="group inline-flex h-14 items-center gap-3 border border-dashed border-white/40 bg-ink/60 px-5 text-left text-white transition hover:border-white"
                title={h('useCode')}
              >
                <span className="text-[11px] font-semibold uppercase leading-tight tracking-[0.14em] text-white/70">{h('useCode')}</span>
                <span className="font-mono text-[15px] font-bold tracking-wider">{data.code}</span>
                <Copy className="h-4 w-4 opacity-60 group-hover:opacity-100" />
              </button>
            )}
          </div>
        </div>
      </div>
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

  // Jerseys that can carry a name → the shopper types it right here
  const jerseys = linked.filter((p) => p.printBack?.cut && p.stock > 0);
  if (jerseys.length) return <LiveJersey jerseys={jerseys} eyebrow={l(data.eyebrow)} title={l(data.title)} subtitle={l(data.subtitle)} allHref={main.to} />;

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
              <Kinetic text={l(data.title)} accentClassName="text-brand-500" />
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
                    <div className="relative aspect-[4/5] overflow-hidden bg-sand">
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
/* Lookbook: photos with tappable points that open the piece (CMS → Projects) */
/* ------------------------------------------------------------------ */
export function ProjectsSection({ data }: { data: DataOf<'projects'> }) {
  const l = useL();
  const all = useDb((s) => s.projects);
  const looks = useMemo(() => all.filter((p) => p.featured && p.image), [all]);
  if (!looks.length) return null;
  return <Lookbook looks={looks} eyebrow={l(data.eyebrow)} title={l(data.title)} subtitle={l(data.subtitle)} />;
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
/* Instagram band — product photos, no posts / likes / follower counts */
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
      </div>
      <Tape className="mt-10" speed={2}>
        {[...images, ...(images.length < 8 ? images : [])].map((src, i) => (
          <a key={i} href={url} target="_blank" rel="noreferrer" tabIndex={i < images.length ? undefined : -1} className="group relative mr-2 block aspect-[4/5] w-[56vw] shrink-0 overflow-hidden bg-sand sm:mr-3 sm:w-[300px]" aria-label={`Instagram @${handle}`}>
            <Img src={src} alt="" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
            <span className="absolute inset-0 grid place-items-center bg-ink/0 text-white opacity-0 transition group-hover:bg-ink/45 group-hover:opacity-100">
              <InstagramIcon className="h-9 w-9" />
            </span>
          </a>
        ))}
      </Tape>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Final call to action: the clothes that flew away come back           */
/* ------------------------------------------------------------------ */
export function CtaSection({ data }: { data: DataOf<'cta'> }) {
  const l = useL();
  const t = useDict(site);
  const settings = useSettings();
  const still = !!useReducedMotion();
  const dm = dmUrl(settings);
  const hero = useDb((s) => s.home.find((x) => x.type === 'hero'));
  const pieces = (hero?.type === 'hero' ? hero.data.slides.map((x) => x.pieces ?? []).find((x) => x.length > 0) : undefined) ?? [];
  const ref = useRef<HTMLElement>(null);
  const seen = useInView(ref);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 90%', 'center center'] });
  const back = useTransform(scrollYProgress, (p) => 1.1 * (1 - p));
  return (
    <section id="kerkesa" ref={ref} className="relative isolate scroll-mt-28 overflow-hidden bg-ink text-white">
      <Rays still={still} className="-z-20 opacity-60" />
      {pieces.length > 0 ? (
        <Burst pieces={pieces.slice(0, 6)} burstKey="cta" progress={back} still={still} paused={!seen} className="-z-10" />
      ) : (
        data.image && <Img src={data.image} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-40!" />
      )}
      <div className="hero-core container-x flex min-h-[620px] flex-col items-center justify-center py-28 text-center sm:min-h-[760px]">
        <div className="eyebrow rounded-full bg-ink/80 px-3.5 py-1.5 text-brand-400!">{l(data.eyebrow)}</div>
        <h2 className="display mt-3 max-w-[12ch] text-[64px] text-white sm:text-[112px] lg:text-[148px]">
          <Kinetic text={l(data.title)} accentClassName="text-brand-500" />
        </h2>
        {l(data.text) && <p className="mt-5 max-w-md text-[16px] font-medium leading-relaxed text-white/85">{l(data.text)}</p>}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/drop" className={cta('light')}>
            {t('nav_drop')} <ArrowRight className="h-4 w-4" />
          </Link>
          {dm && (
            <a href={dm} target="_blank" rel="noreferrer" className={cta('outlineLight', 'bg-ink/70')}>
              <InstagramIcon className="h-[18px] w-[18px]" /> {t('dmCta')}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
