'use client';

import { useEffect } from 'react';

/** The project page's right column (Outcome, stack, links) is sticky and scrolls on its own when it is taller than the
 * window. It stays at its top while the reader is in the middle of the page; over the last stretch of the text, just
 * before the column stops being sticky, its inner scroll follows the page pixel for pixel so the last stack icons are in
 * view when it leaves. Scrolling back up reverses it. Laptops only (phones stack the column in the page flow). */
export function SideScroll() {
  useEffect(() => {
    const side = document.querySelector<HTMLElement>('.pp__side');
    const cell = side?.parentElement;
    if (!side || !cell) return;
    const mq = window.matchMedia('(min-width: 64rem)');
    let frame = 0;
    const sync = () => {
      frame = 0;
      if (!mq.matches) return;
      const stick = parseFloat(getComputedStyle(side).top) || 0;
      const max = side.scrollHeight - side.clientHeight;
      // sticky travel still left before the column reaches the end of its cell (the end of the text column)
      const left = cell.getBoundingClientRect().bottom - stick - side.clientHeight;
      side.scrollTop = Math.max(0, Math.min(max, max - left));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(sync); };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    sync();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);
  return null;
}
