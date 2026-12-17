import { describe, expect, it } from 'vitest';
import type { Fact } from '../domain/facts';
import { plan } from './plan';
import { render } from './render';
import { contrast, TOKENS } from './tokens';

const fact = (field: string, value: string, confirmed = true): Fact =>
  ({ id: field, businessId: 'b', field, value, confirmed, confidence: 1, source: { type: 'seed' }, createdAt: new Date(0).toISOString() });
const facts = [fact('name', '<Tea>'), fact('phone', '9800000001'), fact('price.chai', '₹15'), fact('hours', '9 am - 9 pm', false)];

describe('renderer', () => {
  it('escapes text and leaves out unconfirmed facts', () => {
    const html = render(plan('cafe', facts));
    expect(html).toContain('₹15');
    expect(html).not.toContain('<Tea>');
    expect(html).not.toContain('9 am');
  });
  it('gives each type its own structure', () => {
    const shape = (a: 'cafe' | 'salon' | 'coaching') => plan(a, facts).sections.map(s => s.type + ':' + s.variant).join();
    expect(new Set([shape('cafe'), shape('salon'), shape('coaching')]).size).toBe(3);
  });
  it('keeps every colour pair readable (WCAG AA)', () => {
    for (const t of Object.values(TOKENS)) {
      for (const [a, b] of [[t.ink, t.bg], [t.accent, t.bg], [t.onAccent, t.accent]]) expect(contrast(a!, b!)).toBeGreaterThanOrEqual(4.5);
    }
  });
});
