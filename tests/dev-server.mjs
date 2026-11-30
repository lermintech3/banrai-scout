// เซิร์ฟเวอร์ทดสอบในเครื่อง: เสิร์ฟ public/ + รัน functions/api/[[path]].js โดยใช้ SQLite (node:sqlite) แทน Cloudflare D1
// และจำลอง Google Apps Script (ที่เก็บรูป) ที่ /__gas — ใช้กับ tests/e2e.cjs
// รัน: node tests/dev-server.mjs  (Node 22 ขึ้นไป) แล้วเปิด http://localhost:8788
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import{DatabaseSync}from'node:sqlite';import{fileURLToPath,pathToFileURL}from'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.png':'image/png','.woff':'font/woff','.txt':'text/plain; charset=utf-8','.json':'application/json'};

// ---- D1 จำลองด้วย SQLite ----
class Stmt{constructor(db,sql,args){this.db=db;this.sql=sql;this.args=args||[]}
  bind(...a){return new Stmt(this.db,this.sql,a)}
  _s(){return this.db.prepare(this.sql)}
  async all(){return{success:true,results:this._s().all(...this.args),meta:{}}}
  async first(col){const r=this._s().get(...this.args);return r?(col?r[col]:{...r}):null}
  async run(){const r=this._s().run(...this.args);return{success:true,results:[],meta:{changes:Number(r.changes)}}}
  _exec(){return /^\s*(SELECT|WITH|PRAGMA)/i.test(this.sql)?{success:true,results:this._s().all(...this.args).map(x=>({...x})),meta:{}}:(r=>({success:true,results:[],meta:{changes:Number(r.changes)}}))(this._s().run(...this.args))}}
export function d1(file){const db=new DatabaseSync(file||':memory:');
  return{_db:db,prepare:sql=>new Stmt(db,sql),
    async batch(L){db.exec('BEGIN');try{const o=L.map(s=>s._exec());db.exec('COMMIT');return o}catch(e){db.exec('ROLLBACK');throw e}},
    async exec(sql){db.exec(sql);return{}}}}

export async function start({port=8788,dbFile,env={}}={}){
  const DB=d1(dbFile);DB._db.exec(fs.readFileSync(path.join(ROOT,'schema.sql'),'utf8'));
  const{onRequest}=await import(pathToFileURL(path.join(ROOT,'functions/api/[[path]].js')).href+'?t='+Date.now());
  const GAS=new Map(),GAS_KEY='test-key',PUSH=[],WAIT=[];let seq=0;
  const E={DB,ADMIN_PASSWORD:'admin',GAS_URL:`http://127.0.0.1:${port}/__gas`,GAS_KEY,PUSH_ANY_ENDPOINT:'1',...env};
  const srv=http.createServer(async(req,res)=>{
    const u=new URL(req.url,'http://x'),chunks=[];for await(const c of req)chunks.push(c);const body=Buffer.concat(chunks);
    try{
      if(u.pathname==='/__gas'){   // จำลอง Code.gs
        const p=JSON.parse(body.toString()||'{}');let o;
        if(p.key!==GAS_KEY)o={ok:false,error:'รหัส KEY ไม่ถูกต้อง'};
        else if(p.action==='save'){const id='f'+(++seq).toString().padStart(4,'0')+'x'+Math.random().toString(36).slice(2,10);GAS.set(id,{mime:p.mime,data:p.data,name:p.name});o={ok:true,id}}
        else if(p.action==='get'){const f=GAS.get(p.id);o=f?{ok:true,mime:f.mime,data:f.data}:{ok:false,error:'ไม่พบไฟล์'}}
        else if(p.action==='del'){o={ok:GAS.delete(p.id)}}else o={ok:false,error:'?'};
        res.writeHead(200,{'content-type':'application/json'});return res.end(JSON.stringify(o))}
      if(u.pathname.startsWith('/__push/')){PUSH.push({path:u.pathname,headers:req.headers,body});res.writeHead(201);return res.end()}   // จำลองบริการ push ของเบราว์เซอร์
      if(u.pathname.startsWith('/api/')){
        const r=new Request('http://localhost'+req.url,{method:req.method,headers:req.headers,body:['GET','HEAD'].includes(req.method)?undefined:body});
        const out=await onRequest({request:r,env:E,waitUntil:p=>WAIT.push(p),params:{path:u.pathname.slice(5).split('/').filter(Boolean).map(decodeURIComponent)}});
        res.writeHead(out.status,Object.fromEntries(out.headers));return res.end(Buffer.from(await out.arrayBuffer()))}
      let f=path.join(ROOT,'public',decodeURIComponent(u.pathname));if(u.pathname.endsWith('/'))f=path.join(f,'index.html');
      if(!f.startsWith(path.join(ROOT,'public'))||!fs.existsSync(f)){res.writeHead(404);return res.end('not found')}
      res.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});res.end(fs.readFileSync(f))}
    catch(e){console.error(e);res.writeHead(500,{'content-type':'application/json'});res.end(JSON.stringify({error:String(e.message||e)}))}});
  await new Promise(ok=>srv.listen(port,'127.0.0.1',ok));
  return{url:`http://127.0.0.1:${port}`,db:DB,gas:GAS,push:PUSH,settle:()=>Promise.all(WAIT.splice(0)),close:()=>new Promise(ok=>srv.close(ok))}}

if(import.meta.url===pathToFileURL(process.argv[1]).href){const s=await start({dbFile:process.argv[2]});console.log('พร้อมที่',s.url,'· ผู้ดูแล: admin · ครู: 123456')}
