// Seeds a demo site so reviewers can open /s/demo-chai-house immediately.
const fs=require('fs'),r=require('./render'),E=require('./engine');
(async()=>{const p={industry:'cafe',name:'Sharma Chai House',city:'Koregaon Park, Pune',services:['Coffee & Chai','Breakfast','Fresh Bakes'],vibe:'warm',special:['Family run','Fair prices'],signature:'Kulhad Chai',hours:'Every day · 8 am – 10 pm',years:'5+ years',phone:'9822012345'};
fs.mkdirSync('data',{recursive:true});fs.writeFileSync('data/db.json',JSON.stringify({sessions:{},sites:{'demo-chai-house':{html:r(p,await E.copy(p)),at:Date.now(),copySource:'template'}}}));console.log('seeded')})();
