import { useMemo } from 'react';
import { Link, useParams } from 'react-router';
import { ArrowRight, ChevronRight, FileText, Mail, Phone, RefreshCw } from 'lucide-react';
import { InstagramIcon } from '@/components/brand/Social';
import { dmUrl } from '@/site/components/utility/shop';
import { site } from '@/i18n/site';
import { Markdown } from '@/components/ui/Markdown';
import { ButtonLink } from '@/components/ui/Button';
import { PageStage } from '@/site/motion/Stage';
import { LEADS, useCast } from '@/site/motion/cast';
import { NotFoundBlock } from '@/site/components/content/NotFoundBlock';
import { C } from '@/site/components/content/dict';
import { telHref } from '@/site/components/content/posts';
import { usePageTitle } from '@/site/layout/SiteLayout';
import { defineDict, useDict, useL, useLang } from '@/i18n';
import { useDb } from '@/store/db';
import { useSettings } from '@/store/hooks';
import { siteDate } from '@/site/components/dates';
import { cn } from '@/lib/utils';

const T = defineDict({
  me: {
    eyebrow: 'Info za kupce',
    updated: 'Ažurirano {date}',
    pages: 'Korisne informacije',
    help_title: 'Imaš pitanje?',
    help_text: 'Piši nam na Instagramu — tamo primamo porudžbine i pitanja.',
    contact: 'Kontakt',
    nf_eyebrow: 'Stranica nije pronađena',
    nf_title: 'Ova stranica *ne postoji*',
    nf_text: 'Možda je uklonjena ili je adresa pogrešna. Evo stranica koje ti mogu pomoći.',
    nf_contact: 'Kontakt',
  },
  sq: {
    eyebrow: 'Informacione për klientët',
    updated: 'Përditësuar më {date}',
    pages: 'Informacione të dobishme',
    help_title: 'Ke ndonjë pyetje?',
    help_text: 'Na shkruaj në Instagram — aty marrim porositë dhe pyetjet.',
    contact: 'Kontakt',
    nf_eyebrow: 'Faqja nuk u gjet',
    nf_title: 'Kjo faqe *nuk ekziston*',
    nf_text: 'Mund të jetë hequr ose adresa është gabim. Ja disa faqe që mund të të ndihmojnë.',
    nf_contact: 'Kontakt',
  },
  en: {
    eyebrow: 'Customer information',
    updated: 'Updated {date}',
    pages: 'Useful information',
    help_title: 'Have a question?',
    help_text: 'Message us on Instagram — that’s where we take orders and questions.',
    contact: 'Contact',
    nf_eyebrow: 'Page not found',
    nf_title: 'This page *doesn’t exist*',
    nf_text: 'It may have been removed or the address was mistyped. Here are some pages that might help.',
    nf_contact: 'Contact',
  },
});

const PROSE = cn(
  'text-[16.5px] sm:text-[17px]',
  '[&_p]:leading-[1.8] [&_li]:leading-[1.7] [&_ul]:space-y-2 [&_li::marker]:text-brand-600',
  '[&_h2]:mt-12 [&_h2]:border-t [&_h2]:border-line [&_h2]:pt-10 [&_h2]:text-[28px] [&_h2]:leading-tight sm:[&_h2]:text-[30px]',
  '[&>p:first-child]:mt-0 [&>p:first-child]:text-[19px] [&>p:first-child]:leading-[1.65] [&>p:first-child]:text-ink sm:[&>p:first-child]:text-[20px]',
);

export default function CmsPageView() {
  const { slug } = useParams();
  const t = useDict(T);
  const c = useDict(C);
  const l = useL();
  const lang = useLang();
  const settings = useSettings();
  const ts = useDict(site);
  const dm = dmUrl(settings);
  const phone = (settings.phone ?? '').trim();
  const all = useDb((s) => s.pages);
  const cast = useCast(LEADS.page);
  const published = useMemo(() => all.filter((p) => p.published), [all]);
  const page = published.find((p) => p.slug === slug);
  usePageTitle(page ? l(page.title) : t('nf_eyebrow'));

  const nav = (
    <nav aria-label={t('pages')} className="bg-white p-3 ring-1 ring-line">
      <div className="px-3 pb-2 pt-3 text-[11px] font-bold uppercase tracking-[0.18em] text-muted">{t('pages')}</div>
      <ul>
        {published.map((p) => {
          const current = p.id === page?.id;
          return (
            <li key={p.id}>
              <Link
                to={`/stranica/${p.slug}`}
                aria-current={current ? 'page' : undefined}
                className={cn(
                  'group flex items-center gap-3 px-3 py-3 text-[14.5px] font-semibold transition-colors',
                  current ? 'bg-sand/80 text-ink' : 'text-ink-soft hover:bg-sand/50 hover:text-ink',
                )}
              >
                <span className={cn('grid h-9 w-9 shrink-0 place-items-center transition-colors', current ? 'bg-ink text-white' : 'bg-paper text-muted group-hover:text-ink')}>
                  <FileText className="h-4 w-4" />
                </span>
                <span className="flex-1">{l(p.title)}</span>
                <ChevronRight className={cn('h-4 w-4 transition-transform group-hover:translate-x-0.5', current ? 'text-brand-600' : 'text-ink/25')} />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );

  if (!page) {
    return (
      <NotFoundBlock
        eyebrow={t('nf_eyebrow')}
        title={t('nf_title')}
        text={t('nf_text')}
        actions={
          <>
            <ButtonLink to="/" variant="light" size="lg" shape="rounded" className="h-14 rounded-none!" iconRight={<ArrowRight className="h-4 w-4" />}>
              {c('home')}
            </ButtonLink>
            <ButtonLink to="/kontakt" variant="outlineLight" size="lg" shape="rounded" className="h-14 rounded-none!">
              {t('nf_contact')}
            </ButtonLink>
          </>
        }
      >
        {published.length > 0 && <div className="mx-auto max-w-md">{nav}</div>}
      </NotFoundBlock>
    );
  }

  const title = l(page.title);

  return (
    <>
      <PageStage
        crumbs={[{ label: title }]}
        eyebrow={
          <>
            <RefreshCw className="h-3.5 w-3.5 text-brand-500" />
            <time dateTime={page.updatedAt}>{t('updated', { date: siteDate(page.updatedAt, lang) })}</time>
          </>
        }
        title={title}
        cast={cast}
      />

      <section className="py-14 sm:py-20">
        <div className="container-x grid gap-12 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-20">
          <article className="min-w-0 max-w-[740px] animate-fade-up">
            <Markdown source={l(page.body)} className={PROSE} />
          </article>

          <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start">
            {published.length > 1 && nav}

            <div className="bg-ink p-6 text-white sm:p-7">
              <h2 className="display text-[32px]">{t('help_title')}</h2>
              <p className="mt-2 text-[14.5px] leading-relaxed text-white/65">{t('help_text')}</p>
              <ul className="mt-6 space-y-3 text-[14.5px]">
                {dm && (
                  <li>
                    <a href={dm} target="_blank" rel="noreferrer" className="group flex items-center gap-3 font-semibold text-white">
                      <span className="grid h-9 w-9 place-items-center bg-white/10 transition-colors group-hover:bg-brand-600">
                        <InstagramIcon className="h-4 w-4" />
                      </span>
                      {ts('dmCta')}
                    </a>
                  </li>
                )}
                {phone && (
                  <li>
                    <a href={telHref(phone)} className="group flex items-center gap-3 font-semibold text-white">
                      <span className="grid h-9 w-9 place-items-center bg-white/10 transition-colors group-hover:bg-brand-600">
                        <Phone className="h-4 w-4" />
                      </span>
                      {phone}
                    </a>
                  </li>
                )}
                {settings.email.trim() && (
                  <li>
                    <a href={`mailto:${settings.email.trim()}`} className="group flex items-center gap-3 font-semibold text-white">
                      <span className="grid h-9 w-9 place-items-center bg-white/10 transition-colors group-hover:bg-brand-600">
                        <Mail className="h-4 w-4" />
                      </span>
                      {settings.email.trim()}
                    </a>
                  </li>
                )}
              </ul>
              <ButtonLink to="/kontakt" variant="light" shape="rounded" className="mt-7 h-12 w-full rounded-none!" iconRight={<ArrowRight className="h-4 w-4" />}>
                {t('contact')}
              </ButtonLink>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
