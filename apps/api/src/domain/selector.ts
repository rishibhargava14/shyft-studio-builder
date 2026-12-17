import { activeFacts, Fact } from './facts';

export type Archetype = 'cafe' | 'salon' | 'coaching' | 'clinic' | 'kirana';
const base = { name: 10, phone: 9, address: 8, hours: 7 };
export const REQUIRED: Record<Archetype, Record<string, number>> = {
  cafe: { ...base, menu: 8, speciality: 3 },
  salon: { ...base, services: 8, booking: 4 },
  coaching: { ...base, courses: 9, faculty: 4 },
  clinic: base,
  kirana: base,
};

const confirmedFields = (facts: Fact[]) => new Set(activeFacts(facts).filter(f => f.confirmed).map(f => f.field));

/** Deterministic: the heaviest missing or unconfirmed field is asked next. */
export function nextField(type: Archetype, facts: Fact[], skipped: string[] = []): string | null {
  const done = confirmedFields(facts);
  const open = Object.entries(REQUIRED[type]).filter(([k]) => !done.has(k) && !skipped.includes(k));
  return open.sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}

export function readiness(type: Archetype, facts: Fact[]): number {
  const done = confirmedFields(facts);
  const all = Object.entries(REQUIRED[type]);
  const sum = (list: [string, number][]) => list.reduce((n, [, w]) => n + w, 0);
  return sum(all.filter(([k]) => done.has(k))) / sum(all);
}
