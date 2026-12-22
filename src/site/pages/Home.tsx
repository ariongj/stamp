import { startTransition, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router';
import { cn } from '@/lib/utils';
import type { HomeSection } from '@/lib/types';
import { useDb } from '@/store/db';
import { usePageTitle } from '@/site/layout/SiteLayout';
import { HeroSection } from '@/site/sections/Hero';
import {
  BlogSection, CategoriesSection, CtaSection, FaqSection, FeaturedSection, InstagramSection, ProcessSection,
  ProjectsSection, PromoSection, ServicesSection, StatsSection, TrustSection,
} from '@/site/sections/HomeSections';

function renderSection(s: HomeSection, prev: HomeSection | undefined): ReactNode {
  switch (s.type) {
    case 'hero':
      return <HeroSection slides={s.data.slides} autoplay={s.data.autoplay} />;
    case 'trust':
      return <TrustSection data={s.data} overlap={prev?.type === 'hero'} />;
    case 'categories':
      return <CategoriesSection data={s.data} />;
    case 'featured':
      return <FeaturedSection data={s.data} />;
    case 'promo':
      return <PromoSection data={s.data} />;
    case 'process':
      return <ProcessSection data={s.data} />;
    case 'services':
      return <ServicesSection data={s.data} />;
    case 'projects':
      return <ProjectsSection data={s.data} />;
    case 'stats':
      return <StatsSection data={s.data} />;
    case 'blog':
      return <BlogSection data={s.data} />;
    case 'faq':
      return <FaqSection data={s.data} />;
    case 'instagram':
      return <InstagramSection data={s.data} />;
    case 'cta':
      return <CtaSection data={s.data} />;
    default:
      return null;
  }
}

/** Sections that fill the width in black: two in a row join up instead of leaving a light strip between them. */
const dark = (s?: HomeSection) => !!s && (s.type === 'promo' || s.type === 'services' || s.type === 'projects' || s.type === 'cta' || (s.type === 'featured' && s.data.mode === 'bestsellers'));

/** Sections built before anything is shown; the others follow in small steps right after. */
const FIRST = 2;
/** The whole page at once when a scroll position has to be restored: back to the homepage, or a reload. */
let whole = (performance.getEntriesByType?.('navigation')[0] as PerformanceNavigationTiming | undefined)?.type !== 'navigate';

export default function Home() {
  const live = useDb((s) => s.home);
  const draft = useDb((s) => s.homeDraft);
  // CMS preview (builder iframe / "Preview draft"): /?preview=1 shows the unpublished draft when there is one.
  const [params] = useSearchParams();
  const preview = params.get('preview') === '1';
  const home = preview ? (draft ?? live) : live;
  usePageTitle(undefined);
  const enabled = useMemo(() => home.filter((s) => s.enabled), [home]);
  const [all, setAll] = useState(whole || preview);
  useEffect(() => {
    whole = true;
    if (all) return;
    // after the first frame is on screen
    let id = requestAnimationFrame(() => (id = requestAnimationFrame(() => startTransition(() => setAll(true)))));
    return () => cancelAnimationFrame(id);
  }, [all]);

  // CMS live preview: the homepage builder posts { type: 'shop:scrollTo', id } into this iframe
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.data?.type !== 'shop:scrollTo') return;
      const el = document.querySelector<HTMLElement>(`[data-section="${e.data.id}"]`);
      if (!el) return;
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      el.classList.add('preview-highlight');
      window.setTimeout(() => el.classList.remove('preview-highlight'), 1600);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  return (
    <>
      {(all ? enabled : enabled.slice(0, FIRST)).map((s, i) => (
        <div key={s.id} data-section={s.id} className={cn('scroll-mt-24', dark(s) && dark(enabled[i + 1]) && '-mb-20 sm:-mb-28')}>
          {renderSection(s, enabled[i - 1])}
        </div>
      ))}
      {!all && <div className="min-h-svh" />}
    </>
  );
}
