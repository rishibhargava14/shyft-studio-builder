import type { Section } from '../pipeline/plan';

export interface Draft { text: string; factRefs: string[] }
export const BANNED = ['elevate', 'unleash', 'seamless', 'world-class', 'best', 'no. 1', 'number one', 'finest', 'guaranteed', 'cure', 'award'];

// Numbers keep their am/pm, so "9 pm" cannot pass on the strength of "9 am".
const numbers = (s: string) => (s.match(/\d[\d,]*(\.\d+)?(\s*[ap]m\b)?/gi) ?? []).map(n => n.toLowerCase().replace(/[,\s]/g, ''));

/** Deterministic grounding and claims checks. An empty list means the text may be published. */
export function checkCopy(d: Draft, s: Section): string[] {
  if (!d.text) return [];
  const errors: string[] = [];
  const refs = s.items.filter(f => d.factRefs.includes(f.id));
  if (!d.factRefs.length || refs.length !== new Set(d.factRefs).size) errors.push('Cite only facts that belong to this section.');
  const known = new Set(refs.flatMap(f => numbers(f.value)));
  for (const n of numbers(d.text)) if (!known.has(n)) errors.push(`"${n}" is not in a confirmed detail.`);
  for (const w of BANNED) if (new RegExp(`\\b${w.replace('.', '\\.')}\\b`, 'i').test(d.text)) errors.push(`Remove the claim "${w}".`);
  if (d.text.length > 160) errors.push('Keep it under 160 characters.');
  return errors;
}
