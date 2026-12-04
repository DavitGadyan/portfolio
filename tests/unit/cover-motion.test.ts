import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { getProjects } from '@/lib/content/projects';

/** A hover clip is fetched only on demand, but it is still a download for the visitor: keep each one small. */
const MAX_BYTES = 500_000;

describe('project cover clips', () => {
  const en = getProjects('en').filter((p) => p.coverVideo);
  const es = getProjects('es');

  it('are small silent files that exist, one per animated card', () => {
    expect(en.length).toBeGreaterThan(0);
    for (const p of en) {
      expect(p.coverVideo, p.slug).toMatch(/^\/videos\/covers\/[a-z0-9-]+\.mp4$/);
      const file = join('public', p.coverVideo!);
      expect(existsSync(file), file).toBe(true);
      expect(statSync(file).size, file).toBeLessThanOrEqual(MAX_BYTES);
    }
    expect(new Set(en.map((p) => p.coverVideo)).size).toBe(en.length); // no clip is shared by two cards
  });

  it('belong to featured showcase cards and are the same in Spanish', () => {
    for (const p of en) {
      expect(p.featured, p.slug).toBe(true);
      expect(es.find((x) => x.slug === p.slug)?.coverVideo, p.slug).toBe(p.coverVideo);
    }
  });
});
