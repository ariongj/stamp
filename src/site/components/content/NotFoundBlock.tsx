import type { ReactNode } from 'react';
import { PageStage } from '@/site/motion/Stage';
import { LEADS, useCast } from '@/site/motion/cast';

/** "Not found" for unknown posts, pages, pieces and categories (renders inside the site layout). */
export function NotFoundBlock({ eyebrow, title, text, actions, children }: { eyebrow?: string; title: string; text: string; actions: ReactNode; children?: ReactNode }) {
  const cast = useCast(LEADS.lost);
  return (
    <>
      <PageStage tall crumbs={[{ label: '404' }]} eyebrow={eyebrow} title={title} text={text} cast={cast}>
        <div className="mt-7 flex flex-wrap gap-3">{actions}</div>
      </PageStage>
      {children && <section className="container-x pt-14 sm:pt-20">{children}</section>}
    </>
  );
}
