// Where a DM goes. Instagram (`https://ig.me/m/<handle>`) is the shop's real order channel; ig.me cannot pre-fill
// text, so a DM = copy the ready message to the clipboard → toast → open the thread. WhatsApp only exists once the
// shop types a number in CMS → Konfigurimet (settings.whatsapp) — until then every WhatsApp button hides itself.
import { toast } from 'sonner';
import { interpolate } from '@/i18n';
import { useDb } from '@/store/db';
import { useUi } from '@/store/ui';
import type { Lang, Settings } from '@/lib/types';
import { DM } from './dict';

/** Number of the last order placed in this browser — the floating DM button's "Gjurmo porosinë" uses it. */
export const LAST_ORDER_KEY = 'stampwear-last-order';

/** "https://www.instagram.com/stamp.wear/" · "@stamp.wear" · "stamp.wear" → "stamp.wear" ('' when not set). */
export function instagramHandle(s: Pick<Settings, 'instagram'>): string {
  const raw = (s.instagram ?? '').trim();
  if (!raw) return '';
  const m = /instagram\.com\/([^/?#]+)/i.exec(raw) ?? /ig\.me\/m\/([^/?#]+)/i.exec(raw);
  return (m ? m[1] : raw).replace(/^@/, '').replace(/\/+$/, '');
}

/** Instagram DM thread with the shop, e.g. https://ig.me/m/stamp.wear ('' without a handle). */
export function instagramDmUrl(s: Pick<Settings, 'instagram'>): string {
  const h = instagramHandle(s);
  return h ? `https://ig.me/m/${encodeURIComponent(h)}` : '';
}

/** Digits of the shop's WhatsApp number — ONLY settings.whatsapp (never the phone). */
export function whatsappDigits(s: Pick<Settings, 'whatsapp'>): string {
  return (s.whatsapp ?? '').replace(/\D/g, '');
}

/** wa.me link with the message pre-filled, or '' when the shop has no WhatsApp number. */
export function whatsappUrl(s: Pick<Settings, 'whatsapp'>, text?: string): string {
  const n = whatsappDigits(s);
  return n ? `https://wa.me/${n}${text ? `?text=${encodeURIComponent(text)}` : ''}` : '';
}

/** Hidden-textarea copy — works without the async Clipboard API (http, older browsers, in-app webviews). */
function legacyCopy(text: string): boolean {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;pointer-events:none';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

/** Copies text to the clipboard (async API first, textarea fallback). Resolves to whether it worked. */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* blocked or not focused — try the fallback */
  }
  return legacyCopy(text);
}

function context(opts?: { settings?: Settings; lang?: Lang }) {
  return { settings: opts?.settings ?? useDb.getState().settings, lang: opts?.lang ?? useUi.getState().lang };
}

/**
 * "Porosit në DM": copy the message, toast "Mesazhi u kopjua — ngjite në DM", open the shop's Instagram DM.
 * Call it straight from a click handler — the new tab is opened synchronously so popup blockers let it through.
 */
export function openInstagramDm(message: string, opts?: { settings?: Settings; lang?: Lang }) {
  const { settings, lang } = context(opts);
  const t = (k: keyof (typeof DM)['sq'], vars?: Record<string, string>) => interpolate(DM[lang][k] ?? DM.sq[k], vars);
  const url = instagramDmUrl(settings);
  const handle = instagramHandle(settings);
  const copying = copyText(message);
  if (url) window.open(url, '_blank', 'noopener,noreferrer');
  void copying.then((ok) => {
    // "Hape DM-në" stays on the toast in case a popup blocker swallowed the tab
    const reopen = url ? { label: t('openAgain'), onClick: () => window.open(url, '_blank', 'noopener,noreferrer') } : undefined;
    if (ok) toast.success(t('copied'), { description: handle ? t('copiedText', { handle }) : undefined, action: reopen, duration: 6000 });
    else toast.message(t('copyFailed'), { description: message, action: reopen, duration: 12000 });
  });
}

/** WhatsApp with the message pre-filled (no-op without a number). */
export function openWhatsApp(message: string, opts?: { settings?: Settings }) {
  const url = whatsappUrl(context(opts).settings, message);
  if (url) window.open(url, '_blank', 'noopener,noreferrer');
}
