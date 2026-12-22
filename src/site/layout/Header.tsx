import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router';
import { ArrowRight, ArrowUpRight, ChevronDown, Heart, Menu, Search, Send, ShoppingBag } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Logo } from '@/components/brand/Logo';
import { LangSwitcher } from '@/components/LangSwitcher';
import { Img } from '@/components/ui/misc';
import { Drawer } from '@/components/ui/Overlay';
import { FacebookIcon, InstagramIcon } from '@/components/brand/Social';
import { useDict, useL } from '@/i18n';
import { site } from '@/i18n/site';
import { useUi } from '@/store/ui';
import { useActiveProducts, useCategories, usePlacements, useSettings } from '@/store/hooks';
import { isPromo, type NavNode } from '@/admin/components/menus/links';
import { useNavMenu } from '@/admin/components/menus/useNav';
import type { L10n } from '@/lib/types';
import { cn } from '@/lib/utils';
import { brandHref, brandRows, dmUrl, igUrl, type BrandRow } from '@/site/components/utility/shop';

/* ------------------------------------------------------------------ */
/* Main menu (CMS → Menus "main"), with the built-in links as fallback  */
/* ------------------------------------------------------------------ */
/** A header link, already in the shopper's language. */
interface NavItem {
  id: string;
  label: string;
  /** Router path or absolute URL; '' = heading without a link */
  to: string;
  external: boolean;
  type: NavNode['type'] | 'brands' | 'more';
  image?: string;
  sub?: string;
  children: NavItem[];
}

const toItem = (n: NavNode, l: (v: L10n) => string): NavItem => ({
  id: n.id,
  label: l(n.label),
  to: n.to,
  external: n.external,
  type: n.type,
  image: n.entity?.image,
  sub: n.entity?.subtitle ? l(n.entity.subtitle) || undefined : undefined,
  children: n.children.map((c) => toItem(c, l)),
});

const BRANDS_ID = 'nav-brands';
const isBrands = (n: NavItem) => n.type === 'brands';
const isMore = (n: NavItem) => n.type === 'more';
const promo = (n: NavItem) => n.type !== 'brands' && n.type !== 'more' && isPromo({ type: n.type, to: n.to });

/** Inline items before the rest folds into "Më shumë" (Linjat always stays). */
/** Links shown next to the logo at most; the rest folds into "Më shumë". The real number depends on the space (see fit). */
const MAX_INLINE = 8;

/**
 * Header main menu: the CMS menu when it has visible links, otherwise
 * New Drop · Meshkuj · Femra · Produktet ▾ (the categories) · Dresa · Racing.
 * A "Linjat" dropdown (the shop's lines with live counts) is always appended unless the menu already has one.
 */
function useMainNav(): NavItem[] {
  const nodes = useNavMenu('main');
  const cats = useCategories();
  const l = useL();
  const t = useDict(site);
  return useMemo(() => {
    const link = (id: string, to: string, label: string, type: NavItem['type'] = 'url'): NavItem => ({ id, label, to, external: false, type, children: [] });
    const catItem = (c: (typeof cats)[number]): NavItem => ({ ...link(c.id, `/proizvodi/${c.slug}`, l(c.name), 'category'), image: c.image, sub: l(c.tagline) });
    const jerseys = cats.find((c) => c.slug === 'dresa');
    const items: NavItem[] = nodes.length
      ? nodes.map((n) => toItem(n, l))
      : [
          link('nav-drop', '/drop', t('nav_drop')),
          link('nav-men', '/proizvodi?tag=meshkuj', t('nav_men')),
          link('nav-women', '/proizvodi?tag=femra', t('nav_women')),
          { ...link('nav-shop', '/proizvodi', t('nav_products')), children: cats.map(catItem) },
          ...(jerseys ? [{ ...catItem(jerseys), id: 'nav-jerseys' }] : []),
          link('nav-racing', '/proizvodi?tag=racing', t('nav_racing')),
        ];
    const hasBrands = items.some((n) => /brend|brand|linj|linij|\blines\b/i.test(`${n.label} ${n.to}`));
    return hasBrands ? items : [...items, { ...link(BRANDS_ID, '', t('nav_brands')), type: 'brands' }];
  }, [nodes, cats, l, t]);
}

const pathOf = (to: string) => to.split(/[?#]/)[0];
const isDrop = (n: Pick<NavItem, 'to'>) => pathOf(n.to) === '/drop';

/** Exact match incl. the query, so /proizvodi?tag=meshkuj and /proizvodi?tag=femra are told apart. */
function isHere(to: string, pathname: string, search: string) {
  if (!to || /^https?:/i.test(to)) return false;
  const [p, q = ''] = to.split('#')[0].split('?');
  if (p !== pathname) return pathname.startsWith(`${p}/`) && p.length > 1 && !q;
  const want = new URLSearchParams(q);
  const have = new URLSearchParams(search);
  return [...want.keys()].every((k) => have.get(k) === want.get(k)) && (!!q || !['tag', 'drop', 'top', 'akcija', 'brend'].some((k) => have.has(k)));
}

/** Highlight a dropdown parent while the shopper is inside one of its links. */
function inSection(n: NavItem, pathname: string, search: string) {
  return n.children.some((x) => !x.external && isHere(x.to, pathname, search));
}

/** Router link, external link or plain block (heading without a target). */
function NavTarget({ item, className, onClick, children }: { item: Pick<NavItem, 'to' | 'external'>; className?: string; onClick?: () => void; children: ReactNode }) {
  if (!item.to) return <div className={className}>{children}</div>;
  if (item.external)
    return (
      <a href={item.to} target="_blank" rel="noreferrer" onClick={onClick} className={className}>
        {children}
      </a>
    );
  return (
    <Link to={item.to} onClick={onClick} className={className}>
      {children}
    </Link>
  );
}

/** Small red "live" dot next to New Drop. */
const LiveDot = () => (
  <span className="relative flex h-2 w-2" aria-hidden>
    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-500 opacity-60 motion-reduce:hidden" />
    <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-600" />
  </span>
);

/* ------------------------------------------------------------------ */
/* Announcement ticker — live "bar" placements, settings as fallback    */
/* ------------------------------------------------------------------ */
function AnnouncementBar() {
  const settings = useSettings();
  const bar = usePlacements('bar');
  const l = useL();
  const items = useMemo(() => {
    const live = bar.filter((p) => p.title.me.trim() || p.title.sq.trim()).map((p) => ({ id: p.id, text: p.title, href: p.cta?.href?.trim() ?? '' }));
    return live.length ? live : settings.announcements.filter((a) => a.sq.trim() || a.me.trim()).map((text, n) => ({ id: `a${n}`, text, href: '' }));
  }, [bar, settings.announcements]);
  if (!items.length) return null;
  // One copy must be wider than the screen for a seamless loop → repeat short lists
  const reps = Math.max(1, Math.ceil(8 / items.length));
  const copy = Array.from({ length: reps }, () => items).flat();
  const itemCls = 'whitespace-nowrap font-display text-[13px] font-extrabold uppercase tracking-[0.08em] [font-stretch:75%]';
  const render = (it: (typeof items)[number], k: string) => (
    <span key={k} className="flex shrink-0 items-center gap-6 pr-6">
      {!it.href ? (
        <span className={itemCls}>{l(it.text)}</span>
      ) : /^(?:https?:|mailto:|tel:)/i.test(it.href) ? (
        <a href={it.href} target="_blank" rel="noreferrer" className={cn(itemCls, 'underline-offset-4 hover:underline')}>
          {l(it.text)}
        </a>
      ) : (
        <Link to={it.href} className={cn(itemCls, 'underline-offset-4 hover:underline')}>
          {l(it.text)}
        </Link>
      )}
      <span className="text-brand-500" aria-hidden>
        ✦
      </span>
    </span>
  );
  return (
    <div className="relative z-50 bg-ink text-paper">
      <div className="flex h-9 items-center">
        <div className="group relative h-full min-w-0 flex-1 overflow-hidden">
          <div className="flex h-full w-max animate-marquee items-center group-hover:[animation-play-state:paused] motion-reduce:animate-none" style={{ animationDuration: `${Math.max(30, copy.length * 5)}s` }}>
            <div className="flex items-center">{copy.map((it, i) => render(it, `a-${i}`))}</div>
            <div className="flex items-center" aria-hidden inert>
              {copy.map((it, i) => render(it, `b-${i}`))}
            </div>
          </div>
        </div>
        <div className="relative hidden h-full items-center bg-ink pl-3 pr-4 shadow-[-16px_0_16px_-4px_var(--color-ink)] md:flex lg:pr-6">
          <LangSwitcher tone="light" compact />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Dropdown panels                                                     */
/* ------------------------------------------------------------------ */
function BrandList({ rows, onClose, variant }: { rows: BrandRow[]; onClose: () => void; variant: 'panel' | 'drawer' }) {
  const t = useDict(site);
  const settings = useSettings();
  const dm = dmUrl(settings);
  return (
    <ul className={variant === 'panel' ? 'grid grid-cols-4 border-l border-t border-line xl:grid-cols-5' : 'grid grid-cols-2 gap-x-4 border-t border-line'}>
      {rows.map((b) => {
        const inner = (
          <>
            <span className={cn('display block truncate text-ink transition-colors group-hover:text-brand-600', variant === 'panel' ? 'text-[28px]' : 'text-[22px]')}>{b.name}</span>
            <span className={cn('inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em]', b.count ? 'text-muted' : 'text-brand-600')}>
              {t('brandPieces', { n: b.count })}
              {b.count ? <ArrowRight className="h-3 w-3" /> : <ArrowUpRight className="h-3 w-3" />}
            </span>
          </>
        );
        const cls = cn('group flex min-w-0', variant === 'panel' ? 'h-full flex-col justify-between gap-3 border-b border-r border-line px-4 py-3.5 transition-colors hover:bg-white' : 'flex-col border-b border-line py-2.5');
        return (
          <li key={b.name}>
            {b.count || !dm ? (
              <Link to={brandHref(b.name)} onClick={onClose} className={cls}>
                {inner}
              </Link>
            ) : (
              <a href={dm} target="_blank" rel="noreferrer" onClick={onClose} className={cls}>
                {inner}
              </a>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function MegaMenu({ item, onClose }: { item: NavItem; onClose: () => void }) {
  const t = useDict(site);
  const products = useActiveProducts();
  const rows = useMemo(() => brandRows(products), [products]);
  const tiles = item.children;
  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.2 }}
      className="absolute inset-x-0 top-full border-y border-line bg-paper shadow-[0_30px_60px_-30px_rgb(15_15_15/0.35)]"
    >
      <div className="container-x py-7">
        {isMore(item) ? (
          <ul className="grid grid-cols-4 gap-x-8 gap-y-1">
            {tiles.map((c) => (
              <li key={c.id}>
                <NavTarget item={c} onClick={onClose} className="display flex items-center justify-between gap-3 border-b border-line py-3 text-[26px] text-ink transition-colors hover:text-brand-600">
                  {c.label} <ArrowRight className="h-4 w-4 opacity-40" />
                </NavTarget>
              </li>
            ))}
          </ul>
        ) : isBrands(item) ? (
          <div className="grid grid-cols-[220px_1fr] items-stretch gap-6">
            <div className="flex flex-col justify-between py-1">
              <div>
                <div className="eyebrow">{t('nav_brands')}</div>
                <p className="display mt-3 text-[32px] text-ink">{t('brandsTitle')}</p>
              </div>
              <p className="text-[13px] leading-snug text-muted">{t('brandsNote')}</p>
            </div>
            <BrandList rows={rows} onClose={onClose} variant="panel" />
          </div>
        ) : (
          <div className="grid grid-cols-6 gap-3">
            {tiles.map((c) => (
              <NavTarget key={c.id} item={c} onClick={onClose} className="group block">
                <div className="relative aspect-square overflow-hidden bg-sand">
                  {c.image ? (
                    <Img src={c.image} small alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  ) : (
                    <span className="grid h-full w-full place-items-center text-ink-soft">
                      <ArrowUpRight className="h-6 w-6" />
                    </span>
                  )}
                </div>
                <div className={cn('mt-2.5 font-display text-[16px] font-extrabold uppercase leading-tight [font-stretch:75%]', promo(c) ? 'text-brand-600' : 'text-ink')}>{c.label}</div>
                {c.sub && <div className="mt-0.5 line-clamp-1 text-[12.5px] text-muted">{c.sub}</div>}
              </NavTarget>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Header                                                              */
/* ------------------------------------------------------------------ */
export function Header() {
  const t = useDict(site);
  const location = useLocation();
  const [mega, setMega] = useState<string | null>(null);
  const cartCount = useUi((s) => s.cart.reduce((n, i) => n + i.qty, 0));
  const wishCount = useUi((s) => s.wishlist.length);
  const dmCount = useUi((s) => s.quoteList.length);
  const setCartOpen = useUi((s) => s.setCartOpen);
  const setSearchOpen = useUi((s) => s.setSearchOpen);
  const [mobileOpen, setMobileOpen] = useState(false);
  const nav = useMainNav();
  const settings = useSettings();

  useEffect(() => {
    setMega(null);
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  const main = nav.filter((n) => !isBrands(n));
  const brandsItem = nav.find(isBrands);
  const more = (id: string, items: NavItem[]): NavItem => ({ id, label: t('nav_more'), to: '', external: false, type: 'more', children: items });

  // Shop names, languages and CMS menus all differ in length, so the menu is measured: as many links as fit stay
  // inline, the others fold into "Më shumë"; Linjat always stays last.
  const navRef = useRef<HTMLElement>(null);
  const rulerRef = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState(4);
  const labels = main.map((n) => n.label).join('|') + `|${brandsItem?.label ?? ''}|${settings.companyName}`;
  useLayoutEffect(() => {
    const measure = () => {
      // phones have the menu button instead; measuring there only holds up the first picture
      if (!window.matchMedia('(min-width: 1024px)').matches) return;
      const room = navRef.current?.clientWidth ?? 0;
      const w = [...(rulerRef.current?.children ?? [])].map((el) => (el as HTMLElement).offsetWidth);
      if (!room || w.length < 2) return;
      const [moreW, brandsW, ...items] = w;
      let used = brandsW;
      let n = 0;
      while (n < Math.min(items.length, MAX_INLINE) && used + items[n] + (n + 1 < items.length ? moreW : 0) <= room) used += items[n++];
      setFit(n);
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (navRef.current) ro.observe(navRef.current);
    void document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [labels]);
  const moreItem = main.length > fit ? more('nav-more', main.slice(fit)) : null;
  const all = [...nav, ...(moreItem ? [moreItem] : [])];
  const megaItem = mega ? all.find((n) => n.id === mega && (n.children.length || isBrands(n))) : undefined;

  const linkCls = (active: boolean, drop = false) =>
    cn(
      'relative inline-flex h-[68px] items-center gap-1.5 whitespace-nowrap px-2.5 font-display text-[15px] font-extrabold uppercase tracking-[0.05em] [font-stretch:75%] transition-colors xl:px-3.5',
      'after:absolute after:inset-x-2.5 after:bottom-0 after:h-[3px] after:origin-left after:bg-ink after:transition-transform after:duration-300 xl:after:inset-x-3.5',
      active ? 'text-ink after:scale-x-100' : 'text-ink/70 after:scale-x-0 hover:text-ink hover:after:scale-x-100',
      drop && 'text-brand-700! after:bg-brand-600',
    );

  const iconBtn = 'relative grid h-10 w-10 place-items-center rounded-full text-ink transition-colors hover:bg-ink/[0.06]';
  const count = (n: number, red = true) =>
    n > 0 && (
      <span key={n} className={cn('absolute right-0.5 top-0.5 grid h-[18px] min-w-[18px] animate-pop place-items-center rounded-full px-1 text-[10px] font-bold ring-2 ring-paper', red ? 'bg-brand-600 text-white' : 'bg-ink text-white')}>
        {n}
      </span>
    );

  const renderItem = (n: NavItem) =>
    n.children.length || isBrands(n) ? (
      <button
        key={n.id}
        type="button"
        onMouseEnter={() => setMega(n.id)}
        onClick={() => setMega((m) => (m === n.id ? null : n.id))}
        className={linkCls(inSection(n, location.pathname, location.search) || mega === n.id)}
        aria-expanded={mega === n.id}
      >
        {n.label}
        <ChevronDown className={cn('h-3.5 w-3.5 transition-transform', mega === n.id && 'rotate-180')} />
      </button>
    ) : n.external ? (
      <a key={n.id} href={n.to} target="_blank" rel="noreferrer" onMouseEnter={() => setMega(null)} className={linkCls(false)}>
        {n.label}
      </a>
    ) : (
      <Link key={n.id} to={n.to} onMouseEnter={() => setMega(null)} className={linkCls(isHere(n.to, location.pathname, location.search), isDrop(n))} aria-current={isHere(n.to, location.pathname, location.search) ? 'page' : undefined}>
        {isDrop(n) && <LiveDot />}
        {n.label}
      </Link>
    );

  return (
    <>
      <AnnouncementBar />
      <header className="sticky top-0 z-40 border-b border-line bg-paper" onMouseLeave={() => setMega(null)}>
        <div className="container-x flex h-[60px] items-center gap-2 sm:gap-3 lg:h-[68px]">
          <button className={cn(iconBtn, '-ml-2 lg:hidden')} onClick={() => setMobileOpen(true)} aria-label={t('menu')} aria-expanded={mobileOpen}>
            <Menu className="h-[22px] w-[22px]" />
          </button>
          <Link to="/" className="max-w-[44vw] shrink-0 sm:max-w-[260px]" aria-label={settings.companyName} onMouseEnter={() => setMega(null)}>
            <Logo className="h-8 sm:h-9 lg:h-10" />
          </Link>

          <nav ref={navRef} className="relative ml-3 mr-2 hidden min-w-0 flex-1 items-center lg:flex xl:ml-6" aria-label={t('menu')}>
            {main.slice(0, fit).map(renderItem)}
            {moreItem && renderItem(moreItem)}
            {brandsItem && renderItem(brandsItem)}
            <div ref={rulerRef} aria-hidden className="pointer-events-none invisible absolute left-0 top-0 flex h-0 w-0 overflow-hidden">
              <span className={cn(linkCls(false), 'shrink-0')}>{t('nav_more')}<ChevronDown className="h-3.5 w-3.5" /></span>
              <span className={brandsItem ? cn(linkCls(false), 'shrink-0') : 'w-0 shrink-0'}>{brandsItem && <>{brandsItem.label}<ChevronDown className="h-3.5 w-3.5" /></>}</span>
              {main.map((n) => (
                <span key={n.id} className={cn(linkCls(false, isDrop(n)), 'shrink-0')}>
                  {isDrop(n) && <LiveDot />}
                  {n.label}
                  {n.children.length > 0 && <ChevronDown className="h-3.5 w-3.5" />}
                </span>
              ))}
            </div>
          </nav>

          <div className="ml-auto flex items-center gap-0.5" onMouseEnter={() => setMega(null)}>
            <button className={iconBtn} onClick={() => setSearchOpen(true)} aria-label={t('searchPlaceholder')}>
              <Search className="h-[20px] w-[20px]" />
            </button>
            <Link to="/lista-zelja" className={cn(iconBtn, 'max-sm:hidden')} aria-label={t('wishlist')}>
              <Heart className="h-[20px] w-[20px]" />
              {count(wishCount, false)}
            </Link>
            {/* DM list: the pieces you want to ask about → one Instagram message */}
            <Link to="/lista-ofertes" className={cn(iconBtn, '2xl:flex 2xl:w-auto 2xl:gap-2 2xl:px-3')} aria-label={t('dmList')} title={t('dmList')}>
              <Send className="h-[19px] w-[19px]" />
              <span className="hidden whitespace-nowrap font-display text-[14px] font-extrabold uppercase tracking-[0.05em] [font-stretch:75%] 2xl:inline">{t('dmList')}</span>
              {count(dmCount, false)}
            </Link>
            <button className={iconBtn} onClick={() => setCartOpen(true)} aria-label={t('cart')}>
              <ShoppingBag data-cart-icon className="h-[20px] w-[20px]" />
              {count(cartCount)}
            </button>
          </div>
        </div>
        <AnimatePresence>{megaItem && <MegaMenu key={megaItem.id} item={megaItem} onClose={() => setMega(null)} />}</AnimatePresence>
      </header>
      <MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} nav={nav} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Mobile drawer                                                       */
/* ------------------------------------------------------------------ */
function MobileMenu({ open, onClose, nav }: { open: boolean; onClose: () => void; nav: NavItem[] }) {
  const t = useDict(site);
  const settings = useSettings();
  const products = useActiveProducts();
  const rows = useMemo(() => brandRows(products), [products]);
  const dmCount = useUi((s) => s.quoteList.length);
  const wishCount = useUi((s) => s.wishlist.length);
  const ig = igUrl(settings);
  const dm = dmUrl(settings);
  const fb = settings.facebook?.trim();

  // Big rows: every main-menu link (dropdowns open into their children); the brand list gets its own block
  const main = nav.filter((n) => !isBrands(n));
  const all = main.flatMap((n) => (n.children.length ? [...(n.to ? [{ ...n, children: [] }] : []), ...n.children] : [n]));
  const uniq = all.filter((n, i) => all.findIndex((x) => x.to === n.to) === i);
  // Picture links (categories, collections) become a tile grid; the rest are big rows
  const flat = uniq.filter((n) => !n.image);
  const tiles = uniq.filter((n) => !!n.image);
  const seen = new Set(uniq.map((n) => n.to));
  const secondary = [
    { to: '/usluge', label: t('nav_services') },
    { to: '/o-nama', label: t('nav_about') },
    { to: '/kontakt', label: t('nav_contact') },
    { to: '/savjeti', label: t('nav_blog') },
  ].filter((x) => !seen.has(x.to));

  return (
    <Drawer open={open} onClose={onClose} side="left" title={<Logo className="h-8" />} width="max-w-[400px]">
      <div className="flex min-h-full flex-col px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-2">
        <nav className="flex flex-col" aria-label={t('menu')}>
          {flat.map((n) => (
            <NavTarget
              key={n.id}
              item={n}
              onClick={onClose}
              className={cn('display flex items-center justify-between gap-3 border-b border-line py-3.5 text-[34px]', isDrop(n) || promo(n) ? 'text-brand-600' : 'text-ink')}
            >
              <span className="flex items-center gap-3">
                {isDrop(n) && <LiveDot />}
                {n.label}
              </span>
              <ArrowRight className="h-5 w-5 shrink-0 opacity-40" />
            </NavTarget>
          ))}
        </nav>

        {tiles.length > 0 && (
          <div className="mt-8">
            <div className="eyebrow mb-3 text-muted!">{t('categories')}</div>
            <div className="grid grid-cols-3 gap-2">
              {tiles.map((c) => (
                <NavTarget key={c.id} item={c} onClick={onClose} className="group block min-w-0">
                  <span className="block aspect-square overflow-hidden bg-sand">
                    <Img src={c.image} small alt="" className="h-full w-full object-cover" />
                  </span>
                  <span className="mt-1.5 block truncate font-display text-[14px] font-extrabold uppercase leading-tight [font-stretch:75%]">{c.label}</span>
                </NavTarget>
              ))}
            </div>
          </div>
        )}

        <div className="mt-8">
          <div className="eyebrow mb-1 text-muted!">{t('nav_brands')}</div>
          <BrandList rows={rows} onClose={onClose} variant="drawer" />
        </div>

        <div className="mt-8 grid grid-cols-2 gap-2">
          <Link to="/lista-ofertes" onClick={onClose} className="flex items-center justify-between gap-2 border border-line bg-white px-3.5 py-3 text-[14px] font-semibold text-ink">
            <span className="inline-flex items-center gap-2">
              <Send className="h-4 w-4" /> {t('dmList')}
            </span>
            {dmCount > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1.5 text-[11px] font-bold text-white">{dmCount}</span>}
          </Link>
          <Link to="/lista-zelja" onClick={onClose} className="flex items-center justify-between gap-2 border border-line bg-white px-3.5 py-3 text-[14px] font-semibold text-ink">
            <span className="inline-flex items-center gap-2">
              <Heart className="h-4 w-4" /> {t('wishlist')}
            </span>
            {wishCount > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1.5 text-[11px] font-bold text-white">{wishCount}</span>}
          </Link>
        </div>

        {secondary.length > 0 && (
          <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-2.5 text-[15px] font-semibold text-ink-soft">
            {secondary.map((x) => (
              <li key={x.to}>
                <Link to={x.to} onClick={onClose} className="hover:text-ink">
                  {x.label}
                </Link>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto pt-8">
          {dm && (
            <a href={dm} target="_blank" rel="noreferrer" onClick={onClose} className="flex h-13 w-full items-center justify-center gap-2.5 bg-ink text-[15px] font-semibold text-white transition-colors hover:bg-ink-soft">
              <InstagramIcon className="h-[18px] w-[18px]" /> {t('dmCta')}
            </a>
          )}
          <div className="mt-5 flex items-center justify-between">
            <LangSwitcher align="left" />
            <div className="flex items-center gap-1">
              {ig && (
                <a href={ig} target="_blank" rel="noreferrer" aria-label="Instagram" className="grid h-10 w-10 place-items-center rounded-full text-ink hover:bg-ink/[0.06]">
                  <InstagramIcon className="h-5 w-5" />
                </a>
              )}
              {fb && (
                <a href={fb} target="_blank" rel="noreferrer" aria-label="Facebook" className="grid h-10 w-10 place-items-center rounded-full text-ink hover:bg-ink/[0.06]">
                  <FacebookIcon className="h-5 w-5" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </Drawer>
  );
}
