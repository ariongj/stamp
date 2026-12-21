import { useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { ArrowRight, ArrowUp, Mail, MapPin, MessageCircle, Phone, Truck, Wallet } from 'lucide-react';
import { toast } from 'sonner';
import { InstagramIcon, FacebookIcon } from '@/components/brand/Social';
import { useDict, useL } from '@/i18n';
import { site } from '@/i18n/site';
import { useCategories, useSettings } from '@/store/hooks';
import { useDb } from '@/store/db';
import { isPromo, type NavNode } from '@/admin/components/menus/links';
import { useNavMenu } from '@/admin/components/menus/useNav';
import { cn } from '@/lib/utils';
import { waHref } from '@/site/components/quote';
import { dmUrl, igHandle, igUrl } from '@/site/components/utility/shop';
import { dropInquiry, parseContact } from '@/site/components/utility/notify';

const headCls = 'mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-white/60';
const linkCls = 'link-u text-white/80 hover:text-white';

/** "Më njofto për drop-in e radhës": phone or @instagram → an inquiry in CMS → Kontaktet. */
function DropSignup() {
  const t = useDict(site);
  const addInquiry = useDb((s) => s.addInquiry);
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const c = parseContact(value);
        if (!c) return setError(t('newsInvalid'));
        addInquiry(dropInquiry({ ...c, where: 'footer' }));
        toast.success(t('subscribed'));
        setValue('');
        setError('');
      }}
      className="w-full max-w-xl lg:justify-self-end"
      noValidate
    >
      <div className="flex w-full border-b-2 border-white/80 focus-within:border-white">
        <input
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            if (error) setError('');
          }}
          aria-label={t('newsPlaceholder')}
          aria-invalid={!!error}
          placeholder={t('newsPlaceholder')}
          className="min-w-0 flex-1 bg-transparent py-3 text-[17px] text-white outline-none placeholder:text-white/35"
        />
        <button type="submit" className="inline-flex shrink-0 items-center gap-2 py-3 pl-4 font-display text-[16px] font-extrabold uppercase tracking-[0.06em] text-white transition-colors [font-stretch:75%] hover:text-brand-400">
          {t('subscribe')} <ArrowRight className="h-4 w-4" />
        </button>
      </div>
      <p className={cn('mt-2 min-h-[18px] text-[12.5px]', error ? 'text-brand-300' : 'text-white/60')} aria-live="polite">
        {error || t('newsText')}
      </p>
    </form>
  );
}

export function Footer() {
  const t = useDict(site);
  const l = useL();
  const settings = useSettings();
  const menu = useNavMenu('footer');
  const year = new Date().getFullYear();
  const ig = igUrl(settings);
  const handle = igHandle(settings);
  const dm = dmUrl(settings);
  const fb = settings.facebook?.trim();
  const phone = (settings.phone ?? '').trim();
  const wa = (settings.whatsapp ?? '').trim();
  const place = [settings.address, settings.city].map((x) => (x ?? '').trim()).filter(Boolean).join(', ');

  return (
    <footer className="relative mt-24 overflow-hidden bg-ink text-white sm:mt-32">
      <div className="container-x relative">
        {/* Next-drop sign-up */}
        <div className="grid gap-8 border-b border-white/10 py-14 lg:grid-cols-2 lg:items-end lg:py-16">
          <h2 className="display max-w-xl text-[44px] text-white sm:text-[60px]">{t('newsTitle')}</h2>
          <DropSignup />
        </div>

        {/* Columns */}
        <div className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="max-w-sm text-[15px] leading-relaxed text-white/70">{l(settings.about)}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {ig && (
                <a href={ig} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center gap-2 border border-white/20 px-4 text-[14px] font-semibold transition-colors hover:border-white hover:bg-white hover:text-ink">
                  <InstagramIcon className="h-[18px] w-[18px]" /> @{handle}
                </a>
              )}
              {fb && (
                <a href={fb} target="_blank" rel="noreferrer" className="grid h-11 w-11 place-items-center border border-white/20 transition-colors hover:border-white hover:bg-white hover:text-ink" aria-label="Facebook">
                  <FacebookIcon className="h-[18px] w-[18px]" />
                </a>
              )}
            </div>
            <ul className="mt-6 space-y-2 text-[13.5px] text-white/70">
              <li className="flex items-center gap-2.5">
                <Truck className="h-4 w-4 shrink-0 text-brand-500" /> {t('deliveryLine')}
              </li>
              {settings.payments.cod && (
                <li className="flex items-center gap-2.5">
                  <Wallet className="h-4 w-4 shrink-0 text-brand-500" /> {t('payCod')}
                </li>
              )}
            </ul>
          </div>

          {menu.length ? <MenuColumns nodes={menu} /> : <DefaultColumns />}

          <div className="lg:col-span-4">
            <h3 className={headCls}>{t('footer_contact')}</h3>
            <ul className="space-y-3.5 text-[14.5px] text-white/80">
              {dm && (
                <li>
                  <a href={dm} target="_blank" rel="noreferrer" className="group inline-flex items-center gap-3 hover:text-white">
                    <InstagramIcon className="h-4 w-4 shrink-0 text-brand-500" />
                    <span>
                      {t('dmCta')} <ArrowRight className="inline h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </a>
                </li>
              )}
              {/* Phone / WhatsApp / address appear as soon as the shop fills them in CMS → Konfigurimet */}
              {phone && (
                <li className="flex gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
                  <a href={`tel:${phone.replace(/\s/g, '')}`} className="hover:text-white">
                    {phone}
                  </a>
                </li>
              )}
              {wa && (
                <li className="flex gap-3">
                  <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
                  <a href={waHref(settings, t('waGeneral'))} target="_blank" rel="noreferrer" className="hover:text-white">
                    WhatsApp · {wa}
                  </a>
                </li>
              )}
              {settings.email.trim() && (
                <li className="flex gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
                  <a href={`mailto:${settings.email.trim()}`} className="hover:text-white">
                    {settings.email.trim()}
                  </a>
                </li>
              )}
              {place && (
                <li className="flex gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
                  {settings.mapUrl?.trim() ? (
                    <a href={settings.mapUrl!.trim()} target="_blank" rel="noreferrer" className="hover:text-white">
                      {place}
                    </a>
                  ) : (
                    <span>{place}</span>
                  )}
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>

      {/* Wordmark moment — stretched to the full width at any screen size */}
      <div className="border-t border-white/10 px-3 pt-6 sm:px-5">
        <svg viewBox="0 0 1000 158" className="block w-full" role="img" aria-label={settings.companyName}>
          <text x="0" y="150" fill="currentColor" textLength="1000" lengthAdjust="spacingAndGlyphs" style={{ font: '800 196px var(--font-display)', fontStretch: '64%' }}>
            {settings.companyName.toUpperCase()}
          </text>
        </svg>
      </div>

      <div className="container-x">
        <div className="flex flex-col gap-3 border-t border-white/10 py-6 text-[12.5px] text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <span>
            © {year} {settings.legalName} · {t('rights')}
          </span>
          <span className="flex items-center gap-5">
            <Link to="/admin" className="hover:text-white">
              {t('adminLink')}
            </Link>
            <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="inline-flex items-center gap-1.5 hover:text-white">
              {t('backToTop')} <ArrowUp className="h-3.5 w-3.5" />
            </button>
          </span>
        </div>
      </div>
    </footer>
  );
}

/* ------------------------------------------------------------------ */
/* Link columns from the CMS footer menu (PDF p.36)                     */
/* ------------------------------------------------------------------ */
interface FooterGroup {
  id: string;
  heading: string;
  to: string;
  external: boolean;
  links: NavNode[];
}

/** Router link or external link with the footer styling. */
function FooterLink({ node, className, children }: { node: Pick<NavNode, 'to' | 'external'>; className: string; children: ReactNode }) {
  return node.external ? (
    <a href={node.to} target="_blank" rel="noreferrer" className={className}>
      {children}
    </a>
  ) : (
    <Link to={node.to} className={className}>
      {children}
    </Link>
  );
}

/**
 * Top-level items with sub-links become columns (heading + links); loose top-level links share one column.
 * Columns fill the two middle slots of the grid (1 | 2 stacked for three columns).
 */
function MenuColumns({ nodes }: { nodes: NavNode[] }) {
  const l = useL();
  const groups = useMemo(() => {
    const out: FooterGroup[] = nodes.filter((n) => n.children.length).map((n) => ({ id: n.id, heading: l(n.label), to: n.to, external: n.external, links: n.children }));
    const loose = nodes.filter((n) => !n.children.length);
    if (loose.length) out.push({ id: 'loose', heading: '', to: '', external: false, links: loose });
    return out;
  }, [nodes, l]);
  const split = Math.ceil(groups.length / 2);
  const slots = groups.length === 1 ? [groups] : [groups.slice(0, split), groups.slice(split)];
  return (
    <>
      {slots.map((slot, si) => (
        <div key={si} className={groups.length === 1 ? 'lg:col-span-4' : 'lg:col-span-2'}>
          {slot.map((g, gi) => (
            <div key={g.id}>
              {g.heading && (
                <h3 className={cn(headCls, gi > 0 && 'mt-8')}>
                  {g.to ? (
                    <FooterLink node={g} className="transition-colors hover:text-white/80">
                      {g.heading}
                    </FooterLink>
                  ) : (
                    g.heading
                  )}
                </h3>
              )}
              <ul className={cn('space-y-2.5 text-[14.5px]', !g.heading && gi > 0 && 'mt-8')}>
                {g.links.map((n) => (
                  <li key={n.id}>
                    <FooterLink node={n} className={isPromo(n) ? 'link-u font-semibold text-brand-400 hover:text-white' : linkCls}>
                      {l(n.label)}
                    </FooterLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ))}
    </>
  );
}

/** Built-in columns, shown while the footer menu has no visible links. */
function DefaultColumns() {
  const t = useDict(site);
  const l = useL();
  const cats = useCategories();
  const allPages = useDb((s) => s.pages);
  const pages = useMemo(() => allPages.filter((p) => p.published && p.showInFooter), [allPages]);
  return (
    <>
      <div className="lg:col-span-2">
        <h3 className={headCls}>{t('footer_shop')}</h3>
        <ul className="space-y-2.5 text-[14.5px]">
          <li>
            <Link to="/drop" className="link-u font-semibold text-brand-400 hover:text-white">
              {t('nav_drop')}
            </Link>
          </li>
          {cats.map((c) => (
            <li key={c.id}>
              <Link to={`/proizvodi/${c.slug}`} className={linkCls}>
                {l(c.name)}
              </Link>
            </li>
          ))}
          <li>
            <Link to="/proizvodi?akcija=1" className={linkCls}>
              {t('sale')}
            </Link>
          </li>
        </ul>
      </div>

      <div className="lg:col-span-2">
        <h3 className={headCls}>{t('footer_help')}</h3>
        <ul className="space-y-2.5 text-[14.5px]">
          {[
            ['/usluge', t('nav_services')],
            ['/o-nama', t('nav_about')],
            ['/kontakt', t('nav_contact')],
            ['/savjeti', t('nav_blog')],
            ['/lista-ofertes', t('dmList')],
          ].map(([to, label]) => (
            <li key={to}>
              <Link to={to} className={linkCls}>
                {label}
              </Link>
            </li>
          ))}
          {pages.map((p) => (
            <li key={p.id}>
              <Link to={`/stranica/${p.slug}`} className={linkCls}>
                {l(p.title)}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
