// Whitelists and validates everything the owner can edit.
const TEXT={name:60,city:80,hours:80,headline:100,sub:200,about:800,notice:120,address:160,instagram:40,listTitle:40,accent:7,signature:60};
const photo=v=>typeof v==='string'&&v.length<400000&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v)?v:'';
module.exports=(p,e={})=>{const o={...p};
  for(const[k,n]of Object.entries(TEXT))if(typeof e[k]==='string')o[k]=e[k].trim().slice(0,n);
  for(const k of['name','city','hours'])if(!o[k])o[k]=p[k];
  const tel=String(e.phone||'').replace(/\D/g,'');if(tel.length>=10)o.phone=tel.slice(-10);
  if(Number.isInteger(e.look))o.look=e.look%1000;
  if('hero' in e)o.hero=photo(e.hero);
  if(Array.isArray(e.products))o.products=e.products.slice(0,12).map(i=>({name:String(i.name||'').slice(0,60),price:String(i.price||'').slice(0,12),desc:String(i.desc||'').slice(0,160),photo:photo(i.photo)})).filter(i=>i.name);
  return o};
