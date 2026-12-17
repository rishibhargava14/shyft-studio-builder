import { mkdirSync, writeFileSync } from 'node:fs';
import { checkCopy } from '../checks/copy';
import type { Fact } from '../domain/facts';
import { plan } from '../pipeline/plan';
import { render } from '../pipeline/render';
import { writeSite } from '../pipeline/write';
import type { LLMProvider } from '../providers/llm';
import { MockProvider } from '../providers/mock';
import { SEEDS } from '../seed/fixtures';

/** A writer that invents a price, either once or every time, to exercise repair and fallback. */
const faulty = (always: boolean): LLMProvider => {
  const good = new MockProvider();
  return {
    extract: i => good.extract(i),
    writeSection: async (s, errors) => always || !errors.length ? { text: 'Best deals from ₹1!', factRefs: s.factRefs } : good.writeSection(s),
  };
};
const writers = { mock: new MockProvider(), 'invents once': faulty(false), 'always invents': faulty(true) };

const rows: string[] = [];
let failed = false;
for (const [writer, llm] of Object.entries(writers)) {
  for (const [key, seed] of Object.entries(SEEDS)) {
    const start = performance.now();
    const found = [...seed.maps, ...seed.photo];
    // Stands in for the owner: confirms the first value seen for each field.
    const facts: Fact[] = found.filter((x, i) => found.findIndex(y => y.field === x.field) === i)
      .map(x => ({ ...x, id: x.field, businessId: key, confirmed: true, source: { type: 'seed' }, createdAt: new Date().toISOString() }));
    const { spec, trace } = await writeSite(plan(seed.archetype, facts), llm);
    const bytes = Buffer.byteLength(render(spec));
    const texts = spec.sections.filter(s => s.copy);
    const bad = texts.filter(s => checkCopy({ text: s.copy!, factRefs: s.factRefs }, s).length).length;
    failed ||= bad > 0 || bytes > 500_000;
    const count = (o: string) => trace.filter(t => t.outcome === o).length;
    rows.push(`| ${writer} | ${key} | ${trace.length} | ${count('first-pass')} | ${count('repaired')} | ${count('fallback')} | ${bad}/${texts.length} | ${(performance.now() - start).toFixed(1)} |`);
  }
}
const report = `# Evaluation results

| Writer | Business | Sections | First pass | Repaired | Fallback | Ungrounded | ms |
|---|---|---|---|---|---|---|---|
${rows.join('\n')}

Cost per site: 0 (no real model was called).

**Read this with care.** The mock writer is rule-based, so its pass rate says nothing about a real model. The two faulty writers only show that repair and fallback work for an invented number and a banned word. The checker compares numbers and a word list; it cannot catch every invented claim written in plain words.
`;
mkdirSync('../../docs', { recursive: true });
writeFileSync('../../docs/EVAL_RESULTS.md', report);
console.log(report);
if (failed) process.exit(1);
