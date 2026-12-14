import { describe, it, expect } from 'vitest';
import { relativize } from '../scripts/make-artifact.mjs';

describe('artifact copy (relative links)', () => {
  it('makes root links relative to the page depth and spells out index.html', () => {
    const html = '<a href="/">d</a><a href="/#iris">i</a><a href="/projects/iris/">c</a><link rel="stylesheet" href="/css/site.css">';
    expect(relativize('index.html', html)).toBe('<a href="index.html">d</a><a href="index.html#iris">i</a><a href="projects/iris/index.html">c</a><link rel="stylesheet" href="css/site.css">');
    expect(relativize('projects/iris/index.html', html)).toContain('href="../../index.html#iris"');
    expect(relativize('projects/iris/index.html', html)).toContain('href="../../css/site.css"');
  });
  it('leaves external, protocol-relative and mailto links alone, and drops canonical and download', () => {
    const html = '<link rel="canonical" href="/projects/">\n<a href="https://x.dev/">x</a><a href="//cdn.x/a.js">c</a><a href="mailto:a@b.c">m</a><a href="/resume.pdf" download>r</a>';
    expect(relativize('projects/index.html', html)).toBe('<a href="https://x.dev/">x</a><a href="//cdn.x/a.js">c</a><a href="mailto:a@b.c">m</a><a href="../resume.pdf">r</a>');
  });
  it('fixes font URLs in the stylesheet and asset paths in the bundle', () => {
    expect(relativize('css/site.css', "src: url('/fonts/inter.woff2')")).toBe("src: url('../fonts/inter.woff2')");
    const js = 'resume:`/resume.pdf`,src:`/media/shiftkom-worker.mp4`,h=`<a href="/projects/${e(t.slug)}/">x</a><a href="${r}" download>R</a>`';
    expect(relativize('assets/index.js', js)).toBe('resume:`resume.pdf`,src:`media/shiftkom-worker.mp4`,h=`<a href="projects/${e(t.slug)}/index.html">x</a><a href="${r}">R</a>`');
  });
  it('adds the search description to the desk page only and drops viewport-fit', () => {
    const html = '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<title>T</title>';
    const out = relativize('index.html', html);
    expect(out).not.toContain('viewport-fit');
    expect(out).toContain('<meta name="claude:search"');
    expect(relativize('projects/index.html', html)).not.toContain('claude:search');
  });
});
