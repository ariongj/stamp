// "Më njofto për drop-in e radhës" — the footer, the homepage drop block and /drop leave a contact that lands in
// CMS → Kontaktet as a normal inquiry, tagged so the team can filter all drop sign-ups at once.
import type { InquiryInput } from '@/store/db';

export const DROP_TAG = 'drop-njoftim';
export const DROP_MESSAGE = 'Njoftim për drop-in';

/** Split "@stamp.fan" / "stamp.fan" (Instagram) from a phone number ("+383 44 123 456"). */
export function parseContact(raw: string): { phone: string; instagram: string } | null {
  const v = raw.trim();
  if (!v) return null;
  const digits = v.replace(/\D/g, '');
  if (/^[+\d][\d\s()./-]+$/.test(v) && digits.length >= 8) return { phone: v, instagram: '' };
  const handle = v.replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/\/+$/, '');
  if (/^[a-z0-9._]{2,30}$/i.test(handle)) return { phone: '', instagram: `@${handle}` };
  return null;
}

/** Inquiry for a drop sign-up (name optional in the footer → the handle / number stands in). */
export function dropInquiry({ name, phone, instagram, size, where }: { name?: string; phone: string; instagram: string; size?: string; where: string }): InquiryInput {
  const who = name?.trim() || instagram || phone;
  const parts = [DROP_MESSAGE, instagram && `Instagram: ${instagram}`, size && `Madhësia: ${size}`, `(${where})`].filter(Boolean);
  return {
    type: 'contact',
    name: who,
    phone,
    message: parts.join(' · '),
    service: DROP_MESSAGE,
    tags: [DROP_TAG],
  };
}
