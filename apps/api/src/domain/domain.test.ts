import { describe, expect, it } from 'vitest';
import { Fact, usableFacts } from './facts';
import { findConflicts, resolveConflict } from './conflicts';
import { nextField, readiness } from './selector';
import { patchRefs } from './graph';

const fact = (id: string, field: string, value: string, confirmed = false): Fact => Fact.parse({
  id, businessId: 'b', field, value, confirmed, confidence: 0.9,
  source: { type: 'seed' }, createdAt: new Date(0).toISOString(),
});

describe('domain', () => {
  it('rejects empty values', () => expect(() => fact('1', 'phone', '  ')).toThrow());
  it('asks about disagreeing sources and keeps history', () => {
    const facts = [fact('1', 'opens', '10'), fact('2', 'opens', '9')];
    const [c] = findConflicts(facts);
    const all = [...facts, resolveConflict(c!, '2', '3')];
    expect(findConflicts(all)).toEqual([]);
    expect(usableFacts(all).map(f => f.value)).toEqual(['9']);
    expect(all).toHaveLength(3);
  });
  it('ignores formatting differences', () =>
    expect(findConflicts([fact('1', 'price', '₹1,200'), fact('2', 'price', '1200')])).toEqual([]));
  it('selects the heaviest open field and honours skip', () => {
    const facts = [fact('1', 'name', 'A', true)];
    expect(nextField('cafe', facts)).toBe('phone');
    expect(nextField('cafe', facts, ['phone'])).toBe('address');
    expect(readiness('cafe', facts)).toBeCloseTo(10 / 45);
  });
  it('touches exactly the sections that use the patched fact', () => {
    const s = [{ id: 'hero', factRefs: ['n'] }, { id: 'hours', factRefs: ['h'] }, { id: 'footer', factRefs: ['h', 'n'] }];
    const r = patchRefs(s, 'h', 'h2');
    expect(r.affected).toEqual(['hours', 'footer']);
    expect(r.sections[0]).toBe(s[0]);
  });
});
