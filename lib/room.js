// ห้องลูกเสือ (สำหรับนักเรียน)
//  /api/st/*   ฝั่งนักเรียน — เข้าระบบด้วยรหัสนักเรียน + PIN 4 หลัก (token จำไว้ 30 วัน) · เห็นเฉพาะข้อมูลของตัวเอง + ยอดดาวรวมของแต่ละหมู่
//  /api/tw/*   ฝั่งครู — ตรวจงาน ภารกิจ แบบทดสอบ ใบสมัครกิจกรรม รีเซ็ต PIN
//  /api/img/<fileId>  แสดงรูป (ครู/ผู้ดูแล หรือนักเรียนเจ้าของงาน) — รูปเก็บใน Google Drive ผ่าน Google Apps Script (GAS_URL, GAS_KEY) · D1 เก็บแค่ fileId
import{PUSH_SQL,okEndpoint,vapidKeys,notify,flushPush}from'./push.js';
import{ADV_SQL,ADV_TABLES_BY_MID,advSt,advTw}from'./adv.js';
export const J=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json','cache-control':'no-store'}});
const DAY=864e5,ITER=20000,MAXF=5,LOCKM=10;
const bkk=(t=Date.now())=>new Date(t+7*36e5).toISOString();           // เวลาประเทศไทย
const today=()=>bkk().slice(0,10),stamp=()=>bkk().slice(0,16).replace('T',' ');
const S=(v,n=1000)=>String(v==null?'':v).trim().slice(0,n);
const N=(v,a,b,d)=>{v=Math.round(+v);return isFinite(v)?Math.min(b,Math.max(a,v)):d};
const js=(s,d)=>{try{const x=JSON.parse(s||'');return x==null?d:x}catch(e){return d}};
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const rnd=n=>hex(crypto.getRandomValues(new Uint8Array(n)));
const sha=async s=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));
const nid=()=>Date.now().toString(36)+rnd(4);
// PIN เก็บแบบ PBKDF2-SHA256 + salt สุ่มรายคน (ไม่เก็บตัวเลข PIN)
async function pinHash(pin,salt,it){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveBits']);
  return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode(salt),iterations:it||ITER},k,256))}
const cfgOf=async db=>js((await db.prepare("SELECT value FROM cfg WHERE key='main'").first()||{}).value,{});
const gs=c=>N(c.goodStars,0,20,1);   // ดาวต่อบันทึกความดี 1 ครั้ง (ค่าเริ่มต้น 1)
const one=(db,q,...a)=>db.prepare(q).bind(...a).first();
const all=async(db,q,...a)=>(await db.prepare(q).bind(...a).all()).results;
// ลูกเล่นห้องลูกเสือ (ผู้ดูแลเปิด/ปิดได้ที่ ตั้งค่า): มินิเกม · เช็กอินรายวัน (+ดาวเมื่อครบทุก 7 วันติดกัน ถ้าตั้งไว้)
const funCfg=c=>{const f=c.fun||{};return{games:f.games===0?0:1,ci:f.ci===0?0:1,ciStars:N(f.ciStars,0,10,0),adv:f.adv===0?0:1,dq:f.dq===0?0:1}};   // adv = ผจญภัยลูกเสือ (lib/adv.js) · dq = ภารกิจประจำวัน + คำถามประจำวัน
const GAMES=['knot','dir','fast','catch','pack','order'];
const funOf=async(db,mid)=>{const r=await one(db,'SELECT prefs,ci,games,dq FROM st_fun WHERE mid=?',mid)||{};return{prefs:js(r.prefs,null),ci:js(r.ci,{}),games:js(r.games,{}),dq:js(r.dq,{})}};
// ภารกิจประจำวัน: เช็กอิน · คำถามประจำวัน · เกมประจำวัน (เลือกตามวัน+คน เป้าหมายตามประเภทกอง [สำรอง, สามัญ])
// ทำครบทุกข้อได้ “ตราประทับ” วันละ 1 ดวงในสมุดตราประทับ — ไม่ได้ดาว · st_fun.dq = {d,ok,n,c,h:[วันที่ได้ตรา],sn}
const QGOAL={knot:[50,70],dir:[80,120],fast:[5,8],catch:[15,25],pack:[90,120],order:[60,70]};
const qHash=s=>{let h=7;for(const ch of String(s))h=(Math.imul(h,31)+ch.charCodeAt(0))>>>0;return h};
export function questOf(F,f,mid,ty,td){if(!F.dq)return null;const L=[],dq=f.dq||{},G=f.games||{};
  if(F.ci)L.push({k:'ci',done:(f.ci||{}).last===td?1:0});
  L.push({k:'dq',done:dq.d===td?1:0});
  if(F.games){const g=GAMES[qHash(td+'|'+mid)%GAMES.length],goal=QGOAL[g][ty==='c'?0:1],o=G[g]||{},day=o.last===td?+o.day||0:0;L.push({k:'g',g,goal,day,done:day>=goal?1:0})}
  return{d:td,L,all:L.every(x=>x.done)?1:0,stamped:(Array.isArray(dq.h)?dq.h:[]).includes(td)?1:0}}
async function questStamp(db,cfg,me){const f=await funOf(db,me.id),td=today(),q=questOf(funCfg(cfg),f,me.id,me.uty,td);
  if(!q||!q.all||q.stamped)return{quest:q,dq:f.dq,stamp:0};
  const dq=f.dq||{},o={...dq,h:[...(Array.isArray(dq.h)?dq.h:[]).filter(x=>x>=addD(td,-70)),td],sn:(+dq.sn||0)+1};
  await db.prepare('INSERT INTO st_fun(mid,dq,upd) VALUES(?,?,?) ON CONFLICT(mid) DO UPDATE SET dq=excluded.dq,upd=excluded.upd').bind(me.id,JSON.stringify(o),stamp()).run();
  return{quest:{...q,stamped:1},dq:o,stamp:1}}
const addStar=(db,id,mid,src,ref,n,note,who)=>db.prepare('INSERT OR IGNORE INTO stars(id,mid,src,ref,n,d,note,who) VALUES(?,?,?,?,?,?,?,?)').bind(id,mid,src,ref,n,today(),S(note,200),S(who,100)).run();

// ---------- ตาราง (สร้างอัตโนมัติจาก migrate() — ดู schema.sql) ----------
export const ROOM_SQL=[
  "CREATE TABLE IF NOT EXISTS st_auth(mid TEXT PRIMARY KEY,salt TEXT,hash TEXT,it INTEGER,fails INTEGER DEFAULT 0,lock INTEGER DEFAULT 0,updated TEXT)",
  "ALTER TABLE st_auth ADD COLUMN self INTEGER DEFAULT 0","ALTER TABLE st_auth ADD COLUMN seen TEXT","ALTER TABLE quizzes ADD COLUMN opened TEXT","ALTER TABLE regs ADD COLUMN okat TEXT",
  "CREATE TABLE IF NOT EXISTS st_tok(tok TEXT PRIMARY KEY,mid TEXT,exp INTEGER)","CREATE INDEX IF NOT EXISTS ix_tok_mid ON st_tok(mid)",
  "CREATE TABLE IF NOT EXISTS stars(id TEXT PRIMARY KEY,mid TEXT,src TEXT,ref TEXT,n INTEGER,d TEXT,note TEXT,who TEXT)","CREATE INDEX IF NOT EXISTS ix_star_mid ON stars(mid)",
  "CREATE TABLE IF NOT EXISTS missions(id TEXT PRIMARY KEY,title TEXT,body TEXT,units TEXT,stars INTEGER DEFAULT 1,due TEXT,photo INTEGER DEFAULT 0,active INTEGER DEFAULT 1,who TEXT,created TEXT)",
  "CREATE TABLE IF NOT EXISTS subs(id TEXT PRIMARY KEY,mission TEXT,mid TEXT,txt TEXT,photo TEXT,st TEXT,cmt TEXT,rv TEXT,at TEXT,rat TEXT)","CREATE INDEX IF NOT EXISTS ix_sub_m ON subs(mission)","CREATE INDEX IF NOT EXISTS ix_sub_mid ON subs(mid)",
  "CREATE TABLE IF NOT EXISTS goods(id TEXT PRIMARY KEY,mid TEXT,d TEXT,txt TEXT,photo TEXT,st TEXT,cmt TEXT,rv TEXT,at TEXT,rat TEXT)","CREATE INDEX IF NOT EXISTS ix_gd_mid ON goods(mid)",
  "CREATE TABLE IF NOT EXISTS quizzes(id TEXT PRIMARY KEY,title TEXT,ty TEXT,qs TEXT,pass INTEGER DEFAULT 60,stars INTEGER DEFAULT 1,active INTEGER DEFAULT 0,sample INTEGER DEFAULT 0,who TEXT,created TEXT)",
  "CREATE TABLE IF NOT EXISTS qtries(id TEXT PRIMARY KEY,quiz TEXT,mid TEXT,best INTEGER,total INTEGER,tries INTEGER,passed INTEGER DEFAULT 0,last TEXT)","CREATE INDEX IF NOT EXISTS ix_qt_mid ON qtries(mid)",
  "CREATE TABLE IF NOT EXISTS regs(id TEXT PRIMARY KEY,act TEXT,mid TEXT,st TEXT,at TEXT,who TEXT)","CREATE INDEX IF NOT EXISTS ix_rg_act ON regs(act)",
  "CREATE TABLE IF NOT EXISTS st_prof(mid TEXT PRIMARY KEY,av TEXT,upd TEXT)",
  "CREATE TABLE IF NOT EXISTS autos(id TEXT PRIMARY KEY,title TEXT,body TEXT,units TEXT,stars INTEGER DEFAULT 1,photo INTEGER DEFAULT 1,kind TEXT,wd INTEGER DEFAULT 6,md TEXT,pre INTEGER DEFAULT 0,span INTEGER DEFAULT 2,hr INTEGER DEFAULT 7,d1 TEXT,d2 TEXT,active INTEGER DEFAULT 1,who TEXT,created TEXT,runs INTEGER DEFAULT 0,last TEXT)",
  "ALTER TABLE missions ADD COLUMN auto TEXT",
  "ALTER TABLE subs ADD COLUMN files TEXT","ALTER TABLE goods ADD COLUMN files TEXT",   // ไฟล์แนบ [{id,n,m,s}]
  "CREATE TABLE IF NOT EXISTS st_fun(mid TEXT PRIMARY KEY,prefs TEXT,ci TEXT,games TEXT,upd TEXT)","ALTER TABLE st_fun ADD COLUMN dq TEXT",...PUSH_SQL,...ADV_SQL];

// ชุดข้อสอบตัวอย่าง (ใส่ให้ครั้งเดียว · ปิดไว้ก่อน ครูตรวจเนื้อหาแล้วค่อยเปิดใช้)
const Q=(q,c,a)=>({q,c,a});
export const SAMPLE_QUIZ=[
  {id:'sample-c1',title:'ความรู้พื้นฐานลูกเสือสำรอง',ty:'c',pass:60,stars:2,qs:[
    Q('คติพจน์ของลูกเสือสำรองคือข้อใด',['ทำดีที่สุด','จงเตรียมพร้อม','มองไกล','บริการ'],0),
    Q('กฎของลูกเสือสำรองมีกี่ข้อ',['1 ข้อ','2 ข้อ','3 ข้อ','10 ข้อ'],1),
    Q('ข้อใดเป็นกฎของลูกเสือสำรอง',['ลูกเสือสำรองเล่นก่อนทำงานเสมอ','ลูกเสือสำรองไม่ยอมทำตามใจตนเอง','ลูกเสือสำรองทำตามใจเพื่อน','ลูกเสือสำรองไม่ต้องฟังใคร'],1),
    Q('ลูกเสือสำรองทำความเคารพโดยชูนิ้วกี่นิ้ว',['1 นิ้ว','2 นิ้ว','3 นิ้ว','5 นิ้ว'],1),
    Q('วันลูกเสือแห่งชาติตรงกับวันใด',['16 มกราคม','1 กรกฎาคม','5 ธันวาคม','14 กุมภาพันธ์'],1)]},
  {id:'sample-s1',title:'กฎและคำปฏิญาณลูกเสือสามัญ',ty:'s',pass:60,stars:2,qs:[
    Q('คติพจน์ของลูกเสือสามัญคือข้อใด',['ทำดีที่สุด','จงเตรียมพร้อม','มองไกล','บริการ'],1),
    Q('คำปฏิญาณของลูกเสือมีกี่ข้อ',['2 ข้อ','3 ข้อ','5 ข้อ','10 ข้อ'],1),
    Q('กฎของลูกเสือมีกี่ข้อ',['3 ข้อ','5 ข้อ','8 ข้อ','10 ข้อ'],3),
    Q('กฎของลูกเสือข้อ 1 คือข้อใด',['ลูกเสือเป็นผู้มัธยัสถ์','ลูกเสือมีเกียรติเชื่อถือได้','ลูกเสือเป็นผู้สุภาพเรียบร้อย','ลูกเสือมีความเมตตากรุณาต่อสัตว์'],1),
    Q('ลูกเสือสามัญทำความเคารพโดยชูนิ้วกี่นิ้ว',['1 นิ้ว','2 นิ้ว','3 นิ้ว','4 นิ้ว'],2),
    Q('ผู้ให้กำเนิดลูกเสือโลกคือใคร',['ลอร์ด เบเดน โพเอลล์','โทมัส เอดิสัน','ไอแซก นิวตัน','อัลเบิร์ต ไอน์สไตน์'],0)]}];
export async function seedRoom(db){
  if(await db.prepare("SELECT 1 FROM cfg WHERE key='seed_quiz'").first())return;
  await db.batch([...SAMPLE_QUIZ.map(z=>db.prepare('INSERT OR IGNORE INTO quizzes(id,title,ty,qs,pass,stars,active,sample,who,created) VALUES(?,?,?,?,?,?,0,1,?,?)').bind(z.id,z.title,z.ty,JSON.stringify(z.qs),z.pass,z.stars,'ระบบ (ตัวอย่าง)',stamp())),
    db.prepare("INSERT OR REPLACE INTO cfg(key,value) VALUES('seed_quiz','1')")])}

// ---------- ที่เก็บรูป (Google Apps Script → Google Drive) ----------
async function gas(env,body){
  if(!env.GAS_URL||!env.GAS_KEY)throw new Error('ยังไม่ได้ตั้งค่าที่เก็บรูป (GAS_URL, GAS_KEY) — แจ้งผู้ดูแลระบบ');
  let r;try{r=await fetch(env.GAS_URL,{method:'POST',headers:{'content-type':'text/plain;charset=utf-8'},body:JSON.stringify({...body,key:env.GAS_KEY}),redirect:'follow'})}catch(e){throw new Error('ติดต่อที่เก็บรูปไม่ได้')}
  let j;try{j=await r.json()}catch(e){throw new Error('ที่เก็บรูปตอบกลับไม่ถูกต้อง (ตรวจการ Deploy ของ Apps Script)')}
  if(!j||!j.ok)throw new Error((j&&j.error)||'ที่เก็บรูปผิดพลาด');return j}
async function upload(env,d,name){
  const m=/^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(String(d||''));if(!m)throw new Error('ไฟล์รูปไม่ถูกต้อง');
  if(m[1].length>150000)throw new Error('รูปใหญ่เกิน 100 KB');
  return (await gas(env,{action:'save',name:S(name,80)+'_'+bkk().slice(0,19).replace(/\D/g,'')+'.jpg',mime:'image/jpeg',data:m[1]})).id}
export async function gasDel(env,id){if(!id)return;try{await gas(env,{action:'del',id})}catch(e){}}
// ---------- ไฟล์แนบงาน (นอกจากรูป): เอกสาร/งานนำเสนอ/ตาราง/เสียง ขนาดเล็ก · เก็บใน Drive ที่เดียวกับรูป · D1 เก็บแค่ [{id,n,m,s}] ----------
// ผู้ดูแลตั้งได้: จำนวนไฟล์ต่องาน 0–3 (0 = ปิด) · ขนาดต่อไฟล์ 100/200/300 KB (ไม่เกิน 300 KB ตามที่เก็บ Apps Script)
export const FILE_T={pdf:'application/pdf',doc:'application/msword',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls:'application/vnd.ms-excel',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',ppt:'application/vnd.ms-powerpoint',pptx:'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  txt:'text/plain',csv:'text/csv',mp3:'audio/mpeg',m4a:'audio/mp4',aac:'audio/aac',ogg:'audio/ogg',opus:'audio/ogg',wav:'audio/wav',weba:'audio/webm',amr:'audio/amr',
  jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',gif:'image/gif',webp:'image/webp'};
export const attCfg=c=>{const a=c.att||{};return{n:N(a.n,0,3,2),kb:[100,200,300].includes(+a.kb)?+a.kb:200}};
const fls=v=>{const a=js(v,[]);return Array.isArray(a)?a.filter(f=>f&&f.id):[]};
// x.files = [{keep:id} | {name,data(base64)}] → [{id,n,m,s}] (อัปโหลดไฟล์ใหม่) · ไฟล์เดิมที่ไม่ได้เก็บไว้ → ลบทีหลัง
async function saveFiles(env,cfg,list,old,tag){const A=attCfg(cfg),L=Array.isArray(list)?list:[],O=fls(old),out=[];
  if(L.length>A.n)throw new Error(A.n?`แนบไฟล์ได้ไม่เกิน ${A.n} ไฟล์`:'ผู้ดูแลปิดการแนบไฟล์ไว้');
  const nw=L.filter(f=>f&&!f.keep).map(f=>{const n=S(f.name,80).replace(/[\\/:*?"<>|\u0000-\u001f]/g,'_')||'file',ext=(/\.([a-z0-9]{2,5})$/i.exec(n)||[])[1],e=ext&&ext.toLowerCase(),
      d=String(f.data||'').replace(/^data:[^,]*,/,'');
    if(!e||!FILE_T[e])throw new Error(`ไฟล์ “${n}” เป็นชนิดที่ไม่รองรับ`);if(!/^[A-Za-z0-9+/=]+$/.test(d))throw new Error(`ไฟล์ “${n}” ไม่ถูกต้อง`);
    const s=Math.floor(d.length*3/4)-(d.endsWith('==')?2:d.endsWith('=')?1:0);if(!s)throw new Error(`ไฟล์ “${n}” ว่างเปล่า`);
    if(s>A.kb*1024)throw new Error(`ไฟล์ “${n}” ใหญ่เกิน ${A.kb} KB`);return{n,e,d,s}});
  for(const f of L)if(f&&f.keep){const o=O.find(x=>x.id===f.keep);if(o&&!out.some(x=>x.id===o.id))out.push(o)}
  for(const f of nw){const j=await gas(env,{action:'save',name:tag+'_'+bkk().slice(0,19).replace(/\D/g,'')+'_'+out.length+'.'+f.e,mime:FILE_T[f.e],data:f.d});out.push({id:j.id,n:f.n,m:FILE_T[f.e],s:f.s})}
  return{files:out,drop:O.filter(o=>!out.some(x=>x.id===o.id)).map(o=>o.id)}}

// ---------- นักเรียน ----------
async function stAuth(db,req){const t=req.headers.get('x-st-token')||'';if(!/^[0-9a-f]{64}$/.test(t))return null;
  const r=await one(db,'SELECT m.*,k.exp,u.name uname,u.ty uty,u.pleads upl FROM st_tok k JOIN members m ON m.id=k.mid LEFT JOIN units u ON u.id=m.unit WHERE k.tok=?',await sha(t));
  if(r&&!r.uty)r.uty=tyOf(r.cls);
  return r&&r.exp>Date.now()&&!/^จบ/.test(r.cls||'')?r:null}
const tyOf=c=>{const m=/ป\.?\s*(\d)/.exec(String(c||''));return m?(+m[1]<=3?'c':'s'):''};
// ยังไม่มีกองเลย → สร้างให้อัตโนมัติ 2 กอง (สำรอง ป.1–3 · สามัญ ป.4–6) แล้วจัดนักเรียนที่ยังไม่มีกองเข้ากองตามชั้น
export async function ensureUnits(db){if(await one(db,'SELECT 1 x FROM units LIMIT 1'))return 0;const t=Date.now().toString(36);
  const U=[{id:'cub'+t,name:'กองลูกเสือสำรอง',ty:'c',cls:'ป.1,ป.2,ป.3',ord:1},{id:'sct'+t,name:'กองลูกเสือสามัญ',ty:'s',cls:'ป.4,ป.5,ป.6',ord:2}];
  await db.batch(U.map(u=>db.prepare("INSERT OR IGNORE INTO units(id,name,ty,cls,leader,ord,patrols) VALUES(?,?,?,?,'',?,'[]')").bind(u.id,u.name,u.ty,u.cls,u.ord)));
  const M=await all(db,"SELECT id,cls FROM members WHERE COALESCE(unit,'')='' AND COALESCE(cls,'') NOT LIKE 'จบ%'"),q=[];
  for(const m of M){const k=tyOf(m.cls);if(k)q.push(db.prepare('UPDATE members SET unit=? WHERE id=?').bind(U[k==='c'?0:1].id,m.id))}
  for(let i=0;i<q.length;i+=50)await db.batch(q.slice(i,i+50));return 1}
// หากองตามชั้นเรียน (เหมือน autoU ฝั่งหน้าเว็บ)
async function unitFor(db,cls){await ensureUnits(db);const U=await all(db,'SELECT id,cls FROM units ORDER BY ord'),c=String(cls).replace(/\s/g,''),f=x=>U.find(u=>String(u.cls||'').split(',').map(y=>y.replace(/\s/g,'')).includes(x));
  const u=f(c)||f(c.split('/')[0]);return u?u.id:''}
async function issue(db,mb){const tok=rnd(32),t=Date.now();
  await db.batch([db.prepare('DELETE FROM st_tok WHERE exp<?').bind(t),db.prepare('INSERT INTO st_tok(tok,mid,exp) VALUES(?,?,?)').bind(await sha(tok),mb.id,t+30*DAY)]);
  return{token:tok,name:mb.name}}
// หารหัสนักเรียนแบบยืดหยุ่น: ไม่สนช่องว่าง/ขีด เลขไทย เลขศูนย์นำหน้า หรือ .0 ที่ติดมาจาก Excel
const normCode=c=>{let x=String(c||'').replace(/[๐-๙]/g,d=>'๐๑๒๓๔๕๖๗๘๙'.indexOf(d)).replace(/\.0+$/,'').replace(/[\s\-_.\/]/g,'').toUpperCase();return /^\d+$/.test(x)?x.replace(/^0+(?=\d)/,''):x};
async function findCode(db,code){const exact=await one(db,"SELECT * FROM members WHERE code=? AND COALESCE(cls,'') NOT LIKE 'จบ%' LIMIT 1",code);if(exact)return exact;
  const k=normCode(code);if(!k)return null;return(await all(db,"SELECT * FROM members WHERE COALESCE(code,'')<>'' AND COALESCE(cls,'') NOT LIKE 'จบ%'")).find(m=>normCode(m.code)===k)||null}
const weak=p=>/^(\d)\1{3}$/.test(p)||'01234567890'.includes(p)||'09876543210'.includes(p);
const regOf=a=>js(a.info,{}).reg||{};
const regOpen=r=>!!r.on&&(!r.close||today()<=r.close);
const regUnit=(r,u)=>!(r.units||[]).length||r.units.includes(u);

export async function stApi({request:req,env,db,b,c}){
  const m=req.method;let x={};if(m==='POST'){try{x=await req.json()}catch(e){}x=x||{}}
  // ลงทะเบียนเอง (นักเรียนที่ยังไม่มีในทะเบียน) → เพิ่มในทะเบียนลูกเสือ + ตั้ง PIN + เข้าใช้ได้ทันที · ครูจัดหมู่ให้ภายหลัง
  if(b==='register'&&m==='POST'){
    const code=S(x.code,20).replace(/\s/g,''),pre=['ด.ช.','ด.ญ.'].includes(x.pre)?x.pre:'',fn=S(x.first,60).replace(/\s+/g,' '),ln=S(x.last,60).replace(/\s+/g,' '),cls=S(x.cls,10).replace(/\s/g,''),pin=String(x.pin||'');
    if(!/^[0-9A-Za-z๐-๙\-]{1,20}$/.test(code))return J({error:'รหัสนักเรียนไม่ถูกต้อง'},400);
    if(!pre||!fn||!ln)return J({error:'กรอกคำนำหน้า ชื่อ และนามสกุลให้ครบ'},400);
    if(!/^ป\.[1-6](\/\d{1,2})?$/.test(cls))return J({error:'เลือกชั้นเรียน'},400);
    if(!/^\d{4}$/.test(pin))return J({error:'PIN ต้องเป็นตัวเลข 4 หลัก'},400);if(weak(pin))return J({error:'PIN นี้เดาง่ายเกินไป (เช่น 1111, 1234) ลองตั้งใหม่นะ'},400);
    if(await findCode(db,code))return J({error:'รหัสนักเรียนนี้มีในระบบแล้ว กด “กลับ” แล้วเข้าด้วยรหัสนี้ได้เลย',exists:1},409);
    const name=`${pre}${fn} ${ln}`,salt=rnd(16);
    // มีชื่ออยู่ในทะเบียนแล้ว (ครูนำเข้า/จัดหมู่ไว้) แต่ยังไม่เคยลงทะเบียน → ใช้รายชื่อเดิม: ใส่รหัส ตั้ง PIN · หมู่/ตำแหน่ง/กองที่ครูจัดไว้คงเดิม ไม่เพิ่มคนซ้ำ
    //  · ชื่อตรงกัน (ไม่สนคำนำหน้า เว้นวรรค ํา/ำ เเ/แ) → ใช้รายชื่อเดิมทันที
    //  · ชื่อใกล้เคียง (สะกดต่างกันเล็กน้อย) → ถามนักเรียนก่อนว่า “ใช่เราไหม?” (ส่ง claim=รหัสรายชื่อ หรือ nomatch=1 กลับมา)
    const key=nmN(fn+ln),C=(await all(db,"SELECT m.*,a.mid au FROM members m LEFT JOIN st_auth a ON a.mid=m.id WHERE COALESCE(m.cls,'') NOT LIKE 'จบ%'")).map(m=>({...m,k:nmN(m.name)}));
    const same=C.filter(m=>m.k===key),free=C.filter(m=>!m.au),near=x.nomatch?[]:free.filter(m=>m.k!==key&&nameNear(m.k,key,m.name,fn+' '+ln));
    let m=x.claim?free.find(z=>z.id===S(x.claim,60)&&(z.k===key||nameNear(z.k,key,z.name,fn+' '+ln))):null;
    if(x.claim&&!m)return J({error:'เลือกรายชื่อไม่ถูกต้อง ลองใหม่อีกครั้ง'},400);
    if(!m&&same.length){m=same.filter(z=>!z.au).sort((p,q)=>(q.cls===cls)-(p.cls===cls))[0];if(!m)return J({error:'ชื่อนี้ลงทะเบียนไว้แล้ว ให้กด “กลับ” แล้วเข้าด้วยรหัสนักเรียนเดิม (ลืม PIN บอกครูให้กดรีเซ็ต PIN)'},409)}
    if(!m&&near.length)return J({maybe:near.slice(0,5).map(z=>({id:z.id,name:z.name,cls:z.cls||'',patrol:z.patrol||'',sex:z.sex||''}))},300);
    if(m){const U=m.unit&&await one(db,'SELECT cls FROM units WHERE id=?',m.unit),keep=U&&String(U.cls||'').split(',').map(c=>c.replace(/\s/g,'')).some(c=>c===cls||c===cls.split('/')[0]);
      const mb={...m,code,name:m.k===key?name:m.name,cls,sex:pre==='ด.ญ.'?'ญ':'ช',unit:keep?m.unit:(await unitFor(db,cls))||m.unit||''};
      await db.batch([db.prepare('UPDATE members SET code=?,name=?,cls=?,sex=?,unit=? WHERE id=?').bind(mb.code,mb.name,mb.cls,mb.sex,mb.unit,m.id),
        db.prepare('INSERT INTO st_auth(mid,salt,hash,it,fails,lock,updated,self) VALUES(?,?,?,?,0,0,?,1)').bind(m.id,salt,await pinHash(pin,salt,ITER),ITER,stamp())]);
      return J({...await issue(db,mb),claimed:1,patrol:m.patrol||''})}
    const mb={id:nid(),code,name,cls,sex:pre==='ด.ญ.'?'ญ':'ช',unit:await unitFor(db,cls),patrol:'',role:'ลูกหมู่'};
    await db.batch([db.prepare('INSERT INTO members(id,code,name,cls,sex,unit,patrol,role) VALUES(?,?,?,?,?,?,?,?)').bind(mb.id,mb.code,mb.name,mb.cls,mb.sex,mb.unit,'',mb.role),
      db.prepare('INSERT INTO st_auth(mid,salt,hash,it,fails,lock,updated,self) VALUES(?,?,?,?,0,0,?,1)').bind(mb.id,salt,await pinHash(pin,salt,ITER),ITER,stamp())]);
    return J(await issue(db,mb))}
  if(b==='lookup'||b==='setpin'||b==='login'){
    const code=S(x.code,40);if(!code)return J({error:'กรุณาใส่รหัสนักเรียน'},400);
    const mb=await findCode(db,code);
    if(!mb)return J({error:'ไม่พบรหัสนักเรียนนี้ ตรวจรหัสอีกครั้ง หรือแจ้งครูผู้กำกับ'},404);
    const au=await one(db,'SELECT * FROM st_auth WHERE mid=?',mb.id),t=Date.now(),lk=au&&au.lock>t?Math.ceil((au.lock-t)/6e4):0;
    if(b==='lookup'){const u=mb.unit?await one(db,'SELECT name,ty FROM units WHERE id=?',mb.unit):null;
      return J({name:mb.name,cls:mb.cls||'',unit:u?u.name:'',ty:u?u.ty:'',patrol:mb.patrol||'',hasPin:!!au,lock:lk})}
    const pin=String(x.pin||'');if(!/^\d{4}$/.test(pin))return J({error:'PIN ต้องเป็นตัวเลข 4 หลัก'},400);
    if(b==='setpin'){
      if(au)return J({error:'รหัสนี้ตั้ง PIN ไว้แล้ว ใส่ PIN เพื่อเข้าห้อง หรือขอให้ครูรีเซ็ต PIN',hasPin:1},409);
      if(weak(pin))return J({error:'PIN นี้เดาง่ายเกินไป (เช่น 1111, 1234) ลองตั้งใหม่นะ'},400);
      const salt=rnd(16),r=await db.prepare('INSERT OR IGNORE INTO st_auth(mid,salt,hash,it,fails,lock,updated) VALUES(?,?,?,?,0,0,?)').bind(mb.id,salt,await pinHash(pin,salt,ITER),ITER,stamp()).run();
      if(!(r.meta&&r.meta.changes))return J({error:'รหัสนี้ตั้ง PIN ไว้แล้ว',hasPin:1},409);
      return J(await issue(db,mb))}
    if(!au)return J({error:'ยังไม่ได้ตั้ง PIN',setup:1},409);
    if(lk)return J({error:`ใส่ PIN ผิดหลายครั้ง ระบบล็อกไว้ชั่วคราว ลองใหม่ในอีก ${lk} นาที`,lock:lk},423);
    if(await pinHash(pin,au.salt,au.it)!==au.hash){const f=(au.fails||0)+1,L=f>=MAXF;
      await db.prepare('UPDATE st_auth SET fails=?,lock=? WHERE mid=?').bind(L?0:f,L?t+LOCKM*6e4:0,mb.id).run();
      return L?J({error:`ใส่ PIN ผิด ${MAXF} ครั้ง ระบบล็อกไว้ ${LOCKM} นาที`,lock:LOCKM},423):J({error:`PIN ไม่ถูกต้อง (ลองได้อีก ${MAXF-f} ครั้ง)`,left:MAXF-f},401)}
    if(au.fails)await db.prepare('UPDATE st_auth SET fails=0 WHERE mid=?').bind(mb.id).run();
    return J(await issue(db,mb))}

  const me=await stAuth(db,req);if(!me)return J({error:'unauthorized',relogin:1},401);
  if(b==='logout'){await db.prepare('DELETE FROM st_tok WHERE tok=?').bind(await sha(req.headers.get('x-st-token'))).run();return J({ok:1})}
  // ผจญภัยลูกเสือ · ค่ายหมู่ · ค่ายกลางคืน (lib/adv.js)
  if(b==='adv'||b==='camp'||b==='night')return await advSt({db,me,cfg:await cfgOf(db),b,c,m,x});
  // หน้าของฉัน
  if(b==='me'){const cfg=await cfgOf(db),T=cfg.term||'2/2569';
    const[ss,aw,st,lg]=(await db.batch([db.prepare('SELECT marks,hrs FROM sessions WHERE term=? AND instr(marks,?)>0').bind(T,'"'+me.id+'":'),
      db.prepare('SELECT kind,item,d FROM awards WHERE mid=?').bind(me.id),db.prepare('SELECT COALESCE(SUM(n),0) t FROM stars WHERE mid=?').bind(me.id),
      db.prepare('SELECT n,d,note FROM stars WHERE mid=? ORDER BY d DESC,rowid DESC LIMIT 15').bind(me.id)])).map(r=>r.results);
    const a={n:0,p:0,l:0,e:0,a:0,h:0,hn:0};
    ss.forEach(s=>{const k=js(s.marks,{})[me.id];if(!ST4.includes(k))return;a.n++;a[k]++;const h=+s.hrs||1;a.hn+=h;if(k=='p'||k=='l')a.h+=h});a.pct=a.hn?Math.round(a.h/a.hn*100):null;
    const fn=await funOf(db,me.id);
    return J({me:{name:me.name,code:me.code,cls:me.cls,sex:me.sex,patrol:me.patrol||'',role:me.role||'ลูกหมู่',unit:me.uname||'',ty:me.uty||'',pleads:me.patrol?(js(me.upl,{})[me.patrol]||[]):[]},av:await avOf(db,me.id),todo:await todoOf(db,me),
      cfg:{school:cfg.school||'',term:T,passPct:+cfg.passPct||80,goodStars:gs(cfg),rankSpeed:+cfg.rankSpeed||1,rank:cfg.rank?cfg.rank[me.uty]||'':null,badge:cfg.badge?cfg.badge[me.uty]||'':null,skin:S(cfg.skin,20),fun:funCfg(cfg)},att:a,aw,stars:st[0].t,log:lg,
      fun:fn,quest:questOf(funCfg(cfg),fn,me.id,me.uty,today()),cnt:await one(db,"SELECT (SELECT COUNT(*) FROM subs WHERE mid=?1 AND st='pass') mis,(SELECT COUNT(*) FROM goods WHERE mid=?1 AND st='pass') good,(SELECT COUNT(*) FROM qtries WHERE mid=?1 AND passed=1) quiz,(SELECT COUNT(*) FROM regs WHERE mid=?1 AND st='ok') reg",me.id)})}
  // ---------- ลานเล่น ----------
  // ค่าปรับแต่งของนักเรียน (ธีม กรอบรูป ฉายา …) ตามไปทุกเครื่อง
  if(b==='fun'&&m==='POST'){const p=x.prefs;if(!p||typeof p!='object'||Array.isArray(p))return J({error:'ข้อมูลไม่ถูกต้อง'},400);
    const o={};for(const[k,v]of Object.entries(p).slice(0,20))if(/^[a-z]{1,8}$/.test(k)&&(typeof v=='number'||typeof v=='string'))o[k]=typeof v=='string'?v.slice(0,24):v;
    await db.prepare('INSERT INTO st_fun(mid,prefs,upd) VALUES(?,?,?) ON CONFLICT(mid) DO UPDATE SET prefs=excluded.prefs,upd=excluded.upd').bind(me.id,JSON.stringify(o),stamp()).run();return J({ok:1,prefs:o})}
  // เช็กอินรายวัน: นับวันติดกัน (เวลาไทย) · ครบทุก 7 วันได้ดาวตามที่ผู้ดูแลตั้ง (ค่าเริ่มต้น 0 = ไม่ให้ดาว)
  if(b==='checkin'&&m==='POST'){const cfg=await cfgOf(db),F=funCfg(cfg);if(!F.ci)return J({error:'ผู้ดูแลปิดการเช็กอินไว้'},403);
    const f=await funOf(db,me.id),c=f.ci||{},d=today();if(c.last===d)return J({ci:c,already:1});
    const s=c.last===addD(d,-1)?(+c.streak||0)+1:1,ci={last:d,streak:s,best:Math.max(+c.best||0,s),n:(+c.n||0)+1,h:[...(Array.isArray(c.h)?c.h:[]).filter(x=>x>=addD(d,-40)),d]};
    await db.prepare('INSERT INTO st_fun(mid,ci,upd) VALUES(?,?,?) ON CONFLICT(mid) DO UPDATE SET ci=excluded.ci,upd=excluded.upd').bind(me.id,JSON.stringify(ci),stamp()).run();
    let star=0;if(F.ciStars&&s%7===0){await addStar(db,'ci|'+me.id+'|'+d,me.id,'ci',d,F.ciStars,`เช็กอินต่อเนื่อง ${s} วัน`,'ระบบ');star=F.ciStars}
    return J({ci,star,...await questStamp(db,cfg,me)})}
  // คำถามประจำวัน: ตอบได้วันละ 1 ครั้ง (คำถามเลือกจากคลังความรู้ในเครื่อง · ไม่ได้ดาว จึงรับผลถูก/ผิดจากเครื่อง)
  if(b==='dq'&&m==='POST'){const cfg=await cfgOf(db),F=funCfg(cfg);if(!F.dq)return J({error:'ผู้ดูแลปิดภารกิจประจำวันไว้'},403);
    const f=await funOf(db,me.id),dq=f.dq||{},d=today();if(dq.d===d)return J({dq,already:1,stamp:0,quest:questOf(F,f,me.id,me.uty,d)});
    const ok=x.ok?1:0,o={...dq,d,ok,n:(+dq.n||0)+1,c:(+dq.c||0)+ok};
    await db.prepare('INSERT INTO st_fun(mid,dq,upd) VALUES(?,?,?) ON CONFLICT(mid) DO UPDATE SET dq=excluded.dq,upd=excluded.upd').bind(me.id,JSON.stringify(o),stamp()).run();
    return J(await questStamp(db,cfg,me))}
  // มินิเกม: เก็บคะแนนสูงสุดของตัวเอง (ไม่ได้ดาว · ไม่มีอันดับรายคน)
  if(b==='game'&&m==='POST'){const cfg=await cfgOf(db);if(!funCfg(cfg).games)return J({error:'ผู้ดูแลปิดมินิเกมไว้'},403);
    const g=S(x.g,10),sc=N(x.score,0,9999,-1);if(!GAMES.includes(g)||sc<0)return J({error:'ข้อมูลไม่ถูกต้อง'},400);
    const f=await funOf(db,me.id),G=f.games||{},o=G[g]||{best:0,plays:0},rec=sc>(+o.best||0),td=today();G[g]={best:Math.max(+o.best||0,sc),plays:(+o.plays||0)+1,last:td,day:o.last===td?Math.max(+o.day||0,sc):sc};
    await db.prepare('INSERT INTO st_fun(mid,games,upd) VALUES(?,?,?) ON CONFLICT(mid) DO UPDATE SET games=excluded.games,upd=excluded.upd').bind(me.id,JSON.stringify(G),stamp()).run();
    return J({best:G[g].best,plays:G[g].plays,rec:rec&&o.plays>0?1:0,first:o.plays?0:1,games:G,...await questStamp(db,cfg,me)})}
  const forMe=z=>forU(z,me),qOK=z=>!z.ty||z.ty===me.uty;
  // รูปโปรไฟล์: ตัวการ์ตูน (p0–p19) หรือรูปถ่ายที่ย่อในเบราว์เซอร์แล้ว (JPEG สี่เหลี่ยม ≤ 30 KB) · '' = กลับเป็นค่าเริ่มต้น
  if(b==='avatar'&&m==='POST'){const av=avOK(x.av);if(av==null)return J({error:'รูปโปรไฟล์ไม่ถูกต้อง หรือใหญ่เกินไป'},400);
    await db.prepare('INSERT OR REPLACE INTO st_prof(mid,av,upd) VALUES(?,?,?)').bind(me.id,av,stamp()).run();return J({ok:1,av})}
  // แจ้งเตือน: ของใหม่ที่ยังไม่เคยเปิดดู (แยกตามหมวด) — กิจกรรมเปิดรับสมัคร ภารกิจใหม่ แบบทดสอบที่เพิ่งเปิด ผลตรวจ/การยืนยันจากครู
  if(b==='news'&&m==='GET'){const au=await one(db,'SELECT seen,updated FROM st_auth WHERE mid=?',me.id),sn=js(au&&au.seen,{}),old=bkk(Date.now()-30*DAY).slice(0,10);
    const[ms,qz,A,sb,gd,rg]=(await db.batch([db.prepare('SELECT id,title,stars,created FROM missions WHERE active=1'),db.prepare('SELECT id,title,ty,stars,opened,created FROM quizzes WHERE active=1'),
      db.prepare("SELECT id,title,d1,info FROM acts WHERE instr(info,'\"reg\"')>0"),db.prepare("SELECT s.mission,s.st,s.rat,s.cmt,m.title,m.stars FROM subs s LEFT JOIN missions m ON m.id=s.mission WHERE s.mid=? AND s.st IN ('pass','back') AND COALESCE(s.rat,'')<>''").bind(me.id),
      db.prepare("SELECT d,st,rat FROM goods WHERE mid=? AND st IN ('pass','back') AND COALESCE(rat,'')<>''").bind(me.id),db.prepare("SELECT r.act,r.okat,a.title FROM regs r LEFT JOIN acts a ON a.id=r.act WHERE r.mid=? AND r.st='ok' AND COALESCE(r.okat,'')<>''").bind(me.id)])).map(r=>r.results);
    const L=[],mi=ms.filter(forMe).map(z=>z.id);
    ms.filter(forMe).forEach(z=>L.push({sec:'mis',at:z.created,t:'ภารกิจใหม่',x:z.title,n:z.stars}));
    qz.filter(qOK).forEach(z=>L.push({sec:'quiz',at:z.opened||z.created,t:'แบบทดสอบใหม่',x:z.title,n:z.stars}));
    A.forEach(a=>{const r=regOf(a);if(regOpen(r)&&regUnit(r,me.unit)&&r.at)L.push({sec:'reg',at:r.at,t:'กิจกรรมเปิดรับสมัคร',x:a.title,d:r.close||''})});
    sb.forEach(z=>L.push({sec:'mis',at:z.rat,t:z.st==='pass'?'ภารกิจผ่านแล้ว':'ครูขอให้แก้ภารกิจ',x:z.title||'',n:z.st==='pass'?z.stars:0,ok:z.st==='pass'?1:-1}));
    gd.forEach(z=>L.push({sec:'good',at:z.rat,t:z.st==='pass'?'ครูรับรองความดีแล้ว':'ครูขอให้แก้บันทึกความดี',x:'ความดีวันที่ '+z.d,ok:z.st==='pass'?1:-1}));
    rg.forEach(z=>L.push({sec:'reg',at:z.okat,t:'ครูยืนยันชื่อเข้าร่วมแล้ว',x:z.title||'',ok:1}));
    const N=L.filter(i=>i.at&&i.at.slice(0,10)>=old&&i.at>(sn[i.sec]||'')).sort((p,q)=>q.at.localeCompare(p.at)),c={};N.forEach(i=>c[i.sec]=(c[i.sec]||0)+1);
    return J({items:N.slice(0,20),count:c,total:N.length})}
  // แจ้งเตือนบนมือถือ (Web Push): ขอกุญแจสาธารณะ · ลงทะเบียน/ยกเลิกเครื่อง
  if(b==='vapid')return J({key:(await vapidKeys(db)).pub});
  if(b==='push'&&m==='POST'){const e=S(x.endpoint,800),k=x.keys||{};if(!okEndpoint(e,env)||!/^[\w-]{60,120}$/.test(k.p256dh||'')||!/^[\w-]{10,40}$/.test(k.auth||''))return J({error:'ข้อมูลการแจ้งเตือนไม่ถูกต้อง'},400);
    await db.batch([db.prepare('INSERT OR REPLACE INTO push_subs(endpoint,mid,p256dh,auth,created) VALUES(?,?,?,?,?)').bind(e,me.id,k.p256dh,k.auth,stamp()),
      db.prepare('DELETE FROM push_subs WHERE mid=? AND endpoint NOT IN (SELECT endpoint FROM push_subs WHERE mid=? ORDER BY created DESC LIMIT 5)').bind(me.id,me.id)]);return J({ok:1})}
  if(b==='unpush'&&m==='POST'){await db.prepare('DELETE FROM push_subs WHERE endpoint=? AND mid=?').bind(S(x.endpoint,800),me.id).run();return J({ok:1})}
  if(b==='seen'&&m==='POST'){const au=await one(db,'SELECT seen FROM st_auth WHERE mid=?',me.id),sn=js(au&&au.seen,{}),t=bkk().slice(0,19).replace('T',' ');
    (x.sec==='all'?['mis','quiz','reg','good']:[x.sec]).filter(k=>['mis','quiz','reg','good'].includes(k)).forEach(k=>sn[k]=t);
    await db.prepare('UPDATE st_auth SET seen=? WHERE mid=?').bind(JSON.stringify(sn),me.id).run();return J({ok:1})}
  // ภารกิจ
  if(b==='missions'){const[ms,sb]=(await db.batch([db.prepare('SELECT * FROM missions WHERE active=1'),db.prepare('SELECT mission,txt,photo,files,st,cmt,at FROM subs WHERE mid=?').bind(me.id)])).map(r=>r.results),my={};
    sb.forEach(s=>{s.files=fls(s.files);my[s.mission]=s});
    return J({today:today(),att:attCfg(await cfgOf(db)),list:ms.filter(forMe).map(z=>({id:z.id,title:z.title,body:z.body,stars:z.stars,due:z.due||'',photo:!!z.photo,created:z.created,auto:String(z.auto||'').slice(0,1),sub:my[z.id]||null}))})}
  if(b==='sub'&&m==='POST'){const ms=await one(db,'SELECT * FROM missions WHERE id=? AND active=1',S(x.mission,60));if(!ms||!forMe(ms))return J({error:'ไม่พบภารกิจนี้'},404);
    const id=ms.id+'|'+me.id,old=await one(db,'SELECT * FROM subs WHERE id=?',id),keep=old&&x.keep&&old.photo?old.photo:'',txt=S(x.txt,2000);
    if(old&&old.st==='pass')return J({error:'ภารกิจนี้ผ่านแล้ว'},409);
    if(ms.due&&today()>ms.due&&!(old&&old.st==='back'))return J({error:'เลยกำหนดส่งแล้ว'},400);
    if(ms.photo&&!x.photo&&!keep)return J({error:'ภารกิจนี้ต้องแนบรูปด้วย'},400);
    if(!txt&&!x.photo&&!keep&&!(Array.isArray(x.files)&&x.files.length))return J({error:'เขียนเล่า แนบรูป หรือแนบไฟล์ก่อนส่งนะ'},400);
    let F;try{F=await saveFiles(env,await cfgOf(db),x.files,old&&old.files,'mission_'+me.code)}catch(e){return J({error:e.message},400)}
    const photo=x.photo?await upload(env,x.photo,'mission_'+me.code):keep;
    await db.prepare('INSERT OR REPLACE INTO subs(id,mission,mid,txt,photo,st,cmt,rv,at,rat,files) VALUES(?,?,?,?,?,?,?,?,?,?,?)').bind(id,ms.id,me.id,txt,photo,'wait',old?old.cmt||'':'',old?old.rv||'':'',stamp(),old?old.rat||'':'',JSON.stringify(F.files)).run();
    if(old&&old.photo&&old.photo!==photo)await gasDel(env,old.photo);for(const f of F.drop)await gasDel(env,f);
    return J({ok:1})}
  // บันทึกความดี (วันละ 1 ครั้ง)
  if(b==='goods'){const cfg=await cfgOf(db);return J({today:today(),stars:gs(cfg),list:(await all(db,'SELECT d,txt,photo,files,st,cmt,at FROM goods WHERE mid=? ORDER BY d DESC LIMIT 60',me.id)).map(g=>({...g,files:fls(g.files)})),att:attCfg(cfg)})}
  if(b==='good'&&m==='POST'){const td=today(),d=/^\d{4}-\d\d-\d\d$/.test(x.d||'')?x.d:td,id=me.id+'|'+d,old=await one(db,'SELECT * FROM goods WHERE id=?',id),keep=old&&x.keep&&old.photo?old.photo:'',txt=S(x.txt,1000);
    if(d!==td&&!(old&&old.st==='back'))return J({error:'บันทึกได้เฉพาะความดีของวันนี้'},400);
    if(old&&old.st==='pass')return J({error:'ครูรับรองบันทึกนี้แล้ว พรุ่งนี้มาบันทึกใหม่นะ'},409);
    if(txt.length<3)return J({error:'เล่าความดีที่ทำสักหน่อยนะ'},400);
    let F;try{F=await saveFiles(env,await cfgOf(db),x.files,old&&old.files,'good_'+me.code)}catch(e){return J({error:e.message},400)}
    const photo=x.photo?await upload(env,x.photo,'good_'+me.code):keep;
    await db.prepare('INSERT OR REPLACE INTO goods(id,mid,d,txt,photo,st,cmt,rv,at,rat,files) VALUES(?,?,?,?,?,?,?,?,?,?,?)').bind(id,me.id,d,txt,photo,'wait',old?old.cmt||'':'',old?old.rv||'':'',stamp(),old?old.rat||'':'',JSON.stringify(F.files)).run();
    if(old&&old.photo&&old.photo!==photo)await gasDel(env,old.photo);for(const f of F.drop)await gasDel(env,f);
    return J({ok:1})}
  // แบบทดสอบ
  if(b==='quizzes'){const[qz,tr]=(await db.batch([db.prepare('SELECT id,title,ty,qs,pass,stars FROM quizzes WHERE active=1 ORDER BY created DESC'),db.prepare('SELECT quiz,best,total,tries,passed FROM qtries WHERE mid=?').bind(me.id)])).map(r=>r.results),my={};
    tr.forEach(t=>my[t.quiz]=t);return J({list:qz.filter(qOK).map(z=>({id:z.id,title:z.title,ty:z.ty,n:js(z.qs,[]).length,pass:z.pass,stars:z.stars,my:my[z.id]||null}))})}
  if(b==='quiz'&&c){const z=await one(db,'SELECT * FROM quizzes WHERE id=? AND active=1',c);if(!z||!qOK(z))return J({error:'ไม่พบแบบทดสอบนี้'},404);const qs=js(z.qs,[]);
    if(m==='GET')return J({id:z.id,title:z.title,pass:z.pass,stars:z.stars,qs:qs.map(q=>({q:q.q,c:q.c}))});
    const ans=Array.isArray(x.ans)?x.ans:[],wrong=[];let sc=0;qs.forEach((q,i)=>ans[i]!=null&&+ans[i]===+q.a?sc++:wrong.push(i));
    const tot=qs.length,pct=tot?Math.round(sc/tot*100):0,ok=tot>0&&pct>=(+z.pass||0),tid=z.id+'|'+me.id,old=await one(db,'SELECT * FROM qtries WHERE id=?',tid);
    const best=Math.max(sc,old?+old.best||0:0),passed=old&&old.passed||ok?1:0;
    await db.prepare('INSERT OR REPLACE INTO qtries(id,quiz,mid,best,total,tries,passed,last) VALUES(?,?,?,?,?,?,?,?)').bind(tid,z.id,me.id,best,tot,(old?+old.tries||0:0)+1,passed,stamp()).run();
    let got=0;if(ok&&!(old&&old.passed)&&z.stars>0){const r=await addStar(db,'quiz:'+tid,me.id,'quiz',z.id,z.stars,'แบบทดสอบ: '+z.title,'');if(r.meta&&r.meta.changes)got=z.stars}
    return J({score:sc,total:tot,pct,pass:ok,best,got,wrong})}
  // สมัครกิจกรรม/ค่าย
  if(b==='acts'){const[A,R,C]=(await db.batch([db.prepare("SELECT id,title,kind,d1,d2,place,info FROM acts WHERE instr(info,'\"reg\"')>0"),db.prepare('SELECT act,st,at FROM regs WHERE mid=?').bind(me.id),db.prepare('SELECT act,COUNT(*) n FROM regs GROUP BY act')])).map(r=>r.results),my={},cn={};
    R.forEach(r=>my[r.act]=r);C.forEach(r=>cn[r.act]=r.n);
    return J({today:today(),list:A.map(a=>({a,r:regOf(a)})).filter(({a,r})=>my[a.id]||regOpen(r)&&regUnit(r,me.unit)).sort((p,q)=>String(p.a.d1).localeCompare(String(q.a.d1)))
      .map(({a,r})=>({id:a.id,title:a.title,kind:a.kind,d1:a.d1,d2:a.d2,place:a.place,close:r.close||'',max:+r.max||0,count:cn[a.id]||0,open:regOpen(r)&&regUnit(r,me.unit),my:my[a.id]||null}))})}
  if(b==='reg'&&m==='POST'){const a=await one(db,'SELECT * FROM acts WHERE id=?',S(x.act,60));if(!a)return J({error:'ไม่พบกิจกรรม'},404);const r=regOf(a),id=a.id+'|'+me.id;
    if(await one(db,'SELECT 1 FROM regs WHERE id=?',id))return J({ok:1});
    if(!regOpen(r))return J({error:'กิจกรรมนี้ปิดรับสมัครแล้ว'},400);
    if(!regUnit(r,me.unit))return J({error:'กิจกรรมนี้ไม่ได้เปิดรับกองของเรา'},403);
    if(+r.max>0&&((await one(db,'SELECT COUNT(*) n FROM regs WHERE act=?',a.id)).n>=+r.max))return J({error:'ที่นั่งเต็มแล้ว'},409);
    await db.prepare('INSERT OR IGNORE INTO regs(id,act,mid,st,at,who) VALUES(?,?,?,?,?,?)').bind(id,a.id,me.id,'wait',stamp(),'').run();return J({ok:1})}
  if(b==='reg'&&m==='DELETE'&&c){const r=await one(db,'SELECT * FROM regs WHERE id=?',c+'|'+me.id);if(!r)return J({ok:1});
    if(r.st==='ok')return J({error:'ครูยืนยันชื่อแล้ว ถ้าต้องการยกเลิกให้แจ้งครูผู้กำกับ'},409);
    await db.prepare('DELETE FROM regs WHERE id=?').bind(r.id).run();return J({ok:1})}
  // กระดานดาวของหมู่ (เฉพาะกองของตัวเอง · แสดงยอดรวมรายหมู่ ไม่แสดงรายคน)
  if(b==='board'){const L=me.unit?await all(db,"SELECT COALESCE(m.patrol,'') p,COUNT(DISTINCT m.id) n,COALESCE(SUM(s.n),0) t FROM members m LEFT JOIN stars s ON s.mid=m.id WHERE m.unit=? AND COALESCE(m.cls,'') NOT LIKE 'จบ%' GROUP BY COALESCE(m.patrol,'')",me.unit):[];
    const mine=await one(db,'SELECT COALESCE(SUM(n),0) t FROM stars WHERE mid=?',me.id),cfg=await cfgOf(db);
    // บอร์ดระดับยศ: สมาชิกในกองเดียวกัน + ดาวสะสมทั้งหมด (รูปโปรไฟล์ส่งเฉพาะตัวการ์ตูน ไม่ส่งรูปถ่ายของเพื่อน)
    const R=me.unit?await all(db,"SELECT m.id,m.name,m.sex,COALESCE(m.patrol,'') p,(SELECT COALESCE(SUM(n),0) FROM stars s WHERE s.mid=m.id) t,(SELECT av FROM st_prof f WHERE f.mid=m.id) av FROM members m WHERE m.unit=? AND COALESCE(m.cls,'') NOT LIKE 'จบ%'",me.unit):[];
    return J({unit:me.uname||'',ty:me.uty||'',patrol:me.patrol||'',mine:mine.t,list:L,rankSpeed:+cfg.rankSpeed||1,ranks:R.map(x=>({id:x.id,name:x.name,sex:x.sex||'',p:x.p,t:+x.t||0,av:/^(p\d+|c\d{6})$/.test(x.av||'')?x.av:'',me:x.id===me.id?1:0}))})}
  // เตรียมเข้าค่าย: รายการที่ครูให้นักเรียนเห็น + สถานะของตัวเอง (ส่งใบขออนุญาต ชำระเงิน ฯลฯ) เฉพาะค่ายที่ตัวเองไป และยังไม่จบ
  // ความรู้ลูกเสือ: บทความที่ครูเพิ่ม (เฉพาะที่เปิดให้เห็น และตรงกับประเภทกองของนักเรียน)
  if(b==='know'){const L=(await all(db,'SELECT id,title,cat,lv,body,link,vis,ord,who,upd FROM knows')).filter(a=>+a.vis!==0&&(!a.lv||a.lv===me.uty));return J({list:L})}
  if(b==='camps'){const td=today(),L=[];
    for(const c of await all(db,'SELECT * FROM camps')){const end=c.d2||c.d1;if(end&&end<td)continue;const d=js(c.data,{}),U=js(c.units,[]);let go=!U.length||U.includes(me.unit);
      if(d.src==='a'&&c.act){const a=await one(db,'SELECT mids FROM acts WHERE id=?',c.act);go=js(a&&a.mids,[]).includes(me.id)}
      if(!go||(d.out||[]).includes(me.id))continue;const tk=(d.tick||{})[me.id]||{};
      L.push({id:c.id,title:c.title,d1:c.d1||'',d2:c.d2||'',place:c.place||'',note:c.note||'',lists:(d.lists||[]).filter(l=>l.stu).map(l=>({id:l.id,t:l.t,items:(l.items||[]).map(i=>({id:i.id,t:i.t}))})),cols:(d.cols||[]).map((t,k)=>({t,ok:!!tk[k]}))})}
    return J({today:td,list:L.sort((a,b)=>String(a.d1).localeCompare(String(b.d1)))})}
  return J({error:'not found'},404)}
const ST4=['p','l','e','a'];

// ---------- รูปภาพ: ครู/ผู้ดูแล หรือนักเรียนเจ้าของงานเท่านั้น ----------
export async function imgApi({request:req,env,db,b,role}){const id=String(b||'');if(!/^[\w-]{10,120}$/.test(id))return J({error:'bad id'},400);
  if(!role){const me=await stAuth(db,req);if(!me)return J({error:'unauthorized'},401);
    if(!await one(db,'SELECT 1 x FROM subs WHERE (photo=?1 OR instr(files,?2)>0) AND mid=?3 UNION SELECT 1 x FROM goods WHERE (photo=?1 OR instr(files,?2)>0) AND mid=?3',id,'"'+id+'"',me.id))return J({error:'forbidden'},403)}
  // ไฟล์แนบ: ส่งชนิดไฟล์และชื่อจริงตามที่บันทึกไว้ (ไม่เชื่อค่าจากที่เก็บ) · กันเปิดไฟล์เป็นหน้าเว็บด้วย nosniff + sandbox
  const row=await one(db,'SELECT files FROM subs WHERE instr(files,?1)>0 UNION ALL SELECT files FROM goods WHERE instr(files,?1)>0 LIMIT 1','"'+id+'"'),f=row&&fls(row.files).find(x=>x.id===id);
  try{const j=await gas(env,{action:'get',id}),bin=Uint8Array.from(atob(j.data),ch=>ch.charCodeAt(0));
    const ct=f?f.m:/^image\/(jpeg|png|webp)$/.test(j.mime)?j.mime:'image/jpeg',h={'content-type':ct,'cache-control':'private, max-age=604800','x-content-type-options':'nosniff'};
    if(f){h['content-security-policy']='sandbox';h['content-disposition']=(/^(image|audio)\/|pdf$/.test(ct)?'inline':'attachment')+"; filename*=UTF-8''"+encodeURIComponent(f.n)}
    return new Response(bin,{headers:h})}
  catch(e){return J({error:e.message},502)}}

// ---------- ฝั่งครู: งานนักเรียน ----------
const clean=x=>{for(const k of['units','qs'])if(k in x)x[k]=js(x[k],[]);return x};
const qsClean=L=>(Array.isArray(L)?L:[]).slice(0,50).map(q=>({q:S(q&&q.q,500),c:[0,1,2,3].map(i=>S(q&&q.c&&q.c[i],200)),a:N(q&&q.a,0,3,0)})).filter(q=>q.q&&q.c.every(Boolean));
export async function twApi({request:req,env,db,b,c,who}){
  const m=req.method;let x={};if(m==='POST'){try{x=await req.json()}catch(e){}x=x||{}}
  if(b==='flush'&&m==='POST')return J({left:await flushPush(db,new URL(req.url).origin,10)});
  if(b==='nights'||b==='night'||b==='pcamps'){const r=await advTw({db,b,c,m,x,who,notify});if(r)return r}
  if(b==='all'&&m==='GET'){const r=(await db.batch([db.prepare('SELECT * FROM missions ORDER BY created DESC'),db.prepare('SELECT * FROM subs'),
      db.prepare("SELECT * FROM goods WHERE st<>'pass' OR d>=? ORDER BY d DESC").bind(bkk(Date.now()-120*DAY).slice(0,10)),db.prepare('SELECT * FROM quizzes ORDER BY sample,created DESC'),
      db.prepare('SELECT quiz,mid,best,total,tries,passed,last FROM qtries'),db.prepare('SELECT * FROM regs'),db.prepare('SELECT mid,SUM(n) t FROM stars GROUP BY mid'),db.prepare('SELECT mid,updated FROM st_auth WHERE self=1 ORDER BY updated DESC'),db.prepare('SELECT COUNT(DISTINCT mid) n FROM push_subs'),db.prepare('SELECT * FROM autos ORDER BY created')])).map(r=>r.results);
    return J({today:today(),now:bkk().slice(0,16),ms:r[0].map(clean),sb:r[1],gd:r[2],qz:r[3].map(clean),qt:r[4],rg:r[5],st:r[6],nw:r[7],push:r[8][0].n,au:r[9].map(clean)})}
  // ตรวจงาน: ผ่าน (ได้ดาว) / ส่งกลับแก้ไข (ต้องมีความเห็น)
  if(b==='review'&&m==='POST'){const K=x.kind==='good'?'goods':'subs',row=await one(db,`SELECT * FROM ${K} WHERE id=?`,S(x.id,200));if(!row)return J({error:'ไม่พบงานนี้'},404);
    const cmt=S(x.cmt,500);if(!x.ok&&!cmt)return J({error:'เขียนความเห็นบอกนักเรียนว่าต้องแก้อะไร'},400);
    await db.prepare(`UPDATE ${K} SET st=?,cmt=?,rv=?,rat=? WHERE id=?`).bind(x.ok?'pass':'back',cmt,who||'ครู',stamp(),row.id).run();
    const sid=(K==='goods'?'good:':'sub:')+row.id;let n=0;
    if(x.ok){let note;if(K==='subs'){const ms=await one(db,'SELECT title,stars FROM missions WHERE id=?',row.mission);n=ms?+ms.stars||0:1;note='ภารกิจ: '+(ms?ms.title:'')}else{n=gs(await cfgOf(db));note='บันทึกความดี'}
      if(n>0)await addStar(db,sid,row.mid,K==='goods'?'good':'mission',K==='goods'?row.id:row.mission,n,note,who||'ครู')}
    else await db.prepare('DELETE FROM stars WHERE id=?').bind(sid).run();
    const mt=K==='subs'?((await one(db,'SELECT title FROM missions WHERE id=?',row.mission))||{}).title||'':'';
    await notify(db,z=>z.mid===row.mid,K==='subs'?(x.ok?{title:'✅ ภารกิจผ่านแล้ว'+(n?` +${n} ดาว`:''),body:mt,url:'/?go=mis',tag:'mis-'+row.mission}:{title:'✏️ ครูขอให้แก้ภารกิจ',body:mt+(cmt?' — '+cmt:''),url:'/?go=mis',tag:'mis-'+row.mission})
      :(x.ok?{title:'💗 ครูรับรองความดีแล้ว'+(n?` +${n} ดาว`:''),body:'บันทึกความดีวันที่ '+row.d,url:'/?go=good',tag:'good'}:{title:'✏️ ครูขอให้แก้บันทึกความดี',body:cmt,url:'/?go=good',tag:'good'}));
    return J({ok:1,stars:n,rv:who||'ครู'})}
  if((b==='sub'||b==='good')&&m==='DELETE'&&c){const K=b==='good'?'goods':'subs',row=await one(db,`SELECT * FROM ${K} WHERE id=?`,c);if(!row)return J({ok:1});
    await db.batch([db.prepare(`DELETE FROM ${K} WHERE id=?`).bind(c),db.prepare('DELETE FROM stars WHERE id=?').bind(b+':'+c)]);await gasDel(env,row.photo);for(const f of fls(row.files))await gasDel(env,f.id);return J({ok:1})}
  // ภารกิจ
  if(b==='mission'&&m==='POST'){const t=S(x.title,200);if(!t)return J({error:'กรุณาใส่ชื่อภารกิจ'},400);const id=S(x.id,60)||nid(),o=await one(db,'SELECT created,who,active FROM missions WHERE id=?',id),U=(Array.isArray(x.units)?x.units:[]).map(u=>S(u,60));
    await db.prepare('INSERT OR REPLACE INTO missions(id,title,body,units,stars,due,photo,active,who,created) VALUES(?,?,?,?,?,?,?,?,?,?)').bind(id,t,S(x.body,3000),JSON.stringify((Array.isArray(x.units)?x.units:[]).map(u=>S(u,60)).slice(0,50)),N(x.stars,0,50,1),/^\d{4}-\d\d-\d\d$/.test(x.due||'')?x.due:'',x.photo?1:0,x.active===0||x.active===false?0:1,o?o.who:(who||''),o?o.created:stamp()).run();
    if(!(x.active===0||x.active===false)&&!(o&&o.active))await notify(db,z=>!U.length||U.includes(z.unit),{title:'🚩 ภารกิจใหม่'+(N(x.stars,0,50,1)?` +${N(x.stars,0,50,1)} ดาว`:''),body:t,url:'/?go=mis',tag:'mis-'+id});
    return J({ok:1,id})}
  if(b==='mission'&&m==='DELETE'&&c){const P=await all(db,"SELECT photo FROM subs WHERE mission=? AND photo<>'' UNION ALL SELECT json_extract(f.value,'$.id') photo FROM subs s,json_each(CASE WHEN json_valid(s.files) THEN s.files ELSE '[]' END) f WHERE s.mission=?",c,c);
    await db.batch([db.prepare('DELETE FROM subs WHERE mission=?').bind(c),db.prepare('DELETE FROM missions WHERE id=?').bind(c)]);for(const p of P)await gasDel(env,p.photo);return J({ok:1})}
  // ภารกิจอัตโนมัติ: บันทึกแม่แบบ → ถ้าตอนนี้อยู่ในช่วงเปิดของรอบปัจจุบัน สร้างภารกิจให้ทันที
  if(b==='auto'&&m==='POST'){const a=autoClean(x);if(a.error)return J(a,400);const id=S(x.id,60)||nid(),o=await one(db,'SELECT * FROM autos WHERE id=?',id);
    await db.prepare('INSERT OR REPLACE INTO autos(id,title,body,units,stars,photo,kind,wd,md,pre,span,hr,d1,d2,active,who,created,runs,last) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
      .bind(id,a.title,a.body,JSON.stringify(a.units),a.stars,a.photo,a.kind,a.wd,a.md,a.pre,a.span,a.hr,a.d1,a.d2,a.active,o?o.who:(who||''),o?o.created:stamp(),o?o.runs||0:0,o?o.last||'':'').run();
    return J({ok:1,id,made:a.active?await autoTick(db,{id}):0})}
  if(b==='auto'&&m==='DELETE'&&c){await db.prepare('DELETE FROM autos WHERE id=?').bind(c).run();return J({ok:1})}
  // รูปโปรไฟล์นักเรียน (ครูดู/ลบได้ เช่น รูปไม่เหมาะสม)
  if(b==='av'&&c){if(m==='DELETE'){await db.prepare("UPDATE st_prof SET av='',upd=? WHERE mid=?").bind(stamp(),c).run();return J({ok:1})}return J({av:await avOf(db,c)})}
  // แบบทดสอบ
  if(b==='quiz'&&m==='POST'){const t=S(x.title,200),qs=qsClean(x.qs);if(!t)return J({error:'กรุณาใส่ชื่อชุดข้อสอบ'},400);if(!qs.length)return J({error:'ต้องมีข้อสอบที่กรอกครบอย่างน้อย 1 ข้อ'},400);
    const id=S(x.id,60)||nid(),o=await one(db,'SELECT created,who,active,opened FROM quizzes WHERE id=?',id),op=x.active?(o&&o.active?o.opened||'':stamp()):(o?o.opened||'':'');
    if(x.active&&!(o&&o.active))await quizNews(db,{id,title:t,ty:['c','s'].includes(x.ty)?x.ty:''});
    await db.prepare('INSERT OR REPLACE INTO quizzes(id,title,ty,qs,pass,stars,active,sample,who,created,opened) VALUES(?,?,?,?,?,?,?,0,?,?,?)').bind(id,t,['c','s'].includes(x.ty)?x.ty:'',JSON.stringify(qs),N(x.pass,1,100,60),N(x.stars,0,50,1),x.active?1:0,o?o.who:(who||''),o?o.created:stamp(),op).run();
    return J({ok:1,id})}
  if(b==='quizon'&&m==='POST'){const id=S(x.id,60),q=await one(db,'SELECT id,title,ty,active FROM quizzes WHERE id=?',id);if(q&&x.active&&!q.active)await quizNews(db,q);await(x.active?db.prepare("UPDATE quizzes SET opened=CASE WHEN active=1 THEN opened ELSE ? END,active=1 WHERE id=?").bind(stamp(),id):db.prepare('UPDATE quizzes SET active=0 WHERE id=?').bind(id)).run();return J({ok:1})}
  if(b==='quiz'&&m==='DELETE'&&c){await db.batch([db.prepare('DELETE FROM qtries WHERE quiz=?').bind(c),db.prepare('DELETE FROM quizzes WHERE id=?').bind(c)]);return J({ok:1})}
  // ใบสมัครกิจกรรม: ยืนยัน → ชื่อเข้า acts.mids อัตโนมัติ · ไม่รับ → ลบใบสมัคร (และเอาชื่อออกถ้าเคยยืนยัน)
  if(b==='reg'&&m==='POST'){const ids=(Array.isArray(x.ids)?x.ids:[x.id]).map(i=>S(i,200)).filter(Boolean),mids={};
    for(const id of ids){const r=await one(db,'SELECT * FROM regs WHERE id=?',id);if(!r)continue;const a=await one(db,'SELECT id,mids FROM acts WHERE id=?',r.act);
      let L=a?js(a.mids,[]):[];if(x.ok){await db.prepare("UPDATE regs SET st='ok',who=?,okat=? WHERE id=?").bind(who||'ครู',stamp(),id).run();if(!L.includes(r.mid))L.push(r.mid)}
      else{await db.prepare('DELETE FROM regs WHERE id=?').bind(id).run();L=L.filter(z=>z!==r.mid)}
      if(a){await db.prepare('UPDATE acts SET mids=? WHERE id=?').bind(JSON.stringify(L),a.id).run();mids[a.id]=L}
      if(x.ok){const t=((await one(db,'SELECT title FROM acts WHERE id=?',r.act))||{}).title||'';await notify(db,z=>z.mid===r.mid,{title:'🎉 ครูยืนยันชื่อเข้าร่วมแล้ว',body:t,url:'/?go=reg',tag:'reg-'+r.act})}}
    return J({ok:1,mids})}
  // รวมรายชื่อซ้ำ (เก็บ into · ย้ายข้อมูลจาก from)
  if(b==='merge'&&m==='POST'){try{return J(await mergeMember(db,S(x.into,60),S(x.from,60)))}catch(e){return J({error:e.message},400)}}
  // รีเซ็ต PIN นักเรียน (นักเรียนจะตั้ง PIN ใหม่เองตอนเข้าครั้งถัดไป)
  if(b==='pin'&&m==='POST'){const mid=S(x.mid,60);await db.batch(['st_auth','st_tok','push_subs'].map(t=>db.prepare(`DELETE FROM ${t} WHERE mid=?`).bind(mid)));return J({ok:1})}
  return J({error:'not found'},404)}

// ลบข้อมูลห้องลูกเสือของนักเรียนที่ถูกลบออกจากทะเบียน (รวมรูปใน Drive)
export async function dropMember(db,env,mid){
  const P=await all(db,"SELECT photo FROM subs WHERE mid=?1 AND photo<>'' UNION ALL SELECT photo FROM goods WHERE mid=?1 AND photo<>'' UNION ALL SELECT json_extract(f.value,'$.id') photo FROM subs s,json_each(CASE WHEN json_valid(s.files) THEN s.files ELSE '[]' END) f WHERE s.mid=?1 UNION ALL SELECT json_extract(f.value,'$.id') photo FROM goods g,json_each(CASE WHEN json_valid(g.files) THEN g.files ELSE '[]' END) f WHERE g.mid=?1",mid);
  await db.batch(['st_auth','st_tok','stars','subs','goods','qtries','regs','push_subs','st_prof','st_fun',...ADV_TABLES_BY_MID].map(t=>db.prepare(`DELETE FROM ${t} WHERE mid=?`).bind(mid)));
  for(const p of P)await gasDel(env,p.photo)}
// ข้อมูลเสริมสำหรับ /api/all ของครู: งานรอตรวจ · นักเรียนที่ตั้ง PIN แล้ว · ดาวสะสมรายคน
export const roomAll=db=>[db.prepare("SELECT (SELECT COUNT(*) FROM subs WHERE st='wait') s,(SELECT COUNT(*) FROM goods WHERE st='wait') g,(SELECT COUNT(*) FROM regs WHERE st='wait') r,(SELECT COUNT(*) FROM st_auth a JOIN members m ON m.id=a.mid WHERE a.self=1 AND (COALESCE(m.patrol,'')='' OR COALESCE(m.unit,'')='')) n"),
  db.prepare('SELECT mid FROM st_auth'),db.prepare('SELECT mid,SUM(n) t FROM stars GROUP BY mid')];

// แจ้งนักเรียนเมื่อมีแบบทดสอบเปิดใหม่ / กิจกรรมเปิดรับสมัคร (actNews ใช้จาก [[path]].js ตอนครูบันทึกกิจกรรม)
const quizNews=(db,q)=>notify(db,z=>!q.ty||(z.ty||tyOf(z.cls))===q.ty,{title:'📝 แบบทดสอบใหม่',body:q.title,url:'/?go=quiz',tag:'quiz-'+q.id});
export async function actNews(db,a,old){const r=js(typeof a.info=='string'?a.info:JSON.stringify(a.info||{}),{}).reg||{},o=(old&&js(old.info,{}).reg)||{};
  if(!r.on||o.on||!regOpen(r))return 0;return notify(db,z=>regUnit(r,z.unit),{title:'🏕️ กิจกรรมเปิดรับสมัคร',body:(a.title||'')+(r.close?` (ปิดรับ ${r.close.split('-').reverse().join('/')})`:''),url:'/?go=reg',tag:'reg-'+a.id})}
export{flushPush};

// ---------- เทียบชื่อ: ไม่สนคำนำหน้า เว้นวรรค อักขระที่มองไม่เห็น ํา→ำ เเ→แ · ใกล้เคียง = ต่างกันไม่เกิน 2 ตัวอักษร ----------
export const nmN=s=>String(s||'').normalize('NFC').replace(/[​-‍﻿ ]/g,' ').trim().replace(/^(ด\.\s*ช\.|ด\.\s*ญ\.|เด็กชาย|เด็กหญิง|นางสาว|น\.ส\.|นาย|นาง)\s*/,'').replace(/ํา/g,'ำ').replace(/เเ/g,'แ').replace(/\s+/g,'');
function lev(a,b){if(Math.abs(a.length-b.length)>2)return 9;let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[b.length]}
// ใกล้เคียง: ทั้งชื่อต่างกัน ≤2 ตัว · หรือนามสกุลตรงกันและชื่อจริงต่างกันไม่เกินครึ่งหนึ่งของความยาว (เช่น วิลาวัลย์/วิลาวรรณ) — ใช้แค่ถามนักเรียน ไม่รวมเอง
const nmP=s=>{const t=String(s||'').normalize('NFC').replace(/[\u200b-\u200d\ufeff\u00a0]/g,' ').trim().replace(/^(ด\.\s*ช\.|ด\.\s*ญ\.|เด็กชาย|เด็กหญิง|นางสาว|น\.ส\.|นาย|นาง)\s*/,'').split(/\s+/).map(nmN);return[t[0]||'',t.slice(1).join('')]};
export const nameNear=(a,b,ra,rb)=>{if(a.length<4||b.length<4)return false;if(lev(a,b)<=2)return true;if(!ra||!rb)return false;const[f1,l1]=nmP(ra),[f2,l2]=nmP(rb);return !!l1&&l1===l2&&Math.min(f1.length,f2.length)>=3&&lev(f1,f2)<=Math.max(2,Math.floor(Math.min(f1.length,f2.length)/2))};
// รวมรายชื่อซ้ำ: ย้ายบัญชีเข้าใช้ (รหัส+PIN) ดาว งาน คะแนน ใบสมัคร รูปโปรไฟล์ เช็กชื่อ ฯลฯ จาก from → into แล้วลบ from · หมู่/ตำแหน่ง/ลำดับของ into คงเดิม
async function mergeMember(db,into,from){const A=await one(db,'SELECT * FROM members WHERE id=?',into),B=await one(db,'SELECT * FROM members WHERE id=?',from);if(!A||!B||into===from)throw new Error('ไม่พบรายชื่อ');
  const aA=await one(db,'SELECT mid FROM st_auth WHERE mid=?',into),aB=await one(db,'SELECT mid FROM st_auth WHERE mid=?',from),useB=!aA&&!!aB;
  const q=[db.prepare('UPDATE members SET code=?,cls=?,sex=?,unit=? WHERE id=?').bind(useB||!A.code?B.code||A.code||'':A.code,A.cls||B.cls||'',A.sex||B.sex||'',A.unit||B.unit||'',into)];
  if(useB)q.push(db.prepare('UPDATE st_auth SET mid=? WHERE mid=?').bind(into,from),db.prepare('UPDATE st_tok SET mid=? WHERE mid=?').bind(into,from),db.prepare('UPDATE push_subs SET mid=? WHERE mid=?').bind(into,from));
  else q.push(...['st_auth','st_tok','push_subs'].map(t=>db.prepare(`DELETE FROM ${t} WHERE mid=?`).bind(from)));
  q.push(db.prepare("UPDATE OR IGNORE st_prof SET mid=? WHERE mid=? AND NOT EXISTS (SELECT 1 FROM st_prof WHERE mid=? AND COALESCE(av,'')<>'')").bind(into,from,into),
    db.prepare("UPDATE OR IGNORE st_fun SET mid=? WHERE mid=? AND NOT EXISTS (SELECT 1 FROM st_fun WHERE mid=?)").bind(into,from,into),
    db.prepare('UPDATE OR IGNORE stars SET mid=? WHERE mid=?').bind(into,from),db.prepare("UPDATE OR IGNORE evals SET mid=?,id=?||'|'||term WHERE mid=?").bind(into,into,from),db.prepare('UPDATE OR IGNORE awards SET mid=? WHERE mid=?').bind(into,from),
    db.prepare("UPDATE OR IGNORE subs SET mid=?,id=mission||'|'||? WHERE mid=?").bind(into,into,from),db.prepare("UPDATE OR IGNORE goods SET mid=?,id=?||'|'||d WHERE mid=?").bind(into,into,from),
    db.prepare("UPDATE OR IGNORE qtries SET mid=?,id=quiz||'|'||? WHERE mid=?").bind(into,into,from),db.prepare("UPDATE OR IGNORE regs SET mid=?,id=act||'|'||? WHERE mid=?").bind(into,into,from));
  // ข้อมูล JSON ที่อ้างถึงรหัสรายชื่อ (เช็กชื่อ รายชื่อกิจกรรม เตรียมค่าย)
  const fq=JSON.stringify(from),iq=JSON.stringify(into);
  for(const[t,c]of[['sessions','marks'],['acts','mids'],['camps','data']])q.push(db.prepare(`UPDATE ${t} SET ${c}=replace(${c},?,?) WHERE instr(${c},?)>0`).bind(fq,iq,fq));
  q.push(db.prepare('UPDATE pcamp_log SET mid=? WHERE mid=?').bind(into,from),db.prepare('DELETE FROM night_here WHERE mid=?').bind(from));
  q.push(...['st_prof','st_fun','stars','subs','goods','qtries','regs','evals','awards'].map(t=>db.prepare(`DELETE FROM ${t} WHERE mid=?`).bind(from)),db.prepare('DELETE FROM members WHERE id=?').bind(from));
  await db.batch(q);return{ok:1,code:useB||!A.code?B.code||A.code||'':A.code}}

// ---------- รูปโปรไฟล์ + สิ่งที่ต้องทำ (หน้าของฉัน) ----------
const forU=(z,me)=>{const U=js(z.units,[]);return !U.length||U.includes(me.unit)};
const avOf=async(db,mid)=>((await one(db,'SELECT av FROM st_prof WHERE mid=?',mid))||{}).av||'';
function avOK(v){v=String(v==null?'':v);if(v===''||/^p\d{1,2}$/.test(v)||/^c[01][0-2][0-3][0-3][0-5][0-5]$/.test(v))return v;   // c…… = ตัวละครสร้างเอง (public/js/av.js)
  const m=/^data:image\/jpeg;base64,(\/9j\/[A-Za-z0-9+/=]+)$/.exec(v);return m&&v.length<=42000?v:null}
async function todoOf(db,me){const td=today();
  const[ms,sb,gd,qz,qt,A,R]=(await db.batch([db.prepare('SELECT id,units,due FROM missions WHERE active=1'),db.prepare('SELECT mission,st FROM subs WHERE mid=?').bind(me.id),
    db.prepare('SELECT st FROM goods WHERE id=?').bind(me.id+'|'+td),db.prepare('SELECT id,ty FROM quizzes WHERE active=1'),db.prepare('SELECT quiz FROM qtries WHERE mid=? AND passed=1').bind(me.id),
    db.prepare("SELECT id,info FROM acts WHERE instr(info,'\"reg\"')>0"),db.prepare('SELECT act FROM regs WHERE mid=?').bind(me.id)])).map(r=>r.results);
  const st=Object.fromEntries(sb.map(x=>[x.mission,x.st])),ok=new Set(qt.map(x=>x.quiz)),rg=new Set(R.map(x=>x.act));
  const M=ms.filter(z=>forU(z,me)&&(!st[z.id]&&!(z.due&&td>z.due)||st[z.id]==='back')),soon=M.map(z=>z.due).filter(Boolean).sort()[0]||'';
  return{mis:M.length,soon,back:M.filter(z=>st[z.id]==='back').length,good:gd[0]?gd[0].st:'none',
    quiz:qz.filter(z=>(!z.ty||z.ty===me.uty)&&!ok.has(z.id)).length,reg:A.filter(a=>{const r=regOf(a);return regOpen(r)&&regUnit(r,me.unit)&&!rg.has(a.id)}).length}}

// ---------- ภารกิจอัตโนมัติ (กิจวัตรรายสัปดาห์ · วาระวันสำคัญรายปี) ----------
// Pages ไม่มีตัวตั้งเวลา: ตรวจรอบทุกครั้งที่มีคนใช้เว็บ (ไม่เกินทุก 5 นาที) และ Apps Script เรียก /api/tick ทุกชั่วโมง (ถ้าตั้ง setupTick ไว้)
// รอบหนึ่งเปิดวันที่ O เวลา hr:00 น. · ส่งได้ถึงวัน O+span-1 · ทุกสัปดาห์: O = วัน wd (0=อาทิตย์) · ทุกปี: O = วันสำคัญ md (MM-DD) ลบ pre วัน
const addD=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*DAY).toISOString().slice(0,10);
const wdOf=d=>new Date(d+'T00:00:00Z').getUTCDay();
export function autoOcc(a,td){const sp=Math.max(1,+a.span||1);let O=null;
  if(a.kind==='year'){const y=+td.slice(0,4);for(const Y of[y-1,y,y+1]){const o=addD(Y+'-'+a.md,-(+a.pre||0));if(o<=td&&td<=addD(o,sp-1))O=o}}
  else for(let k=0;k<Math.min(sp,7);k++){const o=addD(td,-k);if(wdOf(o)===+a.wd){O=o;break}}
  if(!O||(a.d1&&O<a.d1)||(a.d2&&O>a.d2))return null;return{open:O,due:addD(O,sp-1)}}
const TMON=['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];
const dTH=d=>`${+d.slice(8)} ${TMON[+d.slice(5,7)-1]}`;
const rngTH=(a,b)=>a===b?dTH(a):a.slice(0,7)===b.slice(0,7)?`${+a.slice(8)}–${dTH(b)}`:`${dTH(a)}–${dTH(b)}`;
function autoClean(x){const kind=x.kind==='year'?'year':'week',t=S(x.title,160);if(!t)return{error:'กรุณาใส่ชื่อภารกิจ'};
  const md=/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(x.md||'')?x.md:'',D=v=>/^\d{4}-\d\d-\d\d$/.test(v||'')?v:'';
  if(kind==='year'&&(!md||isNaN(Date.parse('2026-'+md))))return{error:'เลือกวันสำคัญให้ถูกต้อง'};
  const pre=kind==='year'?N(x.pre,0,14,0):0,span=kind==='year'?N(x.span,pre+1,pre+15,pre+1):N(x.span,1,7,2);
  return{title:t,body:S(x.body,3000),units:(Array.isArray(x.units)?x.units:[]).map(u=>S(u,60)).slice(0,50),stars:N(x.stars,0,50,1),photo:x.photo?1:0,kind,wd:N(x.wd,0,6,6),md,pre,span,hr:N(x.hr,0,23,7),d1:D(x.d1),d2:D(x.d2),active:x.active===0||x.active===false?0:1}}
export async function autoTick(db,{id,now}={}){const t=now?Date.parse(now.replace(' ','T')+':00Z'):0,n=t?new Date(t).toISOString():bkk(),td=n.slice(0,10),hr=+n.slice(11,13);
  const A=await all(db,'SELECT * FROM autos WHERE active=1'+(id?' AND id=?':''),...(id?[id]:[]));let made=0;
  for(const a of A){const o=autoOcc(a,td);if(!o||(o.open===td&&hr<(+a.hr||0))||(a.last&&a.last>=o.open))continue;
    const mid='auto-'+a.id+'-'+o.open,title=`${a.title} (${rngTH(o.open,o.due)})`,U=js(a.units,[]);
    const r=await db.prepare('INSERT OR IGNORE INTO missions(id,title,body,units,stars,due,photo,active,who,created,auto) VALUES(?,?,?,?,?,?,?,1,?,?,?)')
      .bind(mid,title,a.body||'',a.units||'[]',+a.stars||0,o.due,a.photo?1:0,'อัตโนมัติ',n.slice(0,16).replace('T',' '),(a.kind==='year'?'y:':'w:')+a.id).run();
    await db.prepare('UPDATE autos SET runs=COALESCE(runs,0)+?,last=? WHERE id=?').bind(r.meta&&r.meta.changes?1:0,o.open,a.id).run();
    if(r.meta&&r.meta.changes){made++;if(hr>=6&&hr<21)await notify(db,z=>!U.length||U.includes(z.unit),{title:(a.kind==='year'?'📅':'🔁')+' ภารกิจใหม่'+(+a.stars?` +${a.stars} ดาว`:''),body:title,url:'/?go=mis',tag:'mis-'+mid})}}
  // ปิดภารกิจอัตโนมัติที่เลยกำหนดส่งเกิน 7 วัน (ครูยังตรวจงานที่ส่งมาได้ตามปกติ)
  if(!id)await db.prepare("UPDATE missions SET active=0 WHERE COALESCE(auto,'')<>'' AND active=1 AND due<>'' AND due<?").bind(addD(td,-7)).run();
  return made}
