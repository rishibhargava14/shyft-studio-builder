import { z } from 'zod';
import { checkCopy, Draft } from '../checks/copy';
import type { LLMProvider } from '../providers/llm';
import type { Section, SiteSpec } from './plan';

const Output = z.object({ text: z.string(), factRefs: z.array(z.string()) });
export interface Trace { section: string; attempts: number; outcome: 'first-pass' | 'repaired' | 'fallback'; errors: string[] }

/** Built only from fact values. Sections that already list their facts need no extra text. */
export function fallback(s: Section): Draft {
  const address = s.items.find(f => f.field === 'address');
  const d = s.type === 'hero' && address ? { text: `Find us at ${address.value}.`, factRefs: [address.id] } : { text: '', factRefs: [] };
  return checkCopy(d, s).length ? { text: '', factRefs: [] } : d;
}

export async function writeSite(spec: SiteSpec, llm: LLMProvider) {
  const trace: Trace[] = [];
  const sections: Section[] = [];
  for (const s of spec.sections) {
    let errors: string[] = [];
    const seen: string[] = [];
    let draft: Draft | undefined;
    let attempts = 0;
    while (!draft && attempts < 3) {
      attempts++;
      try {
        const out = Output.parse(await llm.writeSection(s, errors));
        errors = checkCopy(out, s);
        if (!errors.length) draft = out;
      } catch {
        errors = ['The writer did not return usable text.'];
      }
      seen.push(...errors);
    }
    trace.push({ section: s.id, attempts, errors: seen, outcome: !draft ? 'fallback' : attempts > 1 ? 'repaired' : 'first-pass' });
    sections.push({ ...s, copy: (draft ?? fallback(s)).text });
  }
  return { spec: { ...spec, sections }, trace };
}
