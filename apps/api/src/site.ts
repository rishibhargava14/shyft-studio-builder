import { randomUUID } from 'node:crypto';
import type { Express } from 'express';
import { z } from 'zod';
import { checkCopy } from './checks/copy';
import { propose, Proposal } from './domain/patch';
import { activeFacts, Fact, usableFacts } from './domain/facts';
import { findConflicts } from './domain/conflicts';
import { plan, SiteSpec } from './pipeline/plan';
import { render } from './pipeline/render';
import { kitRoutes } from './kit';
import { Run, studioRoute } from './studio';
import { Trace, writeSite } from './pipeline/write';
import type { LLMProvider } from './providers/llm';
import type { Business } from './app';

/** Plain-language reasons that stop publishing. */
export function gate(spec: SiteSpec): string[] {
  const reasons: string[] = [];
  if (!spec.sections.some(s => s.type === 'hero')) reasons.push('Your site needs a business name.');
  if (!spec.sections.some(s => s.items.some(f => f.field === 'phone' || f.field === 'address'))) reasons.push('Add a phone number or address so customers can reach you.');
  if (spec.sections.some(s => s.copy && checkCopy({ text: s.copy, factRefs: s.factRefs }, s).length)) reasons.push('Some text does not match your confirmed details.');
  if (Buffer.byteLength(render(spec)) > 500_000) reasons.push('Your site is too large to load quickly.');
  return reasons;
}

export function siteRoutes(app: Express, get: (id: unknown) => Business, llm: LLMProvider, slugs: Map<string, Business>) {
  const patches = new Map<string, { businessId: string; version: number; field: string; value: string }>();
  const runs: Run[] = [];
  studioRoute(app, runs);
  kitRoutes(app, slugs);
  const record = (b: Business, kind: Run['kind'], start: number, spec: SiteSpec, writes: Trace[], reasons: string[], changed: string[]) => {
    runs.push({ at: new Date().toISOString(), kind, slug: b.slug ?? '', version: reasons.length ? null : b.versions.length, ms: Math.round(performance.now() - start),
      writes, reasons, changed, facts: [...new Set(spec.sections.flatMap(s => s.items.map(f => f.field)))], model: llm.constructor.name });
    if (runs.length > 200) runs.shift();
  };
  const versions = (b: Business) => b.versions.map(v => ({ n: v.n, label: v.label })).reverse();
  const state = (b: Business) => ({ url: b.slug ? `/s/${b.slug}` : null, versions: versions(b) });
  const add = (b: Business, spec: SiteSpec, label: string) =>
    b.versions.push({ n: b.versions.length + 1, label, spec, facts: activeFacts(b.facts) });
  const ready = (b: Business) => !findConflicts(b.facts).length && usableFacts(b.facts).some(f => f.field === 'name');

  app.get('/api/business/:id/stream', async (req, res) => {
    const b = get(req.params.id);
    res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache' });
    const send = (data: unknown) => res.write(`data: ${JSON.stringify(data)}\n\n`);
    try {
      if (!ready(b)) throw new Error('not ready');
      const spec = plan(b.archetype, b.facts);
      for (const s of spec.sections) {
        const done = (await writeSite({ ...spec, sections: [s] }, llm)).spec.sections[0]!;
        send({ section: done });
      }
      send({ done: true });
    } catch { send({ error: 'Please confirm your business name and details first.' }); }
    res.end();
  });

  app.get('/api/business/:id/site', (req, res) => { res.json(state(get(req.params.id))); });

  app.post('/api/business/:id/publish', async (req, res) => {
    const b = get(req.params.id);
    z.object({ approved: z.literal(true) }).parse(req.body);
    if (!ready(b)) { res.status(422).json({ error: 'Please confirm your business name and details first.' }); return; }
    const start = performance.now();
    const { spec, trace } = await writeSite(plan(b.archetype, b.facts), llm);
    const reasons = gate(spec);
    if (reasons.length) { record(b, 'publish', start, spec, trace, reasons, []); res.status(422).json({ error: reasons.join(' ') }); return; }
    b.slug ??= `${spec.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 30)}-${randomUUID().slice(0, 4)}`;
    slugs.set(b.slug, b);
    add(b, spec, 'Published');
    record(b, 'publish', start, spec, trace, [], spec.sections.map(s => s.id));
    res.json(state(b));
  });

  app.post('/api/update', (req, res) => {
    const body = z.object({ businessId: z.string(), message: z.string().trim().min(1).max(160) }).parse(req.body);
    const b = get(body.businessId);
    if (!b.versions.length) { res.status(409).json({ error: 'Publish your site first.' }); return; }
    const x: Proposal = propose(body.message, b.facts);
    if ('question' in x) { res.json(x); return; }
    const patchId = randomUUID();
    patches.set(patchId, { businessId: b.id, version: b.versions.length, field: x.field, value: x.new });
    res.json({ patchId, preview: `We will change ${x.old ? `“${x.old}” to ` : 'your banner to '}“${x.new}”. OK?` });
  });

  app.post('/api/update/:patchId/apply', async (req, res) => {
    const patch = patches.get(req.params.patchId);
    const b = patch && get(patch.businessId);
    if (!patch || !b || patch.version !== b.versions.length) { res.status(409).json({ error: 'That change is out of date. Please send it again.' }); return; }
    patches.delete(req.params.patchId);
    const before = b.facts, start = performance.now(), writes: Trace[] = [];
    const old = activeFacts(before).filter(f => f.field === patch.field).map(f => f.id);
    const fact: Fact = { id: randomUUID(), businessId: b.id, field: patch.field, value: patch.value, confirmed: true, confidence: 1, source: { type: 'answer' }, supersedes: old, createdAt: new Date().toISOString() };
    b.facts = [...before, fact];
    const last = b.versions.at(-1)!.spec;
    const next = plan(b.archetype, b.facts);
    const changed: string[] = [];
    const sections = [];
    for (const s of next.sections) {
      const prev = last.sections.find(p => p.id === s.id);
      if (prev && !s.items.some(f => f.field === patch.field)) { sections.push(prev); continue; }
      changed.push(s.id);
      const out = await writeSite({ ...next, sections: [s] }, llm);
      writes.push(...out.trace);
      sections.push(out.spec.sections[0]!);
    }
    const spec = { ...next, sections };
    const reasons = gate(spec);
    if (reasons.length) { record(b, 'update', start, spec, writes, reasons, changed); b.facts = before; res.status(422).json({ error: reasons.join(' ') }); return; }
    add(b, spec, `${patch.field}: ${patch.value}`);
    record(b, 'update', start, spec, writes, [], changed);
    res.json({ ...state(b), changed });
  });

  app.post('/api/business/:id/rollback/:n', (req, res) => {
    const b = get(req.params.id);
    const v = b.versions.find(v => v.n === Number(req.params.n));
    if (!v) { res.status(404).json({ error: 'That version was not found.' }); return; }
    const gone = activeFacts(b.facts).map(f => f.id);
    b.facts.push(...v.facts.map(f => ({ ...f, id: randomUUID(), supersedes: gone })));
    add(b, v.spec, `Went back to version ${v.n}`);
    res.json(state(b));
  });

  app.get('/s/:slug', (req, res) => {
    const b = slugs.get(req.params.slug);
    if (!b) { res.status(404).send('Site not found'); return; }
    res.type('html').send(render(b.versions.at(-1)!.spec));
  });
}
