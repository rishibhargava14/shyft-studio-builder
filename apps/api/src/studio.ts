import type { Express } from 'express';
import type { Trace } from './pipeline/write';

export interface Run { at: string; kind: 'publish' | 'update'; slug: string; version: number | null; ms: number; writes: Trace[]; facts: string[]; reasons: string[]; changed: string[]; model: string }
const esc = (v: string) => v.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

/** Internal trace page. In production it exists only with STUDIO_KEY. */
export function studioRoute(app: Express, runs: Run[]) {
  app.get('/studio', (req, res) => {
    const key = process.env.STUDIO_KEY;
    if (key ? req.query.key !== key : process.env.NODE_ENV === 'production') { res.status(404).send('Not found'); return; }
    const card = (r: Run) => `<article><h2>${esc(r.kind)}: ${esc(r.slug || 'not published')} ${r.version ? `v${r.version}` : '(blocked)'}</h2>
<p>${esc(r.at)} · ${r.ms} ms · ${esc(r.model)} · prompt template-1 · tokens 0 · cost 0</p>
<p>Changed sections: ${esc(r.changed.join(', ') || 'none')}<br>Facts used: ${esc(r.facts.join(', '))}<br>Gate: ${esc(r.reasons.join(' ') || 'passed')}</p>
<table><tr><th>Section<th>Result<th>Attempts<th>Errors</tr>${r.writes.map(w => `<tr><td>${esc(w.section)}<td>${w.outcome}<td>${w.attempts}<td>${esc(w.errors.join(' '))}</tr>`).join('')}</table></article>`;
    res.type('html').send(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Studio</title><style>body{font:16px system-ui;margin:20px}article{overflow-x:auto;border-top:1px solid #999}td,th{text-align:left;padding:4px 12px 4px 0}</style><h1>Studio traces</h1>${[...runs].reverse().map(card).join('') || '<p>No runs yet. Publish a site first.</p>'}`);
  });
}
