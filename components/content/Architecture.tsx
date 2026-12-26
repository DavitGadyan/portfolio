import type { Locale } from '@/lib/i18n/config';
import { getMessages } from '@/lib/i18n/messages';
import type { ProjectStack } from '@/lib/content/types';
import { autoSpec, layoutArch } from '@/lib/content/architecture';
import { flowSpec } from '@/data/architecture';
import { boardImg, boards, boardSrc } from '@/data/architecture/boards';
import { withBasePath } from '@/lib/site';
import { ArchDiagram } from './ArchDiagram';
import { ArchBoard } from './ArchBoard';

/** Server wrapper: an architecture-design board when the project has one (data/architecture/boards.ts), otherwise the
 *  project's hand-written flow or one built from its stack, laid out at build time. */
export function Architecture({ slug, stack, locale }: { slug: string; stack: ProjectStack; locale: Locale }) {
  const m = getMessages(locale);
  const a = m.project.arch;
  const board = boards[slug];
  if (board) {
    return (
      <ArchBoard
        src={withBasePath(boardSrc(slug, locale))}
        img={{ src: withBasePath(boardImg(slug, locale)), w: board.img.w, h: board.img.h }}
        alt={board.alt[locale]}
        t={{ title: a.title, hint: a.boardHint, frame: a.boardFrame }}
      />
    );
  }
  const spec = flowSpec(slug, locale) ?? autoSpec(stack, a.user);
  if (spec.nodes.length < 2) return null;
  const layout = layoutArch(spec);
  const groups = { user: a.user, ...m.project.layers };
  return <ArchDiagram layout={layout} t={{ title: a.title, hint: a.hint, auto: a.auto, expand: a.expand, close: a.close, zoomIn: a.zoomIn, zoomOut: a.zoomOut, groups, roles: a.roles }} />;
}
