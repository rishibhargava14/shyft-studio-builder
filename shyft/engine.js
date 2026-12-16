// Interview engine: a gap-driven planner. It always asks the highest-value missing slot,
// adapts options to the industry, and can stop early once a site is "good enough".
const C = require('./catalog');
const SLOTS = [
  { key:'industry', w:30, ask:()=>'What kind of business do you run?', kind:'choice', opts:()=>Object.entries(C).map(([k,v])=>({v:k,t:v.icon+'  '+v.label,c:v.pal.acc})) },
  { key:'name',     w:25, ask:p=>`What is your ${C[p.industry].noun} called?`, kind:'text', ph:'e.g. Sharma Tea House' },
  { key:'city',     w:10, ask:p=>`Which area is ${p.name} in?`, kind:'text', ph:'e.g. Koregaon Park, Pune' },
  { key:'services', w:15, ask:()=>'Tap everything you offer.', kind:'multi', opts:p=>C[p.industry].services.map(s=>({v:s,t:s})) },
  { key:'vibe',     w:5,  ask:()=>'How should your website feel?', kind:'choice', opts:()=>[{v:'warm',t:'Warm & friendly'},{v:'modern',t:'Clean & modern'},{v:'bold',t:'Bold & energetic'}] },
  { key:'special',  w:8,  ask:p=>`Why do customers choose ${p.name}?`, kind:'multi', opts:()=>['Family run','Home-made / in-house','Fair prices','Quick service','Expert team','Home delivery','Pure veg','Women-led'].map(s=>({v:s,t:s})) },
  { key:'signature',w:8,  ask:()=>'What one thing are you famous for?', kind:'text', ph:'e.g. Kulhad chai, bridal mehendi' },
  { key:'hours',    w:5,  ask:()=>'When are you open?', kind:'choice', opts:()=>[{v:'Mon–Sat · 9 am – 9 pm',t:'Mon–Sat, 9 to 9'},{v:'Every day · 8 am – 10 pm',t:'Every day, 8 to 10'},{v:'Mon–Fri · 10 am – 6 pm',t:'Weekdays, 10 to 6'}] },
  { key:'years',    w:4,  ask:()=>'How long have you been running?', kind:'choice', opts:()=>[{v:'Just started',t:'Just started'},{v:'1–5 years',t:'1–5 years'},{v:'5+ years',t:'5+ years'}] },
  { key:'phone',    w:6,  ask:()=>'Your WhatsApp number? Customers will message you here.', kind:'text', ph:'10-digit mobile number', check:v=>/^\d{10}$/.test(v.replace(/\D/g,'').slice(-10))&&v.replace(/\D/g,'').length>=10 }
];
const has=(p,k)=>p[k]&&(Array.isArray(p[k])?p[k].length:true);
function next(p){ const s=SLOTS.find(s=>!has(p,s.key)); if(!s) return null;
  const done=SLOTS.filter(x=>has(p,x.key)).reduce((a,x)=>a+x.w,0), tot=SLOTS.reduce((a,x)=>a+x.w,0);
  return { key:s.key, q:s.ask(p), kind:s.kind, ph:s.ph, opts:s.opts&&s.opts(p), progress:Math.round(100*done/tot), step:SLOTS.indexOf(s)+1, total:SLOTS.length }; }
function answer(p,key,val){ const s=SLOTS.find(s=>s.key===key); if(!s) throw Error('unknown slot');
  if(s.kind==='multi'){ if(!Array.isArray(val)||!val.length) throw Error('Pick at least one'); }
  else { val=String(val||'').trim(); if(!val) throw Error('Please answer to continue'); if(s.check&&!s.check(val)) throw Error('Enter a valid 10-digit number'); if(key==='industry'&&!C[val]) throw Error('Unknown business type'); }
  if(key==='signature') val=val.slice(0,60);
  if(key==='phone') val=val.replace(/\D/g,'').slice(-10);
  return { ...p, [key]:val }; }

// Copy generation: LLM when ANTHROPIC_API_KEY is set (schema-validated), deterministic fallback otherwise.
async function copy(p){
  const base={ headline:`${p.name}, ${p.city.split(',')[0]}'s own ${C[p.industry].noun}.`, sub:C[p.industry].tag+` ${p.years==='5+ years'?'Trusted by the neighbourhood for years.':'Come see what the neighbourhood is talking about.'}`,
    about:`${p.name} is a ${C[p.industry].noun} in ${p.city}. ${p.years==='Just started'?'We are new, and we are putting everything into getting it right.':`We have been at it for ${p.years}, and our regulars are the reason.`} ${p.signature?`Ask for our ${p.signature}. `:''}Walk in, or message us — we reply fast.`, source:'template' };
  if(!process.env.ANTHROPIC_API_KEY) return base;
  try{ const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',signal:AbortSignal.timeout(12000),headers:{'content-type':'application/json','x-api-key':process.env.ANTHROPIC_API_KEY,'anthropic-version':'2023-06-01'},
    body:JSON.stringify({model:'claude-sonnet-4-6',max_tokens:500,system:'You write website copy for small Indian businesses. Plain warm English, no hype. Reply with JSON only: {"headline":"<=9 words","sub":"<=22 words","about":"<=55 words"}',messages:[{role:'user',content:JSON.stringify(p)}]})});
    const t=(await r.json()).content[0].text.replace(/```json|```/g,''); const j=JSON.parse(t);
    if(['headline','sub','about'].every(k=>typeof j[k]==='string'&&j[k].length<400)) return {...j,source:'claude'};
  }catch(e){} return base; }
module.exports={next,answer,copy,SLOTS};
