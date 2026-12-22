// Site-wide floating "DM" button (bottom-right) with quick intents — size question, price question, order tracking —
// that open the shop's Instagram DM with a ready message (WhatsApp too once the shop adds a number). Instagram DM is
// how streetwear shops here sell, so it stays one tap away. File / export name kept: SiteLayout renders <FloatingWhatsApp />.
import { useEffect, useId, useRef, useState, type RefObject } from 'react';
import { useLocation, useSearchParams } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronRight, PackageSearch, Ruler, Tag, X } from 'lucide-react';
import { InstagramIcon, WhatsAppIcon } from '@/components/brand/Social';
import { defineDict, useDict, useL, useLang } from '@/i18n';
import { useUi } from '@/store/ui';
import { useProduct, useSettings } from '@/store/hooks';
import { cn } from '@/lib/utils';
import { buildDmMessage, instagramDmUrl, instagramHandle, LAST_ORDER_KEY, openInstagramDm, openWhatsApp, whatsappDigits } from '@/site/components/dm';

const T = defineDict({
  me: {
    fab: 'DM',
    fabAria: 'Piši nam u DM',
    title: 'Piši nam u DM',
    hint: 'Izaberi temu — poruka se kopira, ti je samo nalepiš.',
    size: 'Pitaj za veličinu',
    sizeText: 'Visina, težina → tvoja veličina',
    price: 'Pitaj za cenu',
    priceText: 'Cena i dostupne veličine',
    track: 'Prati porudžbinu',
    trackText: 'Gde je moj paket?',
    trackLast: 'Porudžbina {n}',
    whatsapp: 'Ili na WhatsApp',
    close: 'Zatvori',
  },
  sq: {
    fab: 'DM',
    fabAria: 'Na shkruaj në DM',
    title: 'Na shkruaj në DM',
    hint: 'Zgjidh temën — mesazhi kopjohet, ti vetëm e ngjit.',
    size: 'Pyet për madhësi',
    sizeText: 'Gjatësia, pesha → madhësia jote',
    price: 'Pyet për çmimin',
    priceText: 'Çmimi dhe madhësitë në stok',
    track: 'Gjurmo porosinë',
    trackText: 'Ku është pakoja ime?',
    trackLast: 'Porosia {n}',
    whatsapp: 'Ose në WhatsApp',
    close: 'Mbyll',
  },
  en: {
    fab: 'DM',
    fabAria: 'Send us a DM',
    title: 'Send us a DM',
    hint: 'Pick a topic — the message is copied, you just paste it.',
    size: 'Ask about size',
    sizeText: 'Height, weight → your size',
    price: 'Ask about price',
    priceText: 'Price and sizes in stock',
    track: 'Track my order',
    trackText: 'Where’s my parcel?',
    trackLast: 'Order {n}',
    whatsapp: 'Or on WhatsApp',
    close: 'Close',
  },
});

/** The checkout has its own DM alternative and must stay distraction-free; /dm already is the chat. */
const HIDDEN = /^\/(?:placanje|dm)(?:\/|$)/;

/**
 * Height of any full-width bar pinned to the bottom of the viewport (the product page's sticky add-to-cart bar,
 * a cookie banner…) so the button floats above it instead of covering it.
 */
function useBottomBarOffset(enabled: boolean, self: RefObject<HTMLElement | null>) {
  const [offset, setOffset] = useState(0);
  useEffect(() => {
    if (!enabled) {
      setOffset(0);
      return;
    }
    let frame = 0;
    const measure = () => {
      frame = 0;
      let max = 0;
      document.querySelectorAll<HTMLElement>('.fixed.bottom-0').forEach((el) => {
        if (self.current?.contains(el)) return;
        // offsetHeight = where the bar ends up, so its slide-in needs no re-measuring
        if (el.offsetHeight > 0 && el.offsetWidth >= window.innerWidth * 0.9) max = Math.max(max, el.offsetHeight);
      });
      setOffset(Math.round(max));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    // Bars come and go as elements. Never watch style/class here: every animated element on the page changes those on
    // each frame, and measuring then forces a layout of the whole page each time.
    const mo = new MutationObserver(schedule);
    mo.observe(document.body, { childList: true, subtree: true });
    window.addEventListener('resize', schedule);
    schedule();
    return () => {
      mo.disconnect();
      window.removeEventListener('resize', schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [enabled, self]);
  return offset;
}

function lastOrder() {
  try {
    return localStorage.getItem(LAST_ORDER_KEY) ?? '';
  } catch {
    return '';
  }
}

export function FloatingWhatsApp() {
  const t = useDict(T);
  const l = useL();
  const lang = useLang();
  const settings = useSettings();
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const cartOpen = useUi((s) => s.cartOpen);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const popId = useId();

  // product page → the size / price intents name that product
  const slug = /^\/proizvod\/([^/]+)/.exec(pathname)?.[1];
  const product = useProduct(slug);
  const ig = !!instagramDmUrl(settings);
  const wa = !!whatsappDigits(settings);

  // the builder's preview iframe (/?preview=1) and framed embeds never show it
  const framed = typeof window !== 'undefined' && window.self !== window.top;
  const hidden = params.get('preview') === '1' || framed || HIDDEN.test(pathname) || (!ig && !wa);
  const lift = useBottomBarOffset(!hidden, ref);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (cartOpen) setOpen(false);
  }, [cartOpen]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (hidden) return null;

  const name = product ? l(product.name) : undefined;
  const order = open ? lastOrder() : '';
  const intents = [
    { icon: Ruler, title: t('size'), text: name ?? t('sizeText'), msg: () => buildDmMessage({ kind: 'ask', topic: 'size', product: name }, lang) },
    { icon: Tag, title: t('price'), text: name ?? t('priceText'), msg: () => buildDmMessage({ kind: 'ask', topic: 'price', product: name }, lang) },
    { icon: PackageSearch, title: t('track'), text: order ? t('trackLast', { n: order }) : t('trackText'), msg: () => buildDmMessage({ kind: 'ask', topic: 'track', orderNumber: order || undefined }, lang) },
  ];
  const send = (msg: string) => {
    setOpen(false);
    if (ig) openInstagramDm(msg, { settings });
    else openWhatsApp(msg, { settings });
  };
  const handle = instagramHandle(settings);

  return (
    <div
      ref={ref}
      className={cn('fixed bottom-4 right-4 z-30 flex flex-col items-end transition-[opacity,transform] duration-300 ease-out sm:bottom-6 sm:right-6', cartOpen && 'pointer-events-none opacity-0')}
      style={{ transform: `translateY(${cartOpen ? 8 : lift ? -(lift - 4) : 0}px)` }}
    >
      <AnimatePresence>
        {open && (
          <motion.div
            id={popId}
            role="dialog"
            aria-label={t('title')}
            initial={{ opacity: 0, y: 10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: 'bottom right' }}
            className="mb-3 w-[min(300px,calc(100vw-32px))] overflow-hidden rounded-md bg-paper shadow-[0_24px_60px_-20px_rgba(0,0,0,0.5)] ring-1 ring-ink/10"
          >
            <div className="flex items-start gap-3 bg-ink px-4 pb-3.5 pt-3.5 text-paper">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-sm bg-paper text-ink">
                <InstagramIcon className="h-[18px] w-[18px]" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="display text-[20px] leading-none tracking-normal">{t('title')}</p>
                {handle && <p className="mt-1 text-[12px] font-semibold text-paper/60">@{handle}</p>}
              </div>
              <button type="button" onClick={() => setOpen(false)} className="-mr-1.5 -mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-md text-paper/70 transition-colors hover:bg-white/10 hover:text-white" aria-label={t('close')}>
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="px-4 pt-3 text-[12px] leading-snug text-muted">{t('hint')}</p>
            <ul className="p-2">
              {intents.map(({ icon: Icon, title, text, msg }) => (
                <li key={title}>
                  <button type="button" onClick={() => send(msg())} className="group flex w-full items-center gap-3 rounded-md px-2.5 py-2.5 text-left transition-colors hover:bg-white">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-sm bg-sand text-ink transition-colors group-hover:bg-ink group-hover:text-paper">
                      <Icon className="h-[17px] w-[17px]" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13.5px] font-bold leading-tight text-ink">{title}</span>
                      <span className="mt-0.5 block truncate text-[12px] text-muted">{text}</span>
                    </span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-ink" />
                  </button>
                </li>
              ))}
            </ul>
            {wa && ig && (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  openWhatsApp(buildDmMessage({ kind: 'ask', topic: 'general', product: name }, lang), { settings });
                }}
                className="flex w-full items-center gap-2 border-t border-line px-4 py-3 text-[12.5px] font-semibold text-ink-soft transition-colors hover:bg-white hover:text-ink"
              >
                <WhatsAppIcon className="h-4 w-4 text-[#1f9d55]" /> {t('whatsapp')}
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={open ? popId : undefined}
        aria-label={t('fabAria')}
        className="group flex h-12 min-w-12 items-center justify-center gap-2 rounded-md bg-ink px-3 text-paper sm:pl-3.5 sm:pr-4 shadow-[0_14px_34px_-12px_rgba(0,0,0,0.6)] ring-1 ring-white/10 transition-[background,transform] duration-200 hover:bg-ink-soft active:scale-[0.97]"
      >
        {open ? <X className="h-5 w-5" /> : ig ? <InstagramIcon className="h-5 w-5" /> : <WhatsAppIcon className="h-5 w-5" />}
        <span className="hidden text-[13px] font-bold uppercase tracking-[0.12em] sm:inline">{t('fab')}</span>
      </button>
    </div>
  );
}
