// Writes the static Projects pages into public/ (Vite copies public/ as-is into dist/),
// and copies the self-hosted font files next to them.
import { mkdirSync, writeFileSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { projects } from '../src/content/projects.js';
import { renderProjectsIndex, renderCaseStudy } from './render-pages.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pub = join(root, 'public');

const write = (rel, html) => {
  const file = join(pub, rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
};

write('projects/index.html', renderProjectsIndex(projects));
for (const p of projects) write(`projects/${p.slug}/index.html`, renderCaseStudy(p));

const fonts = {
  'instrument-serif.woff2': '@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2',
  'instrument-serif-italic.woff2': '@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2',
  'inter.woff2': '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',
  'jetbrains-mono.woff2': '@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2',
};
mkdirSync(join(pub, 'fonts'), { recursive: true });
for (const [name, src] of Object.entries(fonts)) copyFileSync(join(root, 'node_modules', src), join(pub, 'fonts', name));

console.log(`pages: wrote ${projects.length + 1} pages, ${Object.keys(fonts).length} fonts`);
