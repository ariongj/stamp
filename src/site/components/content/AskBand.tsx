import { Link } from 'react-router';
import { ArrowUpRight } from 'lucide-react';
import { buttonClass } from '@/components/ui/Button';
import { InstagramIcon } from '@/components/brand/Social';
import { dmUrl } from '@/site/components/utility/shop';
import { PopBand } from '@/site/motion/Stage';
import { defineDict, useDict } from '@/i18n';
import { site } from '@/i18n/site';
import { useSettings } from '@/store/hooks';

const T = defineDict({
  me: {
    eyebrow: 'Pitaj nas',
    title: 'Nisi siguran za *veličinu*?',
    text: 'Piši nam na Instagramu visinu i težinu — pomoći ćemo ti da izabereš.',
    button: 'Piši nam u DM',
  },
  sq: {
    eyebrow: 'Na pyet',
    title: 'S’je i sigurt për *madhësinë*?',
    text: 'Na shkruaj në Instagram gjatësinë dhe peshën — të ndihmojmë ta zgjedhësh.',
    button: 'Na shkruaj në DM',
  },
  en: {
    eyebrow: 'Ask us',
    title: 'Not sure about *the size*?',
    text: 'Send us your height and weight on Instagram — we’ll help you choose.',
    button: 'DM us',
  },
});

/** Closing band of the blog and its posts: not sure about the size? DM us. */
export function AskBand() {
  const t = useDict(T);
  const ts = useDict(site);
  const settings = useSettings();
  const dm = dmUrl(settings);
  const cls = buttonClass({ variant: 'light', size: 'lg', shape: 'rounded', className: 'rounded-none! h-14 px-8 uppercase tracking-[0.06em]' });
  return (
    <PopBand eyebrow={t('eyebrow')} title={t('title')} text={t('text')} model="/images/cut/model-citrus.webp">
      <div className="mt-8">
        {dm ? (
          <a href={dm} target="_blank" rel="noreferrer" className={cls}>
            <InstagramIcon className="h-[18px] w-[18px]" /> {t('button')}
          </a>
        ) : (
          <Link to="/kontakt" className={cls}>
            {ts('nav_contact')} <ArrowUpRight className="h-4 w-4" />
          </Link>
        )}
      </div>
    </PopBand>
  );
}
