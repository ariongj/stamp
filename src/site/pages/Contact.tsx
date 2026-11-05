// /kontakt — "Let's get in touch" (the shop's own heading). Instagram DM is the primary channel; Facebook and the
// e-mail placeholder follow. Phone, WhatsApp, address and map appear only once they are filled in CMS → Konfigurimet.
import type { ComponentType, ReactNode } from 'react';
import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import { Accordion, Reveal } from '@/components/ui/misc';
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from '@/components/brand/Social';
import { waHref } from '@/site/components/quote';
import { site } from '@/i18n/site';
import { PageHero, SectionHeading } from '@/site/components/SectionHeading';
import { ContactForm } from '@/site/components/utility/ContactForm';
import { dmUrl, igHandle, igUrl } from '@/site/components/utility/shop';
import { useHomeData } from '@/site/components/company/data';
import { usePageTitle } from '@/site/layout/SiteLayout';
import { defineDict, useDict, useL } from '@/i18n';
import { useSettings } from '@/store/hooks';
import { cn } from '@/lib/utils';

const T = defineDict({
  me: {
    title: 'Kontakt',
    eyebrow: 'Let’s get in touch',
    subtitle: 'Najbrže nas nađeš na Instagramu — tamo primamo porudžbine i pitanja o veličinama i cenama.',
    dmTitle: 'Piši nam u DM',
    dmText: 'Pošalji ime komada, veličinu i grad — javljamo ti se sa cenom i dostupnošću.',
    fb: 'Facebook',
    fbText: 'Stranica Stamp Wear',
    email: 'E-mail',
    phone: 'Telefon',
    whatsapp: 'WhatsApp',
    address: 'Adresa',
    map: 'Otvori na mapi',
    formEyebrow: 'Ili ostavi poruku',
    formTitle: 'Piši *ovde*',
    formText: 'Poruka stiže direktno u prodavnicu — odgovaramo na tvoj broj ili Instagram.',
    faqEyebrow: 'Pitanja',
    faqTitle: 'Brzi *odgovori*',
  },
  sq: {
    title: 'Kontakt',
    eyebrow: 'Let’s get in touch',
    subtitle: 'Më shpejt na gjen në Instagram — aty marrim porositë dhe pyetjet për madhësitë dhe çmimet.',
    dmTitle: 'Na shkruaj në DM',
    dmText: 'Dërgo emrin e pjesës, madhësinë dhe qytetin — të kthejmë përgjigje me çmimin dhe disponueshmërinë.',
    fb: 'Facebook',
    fbText: 'Faqja Stamp Wear',
    email: 'E-mail',
    phone: 'Telefoni',
    whatsapp: 'WhatsApp',
    address: 'Adresa',
    map: 'Hape në hartë',
    formEyebrow: 'Ose lër një mesazh',
    formTitle: 'Na shkruaj *këtu*',
    formText: 'Mesazhi vjen direkt te dyqani — të përgjigjemi në numrin ose Instagram-in tënd.',
    faqEyebrow: 'Pyetje',
    faqTitle: 'Përgjigje të *shpejta*',
  },
  en: {
    title: 'Contact',
    eyebrow: 'Let’s get in touch',
    subtitle: 'The quickest way to reach us is Instagram — that’s where we take orders and questions about sizes and prices.',
    dmTitle: 'DM us',
    dmText: 'Send the name of the piece, your size and your town — we’ll reply with the price and availability.',
    fb: 'Facebook',
    fbText: 'The Stamp Wear page',
    email: 'E-mail',
    phone: 'Phone',
    whatsapp: 'WhatsApp',
    address: 'Address',
    map: 'Open the map',
    formEyebrow: 'Or leave a message',
    formTitle: 'Write *here*',
    formText: 'Your message goes straight to the shop — we reply on your number or Instagram.',
    faqEyebrow: 'FAQ',
    faqTitle: 'Quick *answers*',
  },
});

function Channel({ href, icon: Icon, label, value, note, primary }: { href: string; icon: ComponentType<{ className?: string }>; label: string; value: ReactNode; note?: string; primary?: boolean }) {
  const external = /^https?:/i.test(href);
  return (
    <a
      href={href}
      {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
      className={cn('group flex h-full flex-col justify-between gap-8 p-6 transition-colors sm:p-7', primary ? 'bg-ink text-white hover:bg-ink-soft' : 'border border-line bg-white text-ink hover:border-ink')}
    >
      <div className="flex items-start justify-between gap-4">
        <Icon className={cn('h-7 w-7', primary ? 'text-white' : 'text-ink')} />
        <ArrowUpRight className={cn('h-5 w-5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5', primary ? 'text-white/60' : 'text-ink/30')} />
      </div>
      <div className="min-w-0">
        <div className={cn('text-[11px] font-bold uppercase tracking-[0.18em]', primary ? 'text-white/55' : 'text-muted')}>{label}</div>
        <div className={cn('display mt-2 break-words', primary ? 'text-[40px] sm:text-[52px]' : 'text-[26px] sm:text-[30px]')}>{value}</div>
        {note && <p className={cn('mt-2 max-w-sm text-[14.5px] leading-relaxed', primary ? 'text-white/70' : 'text-muted')}>{note}</p>}
      </div>
    </a>
  );
}

export default function Contact() {
  const t = useDict(T);
  const ts = useDict(site);
  const l = useL();
  const settings = useSettings();
  const faq = useHomeData('faq');
  usePageTitle(t('title'));

  const dm = dmUrl(settings);
  const ig = igUrl(settings);
  const handle = igHandle(settings);
  const fb = settings.facebook?.trim();
  const phone = (settings.phone ?? '').trim();
  const wa = (settings.whatsapp ?? '').trim();
  const email = settings.email.trim();
  const place = [settings.address, settings.city].map((x) => (x ?? '').trim()).filter(Boolean).join(', ');
  const mapUrl = settings.mapUrl?.trim();

  return (
    <>
      <PageHero crumbs={[{ label: t('title') }]} eyebrow={t('eyebrow')} title={t('title')} subtitle={t('subtitle')} />

      <section className="container-x pt-10 sm:pt-14">
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {dm && (
            <Reveal className="md:col-span-2 lg:row-span-2">
              <Channel href={dm} icon={InstagramIcon} label={t('dmTitle')} value={`@${handle}`} note={t('dmText')} primary />
            </Reveal>
          )}
          {fb && (
            <Reveal delay={60}>
              <Channel href={fb} icon={FacebookIcon} label={t('fb')} value="Stamp Wear" note={t('fbText')} />
            </Reveal>
          )}
          {email && (
            <Reveal delay={120}>
              <Channel href={`mailto:${email}`} icon={Mail} label={t('email')} value={email} />
            </Reveal>
          )}
          {/* Shown automatically once the shop adds them in CMS → Konfigurimet */}
          {phone && (
            <Reveal>
              <Channel href={`tel:${phone.replace(/[^\d+]/g, '')}`} icon={Phone} label={t('phone')} value={phone} />
            </Reveal>
          )}
          {wa && (
            <Reveal>
              <Channel href={waHref(settings, ts('waGeneral'))} icon={WhatsAppIcon} label={t('whatsapp')} value={wa} />
            </Reveal>
          )}
          {place && (
            <Reveal>
              <Channel href={mapUrl || `https://www.google.com/maps/search/${encodeURIComponent(place)}`} icon={MapPin} label={t('address')} value={place} note={t('map')} />
            </Reveal>
          )}
          {!dm && ig && (
            <Reveal>
              <Channel href={ig} icon={InstagramIcon} label="Instagram" value={`@${handle}`} />
            </Reveal>
          )}
        </div>
      </section>

      <section id="kerkesa" className="container-x scroll-mt-28 pt-20 sm:pt-28">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <Reveal>
            <SectionHeading eyebrow={t('formEyebrow')} title={t('formTitle')} subtitle={t('formText')} />
          </Reveal>
          <Reveal delay={100}>
            <ContactForm />
          </Reveal>
        </div>
      </section>

      {faq && faq.items.length > 0 && (
        <section className="container-x pt-20 sm:pt-28">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <Reveal>
              <SectionHeading eyebrow={t('faqEyebrow')} title={t('faqTitle')} />
            </Reveal>
            <Reveal delay={100}>
              <Accordion items={faq.items.slice(0, 5).map((it) => ({ title: l(it.q), content: l(it.a) }))} defaultOpen={null} />
            </Reveal>
          </div>
        </section>
      )}
    </>
  );
}
