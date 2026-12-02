// ผจญภัยลูกเสือ (ลูกเสือสามัญ ป.4–6)
//  แผนที่ผจญภัย: ฐาน 6 ฐานเรียงกัน ผ่านฐานแล้วได้ “ของเข้าค่าย” (ไม้ เชือก ผ้าใบ) — ไม่ได้ดาว (ดาวมาจากงานที่ครูตรวจเท่านั้น)
//  ค่ายหมู่: ค่ายหนึ่งค่ายต่อหนึ่งหมู่ (กอง+ชื่อหมู่) สมาชิกเอาของมารวมกัน ครบแล้วสร้างสิ่งก่อสร้างถัดไปให้อัตโนมัติ
//            ส่งกำลังใจได้เฉพาะข้อความที่ตั้งไว้ (ไม่มีช่องพิมพ์แชท) · เยี่ยมค่ายหมู่อื่นในกองเดียวกันแบบดูอย่างเดียว
//  ค่ายกลางคืน: ครูนัดวันเวลา นักเรียนที่เปิดหน้าค่ายกลางคืนในช่วงนั้นจะเห็นกันรอบกองไฟ (ถามสถานะทุกไม่กี่วินาที ไม่ต้องใช้ WebSocket)
// ตัวละครที่เพื่อนเห็น: เฉพาะตัวละครสร้างเอง (รหัส c……) — ไม่ส่งรูปถ่ายของเพื่อน
const J=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json','cache-control':'no-store'}});
const bkk=(t=Date.now())=>new Date(t+7*36e5).toISOString();
const today=()=>bkk().slice(0,10),stamp=()=>bkk().slice(0,16).replace('T',' '),hm=()=>bkk().slice(11,16);
const S=(v,n=1000)=>String(v==null?'':v).trim().slice(0,n);
const N=(v,a,b,d)=>{v=Math.round(+v);return isFinite(v)?Math.min(b,Math.max(a,v)):d};
const js=(s,d)=>{try{const x=JSON.parse(s||'');return x==null?d:x}catch(e){return d}};
const one=(db,q,...a)=>db.prepare(q).bind(...a).first();
const all=async(db,q,...a)=>(await db.prepare(q).bind(...a).all()).results;
const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const fname=n=>String(n||'').replace(/^(ด\.ช\.|ด\.ญ\.|เด็กชาย|เด็กหญิง|นาย|นางสาว|นาง)\s*/,'').split(/\s+/)[0];
const chAv=v=>/^c[01][0-2][0-3][0-3][0-5][0-5]$/.test(v||'')?v:'';
const ALIVE="COALESCE(m.cls,'') NOT LIKE 'จบ%'";

export const ADV_SQL=["ALTER TABLE st_fun ADD COLUMN adv TEXT",
  "CREATE TABLE IF NOT EXISTS pcamp(id TEXT PRIMARY KEY,unit TEXT,patrol TEXT,pool TEXT,built INTEGER DEFAULT 0,upd TEXT)",
  "CREATE TABLE IF NOT EXISTS pcamp_log(id TEXT PRIMARY KEY,camp TEXT,mid TEXT,kind TEXT,txt TEXT,at TEXT)","CREATE INDEX IF NOT EXISTS ix_pcl_camp ON pcamp_log(camp)",
  "CREATE TABLE IF NOT EXISTS nights(id TEXT PRIMARY KEY,title TEXT,d TEXT,t1 TEXT,t2 TEXT,units TEXT,msg TEXT,who TEXT,created TEXT)",
  "CREATE TABLE IF NOT EXISTS night_here(id TEXT PRIMARY KEY,night TEXT,mid TEXT,at INTEGER,emo INTEGER,emoat INTEGER)","CREATE INDEX IF NOT EXISTS ix_nh_night ON night_here(night)"];
export const ADV_TABLES_BY_MID=['pcamp_log','night_here'];

// ฐาน: [รหัส, รางวัลครั้งแรก [ไม้ เชือก ผ้าใบ]] · เล่นซ้ำฐานที่ผ่านแล้วได้ไม้ 1 ท่อน วันละครั้งต่อฐาน
export const STATIONS=[['trail',[3,1,0]],['code',[2,2,0]],['camp',[1,0,2]],['aid',[2,1,1]],['map',[3,1,1]],['flag',[4,2,2]]];
// สิ่งก่อสร้างในค่ายหมู่ (สร้างตามลำดับ) [รหัส, ไม้ เชือก ผ้าใบ]
export const BUILDS=[['tent1',[2,1,2]],['fire',[4,0,0]],['pole',[3,2,0]],['kitchen',[5,2,1]],['tent2',[3,2,3]],['line',[2,3,0]],['gate',[6,3,0]],['tower',[8,4,2]]];
export const CHEERS=5;   // ส่งกำลังใจได้วันละกี่ครั้ง
const NCHEER=6,NEMO=6,HERE_MS=25000,EMO_MS=8000;
const inv0=()=>({w:0,r:0,t:0}),invOf=o=>({w:N(o&&o.w,0,99999,0),r:N(o&&o.r,0,99999,0),t:N(o&&o.t,0,99999,0)});

export const advOn=(cfg,me)=>{const f=cfg.fun||{};return f.adv!==0&&me.uty==='s'};
const advOf=async(db,mid)=>{const r=await one(db,'SELECT adv FROM st_fun WHERE mid=?',mid);const a=js(r&&r.adv,{});return{done:a.done&&typeof a.done=='object'?a.done:{},inv:invOf(a.inv),gave:invOf(a.gave)}};
const advPut=(db,mid,a)=>db.prepare('INSERT INTO st_fun(mid,adv,upd) VALUES(?,?,?) ON CONFLICT(mid) DO UPDATE SET adv=excluded.adv,upd=excluded.upd').bind(mid,JSON.stringify(a),stamp()).run();
const campId=me=>me.unit&&me.patrol?me.unit+'|'+me.patrol:'';
async function campRow(db,id,unit,patrol){let c=await one(db,'SELECT * FROM pcamp WHERE id=?',id);
  if(!c){await db.prepare('INSERT OR IGNORE INTO pcamp(id,unit,patrol,pool,built,upd) VALUES(?,?,?,?,0,?)').bind(id,unit,patrol,JSON.stringify(inv0()),stamp()).run();c=await one(db,'SELECT * FROM pcamp WHERE id=?',id)}
  return{...c,pool:invOf(js(c.pool,{})),built:N(c.built,0,BUILDS.length,0)}}
const logAdd=(db,camp,mid,kind,txt)=>db.prepare('INSERT INTO pcamp_log(id,camp,mid,kind,txt,at) VALUES(?,?,?,?,?,?)').bind(nid(),camp,mid,kind,S(txt,200),bkk().slice(0,19).replace('T',' '));
async function members(db,unit,patrol,meId){
  const L=await all(db,`SELECT m.id,m.name,m.sex,m.role,(SELECT av FROM st_prof f WHERE f.mid=m.id) av FROM members m WHERE m.unit=? AND COALESCE(m.patrol,'')=? AND ${ALIVE} ORDER BY COALESCE(m.ord,9999),m.name`,unit,patrol);
  return L.map(x=>({n:fname(x.name),sex:x.sex||'',av:chAv(x.av),role:x.role||'',me:x.id===meId?1:0}))}
async function campView(db,me){const id=campId(me);if(!id)return{nopatrol:1};
  const c=await campRow(db,id,me.unit,me.patrol);
  const feed=(await all(db,'SELECT l.kind,l.txt,l.at,l.mid,m.name FROM pcamp_log l LEFT JOIN members m ON m.id=l.mid WHERE l.camp=? ORDER BY l.at DESC LIMIT 15',id)).map(l=>({k:l.kind,x:l.txt,at:l.at,n:fname(l.name),me:l.mid===me.id?1:0}));
  const sent=(await one(db,"SELECT COUNT(*) n FROM pcamp_log WHERE camp=? AND mid=? AND kind='cheer' AND substr(at,1,10)=?",id,me.id,today())).n;
  const others=(await all(db,`SELECT COALESCE(m.patrol,'') p,COUNT(*) n FROM members m WHERE m.unit=? AND COALESCE(m.patrol,'')<>'' AND ${ALIVE} GROUP BY COALESCE(m.patrol,'')`,me.unit)).filter(o=>o.p!==me.patrol);
  const B=Object.fromEntries((await all(db,'SELECT patrol,built FROM pcamp WHERE unit=?',me.unit)).map(r=>[r.patrol,+r.built||0]));
  return{patrol:me.patrol,unit:me.uname||'',built:c.built,pool:c.pool,members:await members(db,me.unit,me.patrol,me.id),feed,cheersLeft:Math.max(0,CHEERS-sent),others:others.map(o=>({p:o.p,n:o.n,built:B[o.p]||0}))}}
// สร้างสิ่งก่อสร้างถัดไปเมื่อของในกองกลางพอ (อาจได้หลายชิ้นในครั้งเดียว)
function autoBuild(c){const made=[];while(c.built<BUILDS.length){const[k,[w,r,t]]=BUILDS[c.built];if(c.pool.w<w||c.pool.r<r||c.pool.t<t)break;c.pool.w-=w;c.pool.r-=r;c.pool.t-=t;c.built++;made.push(k)}return made}

async function nightNow(db,me){const d=today(),t=hm(),L=await all(db,'SELECT * FROM nights WHERE d>=? ORDER BY d,t1',d);
  const mine=L.filter(n=>{const U=js(n.units,[]);return!U.length||U.includes(me.unit)});
  const now=mine.find(n=>n.d===d&&n.t1<=t&&t<n.t2)||null,next=mine.find(n=>n!==now&&(n.d>d||n.t1>t))||null;
  const pub=n=>n&&{id:n.id,title:n.title,d:n.d,t1:n.t1,t2:n.t2,msg:n.msg||''};return{now:pub(now),next:pub(next)}}
async function hereOf(db,night){const t=Date.now();
  return(await all(db,'SELECT h.mid,h.emo,h.emoat,m.name,m.sex,m.patrol,(SELECT av FROM st_prof f WHERE f.mid=h.mid) av FROM night_here h JOIN members m ON m.id=h.mid WHERE h.night=? AND h.at>? ORDER BY h.rowid',night,t-HERE_MS))
    .map(x=>({id:x.mid,n:fname(x.name),sex:x.sex||'',p:x.patrol||'',av:chAv(x.av),emo:x.emoat>t-EMO_MS?N(x.emo,0,NEMO-1,-1):-1}))}

// ---------- ฝั่งนักเรียน: /api/st/adv · /api/st/camp · /api/st/night ----------
export async function advSt({db,me,cfg,b,c,m,x}){
  if(!['adv','camp','night'].includes(b))return null;
  if(!advOn(cfg,me))return J({error:me.uty==='s'?'ผู้ดูแลปิดผจญภัยลูกเสือไว้':'ผจญภัยลูกเสือเปิดให้ลูกเสือสามัญ (ป.4–6)'},403);
  if(b==='adv'&&m==='GET'){const a=await advOf(db,me.id);return J({...a,today:today(),patrol:me.patrol||''})}
  // ผ่านฐาน: ต้องผ่านฐานก่อนหน้ามาแล้ว · ครั้งแรกได้ของตามฐาน · เล่นซ้ำได้ไม้ 1 ท่อน วันละครั้งต่อฐาน
  if(b==='adv'&&c==='clear'&&m==='POST'){const i=STATIONS.findIndex(s=>s[0]===x.st),stars=N(x.stars,1,3,0);if(i<0||!stars)return J({error:'ข้อมูลไม่ถูกต้อง'},400);
    const a=await advOf(db,me.id);if(i>0&&!a.done[STATIONS[i-1][0]])return J({error:'ผ่านฐานก่อนหน้าก่อนนะ'},409);
    const k=STATIONS[i][0],o=a.done[k],d=today();let got=inv0();
    if(!o){const[w,r,t]=STATIONS[i][1];got={w,r,t}}else if(o.last!==d)got={w:1,r:0,t:0};
    a.done[k]={st:Math.max(o?+o.st||0:0,stars),n:(o?+o.n||0:0)+1,last:d,first:o?o.first:d};
    a.inv={w:a.inv.w+got.w,r:a.inv.r+got.r,t:a.inv.t+got.t};await advPut(db,me.id,a);
    return J({...a,got,first:o?0:1})}
  if(b==='camp'&&m==='GET'&&!c)return J(await campView(db,me));
  // เยี่ยมค่ายหมู่อื่น (กองเดียวกัน · ดูอย่างเดียว)
  if(b==='camp'&&c==='visit'&&m==='POST'){const p=S(x.p,60);if(!me.unit||!p)return J({error:'ไม่พบหมู่นี้'},404);
    const L=await members(db,me.unit,p,'');if(!L.length)return J({error:'ไม่พบหมู่นี้'},404);
    const r=await one(db,'SELECT built FROM pcamp WHERE id=?',me.unit+'|'+p);return J({patrol:p,built:r?+r.built||0:0,members:L.map(({me,...z})=>z)})}
  const id=campId(me);
  if(b==='camp'&&!id)return J({error:'รอครูจัดหมู่ก่อนนะ แล้วค่อยมาสร้างค่ายกับเพื่อน'},409);
  // เอาของทั้งหมดของฉันไปรวมที่ค่ายหมู่
  if(b==='camp'&&c==='give'&&m==='POST'){const a=await advOf(db,me.id),g=a.inv;if(!g.w&&!g.r&&!g.t)return J({error:'ยังไม่มีของ ไปผจญภัยเก็บของก่อนนะ'},400);
    const cp=await campRow(db,id,me.unit,me.patrol);cp.pool={w:cp.pool.w+g.w,r:cp.pool.r+g.r,t:cp.pool.t+g.t};const made=autoBuild(cp);
    a.gave={w:a.gave.w+g.w,r:a.gave.r+g.r,t:a.gave.t+g.t};a.inv=inv0();
    await db.batch([db.prepare('UPDATE pcamp SET pool=?,built=?,upd=? WHERE id=?').bind(JSON.stringify(cp.pool),cp.built,stamp(),id),
      db.prepare('INSERT INTO st_fun(mid,adv,upd) VALUES(?,?,?) ON CONFLICT(mid) DO UPDATE SET adv=excluded.adv,upd=excluded.upd').bind(me.id,JSON.stringify(a),stamp()),
      logAdd(db,id,me.id,'give',JSON.stringify(g)),...made.map(k=>logAdd(db,id,me.id,'build',k))]);
    return J({...await campView(db,me),made,inv:a.inv})}
  if(b==='camp'&&c==='cheer'&&m==='POST'){const k=N(x.k,0,NCHEER-1,-1);if(k<0)return J({error:'ข้อมูลไม่ถูกต้อง'},400);
    const sent=(await one(db,"SELECT COUNT(*) n FROM pcamp_log WHERE camp=? AND mid=? AND kind='cheer' AND substr(at,1,10)=?",id,me.id,today())).n;
    if(sent>=CHEERS)return J({error:`วันนี้ส่งกำลังใจครบ ${CHEERS} ครั้งแล้ว พรุ่งนี้ส่งใหม่นะ`},429);
    await logAdd(db,id,me.id,'cheer',String(k)).run();return J(await campView(db,me))}
  // ค่ายกลางคืน: ดูสถานะ / ส่งสัญญาณว่ายังอยู่ (+ท่าทางที่เลือก)
  if(b==='night'){const n=await nightNow(db,me);
    if(m==='POST'&&n.now){const e=x.emo==null?-1:N(x.emo,0,NEMO-1,-1),t=Date.now(),hid=n.now.id+'|'+me.id;
      await db.prepare(e>=0?'INSERT INTO night_here(id,night,mid,at,emo,emoat) VALUES(?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET at=excluded.at,emo=excluded.emo,emoat=excluded.emoat'
        :'INSERT INTO night_here(id,night,mid,at,emo,emoat) VALUES(?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET at=excluded.at').bind(hid,n.now.id,me.id,t,e,e>=0?t:0).run()}
    return J({...n,here:n.now?await hereOf(db,n.now.id):[],meId:me.id})}
  return J({error:'not found'},404)}

// ---------- ฝั่งครู: /api/tw/nights · /api/tw/night · /api/tw/pcamps ----------
export async function advTw({db,b,c,m,x,who,notify}){
  if(b==='nights'&&m==='GET'){const L=await all(db,'SELECT * FROM nights WHERE d>=? ORDER BY d DESC,t1 DESC LIMIT 40',bkk(Date.now()-60*864e5).slice(0,10)),d=today(),t=hm();
    const out=[];for(const n of L){const live=n.d===d&&n.t1<=t&&t<n.t2;out.push({...n,units:js(n.units,[]),live:live?1:0,here:live?await hereOf(db,n.id):[]})}
    return J({today:d,now:t,list:out})}
  // ข้อความจากผู้กำกับ (ขึ้นบนจอค่ายกลางคืนของทุกคน)
  if(b==='night'&&c==='msg'&&m==='POST'){await db.prepare('UPDATE nights SET msg=? WHERE id=?').bind(S(x.msg,140),S(x.id,60)).run();return J({ok:1})}
  if(b==='night'&&m==='POST'){const d=/^\d{4}-\d\d-\d\d$/.test(x.d||'')?x.d:'',t1=/^\d\d:\d\d$/.test(x.t1||'')?x.t1:'',t2=/^\d\d:\d\d$/.test(x.t2||'')?x.t2:'';
    if(!d||!t1||!t2)return J({error:'ใส่วันที่และเวลาให้ครบ'},400);if(t2<=t1)return J({error:'เวลาเลิกต้องหลังเวลาเริ่ม'},400);
    const id=S(x.id,60)||nid(),o=await one(db,'SELECT * FROM nights WHERE id=?',id),U=(Array.isArray(x.units)?x.units:[]).map(u=>S(u,60)).slice(0,50),title=S(x.title,120)||'ค่ายกลางคืนรอบกองไฟ';
    await db.prepare('INSERT OR REPLACE INTO nights(id,title,d,t1,t2,units,msg,who,created) VALUES(?,?,?,?,?,?,?,?,?)').bind(id,title,d,t1,t2,JSON.stringify(U),o?o.msg||'':'',o?o.who:(who||''),o?o.created:stamp()).run();
    if(!o&&notify){const[y,mo,da]=d.split('-');await notify(db,z=>z.ty==='s'&&(!U.length||U.includes(z.unit)),{title:'🔥 นัดค่ายกลางคืน!',body:`${title} · ${+da}/${+mo}/${+y+543} เวลา ${t1}–${t2} น. มาเจอกันรอบกองไฟ`,url:'/?go=night',tag:'night-'+id})}
    return J({ok:1,id})}
  if(b==='night'&&c&&m==='DELETE'){await db.batch([db.prepare('DELETE FROM nights WHERE id=?').bind(c),db.prepare('DELETE FROM night_here WHERE night=?').bind(c)]);return J({ok:1})}
  if(b==='pcamps'&&m==='GET'){const L=await all(db,"SELECT c.*,(SELECT MAX(at) FROM pcamp_log l WHERE l.camp=c.id) last,(SELECT COUNT(*) FROM pcamp_log l WHERE l.camp=c.id AND l.kind='give') gives FROM pcamp c");
    return J({builds:BUILDS.map(b=>b[0]),list:L.map(c=>({id:c.id,unit:c.unit,patrol:c.patrol,built:+c.built||0,pool:invOf(js(c.pool,{})),last:c.last||'',gives:+c.gives||0}))})}
  return null}
