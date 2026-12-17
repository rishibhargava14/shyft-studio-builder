import { describe, expect, it } from 'vitest';
import type { Section } from '../pipeline/plan';
import { writeSite } from '../pipeline/write';
import { MockProvider } from '../providers/mock';
import { TOKENS } from '../pipeline/tokens';
import { checkCopy } from './copy';

const s: Section = {
  id: 'hero', type: 'hero', variant: 'band', factRefs: ['h'],
  items: [{ id: 'h', businessId: 'b', field: 'hours', value: '9 am - 8 pm', confirmed: true, confidence: 1, source: { type: 'seed' }, createdAt: new Date(0).toISOString() }],
};
const draft = (text: string, factRefs = ['h']) => ({ text, factRefs });

describe('checker', () => {
  it('accepts grounded text', () => expect(checkCopy(draft('Open 9 am to 8 pm.'), s)).toEqual([]));
  it('rejects wrong times, claims and missing sources', () => {
    for (const d of [draft('Open till 9 pm.'), draft('The best in town.'), draft('Open daily.', []), draft('Open daily.', ['x'])]) {
      expect(checkCopy(d, s).length).toBeGreaterThan(0);
    }
  });
  it('falls back after three bad attempts', async () => {
    const llm = Object.assign(new MockProvider(), { writeSection: async () => draft('Only ₹5!') });
    const r = await writeSite({ archetype: 'cafe', tokens: TOKENS.warm, name: 'A', sections: [s] }, llm);
    expect(r.trace[0]).toMatchObject({ attempts: 3, outcome: 'fallback' });
    expect(r.spec.sections[0]!.copy).toBe('');
  });
});
