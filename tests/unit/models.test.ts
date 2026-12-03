import { describe, expect, it } from 'vitest';
import { MODELS, MODEL_SIZES, derive, type EncoderId } from '@/components/models/pragma/model-config';
import { buildLayout, type SceneLayout } from '@/components/models/pragma/layout';
import { buildLayerLayout } from '@/components/models/pragma/layer-layout';
import { describePart } from '@/components/models/pragma/parts-info';
import { COPY } from '@/components/models/pragma/parts-copy';
import { UI } from '@/components/models/pragma/strings';
import { EVENTS } from '@/components/models/pragma/sample-record';
import { models, modelPath } from '@/data/models';

const LANGS = ['en', 'es'] as const;
const ENCODERS: EncoderId[] = ['profile', 'event', 'history'];
const finite = (v: number[]) => v.every((x) => Number.isFinite(x));

/** Same keys and same kinds of value at every depth; no empty string anywhere. */
function sameShape(a: unknown, b: unknown, path = ''): void {
  expect(typeof b, path).toBe(typeof a);
  if (typeof a === 'string') { if (a !== '') expect((b as string).trim(), path).not.toBe(''); return; }
  if (a && typeof a === 'object') {
    expect(Object.keys(b as object).sort(), path).toEqual(Object.keys(a).sort());
    for (const k of Object.keys(a)) sameShape((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k], `${path}.${k}`);
  }
}

/** One assertion per layout: the L model has tens of thousands of prisms. */
function checkLayout(layout: SceneLayout) {
  const boxes = [...layout.boxes, ...layout.glowBoxes];
  expect(layout.boxes.length).toBeGreaterThan(0);
  expect(boxes.every((b) => finite(b.p) && finite(b.s) && layout.parts[b.part] !== undefined)).toBe(true);
  expect(layout.rings.every((r) => finite(r.center) && Number.isFinite(r.radius) && layout.parts[r.part] !== undefined)).toBe(true);
  expect(layout.lines.every((l) => l.points.every(finite))).toBe(true);
  expect(layout.labels.every((l) => l.text.trim() !== '' && finite(l.p))).toBe(true);
  expect(finite(layout.bounds.min) && finite(layout.bounds.max) && Number.isFinite(layout.yTop)).toBe(true);
}

describe('PRAGMA 3D model', () => {
  it('keeps Table 1 of the paper: three sizes, 64 dimensions per head', () => {
    expect(MODEL_SIZES).toEqual(['S', 'M', 'L']);
    expect(MODELS.S).toMatchObject({ params: '10M', dModel: 192, dFfn: 768, heads: 3, depth: { profile: 1, event: 5, history: 2 } });
    expect(MODELS.M).toMatchObject({ params: '100M', dModel: 512, dFfn: 2048, heads: 8, depth: { profile: 3, event: 16, history: 6 } });
    expect(MODELS.L).toMatchObject({ params: '1B', dModel: 1024, dFfn: 4096, heads: 16, depth: { profile: 9, event: 45, history: 18 } });
    for (const id of MODEL_SIZES) expect(derive(MODELS[id]).headDim).toBe(64);
  });

  it('lays out the backbone and every kind of layer with finite geometry, the same in both languages', () => {
    for (const id of MODEL_SIZES) {
      const cfg = MODELS[id];
      const en = buildLayout(cfg, 'en');
      const es = buildLayout(cfg, 'es');
      checkLayout(en); checkLayout(es);
      expect(es.boxes.length).toBe(en.boxes.length); // the language changes labels, never the model
      expect(es.labels.length).toBe(en.labels.length);
      expect(es.labels.some((l, i) => l.text !== en.labels[i].text)).toBe(true);
      for (const enc of ENCODERS) for (const index of [0, cfg.depth[enc] - 1]) for (const eventIndex of enc === 'event' ? EVENTS.map((_, i) => i) : [0]) {
        for (const lang of LANGS) checkLayout(buildLayerLayout(cfg, { enc, index, eventIndex }, lang));
      }
    }
  }, 30_000);

  it('explains every hoverable part in English and in Spanish, with its paper section', () => {
    for (const id of MODEL_SIZES) {
      const cfg = MODELS[id];
      const layouts = [buildLayout(cfg), ...ENCODERS.map((enc) => buildLayerLayout(cfg, { enc, index: 0, eventIndex: 2 }))];
      for (const layout of layouts) for (const part of layout.parts) {
        const en = describePart(part.key, cfg, 'en');
        const es = describePart(part.key, cfg, 'es');
        const ok = [en, es].every((info) => info.title.trim() !== '' && info.body.trim() !== '' && !/undefined|NaN/.test(`${info.title} ${info.shape ?? ''} ${info.body} ${info.note ?? ''}`))
          && /^Paper (§|Table)/.test(en.source) && /^Artículo (§|Tabla)/.test(es.source)
          && es.body !== en.body && (es.shape === undefined) === (en.shape === undefined) && (es.note === undefined) === (en.note === undefined);
        if (!ok) expect({ key: part.key, en, es }).toBe('a complete card in both languages'); // prints the offending part
      }
    }
  }, 30_000);

  it('has every viewer string in both languages', () => {
    sameShape(UI.en, UI.es, 'UI');
    sameShape(COPY.en, COPY.es, 'COPY');
    for (const lang of LANGS) {
      expect(UI[lang].nLayers(1)).not.toBe(UI[lang].nLayers(2).replace('2', '1')); // singular and plural differ
      expect(UI[lang].layerOf(3, 16)).toContain('3 / 16');
    }
  });

  it('lists the model for the folder, the sitemap and the search, with a table that matches the viewer', () => {
    expect(models.map((x) => x.id)).toEqual(['pragma']);
    const x = models[0];
    expect(modelPath(x.id)).toBe('/materials/models/pragma/');
    for (const lang of LANGS) {
      for (const v of [x.title, x.tagline, x.description, x.facts, x.source.text]) expect(v[lang].trim()).not.toBe('');
      for (const sec of x.sections) {
        expect(sec.title[lang].trim()).not.toBe('');
        for (const li of sec.list ?? []) expect(li[lang].trim()).not.toBe('');
        if (sec.table) for (const r of sec.table.rows) expect(r).toHaveLength(sec.table.head[lang].length);
      }
    }
    const rows = x.sections.find((sec) => sec.id === 'sizes')!.table!.rows;
    expect(rows).toEqual([
      ['PRAGMA-S', '10M', '192', '768', '3', '1', '5', '2', '8'],
      ['PRAGMA-M', '100M', '512', '2,048', '8', '3', '16', '6', '25'],
      ['PRAGMA-L', '1B', '1,024', '4,096', '16', '9', '45', '18', '72'],
    ]);
  });
});
