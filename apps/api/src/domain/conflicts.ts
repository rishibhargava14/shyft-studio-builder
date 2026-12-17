import { activeFacts, Fact } from './facts';

const normalise = (v: string) => v.toLowerCase().replace(/[₹,\s.]|rs/g, '');
export interface Conflict { field: string; options: Fact[] }

export function findConflicts(facts: Fact[]): Conflict[] {
  const byField = new Map<string, Fact[]>();
  for (const f of activeFacts(facts)) byField.set(f.field, [...(byField.get(f.field) ?? []), f]);
  return [...byField]
    .filter(([, list]) => new Set(list.map(f => normalise(f.value))).size > 1)
    .map(([field, options]) => ({ field, options }));
}

/** The owner picks one; the answer is a new fact and the old ones stay in history. */
export function resolveConflict(c: Conflict, chosenId: string, newId: string, now = new Date()): Fact {
  const chosen = c.options.find(f => f.id === chosenId);
  if (!chosen) throw new Error('That choice is not part of this question');
  return { ...chosen, id: newId, confirmed: true, confidence: 1, supersedes: c.options.map(f => f.id), createdAt: now.toISOString() };
}
