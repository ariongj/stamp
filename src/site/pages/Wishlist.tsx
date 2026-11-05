import { useMemo } from 'react';
import { Link } from 'react-router';
import { toast } from 'sonner';
import { ArrowRight, Heart, Trash2 } from 'lucide-react';
import { Accent } from '@/components/ui/misc';
import { Breadcrumbs } from '@/site/components/SectionHeading';
import { usePageTitle } from '@/site/layout/SiteLayout';
import { ProductGrid } from '@/site/components/utility/ProductGrid';
import { diverseBestsellers, pluralOne } from '@/site/components/utility/shared';
import { buildDmMessage, DmButtons } from '@/site/components/dm';
import { needsQuote } from '@/site/components/quote';
import { defineDict, lt, useDict, useLang } from '@/i18n';
import { useUi } from '@/store/ui';
import { useActiveProducts } from '@/store/hooks';
import type { Product } from '@/lib/types';

const T = defineDict({
  me: {
    pageTitle: 'Sačuvano',
    eyebrow: 'Tvoji favoriti',
    title: 'Sačuvano',
    subtitle: 'Sve što si označio srcem čeka ovde. Količine su ograničene — ne čekaj predugo.',
    productOne: '{n} komad',
    productMany: '{n} komada',
    clearAll: 'Obriši sve',
    cleared: 'Lista je obrisana',
    undo: 'Vrati',
    continue: 'Nastavi kupovinu',
    emptyTitle: 'Još ništa *sačuvano*',
    emptyText: 'Klikni srce na bilo kom komadu i sačuvaj ga ovde — lakše ćeš uporediti pre kupovine.',
    emptyCta: 'Pogledaj Fresh Drop',
    inspiration: 'Najtraženije *sada*',
    dmEyebrow: 'Imaš pitanje?',
    dmTitle: 'Pošalji nam svoje favorite u DM',
    dmText: 'Jednom porukom — pitaj za veličine, cenu „u DM” ili rezerviši komad.',
    dmCta: 'Pošalji u DM',
    soldOut: 'rasprodato',
  },
  sq: {
    pageTitle: 'Të ruajturat',
    eyebrow: 'Të preferuarat e tua',
    title: 'Të ruajturat',
    subtitle: 'Gjithçka që e ke shënuar me zemër të pret këtu. Sasitë janë të kufizuara — mos prit shumë.',
    productOne: '{n} pjesë',
    productMany: '{n} pjesë',
    clearAll: 'Fshiji të gjitha',
    cleared: 'Lista u fshi',
    undo: 'Kthe',
    continue: 'Vazhdo blerjen',
    emptyTitle: 'Ende asgjë e *ruajtur*',
    emptyText: 'Kliko zemrën te çdo pjesë dhe ruaje këtu — i krahason më lehtë para se të blesh.',
    emptyCta: 'Shiko Fresh Drop',
    inspiration: 'Më të kërkuarat *tani*',
    dmEyebrow: 'Ke pyetje?',
    dmTitle: 'Na i dërgo të preferuarat në DM',
    dmText: 'Me një mesazh — pyet për madhësitë, për çmimin „në DM” ose rezervo një pjesë.',
    dmCta: 'Dërgo në DM',
    soldOut: 'e shitur',
  },
  en: {
    pageTitle: 'Saved',
    eyebrow: 'Your favourites',
    title: 'Saved',
    subtitle: 'Everything you’ve hearted waits here. Quantities are limited — don’t wait too long.',
    productOne: '{n} piece',
    productMany: '{n} pieces',
    clearAll: 'Clear all',
    cleared: 'List cleared',
    undo: 'Undo',
    continue: 'Continue shopping',
    emptyTitle: 'Nothing *saved* yet',
    emptyText: 'Tap the heart on any piece to save it here — it makes comparing before you buy easy.',
    emptyCta: 'Shop the Fresh Drop',
    inspiration: 'Most wanted *right now*',
    dmEyebrow: 'Got a question?',
    dmTitle: 'Send us your favourites by DM',
    dmText: 'In one message — ask about sizes, a “price by DM” piece or reserve one.',
    dmCta: 'Send by DM',
    soldOut: 'sold out',
  },
});

export default function Wishlist() {
  const t = useDict(T);
  const lang = useLang();
  const wishlist = useUi((s) => s.wishlist);
  const products = useActiveProducts();
  usePageTitle(t('pageTitle'));

  // Most recently saved first; ignore products that were unpublished or deleted in the CMS
  const items = useMemo(() => [...wishlist].reverse().map((id) => products.find((p) => p.id === id)).filter((p): p is Product => !!p), [wishlist, products]);
  const suggestions = useMemo(() => diverseBestsellers(products.filter((p) => !wishlist.includes(p.id) && p.stock > 0), 4), [products, wishlist]);

  const clearAll = () => {
    const prev = useUi.getState().wishlist;
    useUi.setState({ wishlist: [] });
    toast(t('cleared'), { action: { label: t('undo'), onClick: () => useUi.setState({ wishlist: prev }) } });
  };
  const message = () =>
    buildDmMessage(
      { kind: 'list', items: items.map((p) => ({ name: `${lt(p.name, lang)}${p.stock <= 0 ? ` (${t('soldOut')})` : ''}`, qty: 1, ...(needsQuote(p) ? {} : { price: p.salePrice ?? p.price }) })) },
      lang,
    );

  const empty = items.length === 0;

  return (
    <>
      <section className="border-b border-line">
        <div className="container-x pb-8 pt-6 sm:pb-12 sm:pt-8">
          <Breadcrumbs items={[{ label: t('pageTitle') }]} />
          <div className="mt-8 flex flex-col gap-6 sm:mt-10 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <div className="mb-3 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-brand-600">
                <Heart className="h-3.5 w-3.5 fill-current" /> {t('eyebrow')}
              </div>
              <h1 className="display flex flex-wrap items-end gap-x-4 gap-y-2 text-[64px] text-ink sm:text-[104px]">
                {t('title')}
                {!empty && <span className="mb-[0.22em] rounded-sm bg-ink px-2.5 py-1 font-sans text-[13px] font-bold normal-case tracking-normal text-paper sm:text-[14px]">{t(pluralOne(items.length, lang) ? 'productOne' : 'productMany', { n: items.length })}</span>}
              </h1>
              <p className="mt-4 text-[15.5px] leading-relaxed text-muted">{t('subtitle')}</p>
            </div>
            {!empty && (
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <button type="button" onClick={clearAll} className="inline-flex h-11 items-center gap-2 rounded-md px-3 text-[13.5px] font-semibold text-ink-soft transition-colors hover:bg-ink/5 hover:text-ink max-md:-ml-3">
                  <Trash2 className="h-4 w-4" /> {t('clearAll')}
                </button>
                <Link to="/proizvodi" className="inline-flex h-11 items-center gap-2 rounded-md border border-ink/80 px-4 text-[13px] font-bold uppercase tracking-[0.06em] text-ink transition-colors hover:bg-ink hover:text-paper">
                  {t('continue')} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="container-x pb-8 pt-10 sm:pt-14">
        {empty ? (
          <div className="mx-auto flex max-w-xl animate-fade-up flex-col items-center py-6 text-center sm:py-10">
            <span className="grid h-16 w-16 place-items-center rounded-md bg-ink text-paper">
              <Heart className="h-7 w-7" strokeWidth={1.6} />
            </span>
            <h2 className="display mt-6 text-[44px] text-ink sm:text-[60px]">
              <Accent text={t('emptyTitle')} />
            </h2>
            <p className="mt-3 text-[15.5px] leading-relaxed text-muted">{t('emptyText')}</p>
            <Link to="/drop" className="mt-8 inline-flex h-13 items-center gap-2 rounded-md bg-ink px-7 text-[14px] font-bold uppercase tracking-[0.06em] text-paper hover:bg-ink-soft">
              {t('emptyCta')} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <ProductGrid products={items} layout />
        )}

        {empty && suggestions.length > 0 && (
          <section className="mt-16 border-t border-line pt-12 sm:mt-20 sm:pt-16">
            <h2 className="display mb-8 text-[40px] text-ink sm:text-[56px]">
              <Accent text={t('inspiration')} />
            </h2>
            <ProductGrid products={suggestions} />
          </section>
        )}

        {!empty && (
          <section className="mt-16 flex flex-col gap-5 rounded-md bg-ink p-6 text-paper sm:mt-24 sm:flex-row sm:items-center sm:p-8">
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-bold uppercase tracking-[0.22em] text-brand-400">{t('dmEyebrow')}</div>
              <h2 className="display mt-2 text-[36px] leading-none sm:text-[48px]">{t('dmTitle')}</h2>
              <p className="mt-3 max-w-xl text-[14px] leading-relaxed text-paper/65">{t('dmText')}</p>
            </div>
            <DmButtons tone="dark" size="lg" message={message} label={t('dmCta')} className="sm:w-[280px]" />
          </section>
        )}
      </div>
    </>
  );
}
