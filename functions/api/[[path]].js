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
  ac:['acts',['id','title','kind','d1','d2','place','mids','note','link','who'],['mids'],0,0]};
export async function onRequest({request,env,params}){
  const db=env.DB;if(!db)return J({error:'ยังไม่ได้ผูกฐานข้อมูล D1 (ตัวแปร DB) ในโปรเจกต์ Cloudflare Pages'},500);
  const pw=request.headers.get('x-app-password')||'',mode=request.headers.get('x-mode')||'';
  let who='';try{who=decodeURIComponent(request.headers.get('x-who')||'').slice(0,100)}catch(e){}
  let role=null;
  if(mode==='admin'){if(env.ADMIN_PASSWORD&&pw===env.ADMIN_PASSWORD)role='admin'}
  else if(mode==='teacher'){if(!env.TEACHER_PASSWORD||pw===env.TEACHER_PASSWORD)role='teacher'}
  if(!role)return J({error:'unauthorized'},401);
  const adm=role==='admin',[a,b]=params.path||[],m=request.method;
  const V=(k,v,js)=>{if(js)return JSON.stringify(v==null?(k==='marks'?{}:[]):v).slice(0,60000);if(k==='hrs'||k==='ord')return +v||0;return String(v==null?'':v).slice(0,1000)};
  const ins=(t,x)=>{const[n,c,js]=T[t];const r={...x};if(t!=='un'&&t!=='mb')r.who=adm?(x.who||who||'ผู้ดูแล'):(who||x.who||'');
    return db.prepare(`INSERT OR REPLACE INTO ${n}(${c.join(',')}) VALUES(${c.map(()=>'?').join(',')})`).bind(...c.map(k=>V(k,r[k],js.includes(k))))};
  if(a==='all'&&m==='GET'){
    const ks=Object.keys(T),q=[db.prepare("SELECT value FROM cfg WHERE key='main'"),...ks.map(k=>db.prepare(`SELECT * FROM ${T[k][0]}`))];
    const r=await db.batch(q),o={role,teacherPw:!!env.TEACHER_PASSWORD,cfg:r[0].results[0]?JSON.parse(r[0].results[0].value):null};
    ks.forEach((k,i)=>o[k]=r[i+1].results.map(x=>{for(const f of T[k][2])try{x[f]=JSON.parse(x[f]||'null')}catch(e){x[f]=null}delete x.created;return x}));
    return J(o)}
  if(a==='cfg'&&m==='PUT'){if(!adm)return J({error:'forbidden'},403);await db.prepare("INSERT OR REPLACE INTO cfg(key,value) VALUES('main',?)").bind(JSON.stringify(await request.json()).slice(0,100000)).run();return J({ok:1})}
  if(a==='import'&&m==='POST'){if(!adm)return J({error:'forbidden'},403);const x=await request.json();
    await db.batch([...Object.values(T).map(t=>db.prepare(`DELETE FROM ${t[0]}`)),db.prepare("INSERT OR REPLACE INTO cfg(key,value) VALUES('main',?)").bind(JSON.stringify(x.cfg||{}))]);
    for(const k of Object.keys(T))for(const g of ch(Array.isArray(x[k])?x[k]:[],50))await db.batch(g.map(r=>ins(k,{...r,who:r.who})));
    return J({ok:1})}
  const t=T[a];if(!t)return J({error:'not found'},404);
  if(m==='POST'){if(t[3]&&!adm)return J({error:'forbidden'},403);let L=await request.json();if(!Array.isArray(L))L=[L];
    L=L.filter(x=>x&&x.id);for(const g of ch(L,50))await db.batch(g.map(x=>ins(a,x)));return J({ok:1})}
  if(m==='DELETE'&&b){if(t[4]&&!adm)return J({error:'forbidden'},403);
    const q=[db.prepare(`DELETE FROM ${t[0]} WHERE id=?`).bind(b)];
    if(a==='mb')q.push(db.prepare('DELETE FROM evals WHERE mid=?').bind(b),db.prepare('DELETE FROM awards WHERE mid=?').bind(b));
    if(a==='un')q.push(db.prepare("UPDATE members SET unit='' WHERE unit=?").bind(b));
    await db.batch(q);return J({ok:1})}
  return J({error:'not found'},404);
}
