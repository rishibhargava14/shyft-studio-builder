// Durable storage: PostgreSQL on Render; atomic JSON file for local development only.
const fs=require('fs'),path=require('path');
const FILE=path.join(__dirname,'data/db.json');
let pool=null,cache={sessions:{},sites:{}};
async function init(){
  if(process.env.DATABASE_URL){
    const {Pool}=require('pg');
    pool=new Pool({connectionString:process.env.DATABASE_URL,ssl:process.env.DATABASE_SSL==='false'?false:{rejectUnauthorized:false},max:5,idleTimeoutMillis:30000});
    await pool.query('CREATE TABLE IF NOT EXISTS shyft_state (id integer PRIMARY KEY CHECK (id=1), data jsonb NOT NULL, updated_at timestamptz NOT NULL DEFAULT now())');
    const r=await pool.query('SELECT data FROM shyft_state WHERE id=1');
    if(r.rowCount) cache=r.rows[0].data;
    else {
      try{cache=JSON.parse(fs.readFileSync(FILE,'utf8'))}catch{}
      await pool.query('INSERT INTO shyft_state(id,data) VALUES(1,$1::jsonb)',[JSON.stringify(cache)]);
    }
  } else {
    try{cache=JSON.parse(fs.readFileSync(FILE,'utf8'))}catch{cache={sessions:{},sites:{}}}
  }
  cache.sessions ||= {}; cache.sites ||= {}; cache.analytics ||= {};
  return cache;
}
async function save(){
  if(pool) await pool.query('UPDATE shyft_state SET data=$1::jsonb,updated_at=now() WHERE id=1',[JSON.stringify(cache)]);
  else {fs.mkdirSync(path.dirname(FILE),{recursive:true});fs.writeFileSync(FILE+'.tmp',JSON.stringify(cache,null,1));fs.renameSync(FILE+'.tmp',FILE)}
}
function data(){return cache}
async function close(){if(pool)await pool.end()}
module.exports={init,save,data,close};
