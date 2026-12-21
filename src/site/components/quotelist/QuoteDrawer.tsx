import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { ArrowRight, ClipboardList } from 'lucide-react';
import { Drawer } from '@/components/ui/Overlay';
import { useDict, useLang } from '@/i18n';
import { useUi } from '@/store/ui';
import { DmButtons } from '@/site/components/dm';
import { QL } from './dict';
import { QuoteLine } from './QuoteLine';
import { listMessage, missingSize, useListSummary, useQuoteLines } from './shared';

/** Header drawer with the DM list — mounted once from Header.tsx, opened by `useUi().setQuoteOpen(true)`. */
export function QuoteDrawer() {
  const t = useDict(QL);
  const lang = useLang();
  const open = useUi((s) => s.quoteOpen);
  const setOpen = useUi((s) => s.setQuoteOpen);
  const navigate = useNavigate();
  const lines = useQuoteLines();
  const summary = useListSummary(lines);
  const empty = lines.length === 0;
  const close = () => setOpen(false);
  const go = (to: string) => {
    close();
    navigate(to);
  };
  const guard = () => {
    if (!missingSize(lines).length) return true;
    toast.error(t('missingSize'));
    return false;
  };

  return (
    <Drawer
      open={open}
      onClose={close}
      title={
        <span className="flex items-center gap-2.5">
          <span className="display text-[24px] tracking-normal">{t('listTitle')}</span>
          {!empty && <span className="grid h-6 min-w-6 place-items-center rounded-sm bg-ink px-1.5 text-xs font-bold text-paper">{lines.length}</span>}
        </span>
      }
      footer={
        !empty && (
          <div>
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted">{t('itemsTitle')}</span>
              <span className="text-[14px] font-bold tabular-nums text-ink">{summary}</span>
            </div>
            <DmButtons message={() => listMessage(lines, lang)} guard={guard} label={t('sendDm')} size="lg" className="mt-4" hint />
            <button type="button" onClick={() => go('/lista-ofertes')} className="mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-md border border-ink/80 text-[13.5px] font-bold uppercase tracking-[0.06em] text-ink transition-colors hover:bg-ink hover:text-paper">
              {t('continueRequest')} <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )
      }
    >
      {empty ? (
        <div className="flex flex-col items-center px-8 py-20 text-center">
          <span className="grid h-16 w-16 place-items-center rounded-md bg-ink text-paper">
            <ClipboardList className="h-7 w-7" strokeWidth={1.7} />
          </span>
          <h3 className="display mt-6 text-[30px] text-ink">{t('emptyTitle')}</h3>
          <p className="mt-2 max-w-sm text-[14px] leading-relaxed text-muted">{t('emptyText')}</p>
          <button type="button" onClick={() => go('/proizvodi')} className="mt-7 inline-flex h-12 items-center gap-2 rounded-md bg-ink px-6 text-[13.5px] font-bold uppercase tracking-[0.06em] text-paper hover:bg-ink-soft">
            {t('emptyCta')} <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div className="px-5 pb-4 pt-3 sm:px-6">
          <p className="border-b border-line pb-3 text-[12.5px] leading-snug text-muted">{t('drawerIntro')}</p>
          <div className="divide-y divide-line">
            {lines.map((line) => (
              <QuoteLine key={line.item.key} line={line} onNavigate={close} />
            ))}
          </div>
          <button type="button" onClick={() => go('/proizvodi')} className="mt-1 inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-soft underline decoration-ink/20 underline-offset-4 hover:text-ink">
            {t('keepBrowsing')} <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </Drawer>
  );
}
