import type { Section } from '../pipeline/plan';
import { fallback } from '../pipeline/write';
import { SEEDS } from '../seed/fixtures';
import type { Intake, LLMProvider } from './llm';

const seed = (key: string) => Object.hasOwn(SEEDS, key) ? SEEDS[key] : undefined;

/** Deterministic and offline: fixtures for links and photos, simple patterns for speech. */
export class MockProvider implements LLMProvider {
  async writeSection(section: Section, _errors: string[] = []) {
    return fallback(section);
  }

  async extract(input: Intake) {
    if (input.kind === 'maps') return seed(input.url.replace('https://maps.example/', ''))?.maps ?? [];
    if (input.kind === 'photo') return seed(input.sample)?.photo ?? [];
    const found = [];
    const phone = input.text.match(/\b[6-9]\d{9}\b/);
    if (phone) found.push({ field: 'phone', value: phone[0], confidence: 0.9 });
    const hours = input.text.match(/\b\d{1,2}\s*(am|pm)\s*(to|-)\s*\d{1,2}\s*(am|pm)\b/i);
    if (hours) found.push({ field: 'hours', value: hours[0], confidence: 0.7 });
    const name = input.text.match(/(?:called|name is)\s+([^,.]{2,40})/i);
    if (name?.[1]) found.push({ field: 'name', value: name[1].trim(), confidence: 0.7 });
    return found;
  }
}
