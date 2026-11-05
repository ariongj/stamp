import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Search, X } from 'lucide-react';
import { Img } from '@/components/ui/misc';
import { Price } from '@/site/components/Price';
import { useDict, useL, useLang } from '@/i18n';
import { site } from '@/i18n/site';
import { common } from '@/i18n/common';
import { useUi } from '@/store/ui';
import { useActiveProducts, useCategories } from '@/store/hooks';
import { searchProducts } from '@/lib/search';
import { POPULAR_SEARCHES } from '@/site/components/utility/shared';
import { isSoldOut } from '@/site/components/utility/shop';

export function SearchOverlay() {
  const open = useUi((s) => s.searchOpen);
  const setOpen = useUi((s) => s.setSearchOpen);
  const t = useDict(site);
  const l = useL();
  const lang = useLang();
  const tc = useDict(common);
  const products = useActiveProducts();
  const cats = useCategories();
  const [q, setQ] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (open) {
      setQ('');
      setTimeout(() => input.current?.focus(), 60);
      const fn = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
      window.addEventListener('keydown', fn);
      return () => window.removeEventListener('keydown', fn);
    }
  }, [open, setOpen]);

  const results = useMemo(() => searchProducts(products, cats, q, lang), [products, cats, q, lang]);
  const close = () => setOpen(false);
  const submit = () => {
    if (!q.trim()) return;
    close();
    navigate(`/pretraga?q=${encodeURIComponent(q.trim())}`);
  };

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[85]">
          <motion.div className="absolute inset-0 bg-ink/50 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={t('searchPlaceholder')}
            className="relative max-h-[88vh] overflow-y-auto bg-paper shadow-2xl"
            initial={{ y: '-100%' }}
            animate={{ y: 0 }}
            exit={{ y: '-100%' }}
            transition={{ type: 'tween', ease: [0.16, 1, 0.3, 1], duration: 0.5 }}
          >
            <div className="container-x py-6 sm:py-8">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submit();
                }}
                className="flex items-center gap-3 border-b-2 border-ink pb-3"
              >
                <Search className="h-6 w-6 shrink-0 text-ink" />
                <input
                  ref={input}
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder={t('searchPlaceholder')}
                  className="display min-w-0 flex-1 bg-transparent text-[30px] outline-none placeholder:text-muted/50 sm:text-[52px]"
                />
                <button type="button" onClick={close} className="grid h-11 w-11 shrink-0 place-items-center rounded-full hover:bg-ink/5" aria-label={tc('close')}>
                  <X className="h-6 w-6" />
                </button>
              </form>

              {!q.trim() ? (
                <div className="grid gap-8 py-8 md:grid-cols-[1fr_2fr]">
                  <div>
                    <div className="eyebrow mb-3 text-muted!">{t('popularSearches')}</div>
                    <div className="flex flex-wrap gap-2">
                      {POPULAR_SEARCHES[lang].slice(0, 8).map((p) => (
                        <button key={p} onClick={() => setQ(p)} className="border border-line bg-white px-3.5 py-2 text-sm font-semibold transition-colors hover:border-ink hover:bg-ink hover:text-white">
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="eyebrow mb-3 text-muted!">{t('categories')}</div>
                    <div className="grid grid-cols-3 gap-2.5 sm:gap-3 lg:grid-cols-6">
                      {cats.map((c) => (
                        <Link key={c.id} to={`/proizvodi/${c.slug}`} onClick={close} className="group block min-w-0">
                          <span className="block aspect-[4/5] overflow-hidden bg-sand">
                            <Img src={c.image} small alt="" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                          </span>
                          <span className="mt-2 block truncate font-display text-[14px] font-extrabold uppercase leading-tight [font-stretch:75%] sm:text-[17px]">{l(c.name)}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              ) : results.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="display text-[34px] text-ink sm:text-[44px]">{t('noResults', { q })}</p>
                  <p className="mt-2 text-[15px] text-muted">{t('brandsNote')}</p>
                </div>
              ) : (
                <div className="py-6">
                  <div className="mb-4 flex items-center justify-between">
                    <span className="text-[12px] font-bold uppercase tracking-[0.16em] text-muted">{t('results', { n: results.length })}</span>
                    <button onClick={submit} className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink hover:text-brand-600">
                      {t('seeAll')} <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="grid gap-1 sm:grid-cols-2 lg:grid-cols-3">
                    {results.slice(0, 9).map((p) => (
                      <Link key={p.id} to={`/proizvod/${p.slug}`} onClick={close} className="flex items-center gap-4 p-2 transition-colors hover:bg-white">
                        <span className="h-20 w-16 shrink-0 overflow-hidden bg-sand">
                          <Img src={p.images[0]} small alt="" className="h-full w-full object-cover" />
                        </span>
                        <span className="min-w-0">
                          <span className="line-clamp-2 text-sm font-semibold text-ink">{l(p.name)}</span>
                          <Price product={p} size="sm" className="mt-1" />
                          {isSoldOut(p) && <span className="mt-0.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-brand-600">{t('soldOut')}</span>}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
