'use client';
import dynamic from 'next/dynamic';
import type { Locale } from '@/lib/i18n/config';

/**
 * The 3D viewers, by model id. These dynamic imports are the only way three.js enters the site: its chunks (and the
 * viewer's stylesheet) are fetched in the browser, after hydration, and only on a model's own page. No other page
 * references them, and links to a model page do not prefetch.
 */
const VIEWERS = {
  pragma: dynamic(() => import('@/components/models/pragma/PragmaBackbone3D'), { ssr: false }),
};
export type ViewerId = keyof typeof VIEWERS;

/** The stage of a model page: the viewer at full size, over a loading line that it covers once it has mounted. */
export function ModelStage({ id, locale, loading }: { id: ViewerId; locale: Locale; loading: string }) {
  const Viewer = VIEWERS[id];
  return (
    <div className="mdl__stage">
      <p className="mdl__loading" role="status">{loading}</p>
      <div className="mdl__view"><Viewer locale={locale} /></div>
    </div>
  );
}
