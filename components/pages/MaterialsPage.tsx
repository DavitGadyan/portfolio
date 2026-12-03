import type { Metadata } from 'next';
import Link from 'next/link';
import type { Locale } from '@/lib/i18n/config';
import { getMessages, fmt } from '@/lib/i18n/messages';
import { buildMetadata } from '@/lib/seo/metadata';
import { breadcrumbNode, personNode, webPageNode, websiteNode } from '@/lib/seo/jsonld';
import { homePath, pagePath } from '@/lib/locale-path';
import { withBasePath } from '@/lib/site';
import { materials, type ImpactKind, type Material } from '@/data/materials';
import { logoScale, logoSrc } from '@/data/skillLogos';
import { VIDEOS_PATH, videos } from '@/data/videos';
import { QUIZZES_PATH, tracks } from '@/data/quizzes';
import { MINDMAPS_PATH, mindmaps } from '@/data/mindmaps';
import { MODELS_PATH, models } from '@/data/models';
import { Box, ListChecks, Waypoints } from 'lucide-react';
import { PlayIcon } from '@/components/materials/VideoCard';
import { SiteFrame } from '@/components/layout/SiteFrame';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { Breadcrumbs } from '@/components/content/Breadcrumbs';
import { JsonLd } from '@/components/seo/JsonLd';
import { TechniqueGraph, type ToolView } from '@/components/materials/TechniqueGraph';
import { TechIcon } from '@/components/materials/icons';
import { DataTable } from '@/components/materials/DataTable';
import { MaterialsSearch } from '@/components/materials/MaterialsSearch';
import { buildSearchIndex } from '@/lib/materials-search';

const INDEX = '/materials/';
const toolPath = (id: string) => `${INDEX}${id}/`;
export const materialIds = materials.map((m) => m.id);
export const getMaterial = (id: string) => materials.find((m) => m.id === id);

// ---------------------------------------------------------------- index: one tile per tool

export function materialsMetadata(locale: Locale): Metadata {
  const m = getMessages(locale);
  return buildMetadata({ locale, path: INDEX, title: m.meta.materialsTitle, description: m.meta.materialsDescription });
}

export function MaterialsPage({ locale }: { locale: Locale }) {
  const m = getMessages(locale);
  const bc = breadcrumbNode(locale, INDEX, [{ name: m.nav.home, path: '/' }, { name: m.nav.materials, path: INDEX }]);
  const graph = { '@context': 'https://schema.org', '@graph': [personNode(locale), websiteNode(),
    { ...webPageNode({ locale, path: INDEX, name: m.meta.materialsTitle, description: m.meta.materialsDescription, type: 'CollectionPage', breadcrumbId: bc['@id'] }),
      mainEntity: { '@type': 'ItemList', itemListElement: materials.map((mat, i) => ({ '@type': 'ListItem', position: i + 1, name: mat.title[locale], url: `${webPageNode({ locale, path: toolPath(mat.id), name: '', description: '' }).url}` })) } },
    bc] };
  return (
    <SiteFrame locale={locale}>
      <JsonLd data={graph} />
      <section className="section pt-10 lg:pt-14">
        <div className="container-dg">
          <Breadcrumbs items={[{ label: m.nav.home, href: homePath(locale) }, { label: m.nav.materials }]} />
          <div className="mx-auto mt-8 max-w-3xl text-center">
            <SectionTitle as="h1" align="center">{m.sections.materials}</SectionTitle>
            <p className="mt-6 text-[1.02rem] leading-relaxed">{m.materials.intro}</p>
          </div>
          <MaterialsSearch
            entries={buildSearchIndex(locale)}
            s={{ label: m.materials.searchLabel, placeholder: m.materials.searchPlaceholder, hint: m.materials.searchHint, results: m.materials.searchResults, none: m.materials.searchNone, clear: m.materials.searchClear,
              kinds: { map: m.materials.kindMap, quiz: m.materials.kindQuiz, video: m.materials.kindVideo, mindmap: m.materials.kindMindmap, model: m.materials.kindModel } }}
          />
          <ul className="tg__tiles" role="list">
            {materials.map((mat) => (
              <li key={mat.id}>
                <Link href={pagePath(locale, toolPath(mat.id))} className="tg__tile">
                  {/* eslint-disable-next-line @next/next/no-img-element -- brand mark served as-is from public/logos */}
                  <img src={withBasePath(logoSrc(mat.logo))} alt="" width={56} height={56} style={{ '--k': logoScale(mat.logo) } as React.CSSProperties} />
                  <strong>{mat.name}</strong>
                  <p>{mat.tagline[locale]}</p>
                  <small>{fmt(m.materials.count, { n: mat.techniques.length })} · {m.materials.open} →</small>
                </Link>
              </li>
            ))}
            <li>
              <Link href={pagePath(locale, VIDEOS_PATH)} className="tg__tile" prefetch={false}>
                <span className="tg__tile-icon" aria-hidden="true"><PlayIcon /></span>
                <strong>{m.videos.heading}</strong>
                <p>{m.videos.tagline}</p>
                <small>{fmt(m.videos.count, { n: videos.length })} · {m.videos.open} →</small>
              </Link>
            </li>
            <li>
              <Link href={pagePath(locale, QUIZZES_PATH)} className="tg__tile" prefetch={false}>
                <span className="tg__tile-icon" aria-hidden="true"><ListChecks size={28} strokeWidth={2} /></span>
                <strong>{m.quizzes.heading}</strong>
                <p>{m.quizzes.tagline}</p>
                <small>{fmt(m.quizzes.count, { n: tracks.length })} · {m.quizzes.open} →</small>
              </Link>
            </li>
            <li>
              <Link href={pagePath(locale, MINDMAPS_PATH)} className="tg__tile" prefetch={false}>
                <span className="tg__tile-icon" aria-hidden="true"><Waypoints size={28} strokeWidth={2} /></span>
                <strong>{m.mindmaps.heading}</strong>
                <p>{m.mindmaps.tagline}</p>
                <small>{mindmaps.length === 1 ? m.mindmaps.countOne : fmt(m.mindmaps.count, { n: mindmaps.length })} · {m.mindmaps.open} →</small>
              </Link>
            </li>
            <li>
              <Link href={pagePath(locale, MODELS_PATH)} className="tg__tile" prefetch={false}>
                <span className="tg__tile-icon" aria-hidden="true"><Box size={28} strokeWidth={2} /></span>
                <strong>{m.models.heading}</strong>
                <p>{m.models.tagline}</p>
                <small>{models.length === 1 ? m.models.countOne : fmt(m.models.count, { n: models.length })} · {m.models.open} →</small>
              </Link>
            </li>
          </ul>
        </div>
      </section>
    </SiteFrame>
  );
}

// ---------------------------------------------------------------- one tool: the technique map

export function materialMetadata(locale: Locale, id: string): Metadata {
  const mat = getMaterial(id);
  if (!mat) return {};
  return buildMetadata({ locale, path: toolPath(id), title: mat.title[locale], description: mat.description[locale] });
}

function toolView(mat: Material, locale: Locale): ToolView {
  return {
    id: mat.id, name: mat.name, logo: withBasePath(logoSrc(mat.logo)), scale: logoScale(mat.logo),
    techniques: mat.techniques.map((k) => ({
      id: k.id, group: mat.groups[k.group][locale], icon: k.icon, title: k.title[locale], sub: k.short[locale], when: k.when[locale], what: k.action[locale], why: k.why[locale], example: k.example?.[locale],
      ...(k.impact ? { impact: k.impact.label[locale], impactKind: k.impact.kind } : {}),
    })),
  };
}

export function MaterialPage({ locale, id }: { locale: Locale; id: string }) {
  const m = getMessages(locale);
  const mat = getMaterial(id)!;
  const path = toolPath(mat.id);
  const bc = breadcrumbNode(locale, path, [{ name: m.nav.home, path: '/' }, { name: m.nav.materials, path: INDEX }, { name: mat.name, path }]);
  const graph = { '@context': 'https://schema.org', '@graph': [personNode(locale), websiteNode(),
    { ...webPageNode({ locale, path, name: mat.title[locale], description: mat.description[locale], breadcrumbId: bc['@id'] }),
      mainEntity: { '@type': 'ItemList', itemListElement: mat.techniques.map((k, i) => ({ '@type': 'ListItem', position: i + 1, name: k.title[locale] })) } },
    bc] };
  const t = { label: m.materials.graphLabel, close: m.materials.close, when: m.materials.when, what: m.materials.action, why: m.materials.why, example: m.materials.example, impact: mat.impactLabel[locale], estimate: m.materials.estimate, official: m.materials.official, study: m.materials.study, hint: m.materials.hint };
  const kindLabel = (kind: ImpactKind) => (kind === 'official' ? m.materials.official : kind === 'study' ? m.materials.study : m.materials.estimate);
  return (
    <SiteFrame locale={locale}>
      <JsonLd data={graph} />
      <section className="section pt-10 lg:pt-14">
        <div className="container-dg">
          <Breadcrumbs items={[{ label: m.nav.home, href: homePath(locale) }, { label: m.nav.materials, href: pagePath(locale, INDEX) }, { label: mat.name }]} />
          <div className="mx-auto mt-8 max-w-3xl text-center">
            <SectionTitle as="h1" align="center">{mat.title[locale]}</SectionTitle>
            <p className="mt-6 text-[1.02rem] leading-relaxed">{mat.tagline[locale]}</p>
          </div>
          <ul className="tg__tools" role="list" aria-label={m.materials.pick}>
            {materials.map((x) => (
              <li key={x.id}>
                <Link href={pagePath(locale, toolPath(x.id))} className="tg__tool" aria-current={x.id === mat.id ? 'page' : undefined}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- brand mark served as-is from public/logos */}
                  <img src={withBasePath(logoSrc(x.logo))} alt="" width={32} height={32} style={{ '--k': logoScale(x.logo) } as React.CSSProperties} />
                  <span>{x.name}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="tgwrap">
            <ol className="tglist" role="list">
              {mat.techniques.map((k) => (
                <li key={k.id} id={`c-${k.id}`}>
                  <p className="m-0 text-[0.68rem] uppercase tracking-[0.14em] text-ink-400">{mat.groups[k.group][locale]}</p>
                  <h3><TechIcon id={k.icon} size={16} />{k.title[locale]}</h3>
                  <p className="tglist__sub">{k.short[locale]}</p>
                  <dl>
                    <dt>{m.materials.when}</dt><dd>{k.when[locale]}</dd>
                    <dt>{m.materials.action}</dt><dd>{k.action[locale]}</dd>
                    <dt>{m.materials.why}</dt><dd>{k.why[locale]}</dd>
                    {k.example && <><dt>{m.materials.example}</dt><dd className="tg__ex">{k.example[locale]}</dd></>}
                    {k.impact && <><dt>{mat.impactLabel[locale]}</dt><dd>{k.impact.label[locale]} ({kindLabel(k.impact.kind)})</dd></>}
                  </dl>
                </li>
              ))}
            </ol>
            <TechniqueGraph tool={toolView(mat, locale)} t={t} />
          </div>
          <p className="tg__sources mx-auto max-w-3xl text-center">{mat.sources[locale]}</p>
          {mat.tables?.map((b) => <DataTable key={b.id} block={b} locale={locale} />)}
        </div>
      </section>
    </SiteFrame>
  );
}
