import { describe, expect, it } from 'vitest';
import { parseJsonSafe, extractJson } from '../server/parseJson';
import { normalizeUniverseData, normalizeResearchData } from '../server/normalize';

describe('malformed structured model output', () => {
  it('extracts JSON from fenced markdown', () => {
    const raw = '```json\n{"themeName":"X"}\n```';
    expect(extractJson(raw)).toContain('themeName');
    expect(parseJsonSafe<{ themeName: string }>(raw).themeName).toBe('X');
  });

  it('throws on unrecoverable garbage', () => {
    expect(() => parseJsonSafe('not json at all')).toThrow();
  });

  it('normalizes incomplete universe payloads without crashing', () => {
    const data = normalizeUniverseData({ themeName: 'Only Name' }, 'fallback theme');
    expect(data.themeName).toBe('Only Name');
    expect(data.colors.length).toBeGreaterThan(0);
    expect(Array.isArray(data.news)).toBe(true);
    expect(Array.isArray(data.products)).toBe(true);
  });

  it('normalizes incomplete research payloads without crashing', () => {
    const data = normalizeResearchData({}, 'Query');
    expect(data.subject).toBe('Query');
    expect(data.fontArchetype).toMatch(/Ancient|Modern/);
  });
});
