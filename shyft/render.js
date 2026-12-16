// Pure renderer: profile + copy + template -> one self-contained HTML file.
const C=require('./catalog'),dna=require('./dna'),live=require('./live');const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TEMPLATES={classic:'Classic',menu:'Menu',gallery:'Gallery'};
const img=(src,label,cls)=>src?`<img class="${cls}" src="${esc(src)}" alt="${esc(label)}">`:`<div class="${cls} ph">${esc(String(label).slice(0,1))}</div>`;
function render(p,c,{tpl}={}){if(!TEMPLATES[tpl])tpl='classic';
 const k=C[p.industry],name=esc(p.name),wa=t=>`https://wa.me/91${esc(p.phone)}?text=${encodeURIComponent(t)}`;
 const D=dna(p,k.pal),accent=/^#[0-9a-f]{6}$/i.test(p.accent)?p.accent:D.auto;
 const items=p.products?.length?p.products:p.services.map(n=>({name:n}));
 const title=esc(p.listTitle||(['cafe','restaurant','bakery'].includes(p.industry)?'Our menu':'What we offer'));
 const list=items.map(i=>`<article>${tpl==='menu'&&!i.photo?'':img(i.photo,i.name,'pic')}<div><h3><span>${esc(i.name)}</span>${i.price?`<b>₹${esc(i.price)}</b>`:''}</h3>${i.desc?`<p>${esc(i.desc)}</p>`:''}<button data-add="${esc(i.name)}" data-price="${esc(String(i.price||'').replace(/[^0-9.]/g,''))}">Add</button> <a href="${wa('Hi, I am interested in '+i.name)}">Enquire</a></div></article>`).join('');
 const head=`<p id="live"></p><h1>${esc(p.headline||c.headline)}</h1><p class="lead">${esc(p.sub||c.sub)}</p>${p.signature?`<p class="sig">Ask for our <b>${esc(p.signature)}</b></p>`:''}<a class="btn" href="${wa('Hi '+p.name)}">${esc(k.cta)}</a>`;
 const sec=`<section id="list"><h2>${title}</h2><div class="list">${list}</div></section>`;
 const story=`<section id="about"><h2>${p.special?.length?'Why people come to us':'About us'}</h2><p style="max-width:62ch">${esc(p.about||c.about)}</p>${p.special?.length?`<ul class="why">${p.special.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}</section>`;
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${name} · ${esc(p.city)}</title><meta name="description" content="${esc(p.sub||c.sub)}">
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'LocalBusiness',name:p.name,address:p.address||p.city,telephone:'+91'+p.phone}).replace(/</g,'\\u003c')}</script><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${D.head.replace(/ /g,'+')}&family=${D.body.replace(/ /g,'+')}&display=swap"><style>:root{--a:${accent};--bg:${D.bg};--ink:${D.ink};--line:${D.line};--r:${D.r}}*{box-sizing:border-box;margin:0}html{scroll-behavior:smooth}body{font:16px/1.65 '${D.body}',system-ui,sans-serif;background:var(--bg);color:var(--ink)}
h1,h2,.logo{font-family:'${D.head}',Georgia,serif;font-weight:500;line-height:1.15}h1{font-size:clamp(34px,5.5vw,58px)}h2{font-size:30px;margin-bottom:28px}
.w{max-width:1040px;margin:auto;padding:0 24px}.bar{background:var(--a);color:#fff;text-align:center;padding:8px 16px;font-size:14px}
nav{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:18px 0;border-bottom:1px solid var(--line)}.logo{font-size:23px}nav a{color:inherit;text-decoration:none;margin-left:22px}
.btn{display:inline-block;background:var(--a);color:#fff;padding:12px 24px;border-radius:var(--r);text-decoration:none;transition:filter .2s}.btn:hover{filter:brightness(1.12)}.lead{margin:18px 0 26px;max-width:44ch;opacity:.82}
.hero{display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:center;padding:64px 0}.shot{width:100%;height:420px;object-fit:cover;border-radius:var(--r)}
.ph{display:grid;place-items:center;background:color-mix(in srgb,var(--a) 12%,var(--bg));color:var(--a);font:56px Georgia,serif}
section{padding:60px 0;border-top:1px solid var(--line)}.list{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:28px}.pic{width:100%;height:200px;object-fit:cover;border-radius:var(--r);margin-bottom:12px}
h3{display:flex;justify-content:space-between;gap:12px;font-size:18px}h3 b{color:var(--a)}article p{opacity:.75;font-size:15px}article a{color:var(--a);font-size:14px}
.menu .hero{display:block;text-align:center}.menu .lead{margin-inline:auto}.menu .shot{margin-top:40px}.menu .list{grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:24px 56px}.menu article{display:flex;gap:16px;border-bottom:1px dotted #bbb;padding-bottom:16px}.menu article>div{flex:1}.menu .pic{width:88px;height:88px;flex:none}
.gallery .hero{grid-template-columns:1fr;gap:28px}.gallery .hero>.shot{order:-1;height:480px}.gallery .pic{height:300px}
.info{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:24px}footer{padding:28px 0;opacity:.65;font-size:14px}
@media(max-width:720px){.hero{grid-template-columns:1fr;padding:36px 0}.shot,.gallery .hero>.shot{height:260px}nav span a:not(.btn){display:none}.menu .list{grid-template-columns:1fr}}
.flip .shot,.h-flip .hero>.shot{order:-1}.h-poster .hero{background:var(--a);color:var(--bg);padding:40px;margin-top:24px;border-radius:var(--r)}.h-poster .hero .btn{background:var(--bg);color:var(--ink)}
.v-bold .btn,.v-bold .bar,.v-bold #cart{color:#15121f}.v-bold h1{text-transform:uppercase}
#live{font-size:14px;margin-bottom:10px}.sig{margin-bottom:18px}button[data-add]{font:inherit;font-size:14px;cursor:pointer;background:none;color:inherit;border:1px solid var(--a);border-radius:var(--r);padding:4px 16px;margin:8px 10px 0 0}
.why{display:flex;flex-wrap:wrap;gap:10px;list-style:none;padding:0;margin-top:20px}.why li{border:1px solid var(--a);border-radius:var(--r);padding:8px 14px}
#cart{position:fixed;left:16px;right:16px;bottom:16px;max-width:420px;margin:auto;text-align:center}#cart[hidden]{display:none}</style></head>
<body class="${tpl} v-${D.vibe} h-${D.hero}">${p.notice?`<div class="bar">${esc(p.notice)}</div>`:''}<div class="w"><nav><span class="logo">${name}</span><span><a href="#list">${title}</a><a href="#about">About</a><a href="#visit">Visit</a></span></nav>
<div class="hero"><div>${head}</div>${img(p.hero,p.name,'shot')}</div>
${D.storyFirst?story+sec:sec+story}
<section id="visit"><h2>Visit us</h2><div class="info"><div><b>Address</b><p>${esc(p.address||p.city)}</p></div><div><b>Hours</b><p>${esc(p.hours)}</p></div><div><b>WhatsApp</b><p><a href="${wa('Hi')}">${esc(p.phone)}</a></p></div></div></section>
<footer>© ${name}${p.instagram?` · Instagram: ${esc(p.instagram)}`:''}</footer></div><a class="btn" id="cart" hidden></a><script>(${live})(${JSON.stringify(String(p.phone).replace(/\D/g,''))},${JSON.stringify(String(p.hours||'')).replace(/</g,'\\u003c')})</script></body></html>`}
render.TEMPLATES=TEMPLATES;module.exports=render;
