'use client';
import Link from 'next/link';
import { useEffect, useRef, type RefObject } from 'react';
import type { Locale } from '@/lib/i18n/config';
import type { NavItem } from '@/lib/nav';
import { Img } from '@/components/ui/Img';
import { SocialLinks } from '@/components/ui/SocialIcons';
import { withBasePath } from '@/lib/site';
import { LanguageSwitcher } from './LanguageSwitcher';
import navBack from '@/assets/images/backgrounds/nav-teamwork.jpg';

export interface NavStrings { menu: string; closeMenu: string; mainNav: string; switchLang: string; playVideo: string }

/** The intro video behind the menu. Neither file is requested on page load: the thumbnail is fetched a few seconds after
 *  the menu opens, the video only when the play button is pressed. */
const INTRO = { video: '/videos/intro-2026.mp4', thumb: '/videos/intro-2026.jpg', afterMs: 7500 };

export function FullscreenNav({ id, open, onClose, returnFocusTo, locale, nav, t }: {
  id: string; open: boolean; onClose: () => void; returnFocusTo: RefObject<HTMLButtonElement | null>;
  locale: Locale; nav: NavItem[]; t: NavStrings;
}) {
  const dlg = useRef<HTMLDialogElement>(null);
  const thumb = useRef<HTMLImageElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (open && !d.open) {
      d.showModal();
      document.body.style.overflow = 'hidden';
      requestAnimationFrame(() => d.setAttribute('data-state', 'open'));
      d.querySelector<HTMLElement>('.fsnav__links a')?.focus();
    }
    if (!open && d.open) {
      const finish = () => {
        if (d.open) d.close();
        document.body.style.overflow = '';
        returnFocusTo.current?.focus();
      };
      d.removeAttribute('data-state');
      if (reduced) finish();
      else {
        const t = setTimeout(finish, 320);
        d.addEventListener('transitionend', () => { clearTimeout(t); finish(); }, { once: true });
      }
    }
  }, [open, returnFocusTo]);

  // While the menu is open: after the photo's zoom has ended, the background changes to the video thumbnail and the play
  // button appears. Closing the menu stops the video and puts the photo back for the next time.
  useEffect(() => {
    const d = dlg.current, img = thumb.current, v = video.current;
    if (!open || !d || !img || !v) return;
    const wait = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1500 : INTRO.afterMs;
    const timer = window.setTimeout(() => {
      img.onload = () => d.setAttribute('data-thumb', '');
      img.src = withBasePath(INTRO.thumb);
    }, wait);
    return () => {
      window.clearTimeout(timer);
      v.pause();
      d.removeAttribute('data-playing');
      d.removeAttribute('data-thumb');
    };
  }, [open]);

  const play = () => {
    const d = dlg.current, v = video.current;
    if (!d || !v) return;
    if (!v.getAttribute('src')) v.src = withBasePath(INTRO.video);
    d.setAttribute('data-playing', '');
    v.play().catch(() => {});
  };
  const backToMenu = () => {
    video.current?.pause();
    dlg.current?.removeAttribute('data-playing');
  };

  return (
    <dialog
      id={id}
      ref={dlg}
      className="fsnav"
      aria-label={t.menu}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.target === dlg.current) onClose(); }}
    >
      <Img src={navBack} alt="" fill sizes="100vw" className="fsnav__bg object-cover" loading="lazy" />
      {/* eslint-disable-next-line @next/next/no-img-element -- no src until the menu has been open for a while (see INTRO) */}
      <img ref={thumb} className="fsnav__thumb" alt="" width={1280} height={720} decoding="async" />
      <div className="fsnav__overlay" aria-hidden="true" />
      <button type="button" className="burger is-open fsnav__close" aria-label={t.closeMenu} onClick={onClose}>
        <span /><span /><span />
      </button>
      <div className="fsnav__content">
        <button type="button" className="fsnav__play" aria-label={t.playVideo} title={t.playVideo} onClick={play}>
          <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor" /></svg>
        </button>
        <nav aria-label={t.mainNav}>
          <ul role="list" className="fsnav__links">
            {nav.map((n) => (
              <li key={n.id}>{n.kind === 'file' ? <a href={n.href} download onClick={onClose}>{n.label}</a> : <Link href={n.href} onClick={onClose} prefetch={n.prefetch}>{n.label}</Link>}</li>
            ))}
          </ul>
        </nav>
        <SocialLinks className="fsnav__social" />
        <LanguageSwitcher locale={locale} label={t.switchLang} onNavigate={onClose} />
      </div>
      <video ref={video} className="fsnav__video" controls playsInline preload="none" aria-label={t.playVideo} onEnded={backToMenu} />
      <button type="button" className="fsnav__back" onClick={backToMenu}>{t.menu}</button>
    </dialog>
  );
}
