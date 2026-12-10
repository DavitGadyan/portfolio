import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { factoryBoard as b } from '@/data/mindmaps/factory-board';

const subs = Object.entries(b.comps).flatMap(([pid, c]) => c.subs.map((s) => ({ ...s, pid })));
const ids = [...b.nodes.map((n) => n.id), ...subs.map((s) => s.id)];
const has = new Set(ids);
const loc = (v: { en: string; es: string }) => { expect(v.en.trim()).not.toBe(''); expect(v.es.trim()).not.toBe(''); };

describe('AI Code Factory board', () => {
  it('has unique ids, bilingual text and an icon file for every Azure or provider mark', () => {
    expect(new Set(ids).size).toBe(ids.length);
    for (const p of [...b.nodes, ...subs]) {
      for (const f of [p.label, p.what, p.why]) loc(f);
      if (p.icon?.startsWith('az:')) expect(existsSync(`public/logos/azure/${p.icon.slice(3)}.svg`)).toBe(true);
      if (p.icon?.startsWith('pv:')) expect(existsSync(`public/logos/${p.icon.slice(3)}`)).toBe(true);
    }
  });

  it('keeps every tile, overlay and part inside its frame', () => {
    for (const n of b.nodes) expect(n.x >= 0 && n.y >= 0 && n.x + n.w <= b.W && n.y + n.h <= b.H).toBe(true);
    for (const [id, c] of Object.entries(b.comps)) {
      expect(b.nodes.find((n) => n.id === id)?.comp).toBe(true);
      expect(c.x >= 0 && c.y >= 0 && c.x + c.w <= b.W && c.y + c.h <= b.H).toBe(true);
      for (const s of c.subs) expect(s.x >= 0 && s.y >= 40 && s.x + s.w <= c.w && s.y + s.h <= c.h - 30).toBe(true);
      for (const [f, t] of c.wires) expect(c.subs.some((s) => s.id === f) && c.subs.some((s) => s.id === t)).toBe(true);
    }
  });

  it('wires, loops and scenarios only name parts that exist', () => {
    for (const e of b.edges) expect(has.has(e.from) && has.has(e.to)).toBe(true);
    for (const l of b.loops) { loc(l.label); loc(l.text); for (const n of l.nodes) expect(has.has(n)).toBe(true); }
    const chips = new Set(subs.flatMap((s) => s.chips ?? []));
    for (const sc of b.scenarios) {
      loc(sc.label); loc(sc.title);
      for (const st of sc.steps) {
        loc(st.t);
        for (const n of [...st.n, ...(st.blocked ?? [])]) expect(has.has(n), `${sc.id}: ${n}`).toBe(true);
        if (st.open) expect(b.comps[st.open]).toBeDefined();
        if (st.c) expect(chips.has(st.c), `${sc.id}: ${st.c}`).toBe(true);
      }
    }
  });

  it('marks the four loops as design and never names the client', () => {
    for (const n of b.nodes.filter((x) => x.loop)) expect(n.design).toBe(true);
    const text = JSON.stringify(b).toLowerCase();
    for (const banned of ['i-payout', 'ipayout', 'transfers.io']) expect(text).not.toContain(banned);
  });
});
