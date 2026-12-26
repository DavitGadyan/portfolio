import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { boardImg, boards, boardSrc } from '@/data/architecture/boards';
import { getProjects } from '@/lib/content/projects';

/** The ARCH data a built board carries (build.py inlines it as JSON right after `const ARCH = `). */
function archOf(html: string): { nodes: { id: string }[]; composites: Record<string, { subs: { id: string }[] }>; edges: unknown[] } {
  const start = html.indexOf('const ARCH = ') + 'const ARCH = '.length;
  const end = html.indexOf(';\nconst ICONS', start);
  return JSON.parse(html.slice(start, end));
}

/** Architecture-design boards embedded on project pages (data/architecture/boards.ts, built by `npm run boards`). */
describe('architecture boards', () => {
  const slugs = new Set(getProjects('en').map((p) => p.slug));
  for (const [slug, b] of Object.entries(boards)) {
    it(`${slug}: built for both languages, embeddable, private and in step with each other`, () => {
      expect(slugs.has(slug), 'a project with this slug').toBe(true);
      const ids: string[][] = [];
      for (const locale of ['en', 'es'] as const) {
        expect(existsSync(join('content/boards', `${slug}.${locale}.arch.js`)), `source ${locale}`).toBe(true);
        const file = join('public', boardSrc(slug, locale), 'index.html');
        expect(existsSync(file), file).toBe(true);
        const html = readFileSync(file, 'utf8');
        expect(html).toMatch(new RegExp(`<html lang="${locale}">`));
        expect(html).toMatch(/<meta name="robots" content="noindex/);
        expect(html, 'no Google Fonts request from a consent-first site').not.toMatch(/fonts\.googleapis\.com/);
        expect(html, 'the embed mode that posts its height').toMatch(/arch-board:height/);
        const a = archOf(html);
        ids.push([...a.nodes.map((n) => n.id), ...Object.values(a.composites).flatMap((c) => c.subs.map((s) => s.id))].sort());
        const img = join('public', boardImg(slug, locale));
        expect(existsSync(img) && statSync(img).size > 1000, img).toBe(true);
        expect(b.alt[locale].length, `alt ${locale}`).toBeGreaterThan(80);
      }
      expect(ids[1], 'the Spanish board has exactly the English tiles and parts').toEqual(ids[0]);
    });
  }
});
