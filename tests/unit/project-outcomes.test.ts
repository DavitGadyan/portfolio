import { describe, expect, it } from 'vitest';
import { getProjects } from '@/lib/content/projects';

/** Pages whose source states no figure at all: their outcome bullets describe what was replaced or made possible. */
const NO_FIGURES = new Set<string>(['stock-ticker-hypothesis-testing', 'r-rest-api-medical-kpis']);

/** "Outcome" on project pages: three to five measured results, before → after where the case study states both. */
describe('project outcomes', () => {
  const en = getProjects('en'), es = new Map(getProjects('es').map((p) => [p.slug, p]));
  it('Spanish mirrors English: the same number of outcomes', () => {
    for (const p of en) expect(es.get(p.slug)!.outcomes.length, p.slug).toBe(p.outcomes.length);
  });
  it('three to five short bullets, no em dashes, and at least two of them carry a number', () => {
    for (const p of [...en, ...es.values()]) {
      expect(p.outcomes.length, p.slug).toBeGreaterThanOrEqual(3);
      expect(p.outcomes.length, p.slug).toBeLessThanOrEqual(5);
      for (const o of p.outcomes) {
        expect(o, p.slug).not.toMatch(/—/);
        expect(o.length, `${p.slug}: ${o}`).toBeLessThanOrEqual(150);
      }
      if (!NO_FIGURES.has(p.slug)) expect(p.outcomes.filter((o) => /\d/.test(o)).length, p.slug).toBeGreaterThanOrEqual(2);
    }
  });
});
