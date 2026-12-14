// Makes a copy of dist/ that runs as a claude.ai artifact (or from any subfolder).
// Artifact pages load only their own files by relative path, and directory URLs don't resolve,
// so every root-absolute link ("/css/site.css", "/projects/iris/", "/#synth") is made relative
// to its page and spelled out as index.html. The source and dist/ stay untouched, so the real
// domain keeps its clean URLs.
//
//   npm run artifact            → builds, then writes dist-artifact/
//   node scripts/make-artifact.mjs <src> <out>
import { cpSync, rmSync, readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SEARCH_DESCRIPTION =
  'A personal engineering portfolio shown as a photoreal 3D desk at night, seen from the chair. ' +
  'Hover or tap objects on the desk to fly in and open each project with a live demo, such as a gesture ' +
  'that switches off the desk lamp or an FPGA synthesizer with switches and waveform scopes. Also has a plain projects list.';

/**
 * Rewrite one file's text for the artifact copy.
 * @param {string} rel  path of the file inside the build, with forward slashes (e.g. "projects/iris/index.html")
 * @param {string} text the file's contents
 * @returns {string}
 */
export function relativize(rel, text) {
  const depth = rel.split('/').length - 1;
  const pre = '../'.repeat(depth);
  let s = text;

  if (rel.endsWith('.html')) {
    s = s.replace(/<link rel="canonical"[^>]*>\n?/, '');
    s = s.replace(/(href|src|content)="\/([^"]*)"/g, (m, attr, p) => {
      if (p.startsWith('/')) return m; // protocol-relative URL
      let [path, hash] = p.split('#');
      if (path === '' || path.endsWith('/')) path += 'index.html';
      return `${attr}="${pre}${path}${hash !== undefined ? `#${hash}` : ''}"`;
    });
    s = s.replace(/ download>/g, '>'); // the artifact frame blocks downloads; open the file instead
    if (rel === 'index.html') {
      s = s.replace(', viewport-fit=cover', '');
      s = s.replace(/(<title>[^<]*<\/title>)/, `$1\n<meta name="claude:search" content="${SEARCH_DESCRIPTION}">`);
    }
  } else if (rel.endsWith('.css')) {
    s = s.replace(/url\('\/fonts\//g, `url('${pre}fonts/`);
  } else if (rel.endsWith('.js')) {
    // URLs in the bundle resolve against the desk page at the root, so they need no "../".
    s = s.replace(/(["`])\/resume\.pdf\1/g, '$1resume.pdf$1');
    s = s.replace(/\/media\/shiftkom/g, 'media/shiftkom');
    s = s.replace(/href="\/projects\/\$\{([^}]*)\}\/"/g, 'href="projects/${$1}/index.html"');
    s = s.replace(/\s+download>/g, '>');
  }
  return s;
}

const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));

export function makeArtifact(src, out) {
  rmSync(out, { recursive: true, force: true });
  cpSync(src, out, { recursive: true });
  for (const f of walk(out)) {
    if (!/\.(html|css|js)$/.test(f)) continue;
    const rel = relative(out, f).split(sep).join('/');
    const before = readFileSync(f, 'utf8');
    const after = relativize(rel, before);
    if (after !== before) writeFileSync(f, after);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [src = 'dist', out = 'dist-artifact'] = process.argv.slice(2);
  makeArtifact(src, out);
  console.log(`artifact copy written to ${out}/`);
}
