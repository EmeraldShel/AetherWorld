import { describe, expect, it } from 'vitest';
import { parseTheme, parseQuery, parseLang } from '../server/parseRequest';

describe('API request normalization', () => {
  it('accepts theme or input for generate-universe', () => {
    expect(parseTheme({ theme: '  Dune  ' })).toEqual({ value: 'Dune', source: 'theme' });
    expect(parseTheme({ input: 'Cyberpunk' }).source).toBe('input');
    expect(parseTheme({}).value).toBe('');
  });

  it('accepts query or input for research', () => {
    expect(parseQuery({ query: 'Tokyo' }).source).toBe('query');
    expect(parseQuery({ input: 'Batman' }).source).toBe('input');
  });

  it('accepts lang or language', () => {
    expect(parseLang({ lang: 'tr' })).toBe('tr');
    expect(parseLang({ language: 'ja' })).toBe('ja');
    expect(parseLang({})).toBe('en');
  });
});
