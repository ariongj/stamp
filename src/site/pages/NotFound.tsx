import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { ArrowRight, Search } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';
import { usePageTitle } from '@/site/layout/SiteLayout';
import { CategoryTiles } from '@/site/components/utility/CategoryTiles';
import { PageStage } from '@/site/motion/Stage';
import { LEADS, useCast } from '@/site/motion/cast';
import { defineDict, useDict } from '@/i18n';

const T = defineDict({
  me: {
    pageTitle: 'Stranica nije pronađena',
    title: 'Ova stranica je *rasprodata*.',
    text: 'Link je možda star ili je komad uklonjen. Probaj pretragu ili kreni od kategorije.',
    path: 'Adresa',
    searchPh: 'Traži racing, puffer, retro…',
    search: 'Traži',
    home: 'Početna',
    drop: 'New Drop',
    browse: 'Kategorije',
  },
  sq: {
    pageTitle: 'Faqja nuk u gjet',
    title: 'Kjo faqe është *sold out*.',
    text: 'Lidhja mund të jetë e vjetër ose pjesa është hequr. Provo kërkimin ose nis nga një kategori.',
    path: 'Adresa',
    searchPh: 'Kërko racing, puffer, retro…',
    search: 'Kërko',
    home: 'Ballina',
    drop: 'New Drop',
    browse: 'Kategoritë',
  },
  en: {
    pageTitle: 'Page not found',
    title: 'This page is *sold out*.',
    text: 'The link may be old or the piece has been removed. Try a search or start from a category.',
    path: 'Address',
    searchPh: 'Search racing, puffer, retro…',
    search: 'Search',
    home: 'Home',
    drop: 'New Drop',
    browse: 'Categories',
  },
});

export default function NotFound() {
  const t = useDict(T);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  usePageTitle(t('pageTitle'));
  const cast = useCast(LEADS.lost);
  const [a, b] = t('title').split('*');

  return (
    <>
      <PageStage tall top={<span className="block max-w-full truncate font-mono text-[12px] text-white/60">{pathname}</span>} title="404" cast={cast}>
        <p className="display mt-4 text-[40px] text-white sm:text-[56px]">
          {a}
          <span className="text-brand-500">{b}</span>
        </p>
        <p className="mt-3 max-w-lg text-[16px] font-medium leading-relaxed text-white/80">{t('text')}</p>
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            if (q.trim()) navigate(`/pretraga?q=${encodeURIComponent(q.trim())}`);
          }}
          className="mt-6 flex w-full max-w-lg items-center gap-3 border-b-2 border-white pb-2"
        >
          <Search className="h-5 w-5 shrink-0" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('searchPh')} aria-label={t('searchPh')} className="min-w-0 flex-1 bg-transparent py-2 text-[17px] outline-none placeholder:text-white/60" />
          <button type="submit" className="shrink-0 font-display text-[16px] font-extrabold uppercase tracking-[0.06em] [font-stretch:75%] hover:text-brand-400">
            {t('search')}
          </button>
        </form>
        <div className="mt-7 flex flex-wrap gap-3">
          <ButtonLink to="/" variant="light" size="lg" shape="rounded" className="h-14 rounded-none! uppercase tracking-[0.06em]">
            {t('home')}
          </ButtonLink>
          <ButtonLink to="/drop" variant="outlineLight" size="lg" shape="rounded" className="h-14 rounded-none! uppercase tracking-[0.06em]" iconRight={<ArrowRight className="h-4 w-4" />}>
            {t('drop')}
          </ButtonLink>
        </div>
      </PageStage>
      <section className="container-x pt-14 sm:pt-20">
        <h2 className="eyebrow mb-5">{t('browse')}</h2>
        <CategoryTiles />
      </section>
    </>
  );
}
