import { useState } from 'react';
import { toast } from 'sonner';
import { Check, MessageCircle, Sparkles } from 'lucide-react';
import { Modal } from '@/components/ui/Overlay';
import { useDict, useL, useLang } from '@/i18n';
import { cn } from '@/lib/utils';
import { buildDmMessage, openInstagramDm } from '@/site/components/dm';
import { PD } from './dict';
import type { Configurator } from './useConfigurator';

/**
 * Orientational XS–XXXL charts (body measurements, cm). Not the shop's data — clearly labelled
 * "orientuese — masat ndryshojnë sipas modelit" until the shop sends its own tables.
 */
const TOPS = [
  { size: 'XS', chest: '80–88', length: '66' },
  { size: 'S', chest: '88–96', length: '68' },
  { size: 'M', chest: '96–104', length: '70' },
  { size: 'L', chest: '104–112', length: '72' },
  { size: 'XL', chest: '112–120', length: '74' },
  { size: 'XXL', chest: '120–128', length: '76' },
  { size: 'XXXL', chest: '128–136', length: '78' },
];
const PANTS = [
  { size: 'XS', waist: '66–72', inseam: '75' },
  { size: 'S', waist: '72–78', inseam: '76' },
  { size: 'M', waist: '78–84', inseam: '78' },
  { size: 'L', waist: '84–90', inseam: '80' },
  { size: 'XL', waist: '90–96', inseam: '81' },
  { size: 'XXL', waist: '96–102', inseam: '82' },
  { size: 'XXXL', waist: '102–110', inseam: '83' },
];
const SCALE = TOPS.map((r) => r.size);

/** Height + weight (+ preferred fit) → index into XS…XXXL. A rough estimate, explained as such in the UI. */
export function suggestSize(height: number, weight: number, oversize: boolean, modelOversize: boolean) {
  const step = (v: number, cuts: number[]) => {
    const i = cuts.findIndex((c) => v < c);
    return i < 0 ? cuts.length : i;
  };
  const hi = step(height, [165, 171, 177, 184, 190, 196]);
  const wi = step(weight, [55, 64, 74, 85, 97, 110]);
  const base = Math.ceil((hi + wi) / 2);
  return Math.min(SCALE.length - 1, base + (oversize && !modelOversize ? 1 : 0));
}

/** The product's own size closest to a scale position (ties → the bigger one). */
function closest<T extends { label: { sq: string; me: string } }>(values: T[], scaleIdx: number): T | undefined {
  let best: T | undefined;
  let bestD = Infinity;
  for (const v of values) {
    const i = SCALE.indexOf((v.label.sq || v.label.me).toUpperCase());
    if (i < 0) continue;
    const d = Math.abs(i - scaleIdx) - (i > scaleIdx ? 0.1 : 0);
    if (d < bestD) {
      bestD = d;
      best = v;
    }
  }
  return best;
}

type Tab = 'tops' | 'pants';

export function SizeGuide({ open, onClose, cfg }: { open: boolean; onClose: () => void; cfg: Configurator }) {
  const t = useDict(PD);
  const l = useL();
  const lang = useLang();
  const p = cfg.product;
  const hasPants = p.categoryId === 'cat-trenerka';
  const modelOversize = /oversize/i.test(p.name.en);
  const [tab, setTab] = useState<Tab>('tops');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [oversize, setOversize] = useState(false);

  const h = parseFloat(height.replace(',', '.'));
  const w = parseFloat(weight.replace(',', '.'));
  const valid = h >= 140 && h <= 215 && w >= 40 && w <= 150;
  const values = cfg.sizeOption?.values ?? [];
  const idx = valid ? suggestSize(h, w, oversize, modelOversize) : -1;
  const suggested = idx >= 0 ? closest(values, idx) : undefined;
  const suggestedLabel = suggested ? l(suggested.label) : idx >= 0 ? SCALE[idx] : '';
  const selectedLabel = cfg.sizeLabel;
  // rows for the sizes this product comes in (all of them when it lists none we know)
  const own = new Set(values.map((v) => (v.label.sq || v.label.me).toUpperCase()));
  const keep = (size: string) => !own.size || ![...own].some((x) => SCALE.includes(x)) || own.has(size);

  const apply = () => {
    if (!suggested || !cfg.sizeOption) return;
    cfg.setOption(cfg.sizeOption.id, suggested.id);
    toast.success(t('ffApplied', { size: l(suggested.label) }));
    onClose();
  };

  const rows = (tab === 'pants' ? PANTS.map((r) => [r.size, r.waist, r.inseam]) : TOPS.map((r) => [r.size, r.chest, r.length])).filter(([size]) => keep(size));
  const heads = tab === 'pants' ? [t('sgSize'), t('sgWaist'), t('sgInseam')] : [t('sgSize'), t('sgChest'), t('sgLength')];

  return (
    <Modal open={open} onClose={onClose} size="lg" className="rounded-t-lg! sm:rounded-lg!" title={<span className="display text-[26px] tracking-normal">{t('sgTitle')}</span>} description={<span className="text-[12.5px] font-semibold uppercase tracking-[0.12em] text-brand-600">{t('sgNote')}</span>}>
      <div className="grid gap-6 p-5 sm:p-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        {/* Fit finder */}
        <section className="rounded-md bg-ink p-5 text-paper">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-paper/60">
            <Sparkles className="h-3.5 w-3.5 text-brand-400" /> {t('ffTitle')}
          </div>
          <p className="mt-2 text-[13px] leading-snug text-paper/70">{t('ffText')}</p>
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <Num label={t('ffHeight')} unit="cm" value={height} onChange={setHeight} placeholder="178" />
            <Num label={t('ffWeight')} unit="kg" value={weight} onChange={setWeight} placeholder="75" />
          </div>
          <div className="mt-4">
            <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-paper/55">{t('ffFit')}</span>
            <div className="grid grid-cols-2 gap-1 rounded-md bg-white/10 p-1">
              {[false, true].map((o) => (
                <button
                  key={String(o)}
                  type="button"
                  onClick={() => setOversize(o)}
                  aria-pressed={oversize === o}
                  className={cn('h-9 rounded-[5px] text-[13px] font-semibold transition-colors', oversize === o ? 'bg-paper text-ink' : 'text-paper/75 hover:text-paper')}
                >
                  {o ? t('ffOversize') : t('ffRegular')}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-5 border-t border-white/10 pt-5">
            {valid ? (
              <div className="flex items-center gap-4">
                <span className="display grid h-[72px] min-w-[72px] place-items-center rounded-md bg-brand-600 px-3 text-[44px] leading-none text-white">{suggestedLabel}</span>
                <div className="min-w-0">
                  <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-paper/55">{t('ffResult')}</div>
                  <p className="mt-1 text-[12px] leading-snug text-paper/70">{modelOversize ? t('ffModelOversize') : t('ffEstimate')}</p>
                </div>
              </div>
            ) : (
              <p className="text-[12.5px] leading-snug text-paper/55">{t('ffEmpty')}</p>
            )}
            <button
              type="button"
              onClick={apply}
              disabled={!suggested}
              className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-paper text-[14px] font-bold text-ink transition-colors hover:bg-white disabled:opacity-35"
            >
              <Check className="h-4 w-4" /> {t('ffApply')}
            </button>
          </div>
        </section>

        {/* Charts */}
        <section className="min-w-0">
          {hasPants ? (
            <div className="mb-3 flex gap-1 border-b border-line" role="tablist">
              {(['tops', 'pants'] as Tab[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  role="tab"
                  aria-selected={tab === k}
                  onClick={() => setTab(k)}
                  className={cn('-mb-px border-b-2 px-1 pb-2.5 pr-3 text-[13px] font-bold uppercase tracking-[0.1em] transition-colors', tab === k ? 'border-ink text-ink' : 'border-transparent text-muted hover:text-ink')}
                >
                  {k === 'tops' ? t('sgTops') : t('sgPants')}
                </button>
              ))}
            </div>
          ) : (
            <div className="mb-3 text-[13px] font-bold uppercase tracking-[0.1em] text-ink">
              {t('sgTops')} <span className="font-medium normal-case tracking-normal text-muted">· {t('sgTopsDesc')}</span>
            </div>
          )}
          <table className="w-full overflow-hidden rounded-md text-left text-[13.5px] ring-1 ring-line">
            <thead className="bg-sand text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">
              <tr>
                {heads.map((h) => (
                  <th key={h} className="px-3 py-2.5 font-bold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(([size, a, b], i) => {
                const hit = size === suggestedLabel;
                const sel = size === selectedLabel;
                return (
                  <tr key={size} className={cn('border-t border-line tabular-nums', hit ? 'bg-brand-50' : i % 2 ? 'bg-paper/70' : 'bg-white')}>
                    <td className="px-3 py-2.5 font-bold text-ink">
                      <span className="inline-flex items-center gap-2">
                        {size}
                        {hit && <span className="h-1.5 w-1.5 rounded-full bg-brand-600" aria-hidden />}
                        {sel && !hit && <Check className="h-3.5 w-3.5 text-ink-soft" />}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-ink-soft">{a}</td>
                    <td className="px-3 py-2.5 text-ink-soft">{b}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div className="mt-5">
            <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted">{t('sgHow')}</div>
            <ul className="mt-2 space-y-1.5 text-[13px] leading-snug text-ink-soft">
              <li>{t('sgHowChest')}</li>
              <li>{t('sgHowLength')}</li>
              {hasPants && <li>{t('sgHowWaist')}</li>}
            </ul>
          </div>
          <button
            type="button"
            onClick={() => openInstagramDm(buildDmMessage({ kind: 'ask', topic: 'size', product: l(p.name) }, lang))}
            className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink underline decoration-ink/25 underline-offset-[3px] hover:decoration-ink"
          >
            <MessageCircle className="h-4 w-4" /> {t('sgAsk')}
          </button>
        </section>
      </div>
    </Modal>
  );
}

function Num({ label, unit, value, onChange, placeholder }: { label: string; unit: string; value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-paper/55">{label}</span>
      <span className="relative block">
        <input
          type="number"
          inputMode="numeric"
          value={value}
          onChange={(e) => onChange(e.target.value.slice(0, 3))}
          placeholder={placeholder}
          className="h-11 w-full rounded-md border border-white/15 bg-white/[0.06] pl-3 pr-10 text-[16px] font-bold tabular-nums text-paper outline-none transition placeholder:text-paper/30 focus:border-paper/60"
        />
        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-[12px] font-semibold text-paper/50">{unit}</span>
      </span>
    </label>
  );
}
