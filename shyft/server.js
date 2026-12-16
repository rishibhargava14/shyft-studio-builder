// Zero-dependency server. State is server-side (resumable): owners can close the tab and continue tomorrow.
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const E=require('./engine'),render=require('./render'),edit=require('./edit'),poster=require('./poster'),STORE=require('./store');
let db=STORE.data(); const save=()=>STORE.save();
const body=r=>new Promise(res=>{let b='';r.on('data',c=>{b+=c;if(b.length>6e6)r.destroy()});r.on('end',()=>{try{res(JSON.parse(b||'{}')||{})}catch{res({})}})});
const json=(s,c,d)=>{s.writeHead(c,{'content-type':'application/json'});s.end(JSON.stringify(d))};
const slug=n=>(n.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,30)||'site')+'-'+crypto.randomBytes(2).toString('hex');
const own=(o,k)=>Object.hasOwn(o,k)?o[k]:undefined; const rate=new Map(); const limited=ip=>{const n=(rate.get(ip)||0)+1;rate.set(ip,n);return n>300}; setInterval(()=>rate.clear(),6e4).unref();
const zlib=require('zlib');const log=(o)=>console.log(JSON.stringify({t:new Date().toISOString(),...o}));
const html=(q,s,str,h={})=>{const et='"'+crypto.createHash('md5').update(str).digest('hex').slice(0,16)+'"';if(q.headers['if-none-match']===et){s.writeHead(304);return s.end()}
 const gz=/gzip/.test(q.headers['accept-encoding']||'');s.writeHead(200,{'content-type':'text/html; charset=utf-8',etag:et,'cache-control':'no-cache',...(gz?{'content-encoding':'gzip',vary:'accept-encoding'}:{}),...h});s.end(gz?zlib.gzipSync(str):str)};
const srv=http.createServer(async(q,s)=>{ try{
  const rid=crypto.randomBytes(4).toString('hex'),t0=Date.now();s.setHeader('x-request-id',rid);s.setHeader('x-content-type-options','nosniff');s.setHeader('referrer-policy','strict-origin-when-cross-origin');s.setHeader('x-frame-options','SAMEORIGIN');
  s.on('finish',()=>log({rid,m:q.method,u:q.url.split('?')[0],st:s.statusCode,ms:Date.now()-t0}));
  if(q.url==='/healthz')return json(s,200,{ok:true,sites:Object.keys(db.sites).length,up:Math.round(process.uptime())});
  if(limited(String(q.headers['x-forwarded-for']||q.socket.remoteAddress).split(',').pop().trim())) return json(s,429,{error:'Slow down a little.'});
  const u=new URL(q.url,'http://x'),p=u.pathname;
  if(p==='/api/start'&&q.method==='POST'){const id=crypto.randomUUID();db.sessions[id]={profile:{},t:Date.now()};await save();return json(s,200,{id,next:E.next({})})}
  if(p==='/api/resume'&&q.method==='POST'){const b=await body(q),ss=own(db.sessions,b.id);return ss?json(s,200,{next:E.next(ss.profile),profile:ss.profile}):json(s,404,{})}
  if(p==='/api/answer'&&q.method==='POST'){const b=await body(q),ss=own(db.sessions,b.id);if(!ss)return json(s,404,{error:'Session expired — start again.'});
    try{ss.profile=E.answer(ss.profile,b.key,b.value)}catch(e){return json(s,422,{error:e.message,next:E.next(ss.profile)})} await save();
    const n=E.next(ss.profile);return json(s,200,{next:n,profile:ss.profile,preview:null})}
  if(p==='/api/edit'&&q.method==='POST'){const b=await body(q),ss=own(db.sessions,b.id);if(!ss||E.next(ss.profile))return json(s,404,{error:'Session expired.'});
    const old=ss.profile;ss.profile=edit(old,b.edits);
    if(!ss.copy||old.name!==ss.profile.name||old.city!==ss.profile.city){const{industry,name,city,services,vibe,hours,years,special,signature}=ss.profile;ss.copy=await E.copy({industry,name,city,services,vibe,hours,years,special,signature})}if(b.tpl)ss.tpl=b.tpl;await save();return json(s,200,{profile:ss.profile,copy:ss.copy,tpl:ss.tpl||'classic',html:render(ss.profile,ss.copy,{tpl:ss.tpl})})}
  if(p==='/api/preview'&&q.method==='POST'){const b=await body(q);const ss=own(db.sessions,b.id);return ss?json(s,200,{html:await prev(ss.profile,b.tpl)}):json(s,404,{})}
  if(p==='/api/publish'&&q.method==='POST'){const b=await body(q),ss=own(db.sessions,b.id);if(!ss||E.next(ss.profile))return json(s,400,{error:'Finish the questions first.'});
    const c=ss.copy||await E.copy(ss.profile);ss.slug=ss.slug||slug(ss.profile.name);db.sites[ss.slug]={html:render(ss.profile,c,{tpl:b.tpl,slug:ss.slug}),tpl:b.tpl||'classic',at:Date.now(),name:ss.profile.name,signature:ss.profile.signature,copySource:c.source,views:0,whatsappClicks:0};await save();return json(s,200,{url:'/s/'+ss.slug,slug:ss.slug,copy:c.source})}
  const pm=p.match(/^\/s\/([a-z0-9-]+)\/poster$/);if(pm){const x=own(db.sites,pm[1]);if(!x){s.writeHead(404);return s.end('Site not found')}return html(q,s,poster(x,pm[1]))}
  if(p==='/api/track'&&q.method==='POST'){const b=await body(q),x=own(db.sites,String(b.slug||''));if(!x)return json(s,404,{error:'Site not found'});x.views=(x.views||0)+ (b.event==='view'?1:0);x.whatsappClicks=(x.whatsappClicks||0)+(b.event==='whatsapp'?1:0);await save();return json(s,200,{ok:true})}
  if(p==='/api/stats'&&q.method==='POST'){const b=await body(q),x=own(db.sites,String(b.slug||''));if(!x)return json(s,404,{});return json(s,200,{views:x.views||0,whatsappClicks:x.whatsappClicks||0})}
  if(p.startsWith('/s/')){const x=own(db.sites,p.slice(3));if(!x){s.writeHead(404);return s.end('Site not found')}
    return html(q,s,x.html,u.searchParams.has('dl')?{'content-disposition':`attachment; filename="${p.slice(3)}.html"`}:{})}
  const f=path.join(__dirname,'public',p==='/'?'index.html':p.replace(/\.\./g,''));
  if(fs.existsSync(f)&&fs.statSync(f).isFile())return html(q,s,fs.readFileSync(f,'utf8'))
  s.writeHead(404);s.end('Not found');
}catch(e){console.error(e);log({err:e.message});json(s,500,{error:'Something went wrong on our side. Your answers are saved.'})}});
STORE.init().then(()=>{db=STORE.data();srv.listen(process.env.PORT||3000,()=>log({msg:'listening',port:process.env.PORT||3000,storage:process.env.DATABASE_URL?'postgres':'local-json'}))}).catch(e=>{console.error('Storage initialization failed:',e);process.exit(1)});
for(const sg of['SIGTERM','SIGINT'])process.on(sg,()=>{log({msg:'shutting down'});srv.close(async()=>{await save();await STORE.close();process.exit(0)});setTimeout(()=>process.exit(1),5000).unref()});
async function prev(p,tpl){const C=require('./catalog');const f={name:'Your Business',city:'Your City',services:['Service'],vibe:'warm',hours:'—',years:'1–5 years',phone:'9999999999',...p};return render(f,await E.copy(f),{tpl})}
