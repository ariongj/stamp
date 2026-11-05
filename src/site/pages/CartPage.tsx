import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router';
import { toast } from 'sonner';
import { ArrowLeft, ArrowRight, Lock, ShoppingBag, Trash2 } from 'lucide-react';
import { Accent } from '@/components/ui/misc';
import { defineDict, useDict, useLang } from '@/i18n';
import { useUi } from '@/store/ui';
import { useActiveProducts, useCart, useSettings } from '@/store/hooks';
import { money } from '@/lib/format';
import type { Product } from '@/lib/types';
import { CartLine, FreeShippingBar, freeShipping, useCartDmMessage } from '@/site/layout/CartDrawer';
import { usePageTitle } from '@/site/layout/SiteLayout';
import { Breadcrumbs } from '@/site/components/SectionHeading';
import { ProductCard } from '@/site/components/ProductCard';
import { CheckoutSteps, CouponBox, TotalsRows, TrustNotes, useItemsLabel, useTotalsView } from '@/site/components/checkout/parts';
import { DmButtons } from '@/site/components/dm';

const T = defineDict({
  me: {
    pageTitle: 'Korpa',
    title: 'Korpa',
    summary: 'Pregled',
    toCheckout: 'Nastavi na plaćanje',
    continue: 'Nastavi kupovinu',
    clear: 'Isprazni korpu',
    cleared: 'Korpa je ispražnjena',
    undo: 'Vrati',
    payMethods: 'Pouzećem · karticom',
    dmTitle: 'Više voliš u DM?',
    dmText: 'Pošalji celu korpu jednom porukom na Instagram — potvrđujemo ti veličinu i dostavu.',
    orderDm: 'Poruči u DM',
    emptyTitle: 'Korpa je prazna',
    emptyText: 'Novi drop te čeka — trenerke, jakne i dresovi u ograničenim količinama.',
    emptyCta: 'Pogledaj Fresh Drop',
    browse: 'Sve kategorije',
    recoEyebrow: 'Uz ovo ide',
    recoEyebrowEmpty: 'Bestsellers of the month',
    recoTitle: 'Kompletiraj *izgled*',
    recoTitleEmpty: 'Najtraženije *sada*',
    viewAll: 'Svi komadi',
  },
  sq: {
    pageTitle: 'Shporta',
    title: 'Shporta',
    summary: 'Përmbledhja',
    toCheckout: 'Vazhdo te pagesa',
    continue: 'Vazhdo blerjen',
    clear: 'Zbraze shportën',
    cleared: 'Shporta u zbraz',
    undo: 'Kthe',
    payMethods: 'Para në dorë · kartelë',
    dmTitle: 'Preferon në DM?',
    dmText: 'Dërgoje gjithë shportën me një mesazh në Instagram — ta konfirmojmë madhësinë dhe dërgesën.',
    orderDm: 'Porosit në DM',
    emptyTitle: 'Shporta është bosh',
    emptyText: 'Drop-i i ri po të pret — trenerka, jakne dhe fanella në sasi të kufizuara.',
    emptyCta: 'Shiko Fresh Drop',
    browse: 'Të gjitha kategoritë',
    recoEyebrow: 'Shkon me këtë',
    recoEyebrowEmpty: 'Bestsellers of the month',
    recoTitle: 'Plotësoje *stilin*',
    recoTitleEmpty: 'Më të kërkuarat *tani*',
    viewAll: 'Të gjitha pjesët',
  },
  en: {
    pageTitle: 'Cart',
    title: 'Cart',
    summary: 'Summary',
    toCheckout: 'Continue to checkout',
    continue: 'Continue shopping',
    clear: 'Empty cart',
    cleared: 'Cart emptied',
    undo: 'Undo',
    payMethods: 'Cash on delivery · card',
    dmTitle: 'Prefer a DM?',
    dmText: 'Send the whole cart in one Instagram message — we confirm the size and delivery.',
    orderDm: 'Order by DM',
    emptyTitle: 'Your cart is empty',
    emptyText: 'The new drop is waiting — tracksuits, jackets and jerseys in limited numbers.',
    emptyCta: 'Shop the Fresh Drop',
    browse: 'All categories',
    recoEyebrow: 'Goes with it',
    recoEyebrowEmpty: 'Bestsellers of the month',
    recoTitle: 'Complete the *look*',
    recoTitleEmpty: 'Most wanted *right now*',
    viewAll: 'All pieces',
  },
});

/** One in-stock piece per category already in the cart, then overall bestsellers. */
function pickRecommendations(products: Product[], inCart: Set<string>, cats: string[], n = 4) {
  const pool = products.filter((p) => !inCart.has(p.id) && p.stock > 0).sort((a, b) => b.sold - a.sold);
  const out: Product[] = [];
  for (const c of cats) {
    const p = pool.find((x) => x.categoryId !== c && !out.includes(x));
    if (p) out.push(p);
  }
  for (const p of pool) {
    if (out.length >= n) break;
    if (!out.includes(p)) out.push(p);
  }
  return out.slice(0, n);
}

export default function CartPage() {
  const t = useDict(T);
  const lang = useLang();
  const items = useItemsLabel();
  const navigate = useNavigate();
  const settings = useSettings();
  const totals = useCart();
  const view = useTotalsView(totals, { showEstimateHint: true });
  const cart = useUi((s) => s.cart);
  const codes = useUi((s) => s.codes);
  const clearCart = useUi((s) => s.clearCart);
  const products = useActiveProducts();
  const message = useCartDmMessage(totals);
  usePageTitle(t('pageTitle'));

  const empty = totals.lines.length === 0;
  const fs = freeShipping(totals, settings.freeShippingThreshold);
  const recos = useMemo(() => {
    const inCart = new Set(cart.map((c) => c.productId));
    const cats = [...new Set(totals.lines.map((l) => l.product.categoryId))];
    return pickRecommendations(products, inCart, cats);
  }, [cart, products, totals.lines]);

  const onClear = () => {
    const snapshot = { cart, codes, coupon: codes[0] ?? null };
    clearCart();
    toast(t('cleared'), { action: { label: t('undo'), onClick: () => useUi.setState(snapshot) } });
  };

  return (
    <div className="pb-8">
      <div className="container-x pt-6 sm:pt-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Breadcrumbs items={[{ label: t('pageTitle') }]} />
          {!empty && <CheckoutSteps current={0} />}
        </div>

        {empty ? (
          <div className="flex flex-col items-center px-4 py-16 text-center sm:py-24">
            <span className="grid h-16 w-16 place-items-center rounded-md bg-ink text-paper">
              <ShoppingBag className="h-7 w-7" strokeWidth={1.6} />
            </span>
            <h1 className="display mt-6 text-[56px] text-ink sm:text-[96px]">{t('emptyTitle')}</h1>
            <p className="mt-3 max-w-lg text-[15.5px] leading-relaxed text-muted">{t('emptyText')}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-2">
              <Link to="/drop" className="inline-flex h-13 items-center gap-2 rounded-md bg-ink px-7 text-[14px] font-bold uppercase tracking-[0.06em] text-paper hover:bg-ink-soft">
                {t('emptyCta')} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/proizvodi" className="inline-flex h-13 items-center rounded-md border border-ink/80 px-6 text-[14px] font-bold uppercase tracking-[0.06em] text-ink hover:bg-ink hover:text-paper">
                {t('browse')}
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="mt-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
              <div className="flex items-end gap-4">
                <h1 className="display text-[64px] text-ink sm:text-[104px]">{t('title')}</h1>
                <p className="mb-[0.6em] text-[14px] text-muted">
                  {items(totals.count)} · <span className="font-bold text-ink">{money(totals.total, lang)}</span>
                </p>
              </div>
              <Link to="/proizvodi" className="group mb-3 hidden items-center gap-2 text-[13px] font-semibold text-ink-soft hover:text-ink sm:inline-flex">
                <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
                {t('continue')}
              </Link>
            </div>

            <div className="mt-6 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-10 xl:grid-cols-[minmax(0,1fr)_420px] xl:gap-14">
              <section className="min-w-0">
                <div className="border-t border-ink">
                  <FreeShippingBar remaining={fs.remaining} threshold={fs.threshold} reason={fs.reached ? 'threshold' : null} className="border-b border-line" />
                  <div className="divide-y divide-line border-b border-line">
                    {totals.lines.map((line) => (
                      <CartLine key={line.item.key} line={line} size="page" />
                    ))}
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between gap-3 sm:justify-end">
                  <Link to="/proizvodi" className="group inline-flex items-center gap-2 text-[13px] font-semibold text-ink-soft hover:text-ink sm:hidden">
                    <ArrowLeft className="h-4 w-4" />
                    {t('continue')}
                  </Link>
                  <button type="button" onClick={onClear} className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[13px] font-semibold text-muted transition-colors hover:bg-ink/5 hover:text-ink">
                    <Trash2 className="h-3.5 w-3.5" />
                    {t('clear')}
                  </button>
                </div>

                {/* Order by DM — how the shop sells today */}
                <div className="mt-8 flex flex-col gap-4 rounded-md bg-ink p-5 text-paper sm:flex-row sm:items-center sm:p-6">
                  <div className="min-w-0 flex-1">
                    <h2 className="display text-[30px] leading-none tracking-normal">{t('dmTitle')}</h2>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-paper/65">{t('dmText')}</p>
                  </div>
                  <DmButtons tone="dark" message={message} label={t('orderDm')} className="sm:w-[260px]" />
                </div>
              </section>

              <aside className="lg:sticky lg:top-[96px]">
                <div className="rounded-md border border-line bg-white p-5 sm:p-6">
                  <h2 className="text-[12px] font-bold uppercase tracking-[0.18em] text-ink">{t('summary')}</h2>
                  <CouponBox totals={totals} className="mt-5" />
                  <div className="my-5 h-px bg-line" />
                  <TotalsRows v={view} big />
                  <button type="button" onClick={() => navigate('/placanje')} className="mt-6 inline-flex h-14 w-full items-center justify-center gap-2.5 rounded-md bg-ink text-[14.5px] font-bold uppercase tracking-[0.06em] text-paper transition-colors hover:bg-ink-soft">
                    {t('toCheckout')} <ArrowRight className="h-4 w-4" />
                  </button>
                  <p className="mt-3 flex items-center justify-center gap-1.5 text-[12px] text-muted">
                    <Lock className="h-3.5 w-3.5" />
                    {t('payMethods')}
                  </p>
                </div>
                <TrustNotes className="mt-6 px-1" />
              </aside>
            </div>
          </>
        )}
      </div>

      {recos.length > 0 && (
        <section className="container-x mt-20 sm:mt-28">
          <div className="flex items-end justify-between gap-6">
            <div>
              <div className="mb-2 text-[11px] font-bold uppercase tracking-[0.22em] text-muted">{empty ? t('recoEyebrowEmpty') : t('recoEyebrow')}</div>
              <h2 className="display text-[40px] text-ink sm:text-[60px]">
                <Accent text={empty ? t('recoTitleEmpty') : t('recoTitle')} />
              </h2>
            </div>
            <Link to="/proizvodi" className="group mb-2 inline-flex shrink-0 items-center gap-2 text-[13px] font-semibold text-ink hover:text-brand-600">
              {t('viewAll')} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-4">
            {recos.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
