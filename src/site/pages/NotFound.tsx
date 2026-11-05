import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { ArrowRight, Search } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';
import { usePageTitle } from '@/site/layout/SiteLayout';
import { CategoryTiles } from '@/site/components/utility/CategoryTiles';
import { SoldOutStamp } from '@/site/components/ProductCard';
import { defineDict, useDict } from '@/i18n';

const T = defineDict({
  me: {
    pageTitle: 'Stranica nije pronađena',
    title: 'Ova stranica je *rasprodata*.',
    text: 'Link je možda star ili je komad uklonjen. Probaj pretragu ili kreni od kategorije.',
    path: 'Adresa',
    searchPh: 'Traži Ferrari, Barça, NOCTA…',
    search: 'Traži',
    home: 'Početna',
    drop: 'Fresh Drop',
    browse: 'Kategorije',
  },
  sq: {
    pageTitle: 'Faqja nuk u gjet',
    title: 'Kjo faqe është *sold out*.',
    text: 'Lidhja mund të jetë e vjetër ose pjesa është hequr. Provo kërkimin ose nis nga një kategori.',
    path: 'Adresa',
    searchPh: 'Kërko Ferrari, Barça, NOCTA…',
    search: 'Kërko',
    home: 'Ballina',
    drop: 'Fresh Drop',
    browse: 'Kategoritë',
  },
  en: {
    pageTitle: 'Page not found',
    title: 'This page is *sold out*.',
    text: 'The link may be old or the piece has been removed. Try a search or start from a category.',
    path: 'Address',
    searchPh: 'Search Ferrari, Barça, NOCTA…',
    search: 'Search',
    home: 'Home',
    drop: 'Fresh Drop',
    browse: 'Categories',
  },
});

export default function NotFound() {
  const t = useDict(T);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  usePageTitle(t('pageTitle'));
  const [a, b] = t('title').split('*');

  return (
    <>
      <section className="border-b-2 border-ink bg-paper">
        <div className="container-x grid gap-10 py-16 sm:py-24 lg:grid-cols-[1fr_auto] lg:items-center">
          <div className="min-w-0">
            <div className="relative inline-block">
              <span className="display block text-[150px] leading-[0.8] text-ink sm:text-[240px] lg:text-[300px]">404</span>
              <SoldOutStamp size="lg" className="absolute bottom-[12%] right-[-4%] rotate-[-8deg]" />
            </div>
            <h1 className="display mt-8 max-w-3xl text-[44px] text-ink sm:text-[64px]">
              {a}
              <span className="text-brand-600">{b}</span>
            </h1>
            <p className="mt-4 max-w-xl text-[16px] leading-relaxed text-muted sm:text-[17px]">{t('text')}</p>
            <p className="mt-3 max-w-full truncate text-[12px] font-semibold uppercase tracking-[0.14em] text-muted">
              {t('path')}: <span className="font-mono normal-case tracking-normal text-ink">{pathname}</span>
            </p>
            <form
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                if (q.trim()) navigate(`/pretraga?q=${encodeURIComponent(q.trim())}`);
              }}
              className="mt-8 flex w-full max-w-lg items-center gap-3 border-b-2 border-ink pb-2"
            >
              <Search className="h-5 w-5 shrink-0" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('searchPh')} aria-label={t('searchPh')} className="min-w-0 flex-1 bg-transparent py-2 text-[17px] outline-none placeholder:text-muted/60" />
              <button type="submit" className="shrink-0 font-display text-[16px] font-extrabold uppercase tracking-[0.06em] [font-stretch:75%] hover:text-brand-600">
                {t('search')}
              </button>
            </form>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink to="/" variant="dark" size="lg" shape="rounded" className="h-14 rounded-none! uppercase tracking-[0.06em]">
                {t('home')}
              </ButtonLink>
              <ButtonLink to="/drop" variant="outline" size="lg" shape="rounded" className="h-14 rounded-none! uppercase tracking-[0.06em]" iconRight={<ArrowRight className="h-4 w-4" />}>
                {t('drop')}
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>
      <section className="container-x pt-14 sm:pt-20">
        <h2 className="eyebrow mb-5">{t('browse')}</h2>
        <CategoryTiles />
      </section>
    </>
  );
}
