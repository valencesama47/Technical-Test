import { describe, expect, it } from 'vitest';
import { withBase } from './url';

describe('withBase', () => {
  it('joins a base without trailing slash', () => {
    expect(withBase('og.jpg', '/Technical-Test')).toBe('/Technical-Test/og.jpg');
  });

  it('joins a base with trailing slash', () => {
    expect(withBase('og.jpg', '/Technical-Test/')).toBe('/Technical-Test/og.jpg');
  });

  it('strips leading slashes from the path', () => {
    expect(withBase('/favicon.svg', '/Technical-Test/')).toBe('/Technical-Test/favicon.svg');
  });

  it('works with a root base', () => {
    expect(withBase('/og.jpg', '/')).toBe('/og.jpg');
  });

  it('returns the base itself for an empty path', () => {
    expect(withBase('', '/Technical-Test')).toBe('/Technical-Test/');
  });

  it('defaults to the Vite base url', () => {
    expect(withBase('og.jpg')).toBe(`${import.meta.env.BASE_URL.replace(/\/$/, '')}/og.jpg`);
  });
});
