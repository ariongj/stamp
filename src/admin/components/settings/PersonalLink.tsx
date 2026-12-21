import { useMemo, useState } from 'react';
import { Copy, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import { Button, buttonClass } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';
import { copyText } from '@/site/components/dm';
import { defineDict, useDict } from '@/i18n';
import { NEUTRAL } from '@/config/brand';
import { personalLink } from '@/config/personalise';
import { BASE } from '@/lib/paths';
import { Block } from './ui';

const T = defineDict({
  me: {
    title: 'Link sa imenom klijenta',
    hint: 'Napravi link na kom ceo sajt i CMS nose ime i boju klijenta. Važi samo u pregledaču osobe koja ga otvori.',
    name: 'Ime prodavnice',
    namePh: 'npr. Urban Lab',
    color: 'Boja',
    ig: 'Instagram (opciono)',
    igPh: 'urban.lab',
    copy: 'Kopiraj link',
    open: 'Otvori',
    copied: 'Link je kopiran',
    failed: 'Kopiraj link ručno',
    igNote: 'Sa Instagramom DM dugmad otvaraju taj profil. Bez njega otvaraju demo razgovor.',
  },
  sq: {
    title: 'Link me emrin e klientit',
    hint: 'Krijo një link ku e gjithë faqja dhe CMS-ja mbajnë emrin dhe ngjyrën e klientit. Vlen vetëm në shfletuesin e atij që e hap.',
    name: 'Emri i dyqanit',
    namePh: 'p.sh. Urban Lab',
    color: 'Ngjyra',
    ig: 'Instagram (opsionale)',
    igPh: 'urban.lab',
    copy: 'Kopjo linkun',
    open: 'Hape',
    copied: 'Linku u kopjua',
    failed: 'Kopjoje linkun vetë',
    igNote: 'Me Instagram, butonat DM hapin atë profil. Pa të, hapin bisedën demo.',
  },
  en: {
    title: 'Link with a client’s name',
    hint: 'Make a link where the whole site and CMS carry the client’s name and colour. It only changes the browser of whoever opens it.',
    name: 'Shop name',
    namePh: 'e.g. Urban Lab',
    color: 'Colour',
    ig: 'Instagram (optional)',
    igPh: 'urban.lab',
    copy: 'Copy link',
    open: 'Open',
    copied: 'Link copied',
    failed: 'Copy the link by hand',
    igNote: 'With an Instagram handle the DM buttons open that profile. Without one they open the demo chat.',
  },
});

export function PersonalLink() {
  const t = useDict(T, 'admin');
  const [brand, setBrand] = useState('');
  const [color, setColor] = useState<string>(NEUTRAL.color);
  const [ig, setIg] = useState('');
  const link = useMemo(
    () => personalLink({ brand, color: color === NEUTRAL.color ? undefined : color, ig: ig.trim() || undefined }, window.location.origin, BASE),
    [brand, color, ig],
  );
  const ready = !!brand.trim();

  const copy = async () => {
    if (await copyText(link)) toast.success(t('copied'));
    else toast.message(t('failed'), { description: link });
  };

  return (
    <Block title={t('title')} hint={t('hint')}>
      <div className="grid gap-4 sm:grid-cols-[1fr_auto_1fr]">
        <Input label={t('name')} value={brand} maxLength={24} placeholder={t('namePh')} onChange={(e) => setBrand(e.target.value)} />
        <div>
          <span className="mb-1.5 block text-[13px] font-semibold text-ink-soft">{t('color')}</span>
          <label className="relative block h-11 w-20 cursor-pointer rounded-lg ring-1 ring-inset ring-black/15 focus-within:ring-2 focus-within:ring-ink" style={{ background: color }}>
            <input type="color" value={color} onChange={(e) => setColor(e.target.value)} aria-label={t('color')} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
          </label>
        </div>
        <Input label={t('ig')} value={ig} maxLength={31} placeholder={t('igPh')} onChange={(e) => setIg(e.target.value)} />
      </div>
      <p className="mt-2 text-[12px] text-muted">{t('igNote')}</p>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <output className="min-w-0 flex-1 truncate rounded-lg border border-line bg-[#fafafa] px-3 py-2.5 font-mono text-[12.5px] text-ink-soft">{link}</output>
        <div className="flex gap-2">
          <Button variant="dark" size="sm" shape="rounded" icon={<Copy className="h-4 w-4" />} disabled={!ready} onClick={() => void copy()}>
            {t('copy')}
          </Button>
          <a href={ready ? link : undefined} target="_blank" rel="noreferrer" aria-disabled={!ready} className={buttonClass({ variant: 'outline', size: 'sm', shape: 'rounded', className: ready ? undefined : 'pointer-events-none opacity-50' })}>
            <ExternalLink className="h-4 w-4" /> {t('open')}
          </a>
        </div>
      </div>
    </Block>
  );
}
