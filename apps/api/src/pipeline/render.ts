import type { Section, SiteSpec } from './plan';

const esc = (v: string) => v.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const label = (field: string) => field.slice(field.indexOf('.') + 1).replace(/-/g, ' ').replace(/^./, c => c.toUpperCase());
const val = (s: Section, field: string) => s.items.find(f => f.field === field)?.value;
const wrap = (s: Section, body: string) => `<section class="${s.type} ${s.variant}">${body}${p(s.copy)}</section>`;
const p = (v?: string) => v ? `<p>${esc(v)}</p>` : '';
const call = (phone: string, text: string) => `<a class="btn" href="tel:+91${encodeURIComponent(phone)}">${text} ${esc(phone)}</a>`;

function section(s: Section, name: string, archetype: string): string {
  switch (s.type) {
    case 'hero': return wrap(s, `<h1>${esc(name)}</h1><div>${p(val(s, 'notice'))}${p(val(s, 'speciality'))}</div>`);
    case 'offerings': {
      const title = archetype === 'cafe' ? 'Menu' : archetype === 'coaching' ? 'Courses' : 'Services';
      const row = (f: Section['items'][number]) => `<span>${esc(label(f.field))}</span><b>${f.field.startsWith('price.') ? esc(f.value) : ''}</b>`;
      const rows = s.variant === 'tabs'
        ? s.items.map(f => `<details><summary>${esc(label(f.field))}</summary><p>${esc(f.value)}</p></details>`).join('')
        : `<ul>${s.items.map(f => `<li>${row(f)}</li>`).join('')}</ul>`;
      return wrap(s, `<h2>${title}</h2>${rows}`);
    }
    case 'gallery': return wrap(s, `<h2>Photos</h2>${s.items.filter(f => f.value.startsWith('https://')).map(f => `<img loading="lazy" src="${esc(f.value)}" alt="${esc(label(f.field) + ' at ' + name)}">`).join('')}`);
    case 'proof': return wrap(s, `<h2>What customers said</h2>${s.items.map(f => `<blockquote>${esc(f.value)}</blockquote>`).join('')}`);
    case 'hours-map': {
      const at = val(s, 'address');
      return wrap(s, `<h2>Visit</h2>${p(val(s, 'hours'))}${p(at)}${at ? `<a href="https://maps.google.com/?q=${encodeURIComponent(name + ' ' + at)}">Get directions</a>` : ''}`);
    }
    case 'team': return wrap(s, `<h2>Who teaches</h2>${s.items.map(f => p(f.value)).join('')}`);
    case 'faq': return wrap(s, `<h2>Questions</h2>${s.items.map(f => `<details><summary>${esc(label(f.field))}?</summary><p>${esc(f.value)}</p></details>`).join('')}`);
    case 'booking-cta': return wrap(s, `<h2>Book a visit</h2>${call(val(s, 'phone')!, 'Call')}`);
    case 'contact': return wrap(s, `<h2>Contact</h2>${call(val(s, 'phone')!, 'Call')}`);
  }
}

/** Same spec in, same HTML out. No model output is ever treated as markup. */
export function render(spec: SiteSpec): string {
  const t = spec.tokens;
  const facts = spec.sections.flatMap(s => s.items);
  const find = (k: string) => facts.find(f => f.field === k)?.value;
  const ld = JSON.stringify({ '@context': 'https://schema.org', '@type': 'LocalBusiness', name: spec.name, telephone: find('phone'), address: find('address') }).replace(/</g, '\\u003c');
  const desc = esc([spec.name, find('address')].filter(Boolean).join(', '));
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(spec.name)}</title><meta name="description" content="${desc}"><meta property="og:title" content="${esc(spec.name)}"><meta property="og:description" content="${desc}">
<script type="application/ld+json">${ld}</script><style>
body{margin:0;background:${t.bg};color:${t.ink};font:18px/1.6 ${t.font}}h1,h2{font-family:${t.head};line-height:1.15}h1{font-size:clamp(2.2rem,8vw,4rem);margin:0}
section{padding:${t.space}px max(20px,calc(50% - 380px))}a{color:${t.accent}}
.btn{display:inline-block;padding:14px 24px;background:${t.accent};color:${t.onAccent};border-radius:${t.radius}px;text-decoration:none}
.hero.band{background:${t.accent};color:${t.onAccent}}.hero.centered{text-align:center}.hero.split{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:24px;align-items:end;border-bottom:1px solid ${t.accent}}
ul{list-style:none;padding:0}li{display:flex;justify-content:space-between;gap:16px;padding:12px 0;border-bottom:1px solid ${t.accent}}
.grid ul{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px}.grid li{border:1px solid ${t.accent};border-radius:${t.radius}px;padding:20px;flex-direction:column}
summary{min-height:44px;cursor:pointer}img{max-width:100%;border-radius:${t.radius}px}blockquote{margin:0 0 16px;font-size:1.25rem}
</style></head><body><main>${spec.sections.map(s => section(s, spec.name, spec.archetype)).join('')}</main></body></html>`;
}
