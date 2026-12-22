import { useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { useLocation, useParams } from 'react-router';
import { ArrowRight, PackageSearch } from 'lucide-react';
import type { Product } from '@/lib/types';
import { ButtonLink } from '@/components/ui/Button';
import { Breadcrumbs } from '@/site/components/SectionHeading';
import { usePageTitle } from '@/site/layout/SiteLayout';
import { useDict, useL } from '@/i18n';
import { useUi } from '@/store/ui';
import { useActiveProducts, useCategory, useProduct } from '@/store/hooks';
import { openInstagramDm } from '@/site/components/dm';
import { PD } from '@/site/components/product/dict';
import { useConfigurator } from '@/site/components/product/useConfigurator';
import { Gallery } from '@/site/components/product/Gallery';
import { BuyBox, useProductMessage } from '@/site/components/product/BuyBox';
import { DetailTabs } from '@/site/components/product/DetailTabs';
import { StickyBar } from '@/site/components/product/StickyBar';
import { ProductRail } from '@/site/components/product/ProductRail';
import { SizeGuide } from '@/site/components/product/SizeGuide';
import { JerseyPreview } from '@/site/components/product/Personaliser';
import { flyToCart } from '@/site/motion/fly';
import { lineImage } from '@/lib/images';
import { asset } from '@/lib/paths';
import { thumb } from '@/lib/utils';

export default function ProductPage() {
  const { slug } = useParams();
  const product = useProduct(slug);
  const t = useDict(PD);
  const visible = product && product.status === 'active' ? product : undefined;
  const l = useL();
  usePageTitle(visible ? l(visible.name) : t('notFoundTitle'));

  if (!visible) return <NotFoundProduct />;
  // key → options/quantity reset when navigating to another product
  return <ProductView key={visible.id} product={visible} />;
}

function NotFoundProduct() {
  const t = useDict(PD);
  return (
    <div className="container-x py-20 sm:py-28">
      <div className="mx-auto flex max-w-xl flex-col items-center text-center">
        <span className="grid h-16 w-16 place-items-center rounded-md bg-ink text-paper">
          <PackageSearch className="h-7 w-7" strokeWidth={1.6} />
        </span>
        <h1 className="display mt-6 text-[48px] text-ink sm:text-[64px]">{t('notFoundTitle')}</h1>
        <p className="mt-3 max-w-md text-[15px] leading-relaxed text-muted">{t('notFoundText')}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-2">
          <ButtonLink to="/proizvodi" variant="dark" shape="rounded" iconRight={<ArrowRight className="h-4 w-4" />}>
            {t('browse')}
          </ButtonLink>
          <ButtonLink to="/" variant="outline" shape="rounded">
            {t('backHome')}
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}

function ProductView({ product }: { product: Product }) {
  const t = useDict(PD);
  const l = useL();
  const category = useCategory(product.categoryId);
  const all = useActiveProducts();
  const recentIds = useUi((s) => s.recentlyViewed);
  const pushViewed = useUi((s) => s.pushViewed);
  const addToCart = useUi((s) => s.addToCart);
  const setCartOpen = useUi((s) => s.setCartOpen);
  // a name & number typed on the homepage jersey comes along in the navigation state
  const typed = (useLocation().state as { print?: { name: string; number: string } } | null)?.print;
  const cfg = useConfigurator(product, typed);
  const message = useProductMessage(cfg);
  const [guideOpen, setGuideOpen] = useState(false);
  const ctaRef = useRef<HTMLDivElement>(null);
  const infoRef = useRef<HTMLDivElement>(null);
  const galleryRef = useRef<HTMLDivElement>(null);
  const sticky = useStickyVisibility(ctaRef);
  // whichever column is shorter sticks next to the other one
  const infoTop = useStickyTop(infoRef);
  const galleryTop = useStickyTop(galleryRef);
  const [previewKey, setPreviewKey] = useState(0);

  // Remember the visit once per product (recently viewed below + on other pages)
  const [recentAtMount] = useState(recentIds);
  useEffect(() => {
    pushViewed(product.id);
  }, [product.id, pushViewed]);

  const related = useMemo(
    () => all.filter((p) => p.categoryId === product.categoryId && p.id !== product.id).sort((a, b) => Number(b.stock > 0) - Number(a.stock > 0) || Number(b.featured) - Number(a.featured) || b.sold - a.sold).slice(0, 8),
    [all, product.categoryId, product.id],
  );
  const recent = useMemo(
    () => recentAtMount.filter((id) => id !== product.id).map((id) => all.find((p) => p.id === id)).filter((p): p is Product => !!p).slice(0, 8),
    [recentAtMount, all, product.id],
  );

  const scrollToSizes = () => document.getElementById('size-picker')?.scrollIntoView({ behavior: 'smooth', block: 'center' });

  const add = () => {
    if (!cfg.validate()) {
      if (cfg.sizeOption && !cfg.size) scrollToSizes();
      return false;
    }
    addToCart({ productId: product.id, qty: cfg.qty, options: cfg.lineOptions, installation: false });
    // the piece flies into the bag, then the cart drawer slides in with the new line — that is the confirmation
    const ms = flyToCart(galleryRef.current, asset(thumb(lineImage(product, cfg.lineOptions))));
    window.setTimeout(() => setCartOpen(true), ms);
    return true;
  };
  const dm = () => {
    if (!cfg.validate()) {
      if (cfg.sizeOption && !cfg.size) scrollToSizes();
      return;
    }
    openInstagramDm(message());
  };

  const badge = cfg.soldOut ? <span className="stamp bg-paper/90">{t('soldOut')}</span> : product.badges.includes('new') ? <span className="stamp bg-paper/90">New Drop</span> : undefined;
  const preview = cfg.print.on ? <JerseyPreview product={product} name={cfg.print.name} number={cfg.print.number} className="h-full w-full" label={t('printPreview')} /> : undefined;

  return (
    <div className="pb-8">
      <div className="container-x pt-5 sm:pt-7">
        <Breadcrumbs items={[...(category ? [{ label: l(category.name), to: `/proizvodi/${category.slug}` }] : []), { label: l(product.name) }]} />

        <div className="mt-5 grid gap-7 sm:mt-7 lg:grid-cols-12 lg:gap-10 xl:gap-14">
          <div className="min-w-0 lg:col-span-7">
            <div ref={galleryRef} className="lg:sticky" style={{ top: galleryTop }}>
              <Gallery images={product.images} alt={l(product.name)} preview={preview} previewKey={previewKey} focus={lineImage(product, cfg.options)} badge={badge} />
            </div>
          </div>
          <div className="min-w-0 lg:col-span-5">
            <div ref={infoRef} className="lg:sticky" style={{ top: infoTop }}>
              <BuyBox cfg={cfg} category={category} onAdd={add} onGuide={() => setGuideOpen(true)} onPrintEdit={() => setPreviewKey((k) => k + 1)} ctaRef={ctaRef} />
              <DetailTabs product={product} category={category} className="mt-8" />
            </div>
          </div>
        </div>
      </div>

      <ProductRail
        className="mt-20 sm:mt-28"
        eyebrow={t('relatedEyebrow')}
        title={t('relatedTitle')}
        products={related}
        action={
          category && (
            <ButtonLink to={`/proizvodi/${category.slug}`} variant="outline" shape="rounded" size="sm" iconRight={<ArrowRight className="h-4 w-4" />} className="hidden sm:inline-flex">
              {t('seeCategory')}
            </ButtonLink>
          )
        }
      />
      <ProductRail className="mt-16 sm:mt-24" eyebrow={t('recentEyebrow')} title={t('recentTitle')} products={recent} />

      <StickyBar
        cfg={cfg}
        visible={sticky}
        onAdd={add}
        onDm={dm}
        onNotify={() => {
          if (!cfg.requireSize()) scrollToSizes();
          else document.getElementById('notify-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }}
      />
      <SizeGuide open={guideOpen} onClose={() => setGuideOpen(false)} cfg={cfg} />
    </div>
  );
}

/**
 * Sticky info column that also works when it is taller than the window: it scrolls with the page until its
 * bottom is in view, then sticks there (top = window − height). Short columns stick under the header.
 */
function useStickyTop(ref: RefObject<HTMLDivElement | null>, header = 96) {
  const [top, setTop] = useState(header);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const free = window.innerHeight - header - 24;
      setTop(el.offsetHeight > free ? Math.round(window.innerHeight - el.offsetHeight - 24) : header);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [ref, header]);
  return top;
}

/** Phones: the bottom bar shows whenever the main CTA is off-screen (and never over the footer). */
function useStickyVisibility(ref: RefObject<HTMLDivElement | null>) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const footer = document.querySelector('footer');
    let cta: IntersectionObserverEntry | null = null;
    let footerVisible = false;
    const apply = () => setShow(!!cta && !cta.isIntersecting && !footerVisible);
    const io = new IntersectionObserver(
      ([e]) => {
        cta = e;
        apply();
      },
      { rootMargin: '-76px 0px 0px 0px' },
    );
    const fo = new IntersectionObserver(([e]) => {
      footerVisible = e.isIntersecting;
      apply();
    });
    io.observe(el);
    if (footer) fo.observe(footer);
    return () => {
      io.disconnect();
      fo.disconnect();
    };
  }, [ref]);
  return show;
}
