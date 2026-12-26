// Architecture-design boards: content/boards/<slug>.<locale>.arch.js → public/boards/<slug>/<locale>/index.html, plus the
// no-JavaScript fallback image public/boards/<slug>/<locale>.webp (the validator's light-theme screenshot).
// Needs the architecture-design skill (~/.claude/skills/architecture-design, or ARCH_SKILL), Python 3, Node and cwebp.
// Run by hand after editing a board: `npm run boards` (all) or `npm run boards -- <slug>`; the built files are committed,
// CI never runs this. The build fails on any validator error (overlaps, edges through tiles, missing icons...).
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';

const skill = process.env.ARCH_SKILL ?? join(homedir(), '.claude/skills/architecture-design');
const build = join(skill, 'scripts/build.py');
if (!existsSync(build)) { console.error(`[boards] architecture-design skill not found at ${skill} (set ARCH_SKILL)`); process.exit(1); }
const only = process.argv.slice(2);

for (const f of readdirSync('content/boards').filter((n) => n.endsWith('.arch.js')).sort()) {
  const [, slug, locale] = f.match(/^([a-z0-9-]+)\.(en|es)\.arch\.js$/) ?? [];
  if (!slug) { console.error(`[boards] bad file name ${f} (want <slug>.<en|es>.arch.js)`); process.exit(1); }
  if (only.length && !only.includes(slug)) continue;
  const tmp = mkdtempSync(join(tmpdir(), 'board-'));
  const html = join(tmp, 'board.html');
  try {
    execFileSync('python3', [build, join('content/boards', f), '-o', html, '--check'], { stdio: 'inherit' });
  } catch {
    console.error(`[boards] ${f}: build or layout check failed (shots kept in ${tmp})`);
    process.exit(1);
  }
  const dir = join('public/boards', slug, locale);
  mkdirSync(dir, { recursive: true });
  copyFileSync(html, join(dir, 'index.html'));
  execFileSync('cwebp', ['-quiet', '-q', '80', join(tmp, 'board-shots/board-light.png'), '-o', join('public/boards', slug, `${locale}.webp`)]);
  rmSync(tmp, { recursive: true, force: true });
  console.log(`[boards] ${slug} (${locale}) → ${dir}/index.html`);
}
