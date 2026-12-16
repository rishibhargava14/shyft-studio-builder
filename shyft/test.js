const t = require('node:test');
const a = require('node:assert');
const E = require('./engine');
const R = require('./render');
const C = require('./catalog');

t('interview asks every slot once, unlocks early publish at >=70% readiness, and then stops', () => {
  let p = {}, n = 0, sawEarly = false;
  const ans = {
    industry: 'cafe', name: 'Sharma Chai', city: 'Pune', services: ['Breakfast'],
    phone: '9822012345', vibe: 'warm', fulfillment: 'Walk-in & Local Delivery',
    special: ['Fair prices'], signature: 'Chai', hours: 'Every day · 8 am – 10 pm', years: '5+ years'
  };
  while (E.next(p)) {
    const cur = E.next(p);
    if (cur.readiness.canPublishEarly) sawEarly = true;
    p = E.answer(p, cur.key, ans[cur.key]);
    n++;
  }
  a.equal(n, E.SLOTS.length);
  a.ok(sawEarly, 'expected early publish threshold to unlock once core slots were filled');
  a.ok(Array.isArray(p.products) && p.products.length > 0, 'expected starter catalog auto-seeded');
});

t('phone validation rejects short numbers', () => {
  a.throws(() => E.answer({ industry: 'cafe' }, 'phone', '123'));
});

t('all templates render valid, escaped HTML', async () => {
  const p = {
    industry: 'salon', name: '<b>Z</b>', city: 'Pune',
    services: ['Colour'], vibe: 'warm', hours: 'Mon–Sat · 9 am – 9 pm',
    years: '1–5 years', phone: '9822012345'
  };
  for (const k of Object.keys(R.TEMPLATES)) {
    const h = R(p, await E.copy(p, { previewOnly: true }), { tpl: k });
    a.ok(h.includes('&lt;b&gt;') && !h.includes('<b>Z</b>'));
  }
});

t('every category renders with bespoke SVG hero art when no photo is uploaded', async () => {
  for (const k of Object.keys(C)) {
    const p = {
      industry: k, name: 'Test Biz', city: 'Pune',
      services: C[k].services, years: '5+ years', hours: 'Mon–Sat · 9 am – 9 pm', phone: '9822012345'
    };
    const html = R(p, await E.copy(p, { previewOnly: true }));
    a.ok(html.includes(C[k].cta));
    a.ok(html.includes('<svg viewBox="0 0 600 460"'));
  }
});

t('edits are whitelisted, dailyStatus validated, and photos sanitized', () => {
  const o = require('./edit')(
    { name: 'A', city: 'B', hours: 'C' },
    { name: 'New', hero: 'javascript:alert(1)', evil: 1, dailyStatus: 'closed_override', products: [{ name: 'Tea', price: '20' }] }
  );
  a.equal(o.name, 'New');
  a.equal(o.hero, '');
  a.equal(o.evil, undefined);
  a.equal(o.dailyStatus, 'closed_override');
  a.equal(o.products.length, 1);
  a.equal(o.productsCustom, true);
});

t('vibe and look change design, and embedded live runtime parses cleanly', async () => {
  const p = {
    industry: 'cafe', name: 'X', city: 'Pune', services: ['Breakfast'],
    years: '5+ years', hours: 'Mon–Sat · 9 am – 9 pm', phone: '9822012345'
  };
  const c = await E.copy(p, { previewOnly: true });
  a.notEqual(R({ ...p, vibe: 'warm' }, c), R({ ...p, vibe: 'bold' }, c));
  a.notEqual(R(p, c), R({ ...p, look: 1 }, c));
  new Function(R(p, c).split('<script>')[1].split('</script>')[0]);
});

t('server: demos auto-seed, full flow, owner management token, poster, and prototype safety', async () => {
  const fs = require('fs'), os = require('os'), path = require('path'), { spawn } = require('child_process');
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'shyft-'));
  fs.cpSync(__dirname, d, { recursive: true, filter: f => !f.endsWith('db.json') });
  const port = 3900 + (process.pid % 90);
  const srv = spawn(process.execPath, ['server.js'], {
    cwd: d, env: { ...process.env, PORT: port, ANTHROPIC_API_KEY: '', GEMINI_API_KEY: '', OPENAI_API_KEY: '' }
  });
  try {
    await new Promise((resolve, reject) => {
      const tm = setTimeout(() => reject(Error('server timeout')), 6000);
      srv.stdout.on('data', x => { if (String(x).includes('listening')) { clearTimeout(tm); resolve(); } });
    });
    const u = 'http://localhost:' + port;
    const post = (x, b) => fetch(u + '/api/' + x, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) }).then(async r => ({ status: r.status, body: await r.json() }));

    // Seeded demos available automatically
    const demos = await (await fetch(u + '/api/demos')).json();
    a.ok(demos.demos.length >= 3);
    a.equal((await fetch(u + '/s/demo-chai-house')).status, 200);

    // Full interview + publish
    const { body: st } = await post('start', {});
    let n = st.next;
    const ans = {
      industry: 'cafe', name: 'चाय', city: 'Pune', services: ['Breakfast'],
      phone: '9822012345', vibe: 'bold', fulfillment: 'Walk-in & Local Delivery',
      special: ['Fair prices'], signature: 'Chai', hours: 'Every day · 8 am – 10 pm', years: '5+ years'
    };
    while (n) n = (await post('answer', { id: st.id, key: n.key, value: ans[n.key] })).body.next;

    const ed = await post('edit', { id: st.id, tone: 'festive', regenerateCopy: true, edits: {} });
    a.equal(ed.status, 200);
    a.equal(ed.body.copy.tone, 'festive');

    const { body: pub } = await post('publish', { id: st.id, tpl: 'spotlight' });
    a.match(pub.slug, /^site-/);
    a.ok(pub.ownerToken);
    a.equal((await fetch(u + pub.url + '/poster')).status, 200);
    a.equal((await fetch(u + '/s/constructor')).status, 404);

    // Owner management endpoint rejects bad token and updates live HTML with valid token
    const badMgr = await post('manage', { slug: pub.slug, token: 'wrong', dailyStatus: 'closed_override', dailyNote: 'Closed' });
    a.equal(badMgr.status, 403);
    const okMgr = await post('manage', { slug: pub.slug, token: pub.ownerToken, dailyStatus: 'closed_override', dailyNote: 'Diwali Holiday Today' });
    a.equal(okMgr.status, 200);
    const liveHtml = await (await fetch(u + pub.url)).text();
    a.ok(liveHtml.includes('Diwali Holiday Today'));
    a.ok(liveHtml.includes('closed_override'));
  } finally {
    srv.kill();
  }
});

t('published site analytics count views, WhatsApp taps, and QR scans', async () => {
  const fs = require('fs'), os = require('os'), path = require('path'), { spawn } = require('child_process');
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'shyft-'));
  fs.cpSync(__dirname, d, { recursive: true, filter: f => !f.endsWith('db.json') });
  fs.mkdirSync(path.join(d, 'data'), { recursive: true });
  fs.writeFileSync(path.join(d, 'data/db.json'), JSON.stringify({
    sessions: {},
    sites: { 'analytics-demo': { html: '<h1>Demo</h1>', name: 'Demo', views: 0, whatsappClicks: 0, qrScans: 0 } }
  }));
  const port = 4100 + (process.pid % 80);
  const srv = spawn(process.execPath, ['server.js'], { cwd: d, env: { ...process.env, PORT: port, ANTHROPIC_API_KEY: '' } });
  try {
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(Error('server timeout')), 6000);
      srv.stdout.on('data', x => { if (String(x).includes('listening')) { clearTimeout(timer); resolve(); } });
    });
    const u = 'http://localhost:' + port;
    const post = (p, b) => fetch(u + p, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) });
    const site = 'analytics-demo';
    await post('/api/track', { slug: site, event: 'view' });
    await post('/api/track', { slug: site, event: 'whatsapp' });
    await post('/api/track', { slug: site, event: 'qr' });
    const stats = await (await post('/api/stats', { slug: site })).json();
    a.equal(stats.views, 1);
    a.equal(stats.whatsappClicks, 1);
    a.equal(stats.qrScans, 1);
  } finally {
    srv.kill();
  }
});

t('published renderer includes bilingual labels and analytics tracking hook', async () => {
  const p = { industry: 'cafe', name: 'X', city: 'Pune', services: ['Chai'], years: '1–5 years', hours: 'Mon–Sat · 9 am – 9 pm', phone: '9822012345' };
  const h = R(p, await E.copy(p, { previewOnly: true }), { slug: 'x-demo' });
  a.ok(h.includes('id="lang"'));
  a.ok(h.includes('data-hi="हमसे मिलें"'));
  a.ok(h.includes("isQr?'qr':'view'"));
  a.ok(h.includes('x-demo'));
});
