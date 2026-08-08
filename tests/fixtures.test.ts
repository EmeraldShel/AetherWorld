import { describe, expect, it } from 'vitest';
import {
  buildImageFixture,
  buildResearchFixture,
  buildUniverseFixture,
} from '../shared/fixtures';
import { mockProvider } from '../services/ai/mockProvider';

describe('mock / fixture generation', () => {
  it('builds a representative Concept Forge fixture', async () => {
    const data = await mockProvider.generateUniverseData('Cyberpunk Ottoman Coffeehouse', 'en');
    expect(data.themeName.length).toBeGreaterThan(0);
    expect(data.colors.length).toBeGreaterThan(0);
    expect(data.visualPrompts.posterPrompt).toContain('Cyberpunk');
    expect(data.products.every((p) => !p.price && !p.url)).toBe(true);
    expect(data.news[0].source.toLowerCase()).toContain('chronicle');
  });

  it('builds a representative Reality Anchor fixture', async () => {
    const data = await mockProvider.generateResearch('Tokyo', 'en');
    expect(data.subject).toContain('Tokyo');
    expect(data.mythos.keyTropes.length).toBeGreaterThan(0);
    expect(data.realWorld.upcomingEvents.length).toBeGreaterThan(0);
  });

  it('is deterministic for the same input', () => {
    const a = buildUniverseFixture('Dune', 'en');
    const b = buildUniverseFixture('Dune', 'en');
    expect(a).toEqual(b);
    expect(buildResearchFixture('Batman', 'en')).toEqual(buildResearchFixture('Batman', 'en'));
  });

  it('returns SVG palette swatches for images', async () => {
    const url = await mockProvider.generateUniverseImage('neon alley', '16:9');
    expect(url).toMatch(/^data:image\/svg\+xml/);
    expect(buildImageFixture('neon alley', '16:9')).toMatch(/^data:image\/svg\+xml/);
  });
});
