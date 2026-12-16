/**
 * Adaptive Gap-Driven Interview Planner & Multi-Provider AI Copy Synthesizer.
 *
 * Design principles:
 * 1. Information-gain slot selection: asks highest-value missing slots first, adapts options
 *    to the chosen industry, and computes a live Site Readiness score so owners can publish
 *    early once core slots (>=70% readiness) are complete.
 * 2. Tiered synthesis: fast deterministic preview during typing/tapping; schema-validated
 *    LLM synthesis (Claude / Gemini / OpenAI) with deterministic industry-tuned fallback
 *    on handoff/publish so reliability never depends on an external API.
 */
const C = require('./catalog');

const SLOTS = [
  {
    key: 'industry', w: 22, group: 'identity',
    ask: () => 'What kind of business do you run?',
    reason: 'Establishes domain vocabulary, palette, starter catalog, and conversion verb.',
    kind: 'choice',
    opts: () => Object.entries(C).map(([k, v]) => ({ v: k, t: `${v.icon}  ${v.label}`, c: v.pal.acc }))
  },
  {
    key: 'name', w: 18, group: 'identity',
    ask: p => `What is your ${C[p.industry].noun} called?`,
    reason: 'Anchors brand identity, SEO title, Design DNA hash, and WhatsApp greeting.',
    kind: 'text', ph: 'e.g. Sharma Tea House'
  },
  {
    key: 'city', w: 10, group: 'identity',
    ask: p => `Which neighbourhood or city is ${p.name} in?`,
    reason: 'Enables local SEO schema, Google Maps deep-link, and neighbourhood copy.',
    kind: 'text', ph: 'e.g. Koregaon Park, Pune'
  },
  {
    key: 'services', w: 14, group: 'offering',
    ask: () => 'Tap everything you offer.',
    reason: 'Populates core offerings and filters starter items.',
    kind: 'multi',
    opts: p => C[p.industry].services.map(s => ({ v: s, t: s }))
  },
  {
    key: 'phone', w: 12, group: 'conversion',
    ask: () => 'Your WhatsApp number? Customers will message or order here.',
    reason: 'Primary conversion endpoint — every CTA, cart, and QR poster routes here.',
    kind: 'text', ph: '10-digit mobile number',
    check: v => /^\d{10}$/.test(v.replace(/\D/g, '').slice(-10)) && v.replace(/\D/g, '').length >= 10
  },
  {
    key: 'vibe', w: 6, group: 'identity',
    ask: () => 'How should your website feel?',
    reason: 'Selects typography family, surface palette, corner radius, and motion tokens.',
    kind: 'choice',
    opts: () => [
      { v: 'warm', t: 'Warm & friendly' },
      { v: 'modern', t: 'Clean & modern' },
      { v: 'bold', t: 'Bold & energetic' }
    ]
  },
  {
    key: 'fulfillment', w: 5, group: 'offering',
    ask: p => C[p.industry].mode === 'booking'
      ? `How do customers visit ${p.name}?`
      : `How do customers get what they buy from ${p.name}?`,
    reason: 'Adapts customer workflow badges based on industry mode (food/retail vs booking/service).',
    kind: 'choice',
    opts: p => {
      const m = C[p.industry].mode;
      if (m === 'booking') {
        return [
          { v: 'Walk-ins & Appointments', t: 'Walk-ins & Appointments' },
          { v: 'By Appointment Only', t: 'By Appointment Only' },
          { v: 'Studio + Home Visits', t: 'Studio + Home Visits' }
        ];
      }
      if (m === 'service') {
        return [
          { v: 'On-site Visits', t: 'We visit the customer' },
          { v: 'Walk-in Office / Shop', t: 'Customer visits us' },
          { v: 'Both On-site & Walk-in', t: 'Both' }
        ];
      }
      return [
        { v: 'Walk-in & Local Delivery', t: 'Walk-in & Local Delivery' },
        { v: 'Store Pickup Only', t: 'Store Pickup / Dine-in' },
        { v: 'Fast Home Delivery', t: 'Fast Home Delivery' }
      ];
    }
  },
  {
    key: 'special', w: 5, group: 'trust',
    ask: p => `Why do regulars trust ${p.name}?`,
    reason: 'Builds social-proof badges and differentiates copy from generic competitors.',
    kind: 'multi',
    opts: () => [
      'Family run', 'Home-made / in-house', 'Fair prices', 'Quick service',
      'Expert team', 'Hygiene first', 'Pure veg', 'Women-led'
    ].map(s => ({ v: s, t: s }))
  },
  {
    key: 'signature', w: 4, group: 'trust',
    ask: () => 'What one thing are you most famous for?',
    reason: 'Creates the hero signature callout and QR counter poster hook.',
    kind: 'text', ph: 'e.g. Kulhad chai, bridal mehendi',
    suggest: p => (C[p.industry] && C[p.industry].signatures) || []
  },
  {
    key: 'hours', w: 2, group: 'conversion',
    ask: () => 'When are you open?',
    reason: 'Powers live IST Open/Closed indicator on the published website.',
    kind: 'choice',
    opts: () => [
      { v: 'Mon–Sat · 9 am – 9 pm', t: 'Mon–Sat, 9 am – 9 pm' },
      { v: 'Every day · 8 am – 10 pm', t: 'Every day, 8 am – 10 pm' },
      { v: 'Mon–Fri · 10 am – 6 pm', t: 'Weekdays, 10 am – 6 pm' },
      { v: 'Tue–Sun · 11 am – 10 pm', t: 'Tue–Sun, 11 am – 10 pm' }
    ]
  },
  {
    key: 'years', w: 2, group: 'trust',
    ask: () => 'How long have you been running?',
    reason: 'Calibrates story framing (fresh energy vs neighbourhood legacy).',
    kind: 'choice',
    opts: () => [
      { v: 'Just started', t: 'Just started' },
      { v: '1–5 years', t: '1–5 years' },
      { v: '5+ years', t: '5+ years' }
    ]
  }
];

const has = (p, k) => Boolean(p[k] && (Array.isArray(p[k]) ? p[k].length : true));

function readiness(p) {
  const tot = SLOTS.reduce((a, x) => a + x.w, 0);
  const done = SLOTS.filter(x => has(p, x.key)).reduce((a, x) => a + x.w, 0);
  const score = Math.round((100 * done) / tot);
  const groups = ['identity', 'offering', 'trust', 'conversion'].reduce((acc, g) => {
    const gs = SLOTS.filter(s => s.group === g);
    const gw = gs.reduce((a, x) => a + x.w, 0);
    const gd = gs.filter(x => has(p, x.key)).reduce((a, x) => a + x.w, 0);
    acc[g] = Math.round((100 * gd) / gw);
    return acc;
  }, {});
  const coreReady = ['industry', 'name', 'city', 'services', 'phone'].every(k => has(p, k));
  return { score, canPublishEarly: coreReady && score >= 70, groups };
}

function next(p) {
  const s = SLOTS.find(slot => !has(p, slot.key));
  if (!s) return null;
  const r = readiness(p);
  return {
    key: s.key,
    q: s.ask(p),
    kind: s.kind,
    ph: s.ph,
    opts: s.opts && s.opts(p),
    suggest: s.suggest && s.suggest(p),
    progress: r.score,
    readiness: r,
    step: SLOTS.indexOf(s) + 1,
    total: SLOTS.length,
    trace: {
      selectedSlot: s.key,
      weight: s.w,
      group: s.group,
      reason: s.reason,
      missingSlots: SLOTS.filter(x => !has(p, x.key)).map(x => `${x.key}(w=${x.w})`)
    }
  };
}

function answer(p, key, val) {
  const s = SLOTS.find(x => x.key === key);
  if (!s) throw Error('unknown slot');
  if (s.kind === 'multi') {
    if (!Array.isArray(val) || !val.length) throw Error('Pick at least one option');
  } else {
    val = String(val || '').trim();
    if (!val) throw Error('Please answer to continue');
    if (s.check && !s.check(val)) throw Error('Enter a valid 10-digit mobile number');
    if (key === 'industry' && !C[val]) throw Error('Unknown business type');
  }
  if (key === 'signature') val = val.slice(0, 60);
  if (key === 'phone') val = val.replace(/\D/g, '').slice(-10);

  const updated = { ...p, [key]: val };
  // Auto-seed starter priced products once industry + services are known and owner hasn't customized products yet
  if ((key === 'industry' || key === 'services') && updated.industry && !updated.productsCustom) {
    const cat = C[updated.industry];
    const starter = (cat.starterItems || []).map(item => ({ ...item }));
    const chosen = (updated.services || []).slice(0, 4).map(srv => {
      const match = starter.find(st => st.name.toLowerCase().includes(srv.split(' ')[0].toLowerCase()));
      return match || { name: srv, price: '', desc: `Trusted ${srv.toLowerCase()} by ${updated.name || 'our team'}.` };
    });
    // Merge starter items + chosen services uniquely (up to 6)
    const seen = new Set();
    const merged = [];
    for (const item of [...starter, ...chosen]) {
      const k = item.name.toLowerCase();
      if (!seen.has(k)) {
        seen.add(k);
        merged.push(item);
      }
      if (merged.length >= 6) break;
    }
    updated.products = merged;
  }
  return updated;
}

/**
 * Deterministic industry-tuned copy synthesizer (zero-latency, zero-dependency fallback).
 * Supports 3 explicit tones: 'warm' | 'crisp' | 'festive'.
 */
function synthesizeLocalCopy(p, tone = 'warm') {
  const cat = C[p.industry] || C.other;
  const cityShort = String(p.city || 'your area').split(',')[0].trim();
  const yrs = p.years === '5+ years'
    ? 'Trusted by the neighbourhood for over 5 years.'
    : p.years === 'Just started'
      ? 'Fresh energy, personal care, and zero shortcuts.'
      : 'Loved by regulars across ' + cityShort + '.';
  const sig = p.signature ? ` Known especially for ${p.signature}.` : '';
  const ful = p.fulfillment ? ` ${p.fulfillment} available.` : '';

  if (tone === 'crisp') {
    return {
      headline: `${p.name} — ${cat.noun} in ${cityShort}.`,
      sub: `${cat.tag} ${(p.services || []).slice(0, 3).join(' · ')}.${ful}`,
      about: `${p.name} brings dependable ${cat.noun} craft to ${p.city || cityShort}.${sig} ${yrs} Message us directly on WhatsApp for quick answers and bookings.`,
      source: 'synthesizer',
      tone: 'crisp'
    };
  }
  if (tone === 'festive') {
    return {
      headline: `Welcome to ${p.name}, ${cityShort}'s favourite ${cat.noun}.`,
      sub: `Special seasonal offers on ${(p.services || []).slice(0, 2).join(' & ') || cat.noun} — message us today!`,
      about: `Every visit to ${p.name} in ${p.city || cityShort} feels personal.${sig} ${yrs}${ful} Tap below to connect on WhatsApp in seconds.`,
      source: 'synthesizer',
      tone: 'festive'
    };
  }
  return {
    headline: `${p.name}, ${cityShort}'s own ${cat.noun}.`,
    sub: `${cat.tag} ${yrs}`,
    about: `${p.name} is a neighbourhood ${cat.noun} in ${p.city || cityShort}. ${p.years === 'Just started' ? 'We are newly opened and pouring care into every detail.' : `For ${p.years || 'years'}, regulars have kept us growing.`}${sig}${ful} Walk in or message us on WhatsApp — we reply fast.`,
    source: 'synthesizer',
    tone: 'warm'
  };
}

function validateCopySchema(obj) {
  if (!obj || typeof obj !== 'object') return null;
  const limits = { headline: 120, sub: 220, about: 500 };
  for (const [k, max] of Object.entries(limits)) {
    if (typeof obj[k] !== 'string' || !obj[k].trim() || obj[k].length > max) return null;
  }
  return { headline: obj.headline.trim(), sub: obj.sub.trim(), about: obj.about.trim() };
}

function extractJson(raw) {
  const cleaned = String(raw || '').replace(/```json|```/gi, '').trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1) throw Error('No JSON object in model output');
  return JSON.parse(cleaned.slice(start, end + 1));
}

async function copy(p, opts = {}) {
  const t0 = Date.now();
  const tone = ['warm', 'crisp', 'festive'].includes(opts.tone) ? opts.tone : 'warm';
  const base = { ...synthesizeLocalCopy(p, tone), latencyMs: Date.now() - t0, validation: 'deterministic-template' };
  if (opts.previewOnly) return base;

  const toneGuide = tone === 'crisp'
    ? 'Crisp, modern, concise editorial tone.'
    : tone === 'festive'
      ? 'Warm, celebratory tone highlighting special offers and fast WhatsApp ordering.'
      : 'Plain, warm, trustworthy Indian neighbourhood tone. Zero hype or buzzwords.';
  const sys = `You write website copy for small Indian businesses. ${toneGuide} Reply ONLY with valid JSON: {"headline":"<=9 words","sub":"<=22 words","about":"<=55 words"}`;
  const userPayload = JSON.stringify({
    name: p.name, industry: (C[p.industry] || C.other).label, city: p.city,
    services: p.services, special: p.special, signature: p.signature,
    fulfillment: p.fulfillment, years: p.years, tone
  });

  // 1. Anthropic Claude
  if (process.env.ANTHROPIC_API_KEY) {
    try {
      const r = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        signal: AbortSignal.timeout(12000),
        headers: {
          'content-type': 'application/json',
          'x-api-key': process.env.ANTHROPIC_API_KEY,
          'anthropic-version': '2023-06-01'
        },
        body: JSON.stringify({
          model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-6',
          max_tokens: 450,
          system: sys,
          messages: [{ role: 'user', content: userPayload }]
        })
      });
      const data = await r.json();
      const valid = validateCopySchema(extractJson(data?.content?.[0]?.text));
      if (valid) return { ...valid, source: 'claude', tone, latencyMs: Date.now() - t0, validation: 'schema-passed' };
    } catch {}
  }

  // 2. Google Gemini
  if (process.env.GEMINI_API_KEY) {
    try {
      const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(process.env.GEMINI_API_KEY)}`, {
        method: 'POST',
        signal: AbortSignal.timeout(12000),
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `${sys}\nBusiness profile:\n${userPayload}` }] }],
          generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 400 }
        })
      });
      const data = await r.json();
      const valid = validateCopySchema(extractJson(data?.candidates?.[0]?.content?.parts?.[0]?.text));
      if (valid) return { ...valid, source: 'gemini', tone, latencyMs: Date.now() - t0, validation: 'schema-passed' };
    } catch {}
  }

  // 3. OpenAI
  if (process.env.OPENAI_API_KEY) {
    try {
      const r = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        signal: AbortSignal.timeout(12000),
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${process.env.OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
          response_format: { type: 'json_object' },
          messages: [{ role: 'system', content: sys }, { role: 'user', content: userPayload }]
        })
      });
      const data = await r.json();
      const valid = validateCopySchema(extractJson(data?.choices?.[0]?.message?.content));
      if (valid) return { ...valid, source: 'openai', tone, latencyMs: Date.now() - t0, validation: 'schema-passed' };
    } catch {}
  }

  return base;
}

module.exports = { next, answer, copy, readiness, synthesizeLocalCopy, SLOTS };
