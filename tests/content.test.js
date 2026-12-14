import { describe, it, expect } from 'vitest';
import { projects, SITE } from '../src/content/projects.js';

describe('project content', () => {
  it('has the six projects in recruiter order', () => {
    expect(projects.map((p) => p.slug)).toEqual(['sports', 'synth', 'juise', 'iris', 'ai-lab', 'shiftkom']);
  });
  it('every project has the required fields filled', () => {
    for (const p of projects) {
      for (const k of ['title', 'hook', 'role', 'result', 'object']) expect(p[k], `${p.slug}.${k}`).toBeTruthy();
      expect(p.stack.length, `${p.slug}.stack`).toBeGreaterThan(0);
      expect(p.body.length, `${p.slug}.body`).toBeGreaterThan(0);
    }
  });
  it('only iris and synth have live demos in this prototype', () => {
    expect(projects.filter((p) => p.demo === 'live').map((p) => p.slug)).toEqual(['synth', 'iris']);
  });
  it('site config has contact links', () => {
    expect(SITE.resume).toBe('/resume.pdf');
    expect(SITE.linkedin).toMatch(/linkedin\.com\/in\/e-haddad/);
  });
});
