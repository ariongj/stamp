import { useMemo, useRef } from 'react';
import { useInView, useReducedMotion, useScroll, useTransform } from 'motion/react';
import type { Product } from '@/lib/types';
import { Img, Reveal } from '@/components/ui/misc';
import { defineDict, useDict, useL, useLang } from '@/i18n';
import { money } from '@/lib/format';
import { unitPrice } from '@/lib/pricing';
import { priceByDm } from '@/site/components/Price';
import { Burst, Rays, Star } from '@/site/motion/Burst';
import { Kinetic } from '@/site/motion/Kinetic';
import { Tape } from '@/site/motion/Tape';
import { castOf, garmentCut, personCut } from '@/site/motion/cast';

const T = defineDict({
  me: { eyebrow: 'Izbliza', title: 'Napravljeno *da se nosi*' },
  sq: { eyebrow: 'Nga afër', title: 'E bërë *për t’u veshur*' },
  en: { eyebrow: 'Up close', title: 'Made *to be worn*' },
});

/** The piece as a poster: its name running past, then the piece itself bursting out next to what it is made of. */
export function ProductPoster({ product, related }: { product: Product; related: Product[] }) {
  const t = useDict(T);
  const l = useL();
  const lang = useLang();
  const still = !!useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const seen = useInView(ref, { margin: '0px 0px -20% 0px' });
  // the explosion waits until it is seen, and happens once
  const first = useInView(ref, { once: true, margin: '0px 0px -20% 0px' });
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const drift = useTransform(scrollYProgress, [0.5, 1], [0, 0.6]);
  const model = personCut(product);
  const front = model ? undefined : garmentCut(product);
  const pieces = useMemo(() => castOf(related, [], 4).pieces, [related]);
  // what it is made of, without delivery, payment, colours and line (those are in the buy box)
  const facts = product.specs.filter((s) => !/delivery|payment|colou?r|line|brand|for$/i.test(s.label.en)).slice(0, 4);
  const price = unitPrice(product);
  return (
    <section ref={ref} className="mt-20 sm:mt-28">
      <Tape speed={2.4} className="relative z-10 -my-4 bg-brand-600 py-4 text-white sm:-my-6 sm:py-5">
        {Array.from({ length: 6 }, (_, i) => (
          <span key={i} aria-hidden={i > 0} className="display flex shrink-0 items-center gap-6 pr-6 text-[44px] sm:gap-10 sm:pr-10 sm:text-[76px]">
            {l(product.name)}
            {!priceByDm(product) && <span className="text-ink">{money(price, lang, { decimals: price % 1 !== 0 })}</span>}
          </span>
        ))}
      </Tape>
      <div className="relative isolate overflow-hidden bg-ink text-white">
        <div className="relative h-[92vw] max-h-[620px] overflow-hidden sm:h-[70vw] lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:max-h-none lg:w-[56%]">
          {model || front ? (
            <>
              <Rays still className="opacity-70" />
              {first && <Star burstKey={product.id} still={still} />}
              {first && <Burst pieces={pieces} model={model} front={front} burstKey={product.id} progress={drift} still={still} paused={!seen} />}
            </>
          ) : (
            <Img src={product.images[1] ?? product.images[0]} alt="" className="absolute inset-0 h-full w-full object-cover" />
          )}
        </div>
        <div className="container-x relative pb-16 pt-12 lg:flex lg:min-h-[780px] lg:flex-col lg:justify-center lg:py-28">
          <div className="lg:max-w-[42%]">
            <div className="eyebrow text-brand-400!">{t('eyebrow')}</div>
            <h2 className="display mt-3 text-[56px] text-white sm:text-[80px] xl:text-[104px]">
              <Kinetic text={t('title')} accentClassName="text-brand-500" />
            </h2>
            <Reveal>
              <dl className="mt-10 border-t-2 border-white">
                {facts.map((s, i) => (
                  <div key={i} className="flex items-baseline justify-between gap-6 border-b border-white/20 py-3.5">
                    <dt className="shrink-0 text-[11px] font-bold uppercase tracking-[0.18em] text-white/70">{l(s.label)}</dt>
                    <dd className="display text-right text-[24px] sm:text-[30px]">{l(s.value)}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
