import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router';
import { ArrowRight, ArrowUpRight, BookOpen, Sparkles } from 'lucide-react';
import type { Post } from '@/lib/types';
import { Accent, EmptyState, Reveal, plain } from '@/components/ui/misc';
import { AdImage } from '@/site/components/AdImage';
import { Button, ButtonLink, buttonClass } from '@/components/ui/Button';
import { InstagramIcon } from '@/components/brand/Social';
import { dmUrl } from '@/site/components/utility/shop';
import { PageHero } from '@/site/components/SectionHeading';
import { AuthorAvatar, PostCard, PostMeta } from '@/site/components/content/PostCard';
import { C } from '@/site/components/content/dict';
import { postHref, tagKey, usePublishedPosts } from '@/site/components/content/posts';
import { usePageTitle } from '@/site/layout/SiteLayout';
import { defineDict, useDict, useL } from '@/i18n';
import { useSettings } from '@/store/hooks';
import { cn } from '@/lib/utils';

const T = defineDict({
  me: {
    title: 'Blog',
    eyebrow: 'Iz prodavnice',
    heroTitle: 'Stil, veličine *i dropovi*',
    heroText: 'Kratki vodiči iz Stamp Wear-a — kako izabrati veličinu, kako se nose retro dresovi i kako poručiti u DM.',
    topics: 'Teme',
    all: 'Sve',
    more: 'Još tekstova',
    emptyTitle: 'Još nema objavljenih tekstova',
    emptyText: 'Novi tekstovi stižu uskoro. Do tada nas pitaj direktno u DM.',
    emptyTagTitle: 'Nema tekstova na ovu temu',
    emptyTagText: 'Pogledaj sve tekstove ili izaberi drugu temu.',
    showAll: 'Svi tekstovi',
    contact: 'Kontakt',
    ask_eyebrow: 'Pitaj nas',
    ask_title: 'Nisi siguran za *veličinu*?',
    ask_text: 'Piši nam na Instagramu visinu i težinu — pomoći ćemo ti da izabereš.',
    ask_button: 'Piši nam u DM',
  },
  sq: {
    title: 'Blog',
    eyebrow: 'Nga dyqani',
    heroTitle: 'Stil, madhësi *dhe drop-e*',
    heroText: 'Udhëzues të shkurtër nga Stamp Wear — si ta zgjedhësh madhësinë, si vishen dresat retro dhe si porosit në DM.',
    topics: 'Temat',
    all: 'Të gjitha',
    more: 'Më shumë shkrime',
    emptyTitle: 'Ende s’ka shkrime të publikuara',
    emptyText: 'Shkrimet e reja vijnë së shpejti. Deri atëherë na pyet direkt në DM.',
    emptyTagTitle: 'S’ka shkrime për këtë temë',
    emptyTagText: 'Shiko të gjitha shkrimet ose zgjidh një temë tjetër.',
    showAll: 'Të gjitha shkrimet',
    contact: 'Kontakt',
    ask_eyebrow: 'Na pyet',
    ask_title: 'S’je i sigurt për *madhësinë*?',
    ask_text: 'Na shkruaj në Instagram gjatësinë dhe peshën — të ndihmojmë ta zgjedhësh.',
    ask_button: 'Na shkruaj në DM',
  },
  en: {
    title: 'Blog',
    eyebrow: 'From the shop',
    heroTitle: 'Style, sizes *and drops*',
    heroText: 'Short guides from Stamp Wear — how to pick your size, how to wear retro jerseys and how to order by DM.',
    topics: 'Topics',
    all: 'All',
    more: 'More posts',
    emptyTitle: 'No posts published yet',
    emptyText: 'New posts are on the way. Until then, ask us directly by DM.',
    emptyTagTitle: 'No posts on this topic',
    emptyTagText: 'See all posts or pick another topic.',
    showAll: 'All posts',
    contact: 'Contact',
    ask_eyebrow: 'Ask us',
    ask_title: 'Not sure about *the size*?',
    ask_text: 'Send us your height and weight on Instagram — we’ll help you choose.',
    ask_button: 'DM us',
  },
});

function FeaturedPost({ post }: { post: Post }) {
  const l = useL();
  const c = useDict(C);
  const title = plain(l(post.title));
  return (
    <Link
      to={postHref(post)}
      className="group grid overflow-hidden border-2 border-ink bg-white lg:grid-cols-[1.22fr_1fr]"
    >
      <div className="relative aspect-[16/11] overflow-hidden bg-sand lg:aspect-auto lg:min-h-[500px]">
        <AdImage src={post.cover} eager alt={title} className="absolute inset-0 transition-transform duration-[1.6s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.03]" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/30 via-transparent to-transparent" />
        <span className="absolute left-5 top-5 inline-flex items-center gap-1.5 bg-brand-600 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-white shadow-lg sm:left-6 sm:top-6">
          <Sparkles className="h-3.5 w-3.5" />
          {c('latest')}
        </span>
      </div>
      <div className="flex flex-col p-7 sm:p-10 lg:p-12">
        <div className="flex flex-wrap items-center gap-3">
          <span className="bg-ink px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.16em] text-white">{l(post.tag)}</span>
          <PostMeta post={post} long />
        </div>
        <h2 className="display mt-6 text-[40px] text-ink transition-colors group-hover:text-brand-600 sm:text-[56px]">{title}</h2>
        <p className="mt-5 text-[16.5px] leading-relaxed text-muted">{l(post.excerpt)}</p>
        <div className="mt-auto flex items-center justify-between gap-4 border-t border-line pt-6 max-lg:mt-8">
          <span className="flex items-center gap-3 text-[14px] font-semibold text-ink">
            <AuthorAvatar name={post.author} className="h-10 w-10" />
            {post.author}
          </span>
          <span className="inline-flex items-center gap-3 text-sm font-semibold text-ink">
            <span className="hidden sm:inline">{c('readArticle')}</span>
            <span className="grid h-12 w-12 place-items-center bg-ink text-paper transition-all duration-500 group-hover:bg-brand-600">
              <ArrowRight className="h-5 w-5" />
            </span>
          </span>
        </div>
      </div>
    </Link>
  );
}

function AskTile() {
  const t = useDict(T);
  const settings = useSettings();
  const dm = dmUrl(settings);
  return (
    <div className="relative flex h-full min-h-[380px] flex-col overflow-hidden bg-ink p-7 text-white sm:p-8">
      <div className="relative">
        <InstagramIcon className="h-8 w-8 text-white" />
        <div className="eyebrow mt-7 text-brand-400!">{t('ask_eyebrow')}</div>
        <h3 className="display mt-3 text-[38px] text-white">
          <Accent text={t('ask_title')} accentClassName="text-brand-500!" />
        </h3>
        <p className="mt-3 text-[15px] leading-relaxed text-white/65">{t('ask_text')}</p>
      </div>
      <div className="relative mt-auto flex flex-col gap-2 pt-8">
        {dm ? (
          <a href={dm} target="_blank" rel="noreferrer" className={buttonClass({ variant: 'light', shape: 'rounded', className: 'rounded-none! h-12' })}>
            {t('ask_button')} <ArrowUpRight className="h-4 w-4" />
          </a>
        ) : (
          <ButtonLink to="/kontakt" variant="light" shape="rounded" className="h-12 rounded-none!" iconRight={<ArrowUpRight className="h-4 w-4" />}>
            {t('contact')}
          </ButtonLink>
        )}
      </div>
    </div>
  );
}

export default function Blog() {
  const t = useDict(T);
  const l = useL();
  const posts = usePublishedPosts();
  const [params, setParams] = useSearchParams();
  usePageTitle(t('title'));

  const tags = useMemo(() => {
    const map = new Map<string, { key: string; post: Post; n: number }>();
    for (const p of posts) {
      const k = tagKey(p);
      const cur = map.get(k);
      if (cur) cur.n++;
      else map.set(k, { key: k, post: p, n: 1 });
    }
    return [...map.values()];
  }, [posts]);

  const active = tags.some((x) => x.key === params.get('tag')) ? (params.get('tag') as string) : '';
  const list = useMemo(() => (active ? posts.filter((p) => tagKey(p) === active) : posts), [posts, active]);
  const [featured, ...rest] = list;

  const select = (key: string) => setParams(key ? { tag: key } : {}, { replace: true, preventScrollReset: true });

  return (
    <>
      <PageHero eyebrow={t('eyebrow')} title={t('heroTitle')} subtitle={t('heroText')} crumbs={[{ label: t('title') }]}>
        {tags.length > 1 && (
          <div className="mt-9 flex flex-wrap items-center gap-2" role="tablist" aria-label={t('topics')}>
            <span className="mr-2 hidden text-[11px] font-bold uppercase tracking-[0.18em] text-muted sm:inline">{t('topics')}</span>
            {[{ key: '', label: t('all'), n: posts.length }, ...tags.map((x) => ({ key: x.key, label: l(x.post.tag), n: x.n }))].map((chip) => (
              <button
                key={chip.key || 'all'}
                type="button"
                role="tab"
                aria-selected={active === chip.key}
                onClick={() => select(chip.key)}
                className={cn(
                  'inline-flex h-10 items-center gap-2 border pl-4 pr-2 text-[13.5px] font-semibold transition-colors',
                  active === chip.key ? 'border-ink bg-ink text-paper' : 'border-line bg-white text-ink-soft hover:border-ink/30 hover:text-ink',
                )}
              >
                {chip.label}
                <span className={cn('grid h-6 min-w-6 place-items-center px-1.5 text-[11px] font-bold tabular-nums', active === chip.key ? 'bg-white/15 text-paper' : 'bg-sand text-ink-soft')}>{chip.n}</span>
              </button>
            ))}
          </div>
        )}
      </PageHero>

      <section className="py-14 sm:py-20">
        <div className="container-x">
          {!posts.length ? (
            <div className="border-2 border-dashed border-line bg-white">
              <EmptyState
                icon={<BookOpen className="h-6 w-6" />}
                title={t('emptyTitle')}
                text={t('emptyText')}
                action={
                  <ButtonLink to="/kontakt" variant="dark" shape="rounded" className="rounded-none!">
                    {t('contact')}
                  </ButtonLink>
                }
              />
            </div>
          ) : !featured ? (
            <div className="border-2 border-dashed border-line bg-white">
              <EmptyState
                icon={<BookOpen className="h-6 w-6" />}
                title={t('emptyTagTitle')}
                text={t('emptyTagText')}
                action={
                  <Button variant="dark" shape="rounded" className="rounded-none!" onClick={() => select('')}>
                    {t('showAll')}
                  </Button>
                }
              />
            </div>
          ) : (
            <div key={active || 'all'} className="animate-fade-up">
              <FeaturedPost post={featured} />

              {rest.length > 0 && (
                <>
                  <div className="mt-16 flex items-center gap-5 sm:mt-20">
                    <h2 className="display shrink-0 text-[34px] leading-none text-ink sm:text-[44px]">{t('more')}</h2>
                    <span className="h-0.5 flex-1 bg-ink" />
                  </div>
                  <div className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                    {rest.map((p, i) => (
                      <Reveal key={p.id} delay={(i % 3) * 90} className="h-full">
                        <PostCard post={p} />
                      </Reveal>
                    ))}
                    <Reveal delay={(rest.length % 3) * 90} className="h-full">
                      <AskTile />
                    </Reveal>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
