import { Suspense, useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router';
import { LayoutDashboard } from 'lucide-react';
import { Header } from './Header';
import { Footer } from './Footer';
import { CartDrawer } from './CartDrawer';
import { SearchOverlay } from './SearchOverlay';
import { FloatingWhatsApp } from '@/site/components/whatsapp/FloatingWhatsApp';
import { QuoteDrawer } from '@/site/components/quotelist/QuoteDrawer';
import { useDict, LANGS, useLang } from '@/i18n';
import { site } from '@/i18n/site';
import { useSettings } from '@/store/hooks';
import { useDb } from '@/store/db';
import { useUi } from '@/store/ui';

/** Pages with their own sticky bottom bar on phones keep the screen free of the floating CMS badge. */
const TOOL_PAGE = /^\/(lista-ofertes|proizvod\/|korpa|placanje)/;

function DemoBadge() {
  const t = useDict(site);
  const settings = useSettings();
  const { pathname } = useLocation();
  if (!settings.demoBanner) return null;
  return (
    <Link
      to="/admin"
      className={`group fixed bottom-4 left-4 z-30 ${TOOL_PAGE.test(pathname) ? 'max-lg:hidden ' : ''} flex items-center gap-2.5 rounded-full bg-ink/90 py-1.5 pl-1.5 pr-4 text-[12px] font-semibold text-paper shadow-xl ring-1 ring-white/10 transition-colors hover:bg-ink`}
    >
      <span className="grid h-7 w-7 place-items-center rounded-full bg-brand-600">
        <LayoutDashboard className="h-3.5 w-3.5" />
      </span>
      <span className="hidden lg:inline">{t('demoBanner')}</span>
      {/* small phones: just "CMS", so it stays clear of the slider controls */}
      <span aria-hidden className="text-brand-300 min-[380px]:hidden">CMS →</span>
      <span className="text-brand-300 group-hover:text-white max-[379px]:sr-only">{t('demoBannerCta')} →</span>
    </Link>
  );
}

export function SiteLayout() {
  const location = useLocation();
  const lang = useLang();

  const enabled = useDb((s) => s.settings.languages);
  const setLang = useUi((s) => s.setLang);

  // A language switched off in Settings (Serbian by default) falls back to the first enabled one.
  useEffect(() => {
    if (enabled[lang]) return;
    const next = LANGS.find((l) => enabled[l.code]);
    if (next) setLang(next.code);
  }, [enabled, lang, setLang]);

  useEffect(() => {
    document.documentElement.lang = LANGS.find((l) => l.code === lang)?.htmlLang ?? 'sq';
  }, [lang]);

  // Smooth-scroll to in-page anchors like /kontakt#kerkesa after navigation
  useEffect(() => {
    if (!location.hash) return;
    const id = location.hash.slice(1);
    const t = setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
    return () => clearTimeout(t);
  }, [location.pathname, location.hash]);

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        {/* header and footer stay while a page's own file arrives */}
        <Suspense fallback={<div className="min-h-svh" />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <CartDrawer />
      {/* DM list drawer stays mounted for any "open the list" action */}
      <QuoteDrawer />
      <SearchOverlay />
      <DemoBadge />
      <FloatingWhatsApp />
    </div>
  );
}

/** Page title helper for storefront pages. */
export function usePageTitle(title: string | undefined) {
  const settings = useSettings();
  useEffect(() => {
    document.title = title ? `${title} — ${settings.companyName}` : settings.seo.title;
  }, [title, settings.companyName, settings.seo.title]);
}
