import { Fact, usableFacts } from '../domain/facts';
import type { Archetype } from '../domain/selector';
import { TOKENS, Tokens } from './tokens';

export type SectionType = 'hero' | 'offerings' | 'gallery' | 'proof' | 'hours-map' | 'team' | 'faq' | 'booking-cta' | 'contact';
export interface Section { id: string; type: SectionType; variant: string; factRefs: string[]; items: Fact[]; copy?: string }
export interface SiteSpec { archetype: Archetype; tokens: Tokens; name: string; sections: Section[] }

type Step = [SectionType, string];
const stub: Step[] = [['hero', 'centered'], ['hours-map', 'default'], ['contact', 'default']];
export const PLAYBOOKS: Record<Archetype, { tokens: keyof typeof TOKENS; steps: Step[] }> = {
  cafe: { tokens: 'warm', steps: [['hero', 'band'], ['offerings', 'grid'], ['gallery', 'grid'], ['proof', 'quotes'], ['hours-map', 'default'], ['contact', 'default']] },
  salon: { tokens: 'premium', steps: [['hero', 'split'], ['offerings', 'list'], ['gallery', 'grid'], ['proof', 'quotes'], ['booking-cta', 'default'], ['hours-map', 'default']] },
  coaching: { tokens: 'clean', steps: [['hero', 'centered'], ['offerings', 'tabs'], ['proof', 'quotes'], ['team', 'default'], ['faq', 'default'], ['contact', 'default']] },
  clinic: { tokens: 'clean', steps: stub },
  kirana: { tokens: 'playful', steps: stub },
};

const WANTS: Record<SectionType, string[]> = {
  hero: ['name', 'address', 'speciality', 'notice'], offerings: ['price.', 'item.'], gallery: ['photo.'], proof: ['review.'],
  'hours-map': ['hours', 'address'], team: ['faculty'], faq: ['faq.'], 'booking-cta': ['phone'], contact: ['phone'],
};

/** Sections with no confirmed facts are left out, never filled in. */
export function plan(archetype: Archetype, facts: Fact[]): SiteSpec {
  const usable = usableFacts(facts);
  const name = usable.find(f => f.field === 'name');
  if (!name) throw new Error('Please confirm your business name first.');
  const book = PLAYBOOKS[archetype];
  const sections = book.steps.flatMap(([type, variant]) => {
    const items = usable.filter(f => WANTS[type].some(w => w.endsWith('.') ? f.field.startsWith(w) : f.field === w));
    return items.length ? [{ id: type, type, variant, items, factRefs: items.map(f => f.id) }] : [];
  });
  return { archetype, tokens: TOKENS[book.tokens], name: name.value, sections };
}
