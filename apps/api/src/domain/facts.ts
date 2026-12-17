import { z } from 'zod';

export const Fact = z.object({
  id: z.string().min(1),
  businessId: z.string().min(1),
  field: z.string().min(1),
  value: z.string().trim().min(1),
  source: z.object({ type: z.enum(['maps', 'photo', 'voice', 'answer', 'seed', 'generated']), ref: z.string().optional() }),
  confidence: z.number().min(0).max(1),
  confirmed: z.boolean(),
  supersedes: z.array(z.string()).optional(),
  createdAt: z.string().datetime(),
});
export type Fact = z.infer<typeof Fact>;

/** Facts are append-only: a fact is active until a later one supersedes it. */
export function activeFacts(facts: Fact[]): Fact[] {
  const gone = new Set(facts.flatMap(f => f.supersedes ?? []));
  return facts.filter(f => !gone.has(f.id));
}
/** The only facts that site generation may read. */
export const usableFacts = (facts: Fact[]) => activeFacts(facts).filter(f => f.confirmed && f.source.type !== 'generated');
export const needsCheck = (f: Fact) => !f.confirmed && f.confidence < 0.8;
