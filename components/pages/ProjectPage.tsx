import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Check } from 'lucide-react';
import type { Locale } from '@/lib/i18n/config';
import { getMessages, fmt } from '@/lib/i18n/messages';
import { buildMetadata } from '@/lib/seo/metadata';
import { getProject, getRelatedProjects } from '@/lib/content/projects';
import { projectGraph } from '@/lib/seo/jsonld';
import { homePath, pagePath } from '@/lib/locale-path';
import { categoryById } from '@/data/categories';
import { SiteFrame } from '@/components/layout/SiteFrame';
import { Breadcrumbs } from '@/components/content/Breadcrumbs';
import { Markdown } from '@/components/content/Markdown';
import { StackTable } from '@/components/content/StackTable';
import { Architecture } from '@/components/content/Architecture';
import { SideScroll } from '@/components/content/SideScroll';
import { ProjectCard } from '@/components/home/PortfolioGrid';
import { Img } from '@/components/ui/Img';
import { JsonLd } from '@/components/seo/JsonLd';

/** The body up to the end of its "What I built" section, and the rest: the architecture diagram goes between the two. */
function splitBody(body: string): [string, string] {
  const at = body.search(/^## (What I built|Qué construí)\s*$/m);
  if (at < 0) return [body, ''];
  const next = body.slice(at + 3).search(/^## /m);
  return next < 0 ? [body, ''] : [body.slice(0, at + 3 + next), body.slice(at + 3 + next)];
}

function fmtDate(d: string, locale: Locale) {
  return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${d}T00:00:00Z`));
}

export function projectMetadata(locale: Locale, slug: string): Metadata {
  const p = getProject(locale, slug);
  const cat = categoryById[p.categories[0]].label[locale];
  const withCat = `${p.title} | ${cat}`;
  // the layout appends " | David Gadyan" (15 chars); keep the whole <title> at or under 70 characters
  return buildMetadata({
    locale, path: `/portfolio/${slug}/`, title: withCat.length <= 55 ? withCat : p.title, description: p.description,
    image: p.cover, imageAlt: p.coverAlt, type: 'article', published: p.date, modified: p.lastmod ?? p.date,
  });
}

export function ProjectPage({ locale, slug }: { locale: Locale; slug: string }) {
  const m = getMessages(locale);
  const p = getProject(locale, slug);
  const related = getRelatedProjects(locale, p, 3);
  const links = p.links;
  const [head, tail] = splitBody(p.body);
  return (
    <SiteFrame locale={locale}>
      <JsonLd data={projectGraph(locale, p)} />
      <article className="section pt-10 lg:pt-14">
        <div className="container-dg container-dg--wide">
          <div className="flex items-center gap-3">
            <Link href={pagePath(locale, '/portfolio/')} className="pback" aria-label={m.project.back} title={m.project.back}><ArrowLeft size={18} strokeWidth={2.25} aria-hidden="true" /></Link>
            <Breadcrumbs items={[{ label: m.nav.home, href: homePath(locale) }, { label: m.nav.portfolio, href: pagePath(locale, '/portfolio/') }]} />
          </div>
          {/* title, cover and summary centred; then The problem starts level with the Outcome column */}
          <header className="mx-auto mt-8 max-w-4xl text-center">
            <h1 className="text-[clamp(1.9rem,4vw,3rem)] font-bold leading-tight tracking-tight text-ink-700">{p.title}</h1>
            <p className="mt-4 text-sm text-ink-400">
              {m.project.by} David Gadyan · {m.project.published} <time dateTime={p.date}>{fmtDate(p.date, locale)}</time>
              {p.lastmod && p.lastmod !== p.date && <> · {m.project.updated} <time dateTime={p.lastmod}>{fmtDate(p.lastmod, locale)}</time></>}
              {p.client && <> · {m.project.client}: <span className="text-ink-700">{p.client}</span></>}
            </p>
          </header>
          <figure className="mx-auto mt-8 max-w-[54.8rem]">
            <Img src={p.cover} alt={p.coverAlt} width={1000} height={731} priority sizes="(min-width: 1024px) 877px, 100vw" className="h-auto w-full" />
          </figure>
          <p className="lead pp__lead mx-auto mt-8 max-w-[64.5rem] text-center font-medium text-ink-700">{p.summary}</p>
          {/* the wide container gives the text column the room; the right column (outcome, stack, links) stays in view */}
          {/* left: the whole text with the architecture design at the column's full width; right: Outcome, stack and links,
              sticky beside the text and never over it. Phones: Outcome first, right under the summary. */}
          <div className="pp mt-12 grid gap-x-10 gap-y-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-y-0 xl:grid-cols-[minmax(0,1fr)_340px]">
            <div className="min-w-0 lg:col-start-2 lg:row-start-1">
              <SideScroll />
              <aside className="pp__side space-y-8 lg:sticky lg:top-24">
                {p.outcomes.length > 0 && (
                  <section>
                    <h2 className="eyebrow pout__title mb-3">{m.project.outcome}</h2>
                    <ul className="pout" role="list">
                      {p.outcomes.map((o) => <li key={o}><Check size={20} strokeWidth={2.75} className="pout__check" aria-hidden="true" /><span>{o}</span></li>)}
                    </ul>
                  </section>
                )}
                <section>
                  <h2 className="sr-only">{m.project.stack}</h2>
                  <StackTable stack={p.stack} locale={locale} />
                </section>
                {(links.live || links.github || links.video?.length || links.archived?.length) && (
                  <section>
                    <h2 className="eyebrow mb-3">{m.project.links}</h2>
                    <ul className="space-y-2 text-[0.95rem]" role="list">
                      {links.live && <li><a href={links.live} target="_blank" rel="noopener noreferrer" className="underline">{m.project.live}</a></li>}
                      {links.github && <li><a href={links.github} target="_blank" rel="noopener noreferrer" className="underline">{m.project.github}</a></li>}
                      {links.video?.map((v) => <li key={v}><a href={v} target="_blank" rel="noopener noreferrer" className="underline">{m.project.video}</a></li>)}
                      {links.archived?.map((a) => <li key={a.label} className="text-ink-400">{a.label}: {a.note}</li>)}
                    </ul>
                  </section>
                )}
              </aside>
            </div>
            <div className="min-w-0 lg:col-start-1 lg:row-start-1">
              <div className="prose-dg">
                <Markdown source={head} playLabel={fmt(m.a11y.playVideo, { title: p.title })} locale={locale} />
              </div>
              <Architecture slug={slug} stack={p.stack} locale={locale} />
              {tail && <div className="prose-dg"><Markdown source={tail} playLabel={fmt(m.a11y.playVideo, { title: p.title })} locale={locale} /></div>}
              {p.clientNote && <p className="mt-8 text-sm italic text-ink-400">{p.clientNote}</p>}
            </div>
          </div>
          {related.length > 0 && (
            <section className="mt-20">
              <h2 className="section-title section-title--sm">{m.project.related}</h2>
              <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((r) => <ProjectCard key={r.slug} p={r} locale={locale} />)}
              </div>
            </section>
          )}
          <p className="mt-12"><Link href={pagePath(locale, '/portfolio/')} className="btn btn-outline-dark btn-sm">← {m.project.back}</Link></p>
        </div>
      </article>
    </SiteFrame>
  );
}
