/**
 * Shyft Studio Server: zero-framework HTTP API, SSR preview/publish,
 * day-to-day owner management, analytics, and PostgreSQL/JSON persistence.
 */
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto'), zlib = require('zlib');
const C = require('./catalog'), E = require('./engine'), D = require('./dna'), render = require('./render');
const edit = require('./edit'), poster = require('./poster'), STORE = require('./store'), U = require('./update'), { ensureDemos } = require('./seed');

let db = STORE.data();
const save = () => STORE.save();
const body = r => new Promise(res => {
  let b = '';
  r.on('data', c => { b += c; if (b.length > 6e6) r.destroy(); });
  r.on('end', () => { try { res(JSON.parse(b || '{}') || {}); } catch { res({}); } });
});
const json = (s, c, d) => { s.writeHead(c, { 'content-type': 'application/json' }); s.end(JSON.stringify(d)); };
const slug = n => (n.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'site') + '-' + crypto.randomBytes(2).toString('hex');
const own = (o, k) => Object.hasOwn(o, k) ? o[k] : undefined;
const rate = new Map();
const limited = ip => { const n = (rate.get(ip) || 0) + 1; rate.set(ip, n); return n > 400; };
setInterval(() => rate.clear(), 6e4).unref();
const log = o => console.log(JSON.stringify({ t: new Date().toISOString(), ...o }));

const html = (q, s, str, h = {}) => {
  const et = '"' + crypto.createHash('md5').update(str).digest('hex').slice(0, 16) + '"';
  if (q.headers['if-none-match'] === et) { s.writeHead(304); return s.end(); }
  const gz = /gzip/.test(q.headers['accept-encoding'] || '');
  s.writeHead(200, {
    'content-type': 'text/html; charset=utf-8', etag: et, 'cache-control': 'no-cache',
    ...(gz ? { 'content-encoding': 'gzip', vary: 'accept-encoding' } : {}), ...h
  });
  s.end(gz ? zlib.gzipSync(str) : str);
};

async function prev(p, tpl, tone) {
  const f = { name: 'Your Business', city: 'Your City', services: ['Service'], vibe: 'warm', hours: 'Mon–Sat · 9 am – 9 pm', years: '1–5 years', phone: '9999999999', ...p };
  const pal = (C[f.industry] || C.other).pal;
  const design = D(f, pal);
  const c = await E.copy(f, { previewOnly: true, tone: tone || 'warm' });
  return { html: render(f, c, { tpl }), design };
}

const srv = http.createServer(async (q, s) => {
  try {
    const rid = crypto.randomBytes(4).toString('hex'), t0 = Date.now();
    s.setHeader('x-request-id', rid);
    s.setHeader('x-content-type-options', 'nosniff');
    s.setHeader('referrer-policy', 'strict-origin-when-cross-origin');
    s.setHeader('x-frame-options', 'SAMEORIGIN');
    s.on('finish', () => log({ rid, m: q.method, u: q.url.split('?')[0], st: s.statusCode, ms: Date.now() - t0 }));

    if (q.url === '/healthz') return json(s, 200, { ok: true, sites: Object.keys(db.sites).length, up: Math.round(process.uptime()) });
    if (limited(String(q.headers['x-forwarded-for'] || q.socket.remoteAddress).split(',').pop().trim())) return json(s, 429, { error: 'Slow down a little.' });

    const u = new URL(q.url, 'http://x'), p = u.pathname;

    if (p === '/api/demos' && q.method === 'GET') {
      const demos = Object.entries(db.sites)
        .filter(([k]) => k.startsWith('demo-'))
        .map(([k, v]) => ({ slug: k, name: v.name, industry: v.industry, city: v.city, url: '/s/' + k, posterUrl: '/s/' + k + '/poster' }));
      return json(s, 200, { demos });
    }

    if (p === '/api/start' && q.method === 'POST') {
      const id = crypto.randomUUID();
      db.sessions[id] = { profile: {}, tone: 'warm', t: Date.now() };
      await save();
      return json(s, 200, { id, next: E.next({}) });
    }

    if (p === '/api/resume' && q.method === 'POST') {
      const b = await body(q), ss = own(db.sessions, b.id);
      if (!ss) return json(s, 404, {});
      return json(s, 200, { next: E.next(ss.profile), profile: ss.profile, readiness: E.readiness(ss.profile), tpl: ss.tpl || 'classic', tone: ss.tone || 'warm' });
    }

    if (p === '/api/answer' && q.method === 'POST') {
      const b = await body(q), ss = own(db.sessions, b.id);
      if (!ss) return json(s, 404, { error: 'Session expired — start again.' });
      try { ss.profile = E.answer(ss.profile, b.key, b.value); }
      catch (e) { return json(s, 422, { error: e.message, next: E.next(ss.profile) }); }
      await save();
      const n = E.next(ss.profile);
      return json(s, 200, { next: n, profile: ss.profile, readiness: E.readiness(ss.profile) });
    }

    if (p === '/api/preview' && q.method === 'POST') {
      const b = await body(q), ss = own(db.sessions, b.id);
      if (!ss) return json(s, 404, {});
      const pv = await prev(ss.profile, b.tpl || ss.tpl, ss.tone);
      return json(s, 200, { ...pv, readiness: E.readiness(ss.profile) });
    }

    if (p === '/api/edit' && q.method === 'POST') {
      const b = await body(q), ss = own(db.sessions, b.id);
      const r = ss ? E.readiness(ss.profile) : null;
      if (!ss || (E.next(ss.profile) && !r?.canPublishEarly)) {
        return json(s, 404, { error: 'Finish the core questions first.' });
      }
      const old = ss.profile;
      ss.profile = edit(old, b.edits);
      if (['warm', 'crisp', 'festive'].includes(b.tone)) ss.tone = b.tone;
      if (b.tpl && render.TEMPLATES[b.tpl]) ss.tpl = b.tpl;
      const shouldCopy = !ss.copy || b.regenerateCopy || old.name !== ss.profile.name || old.city !== ss.profile.city || (b.tone && b.tone !== ss.copy.tone);
      if (shouldCopy) {
        const { industry, name, city, services, vibe, hours, years, special, signature, fulfillment } = ss.profile;
        ss.copy = await E.copy({ industry, name, city, services, vibe, hours, years, special, signature, fulfillment }, { tone: ss.tone || 'warm' });
      }
      await save();
      const pal = (C[ss.profile.industry] || C.other).pal;
      return json(s, 200, {
        profile: ss.profile, copy: ss.copy, tpl: ss.tpl || 'classic', tone: ss.tone || 'warm',
        design: D(ss.profile, pal), html: render(ss.profile, ss.copy, { tpl: ss.tpl })
      });
    }

    if (p === '/api/publish' && q.method === 'POST') {
      const b = await body(q), ss = own(db.sessions, b.id);
      const r = ss ? E.readiness(ss.profile) : null;
      if (!ss || (E.next(ss.profile) && !r?.canPublishEarly)) {
        return json(s, 400, { error: 'Finish the core questions first.' });
      }
      // Fill sensible defaults if owner published early before optional polish questions
      const prof = {
        vibe: 'warm', hours: '',
        ...ss.profile
      };
      // Never publish sample prices the owner did not enter
      if (!prof.productsCustom && prof.products) prof.products = prof.products.map(i => ({ ...i, price: '' }));
      const c = ss.copy || await E.copy(prof, { tone: ss.tone || 'warm' });
      const tpl = (b.tpl && render.TEMPLATES[b.tpl]) ? b.tpl : (ss.tpl || 'classic');
      ss.slug = ss.slug || slug(prof.name);
      const prevSite = own(db.sites, ss.slug);
      const ownerToken = prevSite?.ownerToken || crypto.randomBytes(12).toString('hex');
      db.sites[ss.slug] = {
        html: render(prof, c, { tpl, slug: ss.slug }),
        tpl,
        at: Date.now(),
        name: prof.name,
        industry: prof.industry,
        city: prof.city,
        signature: prof.signature,
        phone: prof.phone,
        hours: prof.hours,
        profile: prof,
        copy: c,
        copySource: c.source,
        ownerToken,
        versions: [],
        views: prevSite?.views || 0,
        whatsappClicks: prevSite?.whatsappClicks || 0,
        qrScans: prevSite?.qrScans || 0,
        recentEvents: prevSite?.recentEvents || []
      };
      await save();
      return json(s, 200, {
        url: '/s/' + ss.slug,
        slug: ss.slug,
        ownerToken,
        manageUrl: '/manage/' + ss.slug + '?token=' + ownerToken,
        copy: c.source,
        copyMeta: c
      });
    }

    if (p === '/api/track' && q.method === 'POST') {
      const b = await body(q), x = own(db.sites, String(b.slug || ''));
      if (!x) return json(s, 404, { error: 'Site not found' });
      if (b.event === 'view') x.views = (x.views || 0) + 1;
      else if (b.event === 'whatsapp') x.whatsappClicks = (x.whatsappClicks || 0) + 1;
      else if (b.event === 'qr') x.qrScans = (x.qrScans || 0) + 1;
      x.recentEvents = [...(x.recentEvents || []).slice(-19), { t: Date.now(), e: b.event }];
      await save();
      return json(s, 200, { ok: true });
    }

    if (p === '/api/stats' && q.method === 'POST') {
      const b = await body(q), x = own(db.sites, String(b.slug || ''));
      if (!x) return json(s, 404, {});
      const authorized = Boolean(b.token && x.ownerToken && b.token === x.ownerToken);
      return json(s, 200, {
        name: x.name,
        views: x.views || 0,
        whatsappClicks: x.whatsappClicks || 0,
        qrScans: x.qrScans || 0,
        dailyStatus: x.profile?.dailyStatus || 'auto',
        dailyNote: x.profile?.dailyNote || x.profile?.notice || '',
        authorized
      });
    }

    if (p === '/api/manage' && q.method === 'POST') {
      const b = await body(q), x = own(db.sites, String(b.slug || ''));
      if (!x) return json(s, 404, { error: 'Site not found' });
      if (!b.token || b.token !== x.ownerToken) return json(s, 403, { error: 'Invalid owner token.' });
      if (!x.profile) return json(s, 400, { error: 'Site profile cannot be managed.' });
      x.profile = edit(x.profile, { dailyStatus: b.dailyStatus, dailyNote: b.dailyNote });
      const c = x.copy || await E.copy(x.profile);
      x.html = render(x.profile, c, { tpl: x.tpl || 'classic', slug: String(b.slug) });
      await save();
      return json(s, 200, { ok: true, dailyStatus: x.profile.dailyStatus || 'auto', dailyNote: x.profile.dailyNote || '' });
    }

    if (p === '/api/update' && q.method === 'POST') {
      const b = await body(q), x = own(db.sites, String(b.slug || ''));
      if (!x?.profile) return json(s, 404, { error: 'Site not found' });
      if (!b.token || b.token !== x.ownerToken) return json(s, 403, { error: 'This link cannot edit the site.' });
      const versions = x.versions || [];
      const list = () => (x.versions || []).map(({ n, at, label }) => ({ n, at, label }));
      let next, label, proposal;
      if (b.rollback !== undefined) {
        const v = versions.find(v => v.n === b.rollback);
        if (!v) return json(s, 404, { error: 'That version is no longer saved.' });
        next = U.restore(x.profile, v.state); label = 'Went back to version ' + v.n;
      } else if (b.message) {
        proposal = U.propose(b.message, x.profile);
        if (proposal.question || !b.apply) return json(s, 200, { proposal, versions: list() });
        next = U.apply(x.profile, proposal); label = String(b.message).slice(0, 160);
      } else return json(s, 200, { versions: list() });
      if (!versions.length) versions.push({ n: 1, at: x.at, label: 'Before first update', state: U.snapshot(x.profile) });
      versions.push({ n: versions.at(-1).n + 1, at: Date.now(), label, state: U.snapshot(next) });
      x.versions = versions.slice(-20);
      Object.assign(x, { profile: next, phone: next.phone, hours: next.hours });
      x.html = render(next, x.copy || await E.copy(next), { tpl: x.tpl || 'classic', slug: String(b.slug) });
      await save();
      return json(s, 200, { ok: true, proposal, versions: list() });
    }

    const pm = p.match(/^\/s\/([a-z0-9-]+)\/poster$/);
    if (pm) {
      const x = own(db.sites, pm[1]);
      if (!x) { s.writeHead(404); return s.end('Site not found'); }
      return html(q, s, poster(x, pm[1]));
    }

    if (p.startsWith('/manage/')) {
      const mf = path.join(__dirname, 'public', 'manage.html');
      return html(q, s, fs.readFileSync(mf, 'utf8'));
    }

    if (p.startsWith('/s/')) {
      const x = own(db.sites, p.slice(3));
      if (!x) { s.writeHead(404); return s.end('Site not found'); }
      return html(q, s, x.html, u.searchParams.has('dl') ? { 'content-disposition': `attachment; filename="${p.slice(3)}.html"` } : {});
    }

    const f = path.join(__dirname, 'public', p === '/' ? 'index.html' : p.replace(/\.\./g, ''));
    if (fs.existsSync(f) && fs.statSync(f).isFile()) return html(q, s, fs.readFileSync(f, 'utf8'));
    s.writeHead(404);
    s.end('Not found');
  } catch (e) {
    console.error(e);
    log({ err: e.message });
    json(s, 500, { error: 'Something went wrong on our side. Your answers are saved.' });
  }
});

STORE.init().then(async () => {
  db = STORE.data();
  if (await ensureDemos(db)) await save();
  srv.listen(process.env.PORT || 3000, () => log({
    msg: 'listening',
    port: process.env.PORT || 3000,
    storage: process.env.DATABASE_URL ? 'postgres' : 'local-json'
  }));
}).catch(e => { console.error('Storage initialization failed:', e); process.exit(1); });

for (const sg of ['SIGTERM', 'SIGINT']) {
  process.on(sg, () => {
    log({ msg: 'shutting down' });
    srv.close(async () => { await save(); await STORE.close(); process.exit(0); });
    setTimeout(() => process.exit(1), 5000).unref();
  });
}
