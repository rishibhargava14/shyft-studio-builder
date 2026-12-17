import { mkdirSync, writeFileSync } from 'node:fs';
import type { Fact } from './domain/facts';
import { plan } from './pipeline/plan';
import { render } from './pipeline/render';
import { writeSite } from './pipeline/write';
import { MockProvider } from './providers/mock';
import { SEEDS } from './seed/fixtures';

// Sample pages only: auto-confirms fixture data, taking the first value where sources differ.
mkdirSync('out', { recursive: true });
for (const [key, seed] of Object.entries(SEEDS)) {
  const found = [...seed.maps, ...seed.photo];
  const facts: Fact[] = found.filter((x, i) => found.findIndex(y => y.field === x.field) === i)
    .map(x => ({ ...x, id: x.field, businessId: key, confirmed: true, source: { type: 'seed' }, createdAt: new Date().toISOString() }));
  writeFileSync(`out/${key}.html`, render((await writeSite(plan(seed.archetype, facts), new MockProvider())).spec));
}
console.log('Sample pages are in apps/api/out');
