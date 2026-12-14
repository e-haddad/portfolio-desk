import { describe, it, expect } from 'vitest';
import { parseHash } from '../src/router.js';

const slugs = ['sports', 'synth', 'juise', 'iris', 'ai-lab', 'shiftkom'];
describe('parseHash', () => {
  it('reads a slug from the hash', () => {
    expect(parseHash('#iris', slugs)).toBe('iris');
    expect(parseHash('#/iris', slugs)).toBe('iris');
    expect(parseHash('#ai-lab', slugs)).toBe('ai-lab');
  });
  it('returns null for unknown or empty hashes', () => {
    expect(parseHash('#nope', slugs)).toBeNull();
    expect(parseHash('', slugs)).toBeNull();
    expect(parseHash('#', slugs)).toBeNull();
    expect(parseHash(undefined, slugs)).toBeNull();
  });
});
