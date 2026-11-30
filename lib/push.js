// แจ้งเตือนบนมือถือ (Web Push) — เข้ารหัสตามมาตรฐาน RFC 8291 (aes128gcm) + VAPID (RFC 8292) ด้วย WebCrypto ล้วน ไม่ต้องใช้บริการภายนอก
// กุญแจ VAPID สร้างอัตโนมัติครั้งแรกและเก็บใน D1 (cfg key = 'vapid') · ส่งผ่านคิว push_q ทีละไม่เกิน 10 รายการต่อคำขอ (กันเกินโควตา Cloudflare)
const te=new TextEncoder(),DAY=864e5;
export const b64u=b=>{const u=new Uint8Array(b);let s='';for(let i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
export const ub64=s=>{s=String(s||'').replace(/-/g,'+').replace(/_/g,'/');s+='='.repeat((4-s.length%4)%4);return Uint8Array.from(atob(s),c=>c.charCodeAt(0))};
const cat=(...a)=>{const o=new Uint8Array(a.reduce((t,x)=>t+x.length,0));let i=0;for(const x of a){o.set(x,i);i+=x.length}return o};
async function hkdf(salt,ikm,info,len){const k=await crypto.subtle.importKey('raw',ikm,'HKDF',false,['deriveBits']);return new Uint8Array(await crypto.subtle.deriveBits({name:'HKDF',hash:'SHA-256',salt,info},k,len*8))}

export const PUSH_SQL=["CREATE TABLE IF NOT EXISTS push_subs(endpoint TEXT PRIMARY KEY,mid TEXT,p256dh TEXT,auth TEXT,created TEXT)","CREATE INDEX IF NOT EXISTS ix_ps_mid ON push_subs(mid)",
  "CREATE TABLE IF NOT EXISTS push_q(id INTEGER PRIMARY KEY AUTOINCREMENT,endpoint TEXT,p256dh TEXT,auth TEXT,payload TEXT,created INTEGER)"];

// ผู้ให้บริการ push ของเบราว์เซอร์ (กันการส่งไปเว็บอื่น)
const HOSTS=/^(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[\w.-]+\.push\.services\.mozilla\.com|web\.push\.apple\.com|[\w.-]+\.push\.apple\.com|[\w.-]+\.notify\.windows\.com|android\.googleapis\.com)$/;
export function okEndpoint(e,env){try{const u=new URL(e);if(env&&env.PUSH_ANY_ENDPOINT)return /^https?:$/.test(u.protocol);return u.protocol==='https:'&&HOSTS.test(u.hostname)}catch(x){return false}}

export async function vapidKeys(db){let r=await db.prepare("SELECT value FROM cfg WHERE key='vapid'").first();if(r)return JSON.parse(r.value);
  const k=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);
  const v={pub:b64u(await crypto.subtle.exportKey('raw',k.publicKey)),jwk:await crypto.subtle.exportKey('jwk',k.privateKey)};
  await db.prepare("INSERT OR IGNORE INTO cfg(key,value) VALUES('vapid',?)").bind(JSON.stringify(v)).run();
  return JSON.parse((await db.prepare("SELECT value FROM cfg WHERE key='vapid'").first()).value)}

async function vapidJwt(v,aud,sub){const h=b64u(te.encode('{"typ":"JWT","alg":"ES256"}')),c=b64u(te.encode(JSON.stringify({aud,exp:Math.floor(Date.now()/1e3)+12*3600,sub})));
  const k=await crypto.subtle.importKey('jwk',{...v.jwk,key_ops:['sign']},{name:'ECDSA',namedCurve:'P-256'},false,['sign']);
  return h+'.'+c+'.'+b64u(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},k,te.encode(h+'.'+c)))}

// เข้ารหัสข้อความสำหรับเครื่องผู้รับ (aes128gcm, 1 record)
export async function encrypt(sub,text,fix){const ua=ub64(sub.p256dh),auth=ub64(sub.auth);   // fix = {as,salt} ใช้เฉพาะทดสอบกับค่าตัวอย่างใน RFC 8291
  const as=fix?fix.as:await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits']),asPub=new Uint8Array(await crypto.subtle.exportKey('raw',as.publicKey));
  const uaKey=await crypto.subtle.importKey('raw',ua,{name:'ECDH',namedCurve:'P-256'},false,[]);
  const ecdh=new Uint8Array(await crypto.subtle.deriveBits({name:'ECDH',public:uaKey},as.privateKey,256));
  const ikm=await hkdf(auth,ecdh,cat(te.encode('WebPush: info\0'),ua,asPub),32),salt=fix?fix.salt:crypto.getRandomValues(new Uint8Array(16));
  const cek=await hkdf(salt,ikm,te.encode('Content-Encoding: aes128gcm\0'),16),nonce=await hkdf(salt,ikm,te.encode('Content-Encoding: nonce\0'),12);
  const key=await crypto.subtle.importKey('raw',cek,'AES-GCM',false,['encrypt']);
  const ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv:nonce},key,cat(te.encode(text),new Uint8Array([2]))));
  const hd=new Uint8Array(21);hd.set(salt,0);new DataView(hd.buffer).setUint32(16,4096);hd[20]=65;return cat(hd,asPub,ct)}

// เพิ่มเข้าคิว: ส่งให้ทุกเครื่องของนักเรียนที่ผ่านเงื่อนไข pred(แถว push_subs + members + units)
export async function notify(db,pred,payload){
  const S=(await db.prepare("SELECT p.endpoint,p.p256dh,p.auth,p.mid,m.unit,m.cls,u.ty FROM push_subs p JOIN members m ON m.id=p.mid LEFT JOIN units u ON u.id=m.unit WHERE COALESCE(m.cls,'') NOT LIKE 'จบ%'").all()).results.filter(pred);
  if(!S.length)return 0;const p=JSON.stringify(payload),t=Date.now();
  for(let i=0;i<S.length;i+=50)await db.batch(S.slice(i,i+50).map(s=>db.prepare('INSERT INTO push_q(endpoint,p256dh,auth,payload,created) VALUES(?,?,?,?,?)').bind(s.endpoint,s.p256dh,s.auth,p,t)));
  return S.length}

// ส่งจากคิว (ทีละไม่เกิน max) — คืนจำนวนที่ยังค้างอยู่
export async function flushPush(db,origin,max=10){
  const L=(await db.prepare('SELECT * FROM push_q ORDER BY id LIMIT ?').bind(max).all()).results;if(!L.length)return 0;
  await db.batch([db.prepare(`DELETE FROM push_q WHERE id IN (${L.map(()=>'?').join(',')})`).bind(...L.map(x=>x.id)),db.prepare('DELETE FROM push_q WHERE created<?').bind(Date.now()-DAY)]);
  const v=await vapidKeys(db),J={},dead=[];
  await Promise.all(L.map(async x=>{try{const aud=new URL(x.endpoint).origin,jwt=J[aud]=J[aud]||await vapidJwt(v,aud,origin);
    const r=await fetch(x.endpoint,{method:'POST',headers:{'content-type':'application/octet-stream','content-encoding':'aes128gcm',ttl:'86400',urgency:'high',authorization:`vapid t=${jwt}, k=${v.pub}`},body:await encrypt(x,x.payload)});
    if(r.status==404||r.status==410)dead.push(x.endpoint)}catch(e){}}));
  if(dead.length)await db.batch(dead.map(e=>db.prepare('DELETE FROM push_subs WHERE endpoint=?').bind(e)));
  return (await db.prepare('SELECT COUNT(*) n FROM push_q').first()).n}
