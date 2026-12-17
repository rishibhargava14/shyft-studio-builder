import { randomUUID } from 'node:crypto';
import express, { ErrorRequestHandler, Request, Response } from 'express';
import { z } from 'zod';
import { activeFacts, Fact, needsCheck } from './domain/facts';
import { findConflicts, resolveConflict } from './domain/conflicts';
import { Archetype, nextField, readiness, REQUIRED } from './domain/selector';
import { plan, SiteSpec } from './pipeline/plan';
import { siteRoutes } from './site';
import { render } from './pipeline/render';
import { writeSite } from './pipeline/write';
import type { Intake, LLMProvider } from './providers/llm';

export interface Version { n: number; label: string; spec: SiteSpec; facts: Fact[] }
export interface Business { id: string; archetype: Archetype; facts: Fact[]; skipped: string[]; versions: Version[]; slug?: string }

const QUESTIONS: Record<string, string> = {
  name: 'What is your business called?', phone: 'Which number should customers call?',
  address: 'Where are you located?', hours: 'When are you open?', menu: 'What is on your menu?',
  speciality: 'What are you known for?', services: 'Which services do you offer?',
  booking: 'How do customers book?', courses: 'Which courses do you teach?', faculty: 'Who teaches?',
};
const Id = z.object({ businessId: z.string() });
const IntakeBody = {
  maps: Id.extend({ url: z.string().url() }),
  photo: Id.extend({ sample: z.string().min(1) }),
  voice: Id.extend({ text: z.string().trim().min(1).max(1000) }),
};
const SOURCE = { maps: 'maps', photo: 'photo', voice: 'voice' } as const;

class NotFound extends Error {}

/** Storage is in memory for this stage; restarting clears it. */
export function createApp(llm: LLMProvider) {
  const db = new Map<string, Business>();
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  const get = (id: unknown) => {
    const b = db.get(String(id));
    if (!b) throw new NotFound('We could not find your session. Please start again.');
    return b;
  };
  const make = (b: Business, field: string, value: string, type: Fact['source']['type'], confidence: number, confirmed: boolean, supersedes?: string[]) =>
    Fact.parse({ id: randomUUID(), businessId: b.id, field, value, source: { type }, confidence, confirmed, supersedes, createdAt: new Date().toISOString() });
  const view = (b: Business) => ({
    facts: activeFacts(b.facts).map(f => ({ ...f, needsCheck: needsCheck(f) }))
      .sort((x, y) => Number(y.needsCheck) - Number(x.needsCheck)),
    readiness: Math.round(readiness(b.archetype, b.facts) * 100),
  });

  app.post('/api/session', (req, res) => {
    const { archetype } = z.object({ archetype: z.enum(Object.keys(REQUIRED) as [Archetype, ...Archetype[]]).default('cafe') }).parse(req.body ?? {});
    const b: Business = { id: randomUUID(), archetype, facts: [], skipped: [], versions: [] };
    db.set(b.id, b);
    res.status(201).json({ businessId: b.id });
  });

  for (const kind of ['maps', 'photo', 'voice'] as const) {
    app.post(`/api/intake/${kind}`, async (req: Request, res: Response) => {
      const body = IntakeBody[kind].parse(req.body);
      const b = get(body.businessId);
      const found = await llm.extract({ ...body, kind } as Intake);
      for (const x of found) {
        const known = activeFacts(b.facts).some(f => f.field === x.field && f.value === x.value);
        if (!known) b.facts.push(make(b, x.field, x.value, SOURCE[kind], x.confidence, false));
      }
      res.json({ found: found.length, ...view(b) });
    });
  }

  app.get('/api/business/:id/facts', (req, res) => { res.json(view(get(req.params.id))); });

  app.patch('/api/facts/:id', (req, res) => {
    const body = Id.extend({ value: z.string().trim().min(1).max(300).optional() }).parse(req.body);
    const b = get(body.businessId);
    const old = activeFacts(b.facts).find(f => f.id === req.params.id);
    if (!old) throw new NotFound('That detail has already changed. Please refresh.');
    if (findConflicts(b.facts).some(c => c.field === old.field)) {
      res.status(409).json({ error: 'Please choose which one is right first.' });
      return;
    }
    b.facts.push(make(b, old.field, body.value ?? old.value, body.value ? 'answer' : old.source.type, 1, true, [old.id]));
    res.json(view(b));
  });

  app.get('/api/business/:id/next-question', (req, res) => {
    const b = get(req.params.id);
    const field = nextField(b.archetype, b.facts, b.skipped);
    res.json({ field, question: field ? QUESTIONS[field] : null, readiness: view(b).readiness });
  });

  app.post('/api/business/:id/answer', (req, res) => {
    const b = get(req.params.id);
    const body = z.object({ field: z.string().refine(k => Object.hasOwn(REQUIRED[b.archetype], k), 'Unknown question'), value: z.string().trim().min(1).max(300).optional(), skip: z.boolean().optional() })
      .refine(x => x.skip || x.value, 'Answer or skip').parse(req.body);
    if (body.skip) b.skipped.push(body.field);
    else {
      const old = activeFacts(b.facts).filter(f => f.field === body.field).map(f => f.id);
      b.facts.push(make(b, body.field, body.value!, 'answer', 1, true, old));
    }
    res.json(view(b));
  });

  app.get('/api/business/:id/conflicts', (req, res) => { res.json(findConflicts(get(req.params.id).facts)); });

  app.post('/api/business/:id/conflicts/resolve', (req, res) => {
    const b = get(req.params.id);
    const body = z.object({ field: z.string(), factId: z.string() }).parse(req.body);
    const c = findConflicts(b.facts).find(x => x.field === body.field);
    if (!c || !c.options.some(o => o.id === body.factId)) throw new NotFound('That question is already settled.');
    b.facts.push(resolveConflict(c, body.factId, randomUUID()));
    res.json(view(b));
  });

  app.get('/api/business/:id/preview', async (req, res) => {
    const b = get(req.params.id);
    if (!activeFacts(b.facts).some(f => f.field === 'name' && f.confirmed)) {
      res.status(409).json({ error: 'Please confirm your business name first.' });
      return;
    }
    const { spec } = await writeSite(plan(b.archetype, b.facts), llm);
    res.type('html').send(render(spec));
  });

  siteRoutes(app, get, llm, new Map());

  const onError: ErrorRequestHandler = (err, _req, res, _next) => {
    if (err instanceof NotFound) res.status(404).json({ error: err.message });
    else if (err instanceof z.ZodError || err.type === 'entity.parse.failed') res.status(400).json({ error: 'Please check what you entered.' });
    else { console.error(err); res.status(500).json({ error: 'Something went wrong. Please try again.' }); }
  };
  app.use(onError);
  return app;
}
