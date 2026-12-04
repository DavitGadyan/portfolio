'use client';
import { useEffect, useRef } from 'react';

/**
 * A short silent loop over a project card's cover image. The <video> has no src until the card is hovered or focused
 * (pointer devices) or sits in the middle band of the screen (touch), so a page load never downloads a clip. Nothing
 * plays under reduced motion or Data Saver: the cover image stays as it is.
 */
export function CoverMotion({ src }: { src: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    const card = video?.closest<HTMLElement>('.pcard');
    if (!video || !card) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;

    let wanted = false;
    const start = () => {
      wanted = true;
      if (!video.getAttribute('src')) video.src = src;
      video.play().catch(() => {}); // interrupted by a quick leave: nothing to do
    };
    const stop = () => {
      wanted = false;
      card.removeAttribute('data-on');
      video.pause();
      if (video.readyState > 0) video.currentTime = 0;
    };
    // The clip shows only once frames are really playing, so a slow network never shows an empty box.
    const shown = () => { if (wanted) card.setAttribute('data-on', ''); };
    video.addEventListener('playing', shown);

    if (window.matchMedia('(hover: hover)').matches) {
      card.addEventListener('pointerenter', start);
      card.addEventListener('pointerleave', stop);
      card.addEventListener('focusin', start);
      card.addEventListener('focusout', stop);
      return () => {
        video.removeEventListener('playing', shown);
        card.removeEventListener('pointerenter', start);
        card.removeEventListener('pointerleave', stop);
        card.removeEventListener('focusin', start);
        card.removeEventListener('focusout', stop);
      };
    }

    const band = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()), { rootMargin: '-40% 0px -40% 0px' });
    band.observe(card);
    return () => { video.removeEventListener('playing', shown); band.disconnect(); };
  }, [src]);

  return <video ref={ref} className="pcard__vid" muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />;
}
