import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Img } from '@/components/ui/misc';
import { Modal } from '@/components/ui/Overlay';
import { useDict } from '@/i18n';
import { cn } from '@/lib/utils';
import { PD } from './dict';

/**
 * Square (1:1) gallery of the shop's real photos on the studio grey: a swipeable stage, thumbnails only when there
 * is more than one photo, a lightbox on tap. While a jersey is being personalised, `preview` (the illustrative print
 * preview) takes over the stage — a Foto / Parapamje switch brings the real photo back.
 */
export function Gallery({
  images,
  alt,
  preview,
  previewKey = 0,
  focus,
  badge,
  className,
}: {
  images: string[];
  alt: string;
  preview?: ReactNode;
  /** bump to bring the preview to the front (typing in the personaliser) */
  previewKey?: number;
  /** photo to bring to the front, e.g. the one of the chosen colour */
  focus?: string;
  badge?: ReactNode;
  className?: string;
}) {
  const t = useDict(PD);
  const [index, setIndex] = useState(0);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const list = images.length ? images : [''];
  const many = list.length > 1;
  const hasPreview = !!preview;

  useEffect(() => {
    setShowPreview(hasPreview);
  }, [hasPreview, previewKey]);

  const go = useCallback(
    (i: number) => {
      const n = (i + list.length) % list.length;
      setIndex(n);
      setShowPreview(false);
      const el = track.current;
      if (el) el.scrollTo({ left: n * el.clientWidth, behavior: 'smooth' });
    },
    [list.length],
  );
  const focused = useRef(focus);
  useEffect(() => {
    if (focus === focused.current) return;
    focused.current = focus;
    const i = focus ? images.indexOf(focus) : -1;
    if (i >= 0) go(i);
  }, [focus, images, go]);
  const onScroll = () => {
    const el = track.current;
    if (!el) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i !== index && i >= 0 && i < list.length) setIndex(i);
  };

  return (
    <div className={className}>
      <div className="group/gal relative -mx-4 sm:mx-0">
        <div ref={track} onScroll={onScroll} className="no-scrollbar flex aspect-square snap-x snap-mandatory overflow-x-auto overflow-y-hidden bg-sand sm:rounded-md">
          {list.map((src, i) => (
            <button key={src + i} type="button" onClick={() => src && setLightbox(i)} aria-label={t('zoom')} className="relative h-full w-full shrink-0 snap-center lg:cursor-zoom-in">
              {src && <Img src={src} eager={i === 0} alt={i === 0 ? alt : ''} className="absolute inset-0 h-full w-full object-cover" />}
            </button>
          ))}
        </div>

        <AnimatePresence>
          {preview && showPreview && (
            <motion.div key="preview" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="absolute inset-0 overflow-hidden sm:rounded-md">
              {preview}
            </motion.div>
          )}
        </AnimatePresence>

        {badge && !(preview && showPreview) && <div className="pointer-events-none absolute left-4 top-4 sm:left-5 sm:top-5">{badge}</div>}

        {preview && (
          <div className="absolute right-4 top-4 flex rounded-md bg-ink/85 p-1 text-[11px] font-bold uppercase tracking-[0.12em] text-paper backdrop-blur sm:right-5 sm:top-5">
            {[false, true].map((on) => (
              <button
                key={String(on)}
                type="button"
                onClick={() => setShowPreview(on)}
                aria-pressed={showPreview === on}
                className={cn('h-8 whitespace-nowrap rounded-[5px] px-3 transition-colors', showPreview === on ? 'bg-paper text-ink' : 'text-paper/75 hover:text-paper')}
              >
                {on ? t('previewShort') : t('photo')}
              </button>
            ))}
          </div>
        )}

        {many && !(preview && showPreview) && (
          <>
            {!preview && (
              <span className="pointer-events-none absolute right-4 top-4 rounded-sm bg-ink/80 px-2 py-1 text-[11px] font-bold tabular-nums text-paper sm:right-5 sm:top-5">
                {index + 1}/{list.length}
              </span>
            )}
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label={t('prev')}
              className="absolute left-4 top-1/2 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-md bg-paper/90 text-ink opacity-0 transition group-hover/gal:opacity-100 hover:bg-white lg:grid"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label={t('next')}
              className="absolute right-4 top-1/2 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-md bg-paper/90 text-ink opacity-0 transition group-hover/gal:opacity-100 hover:bg-white lg:grid"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {many && (
        <div className="mt-2 flex gap-2">
          {list.map((src, i) => (
            <button
              key={src + i}
              type="button"
              onClick={() => go(i)}
              aria-label={`${i + 1} / ${list.length}`}
              aria-current={i === index && !showPreview}
              className={cn('relative aspect-square w-[72px] overflow-hidden rounded-sm bg-sand transition sm:w-20', i === index && !(preview && showPreview) ? 'ring-2 ring-ink ring-offset-2 ring-offset-paper' : 'opacity-60 hover:opacity-100')}
            >
              {src && <Img src={src} small alt="" className="absolute inset-0 h-full w-full object-cover" />}
            </button>
          ))}
        </div>
      )}

      <Lightbox open={lightbox != null} onClose={() => setLightbox(null)} images={list.filter(Boolean)} index={lightbox ?? 0} onIndex={setLightbox} alt={alt} />
    </div>
  );
}

function Lightbox({ open, onClose, images, index, onIndex, alt }: { open: boolean; onClose: () => void; images: string[]; index: number; onIndex: (i: number) => void; alt: string }) {
  const t = useDict(PD);
  const n = images.length;
  const [dir, setDir] = useState(0);
  const step = useCallback(
    (d: number) => {
      setDir(d);
      onIndex((index + d + n) % n);
    },
    [index, n, onIndex],
  );

  useEffect(() => {
    if (!open || n < 2) return;
    const fn = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', fn);
    return () => window.removeEventListener('keydown', fn);
  }, [open, n, step]);

  return (
    <Modal open={open} onClose={onClose} size="full" className="h-[94vh] rounded-none! bg-ink! sm:h-[92vh] sm:rounded-md!">
      <div className="relative flex h-full flex-col">
        <div className="flex items-center justify-between px-5 py-4 text-white sm:px-6">
          <span className="text-[12px] font-bold tabular-nums tracking-[0.14em] text-white/60">
            {index + 1} / {n}
          </span>
          <span className="display mx-4 hidden min-w-0 truncate text-[18px] tracking-normal sm:block">{alt}</span>
          <button type="button" onClick={onClose} aria-label={t('close')} className="-mr-2 grid h-10 w-10 place-items-center rounded-md text-white/80 hover:bg-white/10 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="relative min-h-0 flex-1 overflow-hidden">
          <AnimatePresence initial={false} custom={dir}>
            <motion.div
              key={index}
              custom={dir}
              initial={{ opacity: 0, x: dir * 60 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: dir * -60 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0 flex items-center justify-center px-4 sm:px-20"
              drag={n > 1 ? 'x' : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.4}
              onDragEnd={(_, info) => {
                if (info.offset.x < -60) step(1);
                else if (info.offset.x > 60) step(-1);
              }}
            >
              {images[index] && <img src={images[index]} alt={alt} draggable={false} className="aspect-square max-h-full max-w-full bg-sand object-contain select-none" />}
            </motion.div>
          </AnimatePresence>
          {n > 1 && (
            <>
              <button type="button" onClick={() => step(-1)} aria-label={t('prev')} className="absolute left-3 top-1/2 z-10 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-md bg-white/10 text-white transition hover:bg-white hover:text-ink sm:left-6">
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button type="button" onClick={() => step(1)} aria-label={t('next')} className="absolute right-3 top-1/2 z-10 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-md bg-white/10 text-white transition hover:bg-white hover:text-ink sm:right-6">
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}
        </div>
        {n > 1 && (
          <div className="flex justify-center gap-2.5 px-5 py-4">
            {images.map((src, i) => (
              <button
                key={src + i}
                type="button"
                onClick={() => {
                  setDir(i > index ? 1 : -1);
                  onIndex(i);
                }}
                aria-label={`${i + 1} / ${n}`}
                className={cn('h-12 w-12 overflow-hidden rounded-sm bg-sand transition-all', i === index ? 'ring-2 ring-white ring-offset-2 ring-offset-ink' : 'opacity-50 hover:opacity-90')}
              >
                <Img src={src} small alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
}
