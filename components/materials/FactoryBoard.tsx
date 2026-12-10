'use client';

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import {
  Activity, BookOpenText, Bot, Bug, CalendarClock, Check, CircleHelp, ClipboardCheck, CodeXml, Eye, FileSearch, Filter, Flag, FlaskConical, Gauge,
  GitCompare, GitMerge, GitPullRequest, Globe, Layers, List, MapPin, Network, RefreshCw, Rocket, Route, ScanLine, Search, Shield, TriangleAlert, Undo2,
  User, Users, Wrench, type LucideIcon,
} from 'lucide-react';
import type { Anchor, BoardGroup, BoardIcon, Wire } from '@/data/mindmaps/factory-board';

/* ---------------------------------------------------------------- view types (one locale, resolved on the server) */

export interface PartView {
  id: string; g: BoardGroup; icon?: BoardIcon; x: number; y: number; w: number; h: number;
  label: string; sub: string; what: string; why: string; tech: string[];
  topic?: string; chips?: string[]; dlq?: boolean; logo?: boolean; design?: boolean;
  comp?: boolean; loop?: number; svc?: string; parent?: string;
}
export interface CompView { x: number; y: number; w: number; h: number; title: string; icon: BoardIcon; accent: BoardGroup; subs: PartView[]; wires: Wire[]; labels: [number, number, string][]; foot: string }
export interface EdgeView { from: string; to: string; label?: string; s?: Anchor; t?: Anchor; at?: number; warn?: boolean; d?: string; lx?: number; ly?: number; rot?: boolean }
export interface StepView { n: string[]; open?: string | null; c?: string; k?: string; s?: string; blocked?: string[]; t: string }
export interface BoardView {
  W: number; H: number; base: string; groups: Record<BoardGroup, string>;
  nodes: PartView[]; comps: Record<string, CompView>; edges: EdgeView[];
  loops: { n: number; label: string; text: string; nodes: string[] }[];
  scenarios: { id: string; tone: string; label: string; title: string; steps: StepView[] }[];
}
export interface BoardStrings {
  heading: string; hint: string; scenarios: string; loops: string; allLoops: string; zoomIn: string; zoomOut: string; expand: string; close: string;
  log: string; logEmpty: string; example: string; what: string; why: string; tech: string; events: string; azure: string; inside: string;
  openHint: string; closeHint: string; design: string; loop: string; allText: string;
}

/* ---------------------------------------------------------------- icons */

const LINE: Record<string, LucideIcon> = {
  user: User, doc: FileSearch, help: CircleHelp, pin: MapPin, search: Search, list: List, code: CodeXml, flask: FlaskConical, pr: GitPullRequest,
  wrench: Wrench, alert: TriangleAlert, scan: ScanLine, back: Undo2, check: Check, route: Route, agents: Bot, rocket: Rocket, refresh: RefreshCw,
  book: BookOpenText, calendar: CalendarClock, flag: Flag, shield: Shield, merge: GitMerge, gauge: Gauge, globe: Globe, compare: GitCompare,
  network: Network, checklist: ClipboardCheck, bug: Bug, layers: Layers, users: Users, eye: Eye, activity: Activity, filter: Filter,
};
function Ico({ k, base, size = 20, cls = '' }: { k?: BoardIcon; base: string; size?: number; cls?: string }) {
  if (!k) return null;
  if (k.startsWith('az:')) return <img className={`fb__az ${cls}`} src={`${base}azure/${k.slice(3)}.svg`} alt="" width={size} height={size} />; // eslint-disable-line @next/next/no-img-element -- Azure icon served as-is
  if (k.startsWith('pv:')) return <img className={`fb__pv ${cls}`} src={`${base}${k.slice(3)}`} alt="" width={size} height={size} />; // eslint-disable-line @next/next/no-img-element -- provider mark served as-is
  const I = LINE[k];
  return I ? <I className={`fb__i ${cls}`} size={size} strokeWidth={1.8} aria-hidden="true" /> : null;
}

/* ---------------------------------------------------------------- geometry */

type Box = { x: number; y: number; w: number; h: number };
const ctr = (n: Box) => ({ x: n.x + n.w / 2, y: n.y + n.h / 2 });
function anchor(n: Box, o: Box, force?: Anchor): Anchor {
  if (force) return force;
  const c = ctr(n), p = ctr(o);
  if (Math.abs(p.x - c.x) > (n.w + o.w) / 2) return p.x > c.x ? { x: n.x + n.w, y: c.y, dx: 1, dy: 0 } : { x: n.x, y: c.y, dx: -1, dy: 0 };
  return p.y > c.y ? { x: c.x, y: n.y + n.h, dx: 0, dy: 1 } : { x: c.x, y: n.y, dx: 0, dy: -1 };
}
/** Cubic edge between two tiles, or the hand-routed path; plus where its label goes. */
export function edgePath(e: EdgeView, a: Box, b: Box): { d: string; mid: { x: number; y: number } } {
  if (e.d) return { d: e.d, mid: { x: e.lx ?? 0, y: (e.ly ?? 0) + 5 } };
  const p = anchor(a, b, e.s), q = anchor(b, a, e.t);
  const dist = Math.hypot(q.x - p.x, q.y - p.y);
  const kk = (pt: Anchor) => (pt.dy ? Math.max(40, Math.min(110, dist * 0.45)) : Math.max(24, Math.abs(q.x - p.x) / 2));
  const k1 = kk(p), k2 = kk(q);
  const c1 = { x: p.x + p.dx * k1, y: Math.max(4, p.y + p.dy * k1) }, c2 = { x: q.x + q.dx * k2, y: Math.max(4, q.y + q.dy * k2) };
  const u = e.at ?? 0.5, v = 1 - u, B = (a0: number, a1: number, a2: number, a3: number) => v * v * v * a0 + 3 * v * v * u * a1 + 3 * v * u * u * a2 + u * u * u * a3;
  const mid = e.lx !== undefined ? { x: e.lx, y: (e.ly ?? 0) + 5 } : { x: B(p.x, c1.x, c2.x, q.x) + (e.at ? 34 : 0), y: B(p.y, c1.y, c2.y, q.y) };
  return { d: `M${p.x},${p.y} C${c1.x},${c1.y} ${c2.x},${c2.y} ${q.x},${q.y}`, mid };
}
/** Wire between two parts inside an overlay. */
export function wirePath(a: Box, b: Box, mode: string, boxW: number) {
  const R = (s: Box) => ({ l: s.x, r: s.x + s.w, t: s.y, b: s.y + s.h, cx: s.x + s.w / 2, cy: s.y + s.h / 2 });
  const A = R(a), Bx = R(b);
  if (mode === 'leftbus') return `M${A.l} ${A.cy} H8 V${Bx.cy} H${Bx.l - 1}`;
  if (mode === 'rightbus') return `M${A.r} ${A.cy} H${boxW - 8} V${Bx.cy} H${Bx.r + 1}`;
  if (mode === 'rightbus2') return `M${A.r} ${A.cy} H${boxW - 24} V${Bx.cy} H${Bx.r + 1}`;
  if (mode === 'elbow') { const my = (A.b + Bx.t) / 2; return `M${A.cx} ${A.b} V${my} H${Bx.cx} V${Bx.t - 1}`; }
  if (mode === 'h' || mode === 'h2') {
    const fwd = Bx.l >= A.r;
    const x1 = fwd ? A.r : A.l, x2 = fwd ? Bx.l - 1 : Bx.r + 1, k = Math.max(30, Math.abs(x2 - x1) / 2) * (fwd ? 1 : -1);
    return `M${x1} ${A.cy} C${x1 + k} ${A.cy}, ${x2 - k} ${Bx.cy}, ${x2} ${Bx.cy}`;
  }
  return Bx.t > A.b ? `M${A.cx} ${A.b} V${Bx.t - 1}` : `M${A.cx} ${A.t} V${Bx.b + 1}`;
}

/* ---------------------------------------------------------------- the board */

const STEP_MS = 1500, STEP_MS_REDUCED = 2200;

/**
 * The AI Code Factory architecture board: tiles for every service, tiles with + open an overlay with their parts, hover or
 * tap shows what a part does and why, the loop chips highlight one loop, and a scenario plays a ticket through the system
 * step by step with an event log. Plain HTML + SVG on a fixed 1240 × 800 stage that scales to the column (and scrolls
 * sideways below 62 %). Everything is also listed as text in a <details> block, so it reads without JavaScript.
 */
export function FactoryBoard({ view, t }: { view: BoardView; t: BoardStrings }) {
  const { W, H, base } = view;
  const comps = view.comps;
  const subs = Object.entries(comps).flatMap(([pid, c]) => c.subs.map((s) => ({ ...s, parent: pid })));
  const byId = new Map<string, PartView>([...view.nodes.map((n) => [n.id, n] as const), ...subs.map((s) => [s.id, s] as const)]);

  const [openSet, setOpenSet] = useState<string[]>([]);
  const [hover, setHover] = useState<string | null>(null);
  const [pinned, setPinned] = useState<string | null>(null);
  const [shown, setShown] = useState('aigw');
  const [loop, setLoop] = useState<number | null>(null);
  const [play, setPlay] = useState<{ key: string; i: number } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [full, setFull] = useState(false);
  const [vw, setVw] = useState(W);
  const viewRef = useRef<HTMLDivElement>(null);
  const logRef = useRef<HTMLOListElement>(null);

  // scale the stage to the column
  useEffect(() => {
    const el = viewRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setVw(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const scale = Math.min(1.6, Math.max(0.62, Math.min(1, (vw - 8) / W)) * zoom);

  // scenario clock: one step every 1.5 s (2.2 s with reduced motion), stops after the last step
  const sc = play ? view.scenarios.find((s) => s.id === play.key)! : null;
  useEffect(() => {
    if (!play || !sc || play.i >= sc.steps.length - 1) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const id = window.setTimeout(() => setPlay((p) => (p && p.key === play.key ? { key: p.key, i: p.i + 1 } : p)), reduce ? STEP_MS_REDUCED : STEP_MS);
    return () => window.clearTimeout(id);
  }, [play, sc]);
  useEffect(() => { const el = logRef.current; if (el) el.scrollTop = el.scrollHeight; }, [play]);

  // escape closes overlays, then full screen
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (openSet.length) setOpenSet([]);
      else if (full) setFull(false);
    };
    document.addEventListener('keydown', onKey);
    document.documentElement.style.overflow = full ? 'hidden' : '';
    return () => { document.removeEventListener('keydown', onKey); document.documentElement.style.overflow = ''; };
  }, [openSet.length, full]);

  // ---- derived state of this frame
  const steps = sc && play ? sc.steps.slice(0, play.i + 1) : [];
  const step = steps.at(-1);
  let open = openSet;
  if (sc) { open = []; for (const s of steps) if (s.open !== undefined) open = s.open ? [s.open] : []; }
  const isOpen = (id: string) => open.includes(id);
  const status = [...steps].reverse().find((s) => s.s)?.s;

  const lit = new Set<string>(), litRaw = new Set<string>(), blocked = new Set(step?.blocked ?? []);
  if (step) {
    for (const id of step.n) {
      const p = byId.get(id)?.parent;
      lit.add(p && !isOpen(p) ? p : id); litRaw.add(id); if (p) litRaw.add(p);
    }
    if (step.c && !isOpen('bus')) { lit.add('bus'); litRaw.add('bus'); }
  }
  const litChip = step?.c;

  const active = sc ? null : hover ?? pinned;
  const activeTop = active && !byId.get(active)?.parent ? active : null;
  let near: Set<string> | null = null;
  if (activeTop) {
    near = new Set([activeTop]);
    view.edges.forEach((e) => { if (e.from === activeTop || e.to === activeTop) { near!.add(e.from); near!.add(e.to); } });
  } else if (loop !== null && !sc) near = new Set(view.loops.find((l) => l.n === loop)!.nodes);
  const edgeOn = (e: EdgeView) => (activeTop ? e.from === activeTop || e.to === activeTop : near ? near.has(e.from) && near.has(e.to) : false);

  const detailId = step ? (step.blocked ? step.n.at(-1)! : step.n[0]) : active ?? shown;
  const dn = byId.get(detailId) ?? byId.get('aigw')!;

  // ---- actions
  const stop = () => setPlay(null);
  const toggleOpen = (id: string) => setOpenSet((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const onPart = (id: string) => {
    if (sc) stop();
    const n = byId.get(id)!;
    setShown(id);
    if (n.comp) { if (sc) setOpenSet(open.includes(id) ? open.filter((x) => x !== id) : [...open, id]); else toggleOpen(id); setPinned(null); return; }
    setPinned((p) => (p === id ? null : id));
  };
  const onScenario = (key: string) => {
    if (play?.key === key) { stop(); return; }
    setPinned(null); setHover(null); setLoop(null); setOpenSet([]); setPlay({ key, i: 0 });
  };

  const partAttrs = (n: PartView) => ({
    'data-id': n.id, 'data-g': n.g, 'data-lit': lit.has(n.id) ? '' : undefined, 'data-blocked': blocked.has(n.id) ? '' : undefined,
    'data-current': (sc ? step?.n[0] === n.id : active === n.id) ? '' : undefined, 'data-near': near?.has(n.id) ? '' : undefined,
    'data-design': n.design ? '' : undefined,
    onPointerEnter: () => { if (!sc && !pinned) setHover(n.id); }, onFocus: () => { if (!sc) setHover(n.id); }, onClick: (ev: React.MouseEvent) => { ev.stopPropagation(); onPart(n.id); },
    title: n.svc ? `${n.label} · ${n.svc}` : `${n.label} · ${n.sub}`,
  });

  const loopName = (n?: number) => (n ? t.loop.replace('{n}', String(n)) : '');

  const detail: ReactNode = (
    <>
      <div className="fb__grp">{view.groups[dn.g]}{dn.parent ? ` · ${t.inside} ${byId.get(dn.parent)!.label}` : ''}{dn.design ? <span className="fb__tag">{t.design}</span> : null}</div>
      <h3 className="fb__dh">{dn.label}</h3>
      <dl className="fb__dl">
        {dn.svc && <><dt>{t.azure}</dt><dd className="fb__svc"><Ico k={dn.icon} base={base} size={20} /><span>{dn.svc}</span></dd></>}
        <dt>{t.what}</dt><dd>{dn.what}</dd>
        <dt>{t.why}</dt><dd>{dn.why}</dd>
        <dt>{t.tech}</dt><dd className="fb__tags">{dn.tech.map((x) => <span key={x}>{x}</span>)}</dd>
        {dn.chips && <><dt>{t.events}</dt><dd className="fb__tags">{dn.chips.map((x) => <span key={x}>{x}</span>)}</dd></>}
        {dn.comp && <><dt /><dd className="fb__hint">{isOpen(dn.id) ? t.closeHint : t.openHint}</dd></>}
      </dl>
    </>
  );

  return (
    <section className={`fb${full ? ' is-full' : ''}`} aria-labelledby="fb-h">
      <div className="fb__bar">
        <div>
          <h2 id="fb-h" className="fb__h">{t.heading}</h2>
          <p className="fb__p">{t.hint}</p>
        </div>
        <div className="fb__tools" role="group" aria-label={t.scenarios}>
          {view.scenarios.map((s) => (
            <button key={s.id} type="button" className="fb__btn" data-tone={s.tone} aria-pressed={play?.key === s.id} onClick={() => onScenario(s.id)}><span className="fb__dot" />{s.label}</button>
          ))}
          <button type="button" className="fb__btn" onClick={() => setZoom((z) => Math.max(0.6, z - 0.15))} aria-label={t.zoomOut}>−</button>
          <button type="button" className="fb__btn" onClick={() => setZoom((z) => Math.min(1.8, z + 0.15))} aria-label={t.zoomIn}>+</button>
          <button type="button" className="fb__btn" onClick={() => setFull((f) => !f)} aria-pressed={full}>{full ? t.close : t.expand}</button>
        </div>
      </div>
      <div className="fb__loops" role="group" aria-label={t.loops}>
        <button type="button" className="fb__chip" aria-pressed={loop === null} onClick={() => { stop(); setLoop(null); }}>{t.allLoops}</button>
        {view.loops.map((l) => (
          <button key={l.n} type="button" className="fb__chip" data-n={l.n} aria-pressed={loop === l.n} title={l.text} onClick={() => { stop(); setPinned(null); setLoop(loop === l.n ? null : l.n); }}>{l.label}</button>
        ))}
        {loop !== null && <p className="fb__ltext">{view.loops.find((l) => l.n === loop)!.text}</p>}
      </div>
      <div className="fb__view" ref={viewRef} onPointerLeave={() => setHover(null)}>
        <div className="fb__fit" style={{ width: W * scale, height: H * scale }}>
          <div
            className="fb__stage" style={{ width: W, height: H, transform: `scale(${scale})` }}
            data-active={near ? '' : undefined} data-playing={sc ? '' : undefined}
            onClick={() => { setPinned(null); }}
          >
            <svg className="fb__edges" width={W} height={H} aria-hidden="true">
              {view.edges.map((e, i) => {
                const { d, mid } = edgePath(e, byId.get(e.from)!, byId.get(e.to)!);
                const on = edgeOn(e), isLit = litRaw.has(e.from) && litRaw.has(e.to) && !!step;
                return (
                  <g key={i} className={`fb__edge${e.warn ? ' warn' : ''}`} data-on={on ? '' : undefined} data-lit={isLit ? '' : undefined}>
                    <path d={d} />
                    <circle r="2.6"><animateMotion dur={`${(2.8 + (i % 5) * 0.3).toFixed(1)}s`} begin={`${((i * 0.47) % 2.4).toFixed(2)}s`} repeatCount="indefinite" path={d} /></circle>
                    {e.label && <text x={mid.x} y={mid.y - 5} textAnchor="middle" transform={e.rot ? `rotate(-90 ${mid.x} ${mid.y - 5})` : undefined}>{e.label}</text>}
                  </g>
                );
              })}
            </svg>
            {view.nodes.map((n) => (
              <button
                key={n.id} type="button" className={`fb__node${n.comp ? ' comp' : ''}`} {...partAttrs(n)} aria-expanded={n.comp ? isOpen(n.id) : undefined}
                style={{ left: n.x, top: n.y, width: n.w, height: n.h } as CSSProperties}
              >
                {n.comp && <span className="fb__badge" aria-hidden="true" />}
                {n.loop && <span className="fb__lp" aria-hidden="true">{n.loop}</span>}
                {n.id === 'boards' && status && <span className="fb__stat" data-s={status}>{status}</span>}
                <Ico k={n.icon} base={base} size={40} />
                <span className="fb__tx"><b>{n.label}</b><small>{n.loop ? loopName(n.loop) : n.sub}</small></span>
              </button>
            ))}
            {Object.entries(comps).map(([pid, c]) => (
              <div key={pid} className="fb__ovl" hidden={!isOpen(pid)} data-g={c.accent} style={{ left: c.x, top: c.y, width: c.w, height: c.h } as CSSProperties} onClick={(e) => e.stopPropagation()}>
                <div className="fb__ovh">
                  <b><Ico k={c.icon} base={base} size={22} />{c.title}</b>
                  <button type="button" onClick={() => { if (sc) stop(); setOpenSet(open.filter((x) => x !== pid)); }}>{t.close}</button>
                </div>
                <svg className="fb__wires" width={c.w} height={c.h} aria-hidden="true">
                  <defs>
                    {['oc', 'warn', 'bad'].map((m) => (
                      <marker key={m} id={`fbm-${pid}-${m}`} className={m} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" /></marker>
                    ))}
                  </defs>
                  {c.wires.map(([f, to, cls = '', mode = 'v'], i) => {
                    const m = cls.includes('bad') ? 'bad' : cls.includes('dash') ? 'warn' : 'oc';
                    const a = c.subs.find((s) => s.id === f)!, b = c.subs.find((s) => s.id === to)!;
                    return <path key={i} className={cls} d={wirePath(a, b, mode, c.w)} markerEnd={`url(#fbm-${pid}-${m})`} markerStart={cls.includes('both') ? `url(#fbm-${pid}-${m})` : undefined} />;
                  })}
                  {c.labels.map(([x, y, s], i) => <text key={i} x={x} y={y}>{s}</text>)}
                </svg>
                {c.subs.map((s) => {
                  const st = { left: s.x, top: s.y, width: s.w, height: s.h } as CSSProperties;
                  const sp = byId.get(s.id)!;
                  if (s.topic) return (
                    <button key={s.id} type="button" className="fb__topic" data-t={s.topic} {...partAttrs(sp)} style={st} aria-label={s.label}>
                      <b>{s.label}</b>
                      {s.chips!.map((ch) => <span key={ch} className="fb__ev" data-lit={litChip === ch ? '' : undefined}>{ch.replace(/_/g, '_​')}</span>)}
                    </button>
                  );
                  if (s.dlq) return <button key={s.id} type="button" className="fb__dlq" {...partAttrs(sp)} style={st}><Ico k={s.icon} base={base} size={18} /><span>{s.label} · {s.sub}</span></button>;
                  if (s.logo) return <button key={s.id} type="button" className="fb__sub logo" {...partAttrs(sp)} style={st} aria-label={`${s.label}, ${s.sub}`}><Ico k={s.icon} base={base} size={34} /></button>;
                  return (
                    <button key={s.id} type="button" className="fb__sub" {...partAttrs(sp)} style={st}>
                      <Ico k={s.icon} base={base} size={22} />
                      <span><b>{s.label}</b><small>{s.sub}</small></span>
                    </button>
                  );
                })}
                <div className="fb__foot">{c.foot}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="fb__below">
        <div className="fb__detail" aria-live="polite">{detail}</div>
        <div className="fb__log">
          <h3>{sc ? sc.title : t.log}</h3>
          {sc && <p className="fb__ex">{t.example}</p>}
          <ol ref={logRef}>
            {sc ? steps.map((s, i) => (
              <li key={i} className={s.k}><time>+{(i * 1.4).toFixed(1)}s</time><span>{s.t}{s.s ? ` · Boards: ${s.s}` : ''}</span></li>
            )) : <li className="fb__empty">{t.logEmpty}</li>}
          </ol>
        </div>
      </div>
      <details className="fb__all">
        <summary>{t.allText}</summary>
        <ul>
          {view.nodes.map((n) => (
            <li key={n.id}>
              <strong>{n.label}</strong>{n.loop ? ` (${loopName(n.loop)}, ${t.design})` : ''}: {n.what} <em>{n.why}</em>
              {comps[n.id] && <ul>{comps[n.id].subs.map((s) => <li key={s.id}><strong>{s.label}</strong> ({s.sub}): {s.what}</li>)}</ul>}
            </li>
          ))}
        </ul>
        {view.scenarios.map((s) => (
          <div key={s.id}>
            <h4>{s.title}</h4>
            <ol>{s.steps.map((st, i) => <li key={i}>{st.t}</li>)}</ol>
          </div>
        ))}
      </details>
    </section>
  );
}
