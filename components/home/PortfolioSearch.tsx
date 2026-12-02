'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { track } from '@/lib/track';

type Doc = { s: string; t: string };
type Indexed = { slug: string; text: string; fold: string; map: number[] };
export type SearchStrings = { label: string; placeholder: string; one: string; many: string; none: string };

/** Lower-case, accent-free copy of `text` plus a folded → original index map, so snippets cut the original text. */
function foldWithMap(text: string): { fold: string; map: number[] } {
  let fold = '';
  const map: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const f = text[i].normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    for (let k = 0; k < f.length; k++) map.push(i);
    fold += f;
  }
  map.push(text.length);
  return { fold, map };
}
const fold = (s: string) => foldWithMap(s).fold;

/** ~200-character excerpt around the first hit, with every term highlighted (built as DOM nodes, never as HTML). */
function renderSnippet(el: HTMLElement, doc: Indexed, terms: string[]) {
  const first = Math.min(...terms.map((t) => doc.fold.indexOf(t)).filter((i) => i >= 0));
  let a = doc.map[Math.max(0, first - 70)];
  let b = doc.map[Math.min(doc.fold.length, first + 150)];
  if (a > 0) a = doc.text.indexOf(' ', a) + 1 || a;
  if (b < doc.text.length) b = doc.text.lastIndexOf(' ', b) > a ? doc.text.lastIndexOf(' ', b) : b;
  const ranges: [number, number][] = [];
  const fa = doc.map.findIndex((o) => o >= a);
  const fb = doc.map.findIndex((o) => o >= b);
  for (const t of terms) {
    for (let i = doc.fold.indexOf(t, fa); i >= 0 && i < fb; i = doc.fold.indexOf(t, i + t.length)) {
      ranges.push([doc.map[i], doc.map[i + t.length]]);
    }
  }
  ranges.sort((x, y) => x[0] - y[0]);
  el.textContent = '';
  if (a > 0) el.append('… ');
  let at = a;
  for (const [s, e] of ranges) {
    if (s < at) continue;
    el.append(doc.text.slice(at, s));
    const mk = document.createElement('mark');
    mk.textContent = doc.text.slice(s, e);
    el.append(mk);
    at = e;
  }
  el.append(doc.text.slice(at, b));
  if (b < doc.text.length) el.append(' …');
}

/**
 * Full-text search over every case study on /portfolio/. The index (search.json, built at export time) is fetched on
 * first use, so the page itself carries no extra weight; matching cards stay in the grid with an excerpt under them.
 */
export function PortfolioSearch({ indexUrl, strings }: { indexUrl: string; strings: SearchStrings }) {
  const input = useRef<HTMLInputElement>(null);
  const index = useRef<Promise<Indexed[]> | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const sent = useRef('');
  const [status, setStatus] = useState('');

  const load = useCallback(() => {
    index.current ??= fetch(indexUrl)
      .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json() as Promise<Doc[]>; })
      .then((docs) => docs.map((d) => ({ slug: d.s, text: d.t, ...foldWithMap(d.t) })))
      .catch(() => { index.current = null; return []; });
    return index.current;
  }, [indexUrl]);

  const run = useCallback(async (raw: string) => {
    const q = raw.trim();
    const url = new URL(window.location.href);
    if (q) url.searchParams.set('q', q); else url.searchParams.delete('q');
    window.history.replaceState(window.history.state, '', url);
    const items = document.querySelectorAll<HTMLElement>('[data-testid="project-grid"] > [data-slug]');
    const terms = [...new Set(fold(q).split(/\s+/).filter(Boolean))];
    if (!terms.length) {
      items.forEach((it) => { it.removeAttribute('data-nomatch'); const sn = it.querySelector<HTMLElement>('[data-snip]'); if (sn) { sn.hidden = true; sn.textContent = ''; } });
      setStatus('');
      return;
    }
    const docs = await load();
    if (input.current && input.current.value.trim() !== q) return; // a newer query is on its way
    const hits = new Map(docs.filter((d) => terms.every((t) => d.fold.includes(t))).map((d) => [d.slug, d]));
    const all = document.getElementById('f-all');
    if (all instanceof HTMLInputElement) all.checked = true; // search runs across every capability
    items.forEach((it) => {
      const doc = hits.get(it.dataset.slug ?? '');
      it.toggleAttribute('data-nomatch', !doc);
      const sn = it.querySelector<HTMLElement>('[data-snip]');
      if (!sn) return;
      if (doc) renderSnippet(sn, doc, terms);
      sn.hidden = !doc;
    });
    const n = hits.size;
    setStatus((n === 0 ? strings.none : n === 1 ? strings.one : strings.many).replace('{n}', String(n)).replace('{q}', q));
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      if (q !== sent.current) { sent.current = q; track('search', { search_term: q.slice(0, 100) }); }
    }, 1500);
  }, [load, strings]);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('q');
    if (q && input.current) { input.current.value = q; void run(q); }
    return () => clearTimeout(timer.current);
  }, [run]);

  return (
    <div className="psearch mx-auto mb-8 max-w-xl" role="search">
      <label htmlFor="psearch-q" className="visually-hidden">{strings.label}</label>
      <div className="psearch__box">
        <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
        <input
          ref={input}
          id="psearch-q"
          type="search"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="search"
          placeholder={strings.placeholder}
          data-testid="portfolio-search"
          onFocus={() => void load()}
          onChange={(e) => {
            const v = e.currentTarget.value;
            clearTimeout(timer.current);
            timer.current = setTimeout(() => void run(v), 120);
          }}
          onKeyDown={(e) => { if (e.key === 'Escape') { e.currentTarget.value = ''; void run(''); } }}
        />
      </div>
      <p className="psearch__status" aria-live="polite" data-testid="portfolio-search-status">{status}</p>
    </div>
  );
}
