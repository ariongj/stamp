import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import type { Category, Product } from '@/lib/types';
import { Img } from '@/components/ui/misc';
import { defineDict, useDict, useL } from '@/i18n';
import { cn } from '@/lib/utils';
import { Countdown } from '@/site/components/utility/Countdown';
import { JerseyPreview } from '@/site/components/product/Personaliser';
import { LEADS, castOf } from '@/site/motion/cast';
import { nextFriday20, useDropPromo } from '@/site/components/utility/shop';

const T = defineDict({
  me: { printEyebrow: 'Štampa na dresu', print: 'Tvoje ime *na leđima*', printCta: 'Probaj odmah', name: 'TVOJE IME', dropEyebrow: 'Ograničene količine', dropCta: 'Pogledaj drop', nextEyebrow: 'Nastavi dalje', nextCta: 'Pogledaj' },
  sq: { printEyebrow: 'Stampim në dres', print: 'Emri yt *në shpinë*', printCta: 'Provoje tani', name: 'EMRI YT', dropEyebrow: 'Sasi të kufizuara', dropCta: 'Shiko drop-in', nextEyebrow: 'Vazhdo te', nextCta: 'Shiko' },
  en: { printEyebrow: 'Jersey print', print: 'Your name *on the back*', printCta: 'Try it now', name: 'YOUR NAME', dropEyebrow: 'Limited numbers', dropCta: 'See the drop', nextEyebrow: 'Up next', nextCta: 'Shop it' },
});

/** Wide tile between the product cards (two columns): text at the left, something cut out at the right. */
function Tile({ to, tone, eyebrow, title, cta, art, children }: { to: string; tone: string; eyebrow: string; title: string; cta: string; art?: ReactNode; children?: ReactNode }) {
  return (
    <Link to={to} className={cn('group relative isolate flex h-full min-h-[300px] flex-col justify-between overflow-hidden p-5 sm:min-h-[380px] sm:p-7', tone)}>
      <div className="absolute inset-y-0 right-0 -z-10 w-[54%] transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.07]">{art}</div>
      <span className="text-[11px] font-bold uppercase tracking-[0.2em]">{eyebrow}</span>
      <div className="max-w-[62%]">
        <h3 className="display text-[44px] sm:text-[60px] md:text-[48px] xl:text-[66px]">{title.replace(/\*/g, '')}</h3>
        {children}
        <span className="mt-4 inline-flex items-center gap-2 text-[14px] font-bold uppercase tracking-[0.06em]">
          {cta} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}

const cutArt = (src?: string) => src && <Img src={src} small alt="" className="h-full w-full object-contain object-bottom" />;

/** Jersey with a name on it → the jersey's page, where the shopper types their own. */
export function PrintTile({ jersey }: { jersey: Product }) {
  const t = useDict(T);
  return (
    <Tile
      to={`/proizvod/${jersey.slug}`}
      tone="bg-brand-600 text-white"
      eyebrow={t('printEyebrow')}
      title={t('print')}
      cta={t('printCta')}
      art={<JerseyPreview product={jersey} name={t('name')} number="10" cut className="absolute right-[2%] top-1/2 aspect-[4/5] h-[104%] -translate-y-1/2 rotate-6 overflow-visible!" />}
    />
  );
}

/** The next drop with its countdown. */
export function DropTile() {
  const t = useDict(T);
  const promo = useDropPromo();
  return (
    <Tile to="/drop" tone="bg-ink text-white" eyebrow={t('dropEyebrow')} title="New Drop" cta={t('dropCta')} art={cutArt('/images/cut/model-puffer.webp')}>
      <Countdown endsAt={promo?.endsAt || nextFriday20().toISOString()} tone="light" size="sm" bare className="mt-1" />
    </Tile>
  );
}

/** Leads on to another category, with a piece or person from there. */
export function NextTile({ category, products }: { category: Category; products: Product[] }) {
  const t = useDict(T);
  const l = useL();
  const cast = castOf(products.filter((p) => p.categoryId === category.id), LEADS[category.id]);
  return (
    <Tile
      to={`/proizvodi/${category.slug}`}
      tone="bg-sand-2 text-ink"
      eyebrow={t('nextEyebrow')}
      title={l(category.name)}
      cta={t('nextCta')}
      art={cutArt(cast.model ?? cast.front) || <Img src={category.image} small alt="" className="h-full w-full object-cover" />}
    />
  );
}
