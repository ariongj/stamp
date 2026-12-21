import { Img } from '@/components/ui/misc';
import { cn } from '@/lib/utils';

/**
 * Product photos are the shop's own square (1:1) shots on white studio or concrete backgrounds — they fill their box
 * (`cover`) on the sand grey. Pass `fit="contain"` to show a photo whole in a box of another ratio.
 */
export function AdImage({ src, alt = '', small, eager, className, imgClassName, fit = 'cover' }: { src?: string; alt?: string; small?: boolean; eager?: boolean; className?: string; imgClassName?: string; fit?: 'cover' | 'contain' }) {
  if (!src) return <div className={cn('bg-sand', className)} />;
  const cover = fit === 'cover';
  return (
    // cn() has no tailwind-merge: only add `relative` when the caller doesn't position the box itself
    <div className={cn('overflow-hidden bg-sand', !/\b(absolute|fixed|sticky)\b/.test(className ?? '') && 'relative', className)}>
      <Img src={src} small={small} eager={eager} alt={alt} className={cn('absolute inset-0 h-full w-full', cover ? 'object-cover' : 'object-contain', imgClassName)} />
    </div>
  );
}
