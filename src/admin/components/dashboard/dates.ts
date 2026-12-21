import { date } from '@/lib/format';
import type { Lang } from '@/lib/types';

export function fmtDate(d: Date, lang: Lang, opts: Intl.DateTimeFormatOptions) {
  return date(d, lang, opts);
}
