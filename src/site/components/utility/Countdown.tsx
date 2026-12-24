import { useEffect, useState } from 'react';
import { defineDict, useDict, useLang } from '@/i18n';
import { cn } from '@/lib/utils';
import { nextDropAt } from './shop';

const T = defineDict({
  me: { days: 'dana', hours: 'sati', minutes: 'min', seconds: 'sek', label: 'Sledeći drop', live: 'Uživo sada' },
  sq: { days: 'ditë', hours: 'orë', minutes: 'min', seconds: 'sek', label: 'Drop-i i radhës', live: 'Live tani' },
  en: { days: 'days', hours: 'hrs', minutes: 'min', seconds: 'sec', label: 'Next drop', live: 'Live now' },
});

// Spelled out by hand: not every browser ships Albanian date names (Intl falls back to English)
const DAYS = {
  me: ['nedelja', 'ponedeljak', 'utorak', 'sreda', 'četvrtak', 'petak', 'subota'],
  sq: ['e diel', 'e hënë', 'e martë', 'e mërkurë', 'e enjte', 'e premte', 'e shtunë'],
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
};
const MONTHS = {
  me: ['januar', 'februar', 'mart', 'april', 'maj', 'jun', 'jul', 'avgust', 'septembar', 'oktobar', 'novembar', 'decembar'],
  sq: ['janar', 'shkurt', 'mars', 'prill', 'maj', 'qershor', 'korrik', 'gusht', 'shtator', 'tetor', 'nëntor', 'dhjetor'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
};

/** "E premte, 6 nëntor · 20:00" / "Friday 6 November · 20:00" */
export function dropDate(d: Date, lang: keyof typeof DAYS) {
  const time = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  const day = DAYS[lang][d.getDay()];
  const date = lang === 'en' ? `${d.getDate()} ${MONTHS.en[d.getMonth()]}` : lang === 'me' ? `${d.getDate()}. ${MONTHS.me[d.getMonth()]}` : `${d.getDate()} ${MONTHS.sq[d.getMonth()]}`;
  const head = lang === 'en' ? `${day} ${date}` : `${day}, ${date}`;
  return `${head} · ${time}`;
}

const SIZE = { sm: 'text-[30px] sm:text-[40px]', md: 'text-[48px] sm:text-[76px]', lg: 'text-[52px] sm:text-[96px] xl:text-[112px]', xl: 'text-[56px] sm:text-[120px] lg:text-[152px]' };

/** Ticks every second; respects the weekly roll-forward of nextDropAt(). */
export function useDropCountdown(endsAt: string | undefined) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const at = nextDropAt(endsAt, now);
  const diff = at ? Math.max(0, at.getTime() - now) : 0;
  return {
    at,
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff / 3600000) % 24),
    minutes: Math.floor((diff / 60000) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    done: !!at && diff === 0,
  };
}

/** Giant DD:HH:MM:SS countdown with the drop date underneath ("E premte, 6 nëntor · 20:00"). */
export function Countdown({ endsAt, tone = 'dark', size = 'md', liveLabel, bare, className }: { endsAt: string; tone?: 'dark' | 'light'; size?: 'sm' | 'md' | 'lg' | 'xl'; liveLabel?: string; /** no "next drop" line (the section says it already) until the drop is live */ bare?: boolean; className?: string }) {
  const t = useDict(T);
  const lang = useLang();
  const cd = useDropCountdown(endsAt);
  if (!cd.at) return null;
  const light = tone === 'light';
  const cells: [number, string][] = [
    [cd.days, t('days')],
    [cd.hours, t('hours')],
    [cd.minutes, t('minutes')],
    [cd.seconds, t('seconds')],
  ];
  const when = dropDate(cd.at, lang);
  return (
    <div className={cn('min-w-0', className)} role="timer" aria-label={`${t('label')}: ${when}`}>
      <div className={cn(bare && !cd.done ? 'hidden' : 'flex', 'items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em]', light ? 'text-white/55' : 'text-muted')}>
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-500 opacity-60 motion-reduce:hidden" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-600" />
        </span>
        {cd.done ? (liveLabel ?? t('live')) : t('label')}
      </div>
      <div className="mt-3 flex items-start" aria-hidden>
        {cells.map(([v, label], i) => (
          <div key={label} className="flex items-start">
            {i > 0 && <span className={cn('display px-1 sm:px-2', SIZE[size], light ? 'text-white/30' : 'text-ink/25')}>:</span>}
            <div className="text-center">
              <div className={cn('display tabular-nums', SIZE[size], light ? 'text-white' : 'text-ink')}>{String(v).padStart(2, '0')}</div>
              <div className={cn('mt-1 text-[10.5px] font-bold uppercase tracking-[0.18em]', light ? 'text-white/50' : 'text-muted')}>{label}</div>
            </div>
          </div>
        ))}
      </div>
      <div className={cn('mt-4 text-[13px] font-semibold first-letter:uppercase', light ? 'text-white/70' : 'text-ink-soft')}>{when}</div>
    </div>
  );
}
