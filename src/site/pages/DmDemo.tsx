import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowUp, Link2, MessageSquareText, Settings2 } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Burst, Rays, Star } from '@/site/motion/Burst';
import { Kinetic } from '@/site/motion/Kinetic';
import { LEADS, useCast } from '@/site/motion/cast';
import { LogoMark } from '@/components/brand/Logo';
import { ButtonLink } from '@/components/ui/Button';
import { defineDict, useDict } from '@/i18n';
import { useSettings } from '@/store/hooks';
import { uid } from '@/lib/utils';
import { usePageTitle } from '@/site/layout/SiteLayout';
import { DM_DRAFT_KEY, instagramDmUrl, instagramHandle, isDemoHandle } from '@/site/components/dm';

/**
 * Stand-in for the shop's Instagram thread while the demo carries the placeholder handle: shows the exact message a
 * customer sends and how the conversation goes on. With a real handle in Settings this page forwards to Instagram.
 */
const T = defineDict({
  me: {
    pageTitle: 'DM demo',
    eyebrow: 'Demo razgovora',
    title: 'Ovako poruka stiže u DM',
    text: 'U pravoj prodavnici ovo dugme otvara Instagram razgovor sa prodavnicom. Poruka je već napisana: komad, veličina, štampa i ukupna cena.',
    p1: 'Kupac šalje gotovu poruku, bez prekucavanja.',
    p2: 'Kad upišeš svoj Instagram u CMS-u, sva DM dugmad vode na tvoj profil.',
    p3: 'Ista poruka radi i za WhatsApp kad dodaš broj.',
    settings: 'Otvori podešavanja',
    shop: 'Nazad u prodavnicu',
    online: 'Aktivno sada',
    placeholder: 'Napiši poruku…',
    send: 'Pošalji',
    typing: '{shop} piše…',
    reply1: 'Zdravo! Hvala na poruci, odmah proveravamo.',
    reply2: 'Imamo na stanju. Pošalji ime, grad i telefon i pakujemo danas. Plaćaš kuriru kad stigne.',
    reply3: 'Primljeno, javljamo se za par minuta!',
    sample: 'Zdravo! Zanima me jedan komad sa sajta. Da li je dostupan u veličini M?',
    you: 'Ti',
    log: 'Razgovor',
  },
  sq: {
    pageTitle: 'DM demo',
    eyebrow: 'Demo e bisedës',
    title: 'Kështu arrin mesazhi në DM',
    text: 'Në dyqanin e vërtetë ky buton e hap bisedën në Instagram me dyqanin. Mesazhi është gati: pjesa, madhësia, stampimi dhe totali.',
    p1: 'Klienti e dërgon mesazhin gati, pa shkruar asgjë.',
    p2: 'Kur e shkruan Instagramin tënd në CMS, të gjithë butonat DM çojnë te profili yt.',
    p3: 'I njëjti mesazh punon edhe në WhatsApp, sapo ta shtosh numrin.',
    settings: 'Hap konfigurimet',
    shop: 'Kthehu në dyqan',
    online: 'Aktiv tani',
    placeholder: 'Shkruaj një mesazh…',
    send: 'Dërgo',
    typing: '{shop} po shkruan…',
    reply1: 'Përshëndetje! Faleminderit për mesazhin, po e kontrollojmë menjëherë.',
    reply2: 'E kemi në stok. Na dërgo emrin, qytetin dhe telefonin dhe e nisim sot. Paguan te korrieri kur të arrijë.',
    reply3: 'E morëm, të shkruajmë për pak minuta!',
    sample: 'Përshëndetje! Më intereson një pjesë nga faqja. A e keni në madhësinë M?',
    you: 'Ti',
    log: 'Biseda',
  },
  en: {
    pageTitle: 'DM demo',
    eyebrow: 'Chat demo',
    title: 'This is how the message arrives',
    text: 'In the live shop this button opens the Instagram chat with the shop. The message is already written: the piece, size, print and total.',
    p1: 'The customer sends a ready message, nothing to retype.',
    p2: 'Once you enter your own Instagram in the CMS, every DM button leads to your profile.',
    p3: 'The same message works on WhatsApp as soon as you add a number.',
    settings: 'Open settings',
    shop: 'Back to the shop',
    online: 'Active now',
    placeholder: 'Write a message…',
    send: 'Send',
    typing: '{shop} is typing…',
    reply1: 'Hi! Thanks for your message, checking right now.',
    reply2: 'It’s in stock. Send us your name, city and phone and we’ll ship it today. You pay the courier on delivery.',
    reply3: 'Got it, we’ll get back to you in a few minutes!',
    sample: 'Hi! I’m interested in a piece from the site. Do you have it in size M?',
    you: 'You',
    log: 'Conversation',
  },
});

interface Msg {
  id: string;
  from: 'me' | 'shop';
  text: string;
}

function readDraft(): string {
  try {
    return window.localStorage.getItem(DM_DRAFT_KEY)?.trim() ?? '';
  } catch {
    return '';
  }
}

export default function DmDemo() {
  const t = useDict(T);
  const settings = useSettings();
  const shop = settings.companyName;
  const handle = instagramHandle(settings);
  const live = !!handle && !isDemoHandle(settings);
  const [draft] = useState(readDraft);
  const [sent, setSent] = useState<Msg[]>([]);
  const [replies, setReplies] = useState(0);
  const [typing, setTyping] = useState(false);
  const [value, setValue] = useState('');
  const box = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  usePageTitle(t('pageTitle'));
  const still = !!useReducedMotion();
  const cast = useCast(LEADS.cart);

  useEffect(() => {
    if (live) window.location.replace(instagramDmUrl(settings));
  }, [live, settings]);

  // The opening exchange: the customer's message, then two answers from the shop.
  useEffect(() => {
    const at = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
    at(700, () => setTyping(true));
    at(1900, () => { setTyping(false); setReplies(1); });
    at(2700, () => setTyping(true));
    at(4300, () => { setTyping(false); setReplies(2); });
    return () => {
      timers.current.forEach(window.clearTimeout);
      timers.current = [];
    };
  }, []);

  useEffect(() => {
    const el = box.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [sent, replies, typing]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const text = value.trim().slice(0, 1000);
    if (!text) return;
    setSent((s) => [...s, { id: uid('m'), from: 'me', text }]);
    setValue('');
    timers.current.push(
      window.setTimeout(() => setTyping(true), 500),
      window.setTimeout(() => {
        setTyping(false);
        setSent((s) => [...s, { id: uid('m'), from: 'shop', text: t('reply3') }]);
      }, 1700),
    );
  };

  const messages: Msg[] = [
    { id: 'first', from: 'me', text: draft || t('sample') },
    ...(replies > 0 ? [{ id: 'r1', from: 'shop' as const, text: t('reply1') }] : []),
    ...(replies > 1 ? [{ id: 'r2', from: 'shop' as const, text: t('reply2') }] : []),
    ...sent,
  ];

  if (live) return <div className="min-h-[60vh]" />;

  const points = [
    { icon: MessageSquareText, text: t('p1') },
    { icon: Settings2, text: t('p2') },
    { icon: Link2, text: t('p3') },
  ];

  return (
    <section className="relative isolate overflow-hidden bg-ink text-white">
      <div aria-hidden className="absolute inset-0 -z-10 lg:left-[46%]">
        <Rays still={still} className="opacity-70" />
        <div className="absolute inset-0 max-lg:hidden">
          <Star burstKey="dm" still={still} />
          <Burst pieces={cast.pieces} burstKey="dm" still={still} />
        </div>
      </div>
      <div aria-hidden className="absolute inset-0 -z-10 bg-ink/80 lg:bg-transparent lg:bg-gradient-to-r lg:from-ink lg:from-38% lg:to-ink/0 lg:to-70%" />
      <div className="container-x grid gap-10 py-10 sm:py-14 lg:grid-cols-[minmax(0,1fr)_440px] lg:items-center lg:gap-16 lg:py-20">
        <div className="min-w-0">
          <p className="eyebrow text-brand-400!">{t('eyebrow')}</p>
          <h1 className="display mt-3 text-[52px] leading-[0.94] text-white sm:text-[80px] lg:text-[100px]"><Kinetic slam text={t('title')} /></h1>
          <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-white/80">{t('text')}</p>
          <ul className="mt-7 max-w-xl divide-y divide-white/20 border-y border-white/20">
            {points.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3.5 py-3.5 text-[14.5px] leading-snug text-white">
                <Icon className="mt-px h-[18px] w-[18px] shrink-0 text-brand-500" aria-hidden /> {text}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink to="/proizvodi" variant="light" shape="rounded" size="lg" className="h-14 rounded-none!">{t('shop')}</ButtonLink>
            <ButtonLink to="/admin/konfiguracija" variant="outlineLight" shape="rounded" size="lg" className="h-14 rounded-none!">{t('settings')}</ButtonLink>
          </div>
        </div>

        <div className="mx-auto flex h-[600px] max-h-[82vh] w-full max-w-[440px] flex-col overflow-hidden rounded-[22px] border border-ink/12 bg-white shadow-[0_30px_70px_-40px_rgb(0_0_0/0.45)]">
          <div className="flex items-center gap-3 border-b border-line px-4 py-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ink">
              <LogoMark tone="light" className="h-5" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[14.5px] font-bold leading-tight text-ink">{shop}</span>
              <span className="block truncate text-[12px] text-muted">
                @{handle} · {t('online')}
              </span>
            </span>
          </div>

          <div ref={box} tabIndex={0} role="log" aria-label={t('log')} className="min-h-0 flex-1 space-y-2.5 overflow-y-auto overscroll-contain px-4 py-5">
            <AnimatePresence initial={false}>
              {messages.map((m) => (
                <motion.div key={m.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className={m.from === 'me' ? 'flex justify-end' : 'flex'}>
                  <p className={`max-w-[84%] whitespace-pre-line break-words rounded-[18px] px-3.5 py-2.5 text-[14px] leading-[1.42] ${m.from === 'me' ? 'rounded-br-[5px] bg-brand-600 text-white' : 'rounded-bl-[5px] bg-sand text-ink'}`}>
                    <span className="sr-only">{m.from === 'me' ? t('you') : shop}: </span>
                    {m.text}
                  </p>
                </motion.div>
              ))}
            </AnimatePresence>
            {typing && (
              <div className="flex">
                <span className="sr-only">{t('typing', { shop })}</span>
                <span aria-hidden className="flex items-center gap-1 rounded-[18px] rounded-bl-[5px] bg-sand px-4 py-3.5">
                  {[0, 1, 2].map((i) => (
                    <motion.span key={i} className="h-1.5 w-1.5 rounded-full bg-ink/45" animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1, repeat: Infinity, delay: i * 0.18 }} />
                  ))}
                </span>
              </div>
            )}
          </div>

          <form onSubmit={submit} className="flex items-center gap-2 border-t border-line p-3">
            <input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={t('placeholder')}
              aria-label={t('placeholder')}
              className="h-11 min-w-0 flex-1 rounded-full border border-ink/15 bg-white px-4 text-[16px] text-ink outline-none placeholder:text-muted focus-visible:border-ink sm:text-[14.5px]"
            />
            <button type="submit" disabled={!value.trim()} aria-label={t('send')} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ink text-paper transition disabled:opacity-35">
              <ArrowUp className="h-5 w-5" />
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
