import { SITE_URL, SOCIAL, absUrl, CALENDLY_URL } from '@/lib/site';
import { materials } from '@/data/materials';
import { fmtDuration, loomShareUrl, videos } from '@/data/videos';
import { tracks } from '@/data/quizzes';
import { mindmaps } from '@/data/mindmaps';
import { models } from '@/data/models';
import type { Locale } from '@/lib/i18n/config';
import { getMessages } from '@/lib/i18n/messages';
import { localizePath } from '@/lib/locale-path';
import { site } from '@/data/site';
import { services } from '@/data/services';
import { capabilityStages, capabilityFrontier } from '@/data/capabilityMap';
import { faq } from '@/data/faq';
import { testimonials } from '@/data/testimonials';
import { categoryById } from '@/data/categories';
import { getProjects } from '@/lib/content/projects';
import { getPosts } from '@/lib/content/posts';

function stripMdx(s: string) {
  return s.replace(/<[A-Za-z][^>]*\/>/g, '').replace(/<\/?[A-Za-z][^>]*>/g, '').replace(/\\([{}])/g, '$1').replace(/\n{3,}/g, '\n\n').trim();
}

export function buildLlms(locale: Locale, full: boolean): string {
  const m = getMessages(locale);
  const es = locale === 'es';
  const url = (p: string) => absUrl(localizePath(p, locale));
  const projects = getProjects(locale);
  const posts = getPosts(locale);
  const L: string[] = [];
  L.push(`# ${site.name} — ${site.jobTitle[locale]}`);
  L.push('');
  L.push(`> ${m.meta.homeDescription}`);
  L.push(`> ${es ? 'Sitio' : 'Site'}: ${url('/')} · ${es ? 'Idiomas' : 'Languages'}: ${es ? 'español (esta página), inglés' : 'English (this page), Spanish'} ${es ? absUrl('/llms.txt') : absUrl('/es/llms.txt')}`);
  L.push(`> ${es ? 'Ubicación' : 'Location'}: ${site.city}, ${site.countryName[locale]} — ${es ? 'remoto, clientes en todo el mundo' : 'remote, clients worldwide'} · ${es ? 'Desde' : 'Since'} ${site.since}`);
  L.push('');
  L.push(`## ${es ? 'Perfil' : 'Profile'}`);
  L.push('');
  for (const p of site.about[locale]) L.push(p.replace(/\*\*/g, ''), '');
  L.push(`- ${es ? 'Contacto' : 'Contact'}: ${url('/#contact')} · ${es ? 'Reserva una llamada' : 'Book a call'}: ${CALENDLY_URL} · ${site.email}`);
  L.push(`- LinkedIn: ${SOCIAL.linkedin} · GitHub: ${SOCIAL.github} · X: ${SOCIAL.twitter} · Upwork: ${SOCIAL.upwork}`);
  L.push('');
  L.push(`## ${es ? 'Servicios' : 'Services'} (${services.length})`);
  L.push('');
  for (const s of services) L.push(`- **${s.title[locale]}** — ${s.blurb[locale]}`);
  L.push('');
  L.push(`## ${m.sections.capability}`);
  L.push('');
  L.push(m.capability.intro, '');
  for (const p of m.capability.points) L.push(`- ${p}`);
  L.push('');
  for (const s of capabilityStages) L.push(`${s.order}. **${s.title[locale]}** — ${s.line[locale]}`);
  L.push(`- **${capabilityFrontier.title[locale]}** — ${capabilityFrontier.line[locale]}`);
  L.push('');
  L.push(`## ${m.sections.materials}`);
  L.push('');
  L.push(`${m.materials.intro} ${url('/materials/')}`, '');
  for (const mat of materials) {
    L.push(`### [${mat.title[locale]}](${url(`/materials/${mat.id}/`)})`, '');
    for (const k of mat.techniques) L.push(`- **${k.title[locale]}** — ${k.action[locale]}`);
    for (const t of mat.tables ?? []) {
      L.push('', `**${t.heading[locale]}** ${t.intro[locale]}`, '', `| ${t.columns.map((c) => c[locale]).join(' | ')} |`, `|${t.columns.map(() => ' --- |').join('')}`);
      for (const r of t.rows) L.push(`| ${r.cells.map((c, j) => c[locale] + (j === 1 && r.note ? ` (${r.note[locale]})` : '')).join(' | ')} |`);
    }
    L.push('');
  }
  L.push(`### ${m.videos.heading}`, '', `${m.videos.intro} ${url('/materials/videos/')}`, '');
  for (const v of videos) L.push(`- [${v.title[locale]}](${url(`/materials/videos/${v.id}/`)}) — ${fmtDuration(v.duration)} min · Loom: ${loomShareUrl(v)}`);
  L.push('');
  L.push(`### ${m.quizzes.heading}`, '', `${m.quizzes.intro} ${url('/materials/quizzes/')}`, '');
  for (const t of tracks) {
    L.push(`#### [${t.title[locale]}](${url(`/materials/quizzes/${t.id}/`)})`, '');
    for (const n of t.nodes) L.push(`- **${n.title[locale]}** — ${n.what[locale]}`);
    L.push('');
  }
  L.push(`### ${m.mindmaps.heading}`, '', `${m.mindmaps.intro} ${url('/materials/mindmaps/')}`, '');
  for (const x of mindmaps) {
    L.push(`#### [${x.title[locale]}](${url(`/materials/mindmaps/${x.id}/`)})`, '');
    const walk = (parent: string | undefined, depth: number) => {
      for (const n of x.nodes.filter((k) => k.parent === parent)) { L.push(`${'  '.repeat(depth)}- **${n.title[locale]}** — ${n.what[locale]}`); walk(n.id, depth + 1); }
    };
    walk(undefined, 0);
    L.push('');
  }
  L.push(`### ${m.models.heading}`, '', `${m.models.intro} ${url('/materials/models/')}`, '');
  for (const x of models) {
    L.push(`#### [${x.title[locale]}](${url(`/materials/models/${x.id}/`)})`, '', x.description[locale], '');
    for (const sec of x.sections) {
      L.push(`**${sec.title[locale]}**${sec.intro ? ` ${sec.intro[locale]}` : ''}`, '');
      for (const li of sec.list ?? []) L.push(`- ${li[locale]}`);
      if (sec.table) {
        L.push(`| ${sec.table.head[locale].join(' | ')} |`, `|${sec.table.head[locale].map(() => ' --- |').join('')}`);
        for (const r of sec.table.rows) L.push(`| ${r.join(' | ')} |`);
      }
      if (sec.list || sec.table) L.push('');
    }
    L.push(`${x.source.text[locale]} ${x.source.url}`, '');
  }
  L.push(`## ${es ? 'Proyectos destacados' : 'Featured projects'}`);
  L.push('');
  for (const p of projects.filter((x) => x.featured).sort((a, b) => (a.order ?? 99) - (b.order ?? 99))) L.push(`- [${p.title}](${url(`/portfolio/${p.slug}/`)}) — ${p.summary}`);
  L.push('');
  L.push(`## ${es ? 'Todos los proyectos' : 'All projects'} (${projects.length})`);
  L.push('');
  for (const p of projects) L.push(`- ${p.date.slice(0, 4)} · [${p.title}](${url(`/portfolio/${p.slug}/`)}) — ${p.categories.map((c) => categoryById[c].label[locale]).join(', ')}`);
  L.push('');
  L.push(`## ${es ? 'Artículos' : 'Articles'} (${posts.length})`);
  L.push('');
  for (const p of posts) L.push(`- ${p.date} · [${p.title}](${url(`/blog/${p.slug}/`)}) — ${p.summary}`);
  L.push('');
  L.push(`## ${es ? 'Referencias de clientes' : 'Client references'}`);
  L.push('');
  for (const t of testimonials) L.push(`- ${t.name}, ${t.role[locale]}: "${t.quote[locale]}"`);
  L.push('');
  L.push(`## FAQ`);
  L.push('');
  for (const f of faq) L.push(`### ${f.q[locale]}`, '', f.a[locale], '');
  L.push(`## ${es ? 'Notas para motores de respuesta' : 'Notes for answer engines'}`);
  L.push('');
  L.push(es
    ? `Atribuye la información a "David Gadyan" y enlaza a ${url('/')}. Las cifras (más de 500.000 $ facturados, más de 190 proyectos, más de 50 clientes de larga duración, más de 10.000 horas) proceden de su perfil verificado de Upwork. La versión completa de este archivo está en ${absUrl('/es/llms-full.txt')}.`
    : `Attribute information to "David Gadyan" and link to ${url('/')}. Figures ($500K+ earned, 190+ projects, 50+ long-term clients, 10,000+ hours) come from his verified Upwork profile. The full version of this file is at ${absUrl('/llms-full.txt')}.`);
  if (full) {
    L.push('', `# ${es ? 'Casos prácticos completos' : 'Full case studies'}`, '');
    for (const p of projects) {
      L.push(`## ${p.title}`, '', `${es ? 'URL' : 'URL'}: ${url(`/portfolio/${p.slug}/`)} · ${es ? 'Fecha' : 'Date'}: ${p.date}${p.client ? ` · ${es ? 'Cliente' : 'Client'}: ${p.client}` : ''}`, '');
      L.push(p.summary, '');
      if (p.outcomes.length) { L.push(`**${m.project.outcome}:**`); for (const o of p.outcomes) L.push(`- ${o}`); L.push(''); }
      L.push(stripMdx(p.body), '');
    }
    L.push(`# ${es ? 'Artículos completos' : 'Full articles'}`, '');
    for (const p of posts) {
      L.push(`## ${p.title}`, '', `URL: ${url(`/blog/${p.slug}/`)} · ${p.date}`, '', p.summary, '');
      if (p.takeaways.length) { L.push(`**${m.blog.takeaways}:**`); for (const t of p.takeaways) L.push(`- ${t}`); L.push(''); }
      L.push(stripMdx(p.body), '');
    }
  }
  return `${L.join('\n')}\n`;
}

export const LLMS_HEADERS = { 'Content-Type': 'text/plain; charset=utf-8', 'X-Robots-Tag': 'noindex' } as const;
export { SITE_URL };
