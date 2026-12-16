const t=require('node:test'),a=require('node:assert'),E=require('./engine'),R=require('./render');
t('interview asks every slot once and then stops',()=>{let p={},n=0;const ans={industry:'cafe',name:'X',city:'Pune',services:['Breakfast'],vibe:'warm',hours:'h',years:'5+ years',phone:'9822012345'};
 while(E.next(p)){p=E.answer(p,E.next(p).key,ans[E.next(p).key]);n++}a.equal(n,8)});
t('phone validation rejects short numbers',()=>a.throws(()=>E.answer({industry:'cafe'},'phone','123')));
t('all templates render valid, escaped HTML',async()=>{const p={industry:'salon',name:'<b>Z</b>',city:'Pune',services:['Colour'],vibe:'warm',hours:'h',years:'1–5 years',phone:'9822012345'};
 for(const k of Object.keys(R.TEMPLATES)){const h=R(p,await E.copy(p),{tpl:k});a.ok(h.includes('&lt;b&gt;')&&!h.includes('<b>Z</b>'))}});
