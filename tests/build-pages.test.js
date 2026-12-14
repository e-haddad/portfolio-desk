import { describe, it, expect } from 'vitest';
import { projects } from '../src/content/projects.js';
import { renderCaseStudy, renderProjectsIndex } from '../scripts/render-pages.js';

describe('static pages', () => {
  it('case study links back to its desk object and to the always-visible actions', () => {
    const p = projects.find((x) => x.slug === 'iris');
    const html = renderCaseStudy(p);
    expect(html).toContain(p.title);
    expect(html).toContain('href="/#iris"');
    expect(html).toContain('Experience it on the desk');
    expect(html).toContain('href="/projects/"');
    expect(html).toContain('href="/resume.pdf"');
    expect(html).toContain('mailto:');
  });
  it('index lists every project with its own URL', () => {
    const html = renderProjectsIndex(projects);
    for (const p of projects) expect(html).toContain(`href="/projects/${p.slug}/"`);
  });
  it('escapes HTML in content', () => {
    const html = renderCaseStudy({ ...projects[0], title: '<b>x</b>' });
    expect(html).not.toContain('<b>x</b>');
  });
});
