import type { Metadata } from 'next';
import Link from 'next/link';
import { Box } from 'lucide-react';
import type { Locale } from '@/lib/i18n/config';
import { getMessages } from '@/lib/i18n/messages';
import { buildMetadata } from '@/lib/seo/metadata';
import { breadcrumbNode, personNode, webPageNode, websiteNode } from '@/lib/seo/jsonld';
import { homePath, pagePath } from '@/lib/locale-path';
import { absUrl } from '@/lib/site';
import { MODELS_PATH, modelPath, models } from '@/data/models';
import { SiteFrame } from '@/components/layout/SiteFrame';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { Breadcrumbs } from '@/components/content/Breadcrumbs';
import { JsonLd } from '@/components/seo/JsonLd';
import { ModelStage } from '@/components/materials/ModelStage';

const MATERIALS = '/materials/';
export const modelIds = models.map((x) => x.id as string);
export const getModel = (id: string) => models.find((x) => x.id === id);

// ---------------------------------------------------------------- the folder: one tile per model

export function modelsMetadata(locale: Locale): Metadata {
  const m = getMessages(locale);
  return buildMetadata({ locale, path: MODELS_PATH, title: m.meta.modelsTitle, description: m.meta.modelsDescription });
}

export function ModelsPage({ locale }: { locale: Locale }) {
  const m = getMessages(locale);
  const s = m.models;
  const bc = breadcrumbNode(locale, MODELS_PATH, [{ name: m.nav.home, path: '/' }, { name: m.nav.materials, path: MATERIALS }, { name: s.heading, path: MODELS_PATH }]);
  const graph = { '@context': 'https://schema.org', '@graph': [personNode(locale), websiteNode(),
    { ...webPageNode({ locale, path: MODELS_PATH, name: m.meta.modelsTitle, description: m.meta.modelsDescription, type: 'CollectionPage', breadcrumbId: bc['@id'] }),
      mainEntity: { '@type': 'ItemList', itemListElement: models.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.title[locale], url: absUrl(pagePath(locale, modelPath(x.id))) })) } },
    bc] };
  return (
    <SiteFrame locale={locale}>
      <JsonLd data={graph} />
      <section className="section pt-10 lg:pt-14">
        <div className="container-dg">
          <Breadcrumbs items={[{ label: m.nav.home, href: homePath(locale) }, { label: m.nav.materials, href: pagePath(locale, MATERIALS) }, { label: s.heading }]} />
          <div className="mx-auto mt-8 max-w-3xl text-center">
            <SectionTitle as="h1" align="center">{s.heading}</SectionTitle>
            <p className="mt-6 text-[1.02rem] leading-relaxed">{s.intro}</p>
          </div>
          <ul className="tg__tiles" role="list">
            {models.map((x) => (
              <li key={x.id}>
                {/* prefetch off: the page behind this tile is the only one that can load the 3D viewer */}
                <Link href={pagePath(locale, modelPath(x.id))} className="tg__tile" prefetch={false}>
                  <span className="tg__tile-icon" aria-hidden="true"><Box size={28} strokeWidth={2} /></span>
                  <strong>{x.name}</strong>
                  <p>{x.tagline[locale]}</p>
                  <small>{x.facts[locale]} · {s.openModel} →</small>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </SiteFrame>
  );
}

// ---------------------------------------------------------------- one model: the viewer, full size

export function modelMetadata(locale: Locale, id: string): Metadata {
  const x = getModel(id);
  if (!x) return {};
  return buildMetadata({ locale, path: modelPath(id), title: x.title[locale], description: x.description[locale] });
}

export function ModelPage({ locale, id }: { locale: Locale; id: string }) {
  const m = getMessages(locale);
  const s = m.models;
  const x = getModel(id)!;
  const path = modelPath(x.id);
  const bc = breadcrumbNode(locale, path, [{ name: m.nav.home, path: '/' }, { name: m.nav.materials, path: MATERIALS }, { name: s.heading, path: MODELS_PATH }, { name: x.name, path }]);
  const graph = { '@context': 'https://schema.org', '@graph': [personNode(locale), websiteNode(),
    { ...webPageNode({ locale, path, name: x.title[locale], description: x.description[locale], breadcrumbId: bc['@id'] }), citation: x.source.url },
    bc] };
  return (
    <SiteFrame locale={locale}>
      <JsonLd data={graph} />
      {/* With JavaScript the page is the viewer and nothing else, at the full size of the window. */}
      <h1 className="sr-only">{x.title[locale]}</h1>
      <ModelStage id={x.id} locale={locale} loading={s.loading} />
      {/* Crawlers and visitors without JavaScript get the model in words; hidden once scripting is on. */}
      <section className="mdl__text section">
        <div className="container-dg">
          <Breadcrumbs items={[{ label: m.nav.home, href: homePath(locale) }, { label: m.nav.materials, href: pagePath(locale, MATERIALS) }, { label: s.heading, href: pagePath(locale, MODELS_PATH) }, { label: x.name }]} />
          <div className="mx-auto mt-8 max-w-3xl text-center">
            <p className="text-[1.02rem] leading-relaxed">{x.tagline[locale]}</p>
            <p className="mt-4 text-[.95rem]">{s.needsJs}</p>
          </div>
          {x.sections.map((sec) => (
            <section key={sec.id} id={sec.id} className="mmsec prose-dg">
              <h2>{sec.title[locale]}</h2>
              {sec.intro && <p>{sec.intro[locale]}</p>}
              {sec.list && <ul>{sec.list.map((li, i) => <li key={i}>{li[locale]}</li>)}</ul>}
              {sec.table && (
                <div className="tblwrap">
                  <table>
                    <thead><tr>{sec.table.head[locale].map((h, i) => <th key={i} scope="col">{h}</th>)}</tr></thead>
                    <tbody>{sec.table.rows.map((r, i) => <tr key={i}>{r.map((c, j) => (j === 0 ? <th key={j} scope="row">{c}</th> : <td key={j}>{c}</td>))}</tr>)}</tbody>
                  </table>
                </div>
              )}
            </section>
          ))}
          <p className="tg__sources mx-auto max-w-3xl text-center">
            {x.source.text[locale]}{' '}
            <a href={x.source.url} target="_blank" rel="noopener noreferrer">{x.source.label}</a>
          </p>
        </div>
      </section>
    </SiteFrame>
  );
}
