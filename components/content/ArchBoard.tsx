'use client';

import { useEffect, useRef } from 'react';

/**
 * An architecture-design board (public/boards/…) inside the project page. The board posts its own height
 * ({ type: 'arch-board:height', h }) so the frame never scrolls or leaves a gap; until then CSS keeps a close aspect ratio.
 * Without JavaScript the frame is hidden (the board needs scripts) and the <noscript> picture shows the same board.
 */
export function ArchBoard({ src, img, alt, t }: {
  src: string;
  img: { src: string; w: number; h: number };
  alt: string;
  t: { title: string; hint: string; frame: string };
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    function onMessage(e: MessageEvent) {
      const f = frame.current;
      if (!f || e.source !== f.contentWindow) return;
      const d = e.data as { type?: unknown; h?: unknown };
      if (d?.type === 'arch-board:height' && typeof d.h === 'number' && d.h > 200 && d.h < 4000) f.style.height = `${Math.ceil(d.h)}px`;
    }
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);
  return (
    <section className="archb" aria-labelledby="archb-t">
      <h2 id="archb-t" className="arch__title">{t.title}</h2>
      <p className="arch__hint">{t.hint}</p>
      <iframe ref={frame} className="archb__frame" src={`${src}?embed`} title={t.frame} aria-describedby="archb-alt" loading="lazy" allow="fullscreen" allowFullScreen />
      <p id="archb-alt" className="sr-only">{alt}</p>
      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element -- static fallback picture outside next-image-export-optimizer */}
        <img className="archb__img" src={img.src} width={img.w} height={img.h} alt={alt} loading="lazy" />
      </noscript>
    </section>
  );
}
