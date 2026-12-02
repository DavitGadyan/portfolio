import type { Locale } from '@/lib/i18n/config';
import { categoryById } from '@/data/categories';
import { getProjectsShowcase } from './projects';

/** One searchable record per project: slug + plain text (title first, so snippets can fall back to it). */
export type SearchDoc = { s: string; t: string };

/** MDX body → plain prose: drops components, code fences' markers, link targets and markdown punctuation. */
export function mdxToText(src: string): string {
  return src
    .replace(/^\s*(import|export)\s.*$/gm, ' ')
    .replace(/<([A-Z][A-Za-z]*)\b[\s\S]*?(\/>|<\/\1>)/g, ' ') // <Video …/>, <Bench …/>, <X>…</X>
    .replace(/<\/?[a-z][^>]*>/g, ' ') // stray html
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1') // image → alt text
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1') // link → label
    .replace(/```[a-z]*|`|\*\*|__|^#{1,6}\s|^\s*[-*+]\s|^\s*\d+\.\s|^\s*>\s?|\|/gm, ' ')
    .replace(/^\s*:?-{3,}:?\s*$/gm, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function buildSearchIndex(locale: Locale): SearchDoc[] {
  return getProjectsShowcase(locale).map((p) => {
    const parts = [
      p.title,
      p.summary,
      p.description,
      p.client ?? '',
      p.categories.map((c) => categoryById[c].label[locale]).join(' · '),
      Object.values(p.stack).flat().join(' · '),
      ...p.outcomes,
      ...(p.metrics ?? []).map((m) => `${m.label}: ${m.before ? `${m.before} → ` : ''}${m.value}`),
      mdxToText(p.body),
    ];
    return { s: p.slug, t: parts.filter(Boolean).join(' — ') };
  });
}
