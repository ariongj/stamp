import { useEffect, useMemo, useState, type MouseEvent } from 'react';
import { useSearchParams } from 'react-router';
import { toast } from 'sonner';
import { Camera, Eye, ImageOff, Pencil, Plus, Star, StarOff, Trash2 } from 'lucide-react';
import { PageHeader, confirmDialog } from '@/admin/components/kit';
import { L10nInput } from '@/admin/components/L10nInput';
import { ImageField } from '@/admin/components/media';
import { SwitchRow } from '@/admin/components/editorial/fields';
import { ed } from '@/admin/components/editorial/i18n';
import { cx } from '@/admin/components/editorial/dict';
import { ActionMenu, Notice } from '@/admin/components/editorial/ui';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Overlay';
import { EmptyState, Img } from '@/components/ui/misc';
import { defineDict, useDict, useL, emptyL10n } from '@/i18n';
import { adm } from '@/admin/i18n';
import { useDb } from '@/store/db';
import { useActiveProducts, useCan } from '@/store/hooks';
import type { Project } from '@/lib/types';
import { cn, uid } from '@/lib/utils';

// Lookbook: the big photos on the homepage. Every photo carries dots that open the piece on it. The data lives in the
// store's `projects` list, so old backups keep loading.

const T = defineDict({
  me: {
    description: 'Velike fotografije na početnoj. Klikni na fotografiju da dodaš tačku — kupac dodirne tačku i otvara komad koji vidi.',
    add: 'Nova fotografija',
    featured: 'Na početnoj',
    featureAdd: 'Prikaži na početnoj',
    featureRemove: 'Sakrij sa početne',
    nowFeatured: 'Fotografija je na početnoj',
    nowUnfeatured: 'Fotografija je sakrivena sa početne',
    empty: 'Lookbook je prazan',
    emptyText: 'Dodaj prvu fotografiju i označi komade na njoj.',
    editTitle: 'Uredi fotografiju',
    fTitle: 'Naslov na fotografiji',
    fTitlePh: 'npr. Prvi mraz',
    fImage: 'Fotografija',
    fImageHint: 'Najmanje 1300 px širine.',
    fFeaturedHint: 'Redosled na sajtu je isti kao ovde.',
    dots: 'Komadi na fotografiji',
    dotsHint: 'Klikni na fotografiju da dodaš tačku.',
    dotsNone: 'Još nema tačaka.',
    dotsCount: '{n} komada',
    pick: 'Izaberi komad…',
    dotRemove: 'Ukloni tačku {n}',
    saved: 'Lookbook je sačuvan',
    deleteTitle: 'Obrisati „{name}“?',
    deleteText: 'Fotografija nestaje iz lookbooka. Proizvodi ostaju.',
    imageRequired: 'Izaberi fotografiju.',
  },
  sq: {
    description: 'Fotot e mëdha në ballinë. Kliko mbi foto për të shtuar një pikë — klienti prek pikën dhe hap pjesën që sheh.',
    add: 'Foto e re',
    featured: 'Në ballinë',
    featureAdd: 'Shfaq në ballinë',
    featureRemove: 'Fshih nga ballina',
    nowFeatured: 'Fotoja shfaqet në ballinë',
    nowUnfeatured: 'Fotoja u fsheh nga ballina',
    empty: 'Lookbook-u është bosh',
    emptyText: 'Shto foton e parë dhe shëno pjesët që shihen në të.',
    editTitle: 'Ndrysho foton',
    fTitle: 'Titulli mbi foto',
    fTitlePh: 'p.sh. Ngrica e parë',
    fImage: 'Fotoja',
    fImageHint: 'Të paktën 1300 px e gjerë.',
    fFeaturedHint: 'Renditja në faqe është e njëjtë si këtu.',
    dots: 'Pjesët në foto',
    dotsHint: 'Kliko mbi foto për të shtuar një pikë.',
    dotsNone: 'Ende nuk ka pika.',
    dotsCount: '{n} pjesë',
    pick: 'Zgjidh pjesën…',
    dotRemove: 'Hiq pikën {n}',
    saved: 'Lookbook-u u ruajt',
    deleteTitle: 'Të fshihet „{name}“?',
    deleteText: 'Fotoja hiqet nga lookbook-u. Produktet mbeten.',
    imageRequired: 'Zgjidh një foto.',
  },
  en: {
    description: 'The big photos on the homepage. Click a photo to add a dot — the shopper taps the dot and opens the piece they see.',
    add: 'New photo',
    featured: 'On homepage',
    featureAdd: 'Show on homepage',
    featureRemove: 'Hide from homepage',
    nowFeatured: 'The photo is on the homepage',
    nowUnfeatured: 'The photo is hidden from the homepage',
    empty: 'The lookbook is empty',
    emptyText: 'Add your first photo and mark the pieces on it.',
    editTitle: 'Edit photo',
    fTitle: 'Title on the photo',
    fTitlePh: 'e.g. First frost',
    fImage: 'Photo',
    fImageHint: 'At least 1300 px wide.',
    fFeaturedHint: 'The order on the site is the same as here.',
    dots: 'Pieces on the photo',
    dotsHint: 'Click the photo to add a dot.',
    dotsNone: 'No dots yet.',
    dotsCount: '{n} pieces',
    pick: 'Pick a piece…',
    dotRemove: 'Remove dot {n}',
    saved: 'Lookbook saved',
    deleteTitle: 'Delete “{name}”?',
    deleteText: 'The photo leaves the lookbook. The products stay.',
    imageRequired: 'Choose a photo.',
  },
});

const blank = (): Project => ({ id: uid('look'), title: emptyL10n(), location: '', year: new Date().getFullYear(), tags: [], summary: emptyL10n(), image: '', featured: true, hotspots: [] });

export default function ProjectsAdmin() {
  const t = useDict(T, 'admin');
  const ta = useDict(adm, 'admin');
  const te = useDict(ed, 'admin');
  const tc = useDict(cx, 'admin');
  const l = useL('admin');
  const can = useCan();
  const looks = useDb((s) => s.projects);
  const upsert = useDb((s) => s.upsertProject);
  const del = useDb((s) => s.deleteProject);
  const [params, setParams] = useSearchParams();
  const [editing, setEditing] = useState<Project | null>(null);
  const [isNew, setIsNew] = useState(false);
  const canEdit = can('content', 'edit');
  const canDelete = can('content', 'delete');

  // Deep links: /admin/projekti?id=<look> (media usage) and ?novi=1
  const deepId = params.get('id');
  const deepNew = params.get('novi');
  useEffect(() => {
    const p = deepId ? looks.find((x) => x.id === deepId) : undefined;
    if (p) {
      setIsNew(false);
      setEditing(structuredClone(p));
    } else if (deepNew && canEdit) {
      setIsNew(true);
      setEditing(blank());
    }
    // open once per link
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deepId, deepNew]);

  const close = () => {
    setEditing(null);
    if (deepId || deepNew) setParams({}, { replace: true });
  };
  const openNew = () => {
    setIsNew(true);
    setEditing(blank());
  };
  const openEdit = (p: Project) => {
    setIsNew(false);
    setEditing(structuredClone(p));
  };
  const toggle = (p: Project) => {
    upsert({ ...p, featured: !p.featured });
    toast.success(!p.featured ? t('nowFeatured') : t('nowUnfeatured'), { description: l(p.title) });
  };
  const remove = async (p: Project) => {
    const name = l(p.title);
    if (!(await confirmDialog({ title: t('deleteTitle', { name }), text: t('deleteText'), confirmLabel: ta('delete'), danger: true }))) return false;
    del(p.id);
    toast.success(te('deletedToast', { name }));
    return true;
  };
  const addButton = canEdit && (
    <Button shape="rounded" size="sm" icon={<Plus className="h-4 w-4" />} onClick={openNew}>
      {t('add')}
    </Button>
  );

  return (
    <div>
      <PageHeader breadcrumbs={[ta('nav_content'), ta('nav_projects')]} title={ta('nav_projects')} description={t('description')} actions={addButton} />

      {!canEdit && (
        <Notice icon={Eye} className="mb-5">
          <span className="font-semibold text-ink">{tc('readOnly')}.</span> {tc('readOnlyText')}
        </Notice>
      )}

      {looks.length === 0 ? (
        <div className="rounded-xl border border-line/80 bg-white">
          <EmptyState icon={<Camera className="h-6 w-6" />} title={t('empty')} text={t('emptyText')} action={addButton || undefined} />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 2xl:grid-cols-4">
          {looks.map((p) => (
            <article key={p.id} onClick={() => openEdit(p)} className="group relative cursor-pointer overflow-hidden rounded-xl border border-line/80 bg-white shadow-[0_1px_2px_rgb(0_0_0/0.04)] transition-shadow hover:shadow-[0_10px_30px_-18px_rgb(0_0_0/0.35)]">
              <div className="relative aspect-[4/5] overflow-hidden bg-canvas">
                {p.image ? (
                  <Img small src={p.image} alt={l(p.title)} className={cn('h-full w-full object-cover duration-700 group-hover:scale-[1.03]', !p.featured && 'opacity-55!')} />
                ) : (
                  <span className="grid h-full w-full place-items-center text-muted">
                    <ImageOff className="h-6 w-6" />
                  </span>
                )}
                {(p.hotspots ?? []).map((s, i) => (
                  <span key={i} className="absolute -ml-2 -mt-2 h-4 w-4 rounded-full border-[3px] border-white bg-ink shadow" style={{ left: `${s.x}%`, top: `${s.y}%` }} />
                ))}
                {p.featured && (
                  <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-ink/85 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur">
                    <Star className="h-3 w-3 fill-current" />
                    {t('featured')}
                  </span>
                )}
              </div>
              <div className="flex items-start justify-between gap-2 p-3.5">
                <div className="min-w-0">
                  <h3 className="truncate text-[14.5px] font-semibold text-ink">{l(p.title)}</h3>
                  <p className="mt-0.5 text-[12.5px] text-muted">{t('dotsCount', { n: p.hotspots?.length ?? 0 })}</p>
                </div>
                <span onClick={(e) => e.stopPropagation()} className="-mr-1 -mt-0.5">
                  <ActionMenu
                    label={ta('actions')}
                    items={[
                      { label: canEdit ? ta('edit') : ta('preview'), icon: Pencil, onSelect: () => openEdit(p) },
                      { label: p.featured ? t('featureRemove') : t('featureAdd'), icon: p.featured ? StarOff : Star, onSelect: () => toggle(p), disabled: !canEdit },
                      { label: ta('delete'), icon: Trash2, onSelect: () => remove(p), danger: true, divider: true, disabled: !canDelete, title: canDelete ? undefined : tc('noDeletePerm') },
                    ]}
                  />
                </span>
              </div>
            </article>
          ))}
        </div>
      )}

      <LookModal
        look={editing}
        isNew={isNew}
        canEdit={canEdit}
        canDelete={canDelete}
        onClose={close}
        onSave={(p) => {
          upsert(p);
          toast.success(t('saved'), { description: l(p.title) });
          close();
        }}
        onDelete={async (p) => {
          if (await remove(p)) close();
        }}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Create / edit: photo with dots                                      */
/* ------------------------------------------------------------------ */
function LookModal({ look, isNew, canEdit, canDelete, onClose, onSave, onDelete }: { look: Project | null; isNew: boolean; canEdit: boolean; canDelete: boolean; onClose: () => void; onSave: (p: Project) => void; onDelete: (p: Project) => void }) {
  const t = useDict(T, 'admin');
  const ta = useDict(adm, 'admin');
  const te = useDict(ed, 'admin');
  const tc = useDict(cx, 'admin');
  const l = useL('admin');
  const active = useActiveProducts();
  const products = useMemo(() => [...active].sort((a, b) => l(a.name).localeCompare(l(b.name))), [active, l]);
  const [draft, setDraft] = useState<Project | null>(look);
  const [showErrors, setShowErrors] = useState(false);
  const [prev, setPrev] = useState<Project | null>(look);

  // Reset whenever a different photo is opened (keeps the last one while the modal animates out)
  if (look !== prev) {
    setPrev(look);
    if (look) {
      setDraft(look);
      setShowErrors(false);
    }
  }

  const d = draft ?? look;
  const patch = (p: Partial<Project>) => setDraft((cur) => (cur ? { ...cur, ...p } : cur));
  const dots = d?.hotspots ?? [];
  const errors = { title: d && !l(d.title).trim() ? te('titleRequired') : undefined, image: d && !d.image ? t('imageRequired') : undefined };

  const addDot = (e: MouseEvent<HTMLDivElement>) => {
    if (!canEdit) return;
    const b = e.currentTarget.getBoundingClientRect();
    const at = (v: number) => Math.round(Math.min(96, Math.max(4, v * 100)));
    patch({ hotspots: [...dots, { x: at((e.clientX - b.left) / b.width), y: at((e.clientY - b.top) / b.height), productId: '' }] });
  };
  const submit = () => {
    if (!d || !canEdit) return;
    if (errors.title || errors.image) {
      setShowErrors(true);
      toast.error(te('fixErrors'));
      return;
    }
    // dots without a piece would open nothing
    onSave({ ...d, hotspots: dots.filter((s) => s.productId) });
  };

  return (
    <Modal
      open={!!look}
      onClose={onClose}
      size="lg"
      title={isNew ? t('add') : t('editTitle')}
      description={t('dotsHint')}
      footer={
        d && (
          <>
            {!isNew && (
              <span className="mr-auto" title={canDelete ? undefined : tc('noDeletePerm')}>
                <Button variant="ghost" shape="rounded" size="sm" className="text-red-700 hover:bg-red-50" icon={<Trash2 className="h-4 w-4" />} disabled={!canDelete} onClick={() => onDelete(d)}>
                  {ta('delete')}
                </Button>
              </span>
            )}
            <Button variant="outline" shape="rounded" size="sm" onClick={onClose}>
              {canEdit ? ta('cancel') : ta('close')}
            </Button>
            {canEdit && (
              <Button shape="rounded" size="sm" onClick={submit}>
                {isNew ? ta('create') : ta('save')}
              </Button>
            )}
          </>
        )
      }
    >
      {d && (
        <div className="grid gap-6 p-6 md:grid-cols-[280px_minmax(0,1fr)]">
          <div>
            {d.image ? (
              <div onClick={addDot} className={cn('relative aspect-[4/5] overflow-hidden rounded-lg bg-canvas', canEdit && 'cursor-crosshair')}>
                <Img src={d.image} alt="" className="h-full w-full object-cover" />
                {dots.map((s, i) => (
                  <span key={i} className={cn('absolute -ml-3.5 -mt-3.5 grid h-7 w-7 place-items-center rounded-full text-[12px] font-bold shadow-lg', s.productId ? 'bg-white text-ink' : 'bg-brand-500 text-ink')} style={{ left: `${s.x}%`, top: `${s.y}%` }}>
                    {i + 1}
                  </span>
                ))}
              </div>
            ) : (
              <div className="grid aspect-[4/5] place-items-center rounded-lg border border-dashed border-ink/20 text-muted">
                <ImageOff className="h-6 w-6" />
              </div>
            )}
          </div>
          <fieldset disabled={!canEdit} className="min-w-0 space-y-5">
            <div>
              <L10nInput label={t('fTitle')} value={d.title} onChange={(title) => patch({ title })} placeholder={t('fTitlePh')} required />
              {showErrors && errors.title && <p className="mt-1.5 text-xs font-medium text-red-600">{errors.title}</p>}
            </div>
            <div>
              <div className="text-[13px] font-semibold text-ink">{t('dots')}</div>
              {dots.length === 0 && <p className="mt-1 text-[13px] text-muted">{t('dotsNone')}</p>}
              <ul className="mt-2 space-y-2">
                {dots.map((s, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-ink text-[12px] font-bold text-white">{i + 1}</span>
                    <select
                      value={s.productId}
                      aria-label={`${t('dots')} ${i + 1}`}
                      onChange={(e) => patch({ hotspots: dots.map((x, k) => (k === i ? { ...x, productId: e.target.value } : x)) })}
                      className="h-10 min-w-0 flex-1 rounded-lg border border-line bg-white px-3 text-[14px] text-ink outline-none focus:border-ink"
                    >
                      <option value="">{t('pick')}</option>
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {l(p.name)}
                        </option>
                      ))}
                    </select>
                    <button type="button" onClick={() => patch({ hotspots: dots.filter((_, k) => k !== i) })} aria-label={t('dotRemove', { n: i + 1 })} className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-muted transition hover:bg-red-50 hover:text-red-600">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <ImageField label={t('fImage')} value={d.image} onChange={(image) => patch({ image })} aspect="aspect-[16/9]" hint={t('fImageHint')} />
              {showErrors && errors.image && <p className="mt-1.5 text-xs font-medium text-red-600">{errors.image}</p>}
            </div>
            <div className="rounded-lg border border-line/80 bg-canvas/40 p-3.5">
              <SwitchRow icon={<Star className={cn('h-4 w-4', d.featured && 'fill-current')} />} label={t('featureAdd')} hint={t('fFeaturedHint')} checked={d.featured} onChange={(featured) => patch({ featured })} />
            </div>
          </fieldset>
        </div>
      )}
    </Modal>
  );
}
