/**
 * Pure Website Renderer: turns profile + copy + Design DNA + template into
 * a self-contained, responsive, SEO-ready, zero-dependency HTML file.
 */
const C = require('./catalog'), dna = require('./dna'), live = require('./live');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const TEMPLATES = { classic: 'Classic', menu: 'Menu', gallery: 'Gallery', spotlight: 'Spotlight' };

function svgHero(p, k, accent, D) {
  const initial = esc((p.name || 'S').trim().slice(0, 1).toUpperCase());
  const city = esc(String(p.city || '').split(',')[0].trim());
  const sig = esc(p.signature || k.tag);
  return `<div class="shot art" role="img" aria-label="${esc(p.name)}">
    <svg viewBox="0 0 600 460" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="g1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${esc(k.pal.acc)}" stop-opacity=".22"/>
          <stop offset="100%" stop-color="${esc(k.pal.acc2 || k.pal.acc)}" stop-opacity=".34"/>
        </linearGradient>
        <radialGradient id="g2" cx="72%" cy="28%" r="55%">
          <stop offset="0%" stop-color="${esc(k.pal.acc)}" stop-opacity=".35"/>
          <stop offset="100%" stop-color="${esc(k.pal.acc)}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="600" height="460" fill="${esc(D.card)}"/>
      <rect width="600" height="460" fill="url(#g1)"/>
      <circle cx="430" cy="120" r="210" fill="url(#g2)"/>
      <circle cx="130" cy="360" r="140" fill="${esc(k.pal.acc2 || k.pal.acc)}" fill-opacity=".14"/>
      <rect x="44" y="44" width="512" height="372" rx="26" fill="none" stroke="${esc(D.ink)}" stroke-opacity=".1" stroke-width="1.5"/>
    </svg>
    <div class="art-in">
      <div class="art-badge">${esc(k.icon)} ${esc(k.label)}</div>
      <div class="art-mono">${initial}</div>
      <div class="art-foot"><strong>${sig}</strong>${city ? `<span>${city}</span>` : ''}</div>
    </div>
  </div>`;
}

const img = (src, label, cls) => src
  ? `<img class="${cls}" src="${esc(src)}" alt="${esc(label)}" loading="lazy">`
  : `<div class="${cls} ph">${esc(String(label).slice(0, 1).toUpperCase())}</div>`;

function render(p, c, { tpl, slug } = {}) {
  if (!TEMPLATES[tpl]) tpl = 'classic';
  const k = C[p.industry] || C.other;
  const name = esc(p.name);
  const wa = t => `https://wa.me/91${esc(String(p.phone || '').replace(/\D/g, '').slice(-10))}?text=${encodeURIComponent(t)}`;
  const D = dna(p, k.pal);
  const accent = /^#[0-9a-f]{6}$/i.test(p.accent || '') ? p.accent : D.auto;
  const items = p.products?.length ? p.products : (p.services || []).map(n => ({ name: n }));
  const verb = k.actionVerb || 'Add';
  const isFood = ['cafe', 'restaurant', 'bakery'].includes(p.industry);
  const title = esc(p.listTitle || (isFood ? 'Our menu' : 'What we offer'));
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((p.name ? p.name + ', ' : '') + (p.address || p.city || ''))}`;

  const list = items.map(i => {
    const priceNum = esc(String(i.price || '').replace(/[^0-9.]/g, ''));
    const priceTag = i.price && i.price !== '0' ? `<b>₹${esc(i.price)}</b>` : (i.price === '0' ? `<b class="free">Free</b>` : '');
    return `<article class="rv">
      ${tpl === 'menu' && !i.photo ? '' : img(i.photo, i.name, 'pic')}
      <div class="card-b">
        <h3><span>${esc(i.name)}</span>${priceTag}</h3>
        ${i.desc ? `<p>${esc(i.desc)}</p>` : ''}
        <div class="act">
          <button type="button" data-add="${esc(i.name)}" data-lbl="${esc(verb)}" data-price="${priceNum}">${esc(verb)}</button>
          <a href="${wa('Hi ' + p.name + ', I would like to ask about ' + i.name)}">WhatsApp →</a>
        </div>
      </div>
    </article>`;
  }).join('');

  const bannerText = p.dailyNote || p.notice;
  const head = `<div class="live-row"><p id="live"></p>${p.fulfillment ? `<span class="tag-pill">${esc(p.fulfillment)}</span>` : ''}</div>
    <h1>${esc(p.headline || c.headline)}</h1>
    <p class="lead">${esc(p.sub || c.sub)}</p>
    ${p.signature ? `<p class="sig">Famous for <b>${esc(p.signature)}</b></p>` : ''}
    <div class="cta-row">
      <a class="btn" href="${wa('Hi ' + p.name + ', I saw your website!')}">${esc(k.cta)}</a>
      <a class="btn ghost" href="#list" data-en="See ${title}" data-hi="सेवाएँ देखें">See ${title}</a>
    </div>`;

  const sec = `<section id="list"><div class="sec-h"><h2 data-en="${title}" data-hi="हमारी सेवाएँ">${title}</h2><span class="sub-tag">${esc(k.icon)} ${items.length} offerings</span></div><div class="list">${list}</div></section>`;
  const story = `<section id="about" class="rv">
    <h2 data-en="${p.special?.length ? 'Why people come to us' : 'About us'}" data-hi="हमारे बारे में">${p.special?.length ? 'Why people come to us' : 'About us'}</h2>
    <p class="about-p">${esc(p.about || c.about)}</p>
    ${p.special?.length ? `<ul class="why">${p.special.map(x => `<li>✓ ${esc(x)}</li>`).join('')}</ul>` : ''}
  </section>`;

  const heroMedia = p.hero ? img(p.hero, p.name, 'shot') : svgHero(p, k, accent, D);
  const bodyCls = `${tpl} v-${D.vibe} h-${D.hero}`;
  const liveArgs = [
    JSON.stringify(String(p.phone || '').replace(/\D/g, '').slice(-10)),
    JSON.stringify(String(p.hours || '')).replace(/</g, '\\u003c'),
    JSON.stringify(k.mode || 'retail'),
    JSON.stringify(p.dailyStatus || 'auto')
  ].join(',');

  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${name} · ${esc(p.city)}</title>
<meta name="description" content="${esc(p.sub || c.sub)}">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'LocalBusiness', name: p.name, address: p.address || p.city, telephone: '+91' + String(p.phone || '').replace(/\D/g, '').slice(-10) }).replace(/</g, '\\u003c')}</script>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${D.head.replace(/ /g, '+')}:wght@500;700&family=${D.body.replace(/ /g, '+')}:wght@400;600;700&display=swap">
<style>
:root{--a:${accent};--bg:${D.bg};--card:${D.card};--ink:${D.ink};--mut:${D.mut};--line:${D.line};--r:${D.r}}
*{box-sizing:border-box;margin:0}html{scroll-behavior:smooth}
body{font:16px/1.65 '${D.body}',system-ui,sans-serif;background:var(--bg);color:var(--ink);-webkit-font-smoothing:antialiased}
h1,h2,.logo{font-family:'${D.head}',Georgia,serif;font-weight:600;line-height:1.12;letter-spacing:-.02em}
h1{font-size:clamp(34px,5.2vw,56px)}h2{font-size:clamp(26px,3.2vw,34px)}
.w{max-width:1080px;margin:auto;padding:0 24px}
.bar{background:var(--a);color:#fff;text-align:center;padding:10px 16px;font-size:14px;font-weight:600}
header.nav-wrap{position:sticky;top:0;z-index:20;backdrop-filter:blur(14px);background:color-mix(in srgb,var(--bg) 86%,transparent);border-bottom:1px solid var(--line)}
nav{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:16px 0}
.logo{font-size:22px;display:flex;align-items:center;gap:8px}.nav-links{display:flex;align-items:center;gap:18px}
nav a{color:inherit;text-decoration:none;font-weight:500;font-size:15px;opacity:.85}nav a:hover{opacity:1;color:var(--a)}
#lang{border:1px solid var(--line);background:var(--card);color:inherit;border-radius:999px;padding:6px 13px;cursor:pointer;font:inherit;font-size:13px;font-weight:600}
.live-row{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-bottom:16px}
#live{font-size:13px;font-weight:600;display:inline-flex;align-items:center;gap:7px;padding:5px 12px;border-radius:999px;background:var(--card);border:1px solid var(--line)}
.dot{width:8px;height:8px;border-radius:50%;display:inline-block}.dot.on{background:#16a34a;box-shadow:0 0 0 4px #16a34a26}.dot.off{background:#dc2626}
.tag-pill{font-size:13px;font-weight:600;color:var(--mut);padding:5px 12px;border-radius:999px;background:color-mix(in srgb,var(--a) 10%,var(--card))}
.lead{margin:18px 0 18px;max-width:46ch;color:var(--mut);font-size:18px}.sig{margin-bottom:24px;font-size:15px}
.cta-row{display:flex;flex-wrap:wrap;gap:12px;align-items:center}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;background:var(--a);color:#fff;padding:13px 26px;border-radius:var(--r);text-decoration:none;font-weight:600;transition:transform .2s,filter .2s;box-shadow:0 10px 24px -10px var(--a)}
.btn:hover{filter:brightness(1.08);transform:translateY(-1px)}
.btn.ghost{background:var(--card);color:var(--ink);border:1px solid var(--line);box-shadow:none}
.hero{display:grid;grid-template-columns:1.05fr .95fr;gap:48px;align-items:center;padding:56px 0}
.shot{width:100%;height:420px;object-fit:cover;border-radius:calc(var(--r) + 6px);box-shadow:0 28px 60px -28px rgba(0,0,0,.28)}
.art{position:relative;overflow:hidden;border:1px solid var(--line);background:var(--card)}.art svg{position:absolute;inset:0;width:100%;height:100%}
.art-in{position:relative;z-index:1;height:100%;padding:34px;display:flex;flex-direction:column;justify-content:space-between}
.art-badge{align-self:flex-start;background:var(--card);border:1px solid var(--line);padding:7px 14px;border-radius:999px;font-size:13px;font-weight:600}
.art-mono{font-family:'${D.head}',Georgia,serif;font-size:112px;line-height:1;color:var(--a);opacity:.85;text-align:center}
.art-foot{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;border-top:1px solid var(--line);padding-top:14px}
.art-foot strong{font-size:16px}.art-foot span{font-size:13px;color:var(--mut)}
.ph{display:grid;place-items:center;background:color-mix(in srgb,var(--a) 12%,var(--card));color:var(--a);font:44px '${D.head}',Georgia,serif}
section{padding:56px 0;border-top:1px solid var(--line)}.sec-h{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin-bottom:26px}.sub-tag{font-size:14px;color:var(--mut);font-weight:600}
.list{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:22px}
article{background:var(--card);border:1px solid var(--line);border-radius:calc(var(--r) + 2px);overflow:hidden;display:flex;flex-direction:column;transition:transform .25s,box-shadow .25s}
article:hover{transform:translateY(-3px);box-shadow:0 18px 36px -22px rgba(0,0,0,.25)}
.pic{width:100%;height:190px;object-fit:cover}.card-b{padding:18px;display:flex;flex-direction:column;flex:1;gap:8px}
h3{display:flex;justify-content:space-between;align-items:baseline;gap:10px;font-size:18px}h3 b{color:var(--a);white-space:nowrap}h3 b.free{font-size:13px;padding:2px 8px;border-radius:999px;background:color-mix(in srgb,var(--a) 12%,transparent)}
article p{color:var(--mut);font-size:14px;flex:1}.act{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:8px}
button[data-add]{font:inherit;font-size:14px;font-weight:600;cursor:pointer;background:transparent;color:var(--ink);border:1px solid var(--a);border-radius:var(--r);padding:6px 15px;transition:all .2s}
button[data-add].picked,button[data-add]:hover{background:var(--a);color:#fff}
article a{color:var(--a);font-size:14px;font-weight:600;text-decoration:none}
.menu .hero{display:block;text-align:center}.menu .live-row,.menu .cta-row{justify-content:center}.menu .lead{margin-inline:auto}.menu .shot{margin-top:36px;max-height:360px}
.menu .list{grid-template-columns:repeat(auto-fit,minmax(330px,1fr));gap:18px}.menu article{flex-direction:row;align-items:center;padding:12px}.menu .pic{width:92px;height:92px;border-radius:var(--r);flex:none}
.gallery .hero{grid-template-columns:1fr;gap:28px}.gallery .hero>.shot{order:-1;height:440px}.gallery .pic{height:250px}
.spotlight .hero{background:linear-gradient(135deg,color-mix(in srgb,var(--a) 16%,var(--card)),var(--card));padding:44px;border-radius:calc(var(--r) + 8px);border:1px solid var(--line);margin-top:24px}
.h-flip .hero>.shot{order:-1}
.h-poster .hero{background:var(--a);color:#fff;padding:42px;margin-top:24px;border-radius:calc(var(--r) + 6px)}.h-poster .hero .lead,.h-poster .hero #live,.h-poster .hero .tag-pill{color:#15121f}.h-poster .hero .btn{background:#fff;color:#15121f;box-shadow:none}
.v-bold .btn:not(.ghost),.v-bold .bar,.v-bold button[data-add].picked,.v-bold #cart a{color:#12101b}
.about-p{max-width:64ch;font-size:17px;color:var(--mut);margin-top:14px}
.why{display:flex;flex-wrap:wrap;gap:10px;list-style:none;padding:0;margin-top:22px}.why li{border:1px solid var(--line);background:var(--card);border-radius:999px;padding:8px 16px;font-size:14px;font-weight:600}
.info{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:18px;margin-top:20px}
.info-card{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:20px}.info-card b{display:block;font-size:13px;color:var(--mut);margin-bottom:6px;text-transform:uppercase;letter-spacing:.05em}.info-card a{color:var(--a);font-weight:600;text-decoration:none}
footer{padding:32px 0 88px;color:var(--mut);font-size:14px;border-top:1px solid var(--line);display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px}
#cart{position:fixed;left:16px;right:16px;bottom:16px;max-width:520px;margin:auto;background:var(--ink);color:var(--bg);padding:12px 16px;border-radius:999px;display:flex;align-items:center;justify-content:space-between;gap:12px;box-shadow:0 20px 44px -12px rgba(0,0,0,.4);z-index:30}#cart[hidden]{display:none}
#cart span{font-size:14px;font-weight:600;padding-left:6px}#cart a{background:var(--a);color:#fff;padding:8px 16px;border-radius:999px;text-decoration:none;font-size:14px;font-weight:600}#cart button{background:none;border:0;color:inherit;opacity:.7;cursor:pointer;font-size:18px}
.wa-fab{position:fixed;right:20px;bottom:20px;width:54px;height:54px;border-radius:50%;background:#25D366;color:#fff;display:grid;place-items:center;text-decoration:none;font-size:24px;box-shadow:0 12px 28px -8px rgba(37,211,102,.6);z-index:25;transition:transform .2s}.wa-fab:hover{transform:scale(1.08)}
.rv{opacity:0;transform:translateY(16px);transition:opacity .55s ease,transform .55s ease}.rv.vis{opacity:1;transform:none}
@media(max-width:760px){.hero{grid-template-columns:1fr;padding:32px 0}.shot,.gallery .hero>.shot{height:270px}.nav-links a{display:none}.menu .list{grid-template-columns:1fr}}
@media(prefers-reduced-motion:reduce){.rv{opacity:1;transform:none;transition:none}}
</style></head>
<body class="${bodyCls}">
${bannerText ? `<div class="bar">${esc(bannerText)}</div>` : ''}
<header class="nav-wrap"><div class="w"><nav><span class="logo">${esc(k.icon)} ${name}</span><span class="nav-links"><a href="#list">${title}</a><a href="#about" data-en="About" data-hi="हमारे बारे में">About</a><a href="#visit" data-en="Visit" data-hi="संपर्क">Visit</a><button id="lang" type="button">हिन्दी</button></span></nav></div></header>
<main class="w">
  <div class="hero"><div>${head}</div>${heroMedia}</div>
  ${D.storyFirst ? story + sec : sec + story}
  <section id="visit" class="rv">
    <h2 data-en="Visit us" data-hi="हमसे मिलें">Visit us</h2>
    <div class="info">
      <div class="info-card"><b data-en="Address" data-hi="पता">Address</b><p>${esc(p.address || p.city)}</p><p style="margin-top:8px"><a href="${mapsUrl}" target="_blank" rel="noopener">Open in Maps →</a></p></div>
      <div class="info-card"><b data-en="Hours" data-hi="समय">Hours</b><p>${esc(p.hours)}</p></div>
      <div class="info-card"><b data-en="WhatsApp" data-hi="व्हाट्सऐप">WhatsApp</b><p><a href="${wa('Hi ' + p.name)}">+91 ${esc(p.phone)}</a></p></div>
    </div>
  </section>
  <footer><span>© ${name}${p.instagram ? ` · Instagram: ${esc(p.instagram)}` : ''}</span><span>Built with Shyft Studio</span></footer>
</main>
<div id="cart" hidden><span></span><div style="display:flex;gap:8px;align-items:center"><a href="#" target="_blank">WhatsApp</a><button id="cart-clr" type="button" aria-label="Clear">×</button></div></div>
<a class="wa-fab" href="${wa('Hi ' + p.name)}" target="_blank" aria-label="Chat on WhatsApp">💬</a>
<script>(${live})(${liveArgs})</script>
<script>(function(){
var lang='en',btn=document.getElementById('lang');
btn.onclick=function(){lang=lang==='en'?'hi':'en';document.documentElement.lang=lang;btn.textContent=lang==='en'?'हिन्दी':'English';document.querySelectorAll('[data-en][data-hi]').forEach(function(n){n.textContent=n.dataset[lang]})};
var rvs=document.querySelectorAll('.rv');
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('vis');io.unobserve(e.target)}})},{threshold:.08});rvs.forEach(function(el){io.observe(el)})}else{rvs.forEach(function(el){el.classList.add('vis')})}
var slug=${JSON.stringify(slug || '')};
if(slug){
  var isQr=new URLSearchParams(location.search).get('src')==='qr';
  fetch('/api/track',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({slug:slug,event:isQr?'qr':'view'})}).catch(function(){});
  document.querySelectorAll('a[href*="wa.me"]').forEach(function(a){a.addEventListener('click',function(){fetch('/api/track',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({slug:slug,event:'whatsapp'})}).catch(function(){})})});
}
})()</script>
</body></html>`;
}

render.TEMPLATES = TEMPLATES;
module.exports = render;
