// API ระบบลูกเสือ (Cloudflare Pages Function + D1)
// สิทธิ์: ผู้ดูแล = ADMIN_PASSWORD (หัว x-mode: admin) · ครูผู้กำกับ = TEACHER_PASSWORD (ถ้าไม่ตั้งไว้ เข้าได้โดยไม่ต้องใช้รหัส)
// ครูผู้กำกับ: เช็กชื่อ ประเมินผล มอบเครื่องหมาย บันทึกกิจกรรม แก้ข้อมูลลูกเสือ · ผู้ดูแล: ทำได้ทุกอย่าง (ตั้งค่า กองลูกเสือ ลบลูกเสือ กู้คืนข้อมูล)
const J=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json'}});
const ch=(a,n)=>{const o=[];for(let i=0;i<a.length;i+=n)o.push(a.slice(i,i+n));return o};
// ตาราง: [ชื่อตาราง, คอลัมน์, คอลัมน์ที่เก็บเป็น JSON, เฉพาะผู้ดูแลจึงเพิ่ม/แก้ได้, เฉพาะผู้ดูแลจึงลบได้]
const T={
  un:['units',['id','name','ty','cls','leader','ord'],[],1,1],
  mb:['members',['id','code','name','cls','sex','unit','patrol','role'],[],0,1],
  ss:['sessions',['id','unit','term','d','topic','hrs','marks','who'],['marks'],0,0],
  ev:['evals',['id','mid','term','perf','note','who'],[],0,0],
  aw:['awards',['id','mid','kind','item','d','note','who'],[],0,0],
  ac:['acts',['id','title','kind','d1','d2','place','mids','note','link','info','who'],['mids','info'],0,0]};
// ปรับโครงสร้างฐานข้อมูลอัตโนมัติ (ครั้งแรกที่เรียกใช้) — ไม่ต้องรัน SQL เพิ่มเอง
let MIG=false;
async function migrate(db){if(MIG)return;
  for(const q of ["ALTER TABLE acts ADD COLUMN info TEXT",
    "CREATE TABLE IF NOT EXISTS photos(id TEXT PRIMARY KEY,act TEXT,cap TEXT,ord INTEGER DEFAULT 0,data TEXT,th TEXT,who TEXT,created TEXT DEFAULT (datetime('now')))","ALTER TABLE photos ADD COLUMN th TEXT",
    "CREATE INDEX IF NOT EXISTS ix_ph_act ON photos(act)"])try{await db.prepare(q).run()}catch(e){}
  MIG=true}
export async function onRequest({request,env,params}){
  const db=env.DB;if(!db)return J({error:'ยังไม่ได้ผูกฐานข้อมูล D1 (ตัวแปร DB) ในโปรเจกต์ Cloudflare Pages'},500);
  const pw=request.headers.get('x-app-password')||'',mode=request.headers.get('x-mode')||'';
  let who='';try{who=decodeURIComponent(request.headers.get('x-who')||'').slice(0,100)}catch(e){}
  let role=null;
  if(mode==='admin'){if(env.ADMIN_PASSWORD&&pw===env.ADMIN_PASSWORD)role='admin'}
  else if(mode==='teacher'){if(!env.TEACHER_PASSWORD||pw===env.TEACHER_PASSWORD)role='teacher'}
  if(!role)return J({error:'unauthorized'},401);
  await migrate(db);
  const adm=role==='admin',[a,b]=params.path||[],m=request.method;
  const V=(k,v,js)=>{if(js){const s=JSON.stringify(v==null?(k==='marks'||k==='info'?{}:[]):v);return s.length>60000?(k==='info'?'{}':s.slice(0,60000)):s}if(k==='hrs'||k==='ord')return +v||0;return String(v==null?'':v).slice(0,1000)};
  const ins=(t,x)=>{const[n,c,js]=T[t];const r={...x};if(t!=='un'&&t!=='mb')r.who=adm?(x.who||who||'ผู้ดูแล'):(who||x.who||'');
    return db.prepare(`INSERT OR REPLACE INTO ${n}(${c.join(',')}) VALUES(${c.map(()=>'?').join(',')})`).bind(...c.map(k=>V(k,r[k],js.includes(k))))};
  if(a==='all'&&m==='GET'){
    const ks=Object.keys(T),q=[db.prepare("SELECT value FROM cfg WHERE key='main'"),...ks.map(k=>db.prepare(`SELECT * FROM ${T[k][0]}`)),db.prepare('SELECT id,act,cap,ord FROM photos ORDER BY ord,created')];
    const r=await db.batch(q),o={role,teacherPw:!!env.TEACHER_PASSWORD,cfg:r[0].results[0]?JSON.parse(r[0].results[0].value):null};
    o.ph=r[ks.length+1].results;
    ks.forEach((k,i)=>o[k]=r[i+1].results.map(x=>{for(const f of T[k][2])try{x[f]=JSON.parse(x[f]||'null')}catch(e){x[f]=null}delete x.created;return x}));
    return J(o)}
  if(a==='cfg'&&m==='PUT'){if(!adm)return J({error:'forbidden'},403);await db.prepare("INSERT OR REPLACE INTO cfg(key,value) VALUES('main',?)").bind(JSON.stringify(await request.json()).slice(0,100000)).run();return J({ok:1})}
  if(a==='import'&&m==='POST'){if(!adm)return J({error:'forbidden'},403);const x=await request.json();
    await db.batch([...Object.values(T).map(t=>db.prepare(`DELETE FROM ${t[0]}`)),db.prepare("INSERT OR REPLACE INTO cfg(key,value) VALUES('main',?)").bind(JSON.stringify(x.cfg||{}))]);
    for(const k of Object.keys(T))for(const g of ch(Array.isArray(x[k])?x[k]:[],50))await db.batch(g.map(r=>ins(k,{...r,who:r.who})));
    return J({ok:1})}
  // ภาพกิจกรรม: GET /api/photos?act=รหัส[&full=1] · GET /api/photos?covers=1 (ภาพปกย่อของทุกกิจกรรม)
  //            POST /api/photos {id,act,cap,ord,data,th} · PUT /api/photos/รหัส {cap,ord} · DELETE /api/photos/รหัส
  if(a==='photos'){
    if(m==='GET'){const sp=new URL(request.url).searchParams;
      if(sp.get('covers')){const r=await db.prepare('SELECT act,th,MIN(ord) o FROM photos GROUP BY act').all();return J(r.results.map(x=>({act:x.act,th:x.th})))}
      const r=await db.prepare(`SELECT id,cap,ord,th${sp.get('full')?',data':''} FROM photos WHERE act=? ORDER BY ord,created`).bind(sp.get('act')||'').all();return J(r.results)}
    if(m==='POST'){const x=await request.json(),img=/^data:image\/(jpeg|png|webp);base64,/;if(!x||!x.id||!x.act||!img.test(x.data||'')||(x.th&&!img.test(x.th)))return J({error:'bad photo'},400);
      if(String(x.data).length>900000||String(x.th||'').length>60000)return J({error:'ภาพใหญ่เกินไป'},413);
      const n=await db.prepare('SELECT COUNT(*) n FROM photos WHERE act=? AND id<>?').bind(x.act,x.id).first();if(n&&n.n>=20)return J({error:'แนบภาพได้สูงสุด 20 ภาพต่อกิจกรรม'},400);
      await db.prepare('INSERT OR REPLACE INTO photos(id,act,cap,ord,data,th,who) VALUES(?,?,?,?,?,?,?)').bind(String(x.id),String(x.act),String(x.cap||'').slice(0,200),+x.ord||0,x.data,x.th||'',who).run();return J({ok:1})}
    if(m==='PUT'&&b){const x=await request.json();await db.prepare('UPDATE photos SET cap=?,ord=? WHERE id=?').bind(String(x.cap||'').slice(0,200),+x.ord||0,b).run();return J({ok:1})}
    if(m==='DELETE'&&b){await db.prepare('DELETE FROM photos WHERE id=?').bind(b).run();return J({ok:1})}
    return J({error:'not found'},404)}
  const t=T[a];if(!t)return J({error:'not found'},404);
  if(m==='POST'){if(t[3]&&!adm)return J({error:'forbidden'},403);let L=await request.json();if(!Array.isArray(L))L=[L];
    L=L.filter(x=>x&&x.id);for(const g of ch(L,50))await db.batch(g.map(x=>ins(a,x)));return J({ok:1})}
  if(m==='DELETE'&&b){if(t[4]&&!adm)return J({error:'forbidden'},403);
    const q=[db.prepare(`DELETE FROM ${t[0]} WHERE id=?`).bind(b)];
    if(a==='mb')q.push(db.prepare('DELETE FROM evals WHERE mid=?').bind(b),db.prepare('DELETE FROM awards WHERE mid=?').bind(b));
    if(a==='ac')q.push(db.prepare('DELETE FROM photos WHERE act=?').bind(b));
    if(a==='un')q.push(db.prepare("UPDATE members SET unit='' WHERE unit=?").bind(b));
    await db.batch(q);return J({ok:1})}
  return J({error:'not found'},404);
}
