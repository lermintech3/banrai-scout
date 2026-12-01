// ทดสอบห้องลูกเสือแบบครบวงจร: SQLite จำลอง D1 + ที่เก็บรูปจำลอง + Playwright (จอคอม 1280px และมือถือ 390px)
// รัน: npm i -D playwright && npx playwright install chromium && node tests/e2e.cjs   (หรือกำหนด CHROME_PATH=/path/to/chrome)
const path=require('path'),fs=require('fs'),assert=require('assert');
const{chromium}=require('playwright');
const SHOTS=path.join(__dirname,'shots');fs.mkdirSync(SHOTS,{recursive:true});
const T={'content-type':'application/json','x-mode':'teacher','x-app-password':'123456'},A={...T,'x-mode':'admin','x-app-password':'admin'};
let U,srv,errors=[],step=0;
const log=t=>console.log(`  ✓ ${++step}. ${t}`);
async function api(p,{m='GET',h=T,b}={}){const r=await fetch(U+'/api/'+p,{method:m,headers:h,body:b?JSON.stringify(b):undefined});let j=null;try{j=await r.json()}catch(e){}return{s:r.status,j}}

async function seed(){
  await api('un',{m:'POST',h:A,b:[{id:'u1',name:'กองลูกเสือสำรองที่ 1 (ป.3)',ty:'c',cls:'ป.3',leader:'',ord:1},{id:'u4',name:'กองลูกเสือสามัญที่ 1 (ป.4)',ty:'s',cls:'ป.4',leader:'ครูสมใจ',ord:2}]});
  const P=['หมู่ช้าง','หมู่เสือ','หมู่สิงห์'],N=['ด.ช.ภูมิ ใจดี','ด.ญ.ใบเตย สุขสวัสดิ์','ด.ช.ธนกร แก้วมณี','ด.ญ.ปุณณดา ทองคำ','ด.ช.กันต์ ศรีสุข','ด.ญ.มินตรา บุญมา','ด.ช.ณัฐวุฒิ ใจดี','ด.ญ.พิมพ์ชนก ศรีสุข','ด.ช.อาทิตย์ ทองคำ'];
  await api('mb',{m:'POST',b:N.map((n,i)=>({id:'m'+(i+1),code:String(2001+i),name:n,cls:'ป.4',sex:n.startsWith('ด.ญ')?'ญ':'ช',unit:'u4',patrol:P[i%3],role:i<3?'นายหมู่':'ลูกหมู่'}))});
  await api('mb',{m:'POST',b:[{id:'c1',code:'1001',name:'ด.ช.น้ำใส ใจงาม',cls:'ป.3',sex:'ช',unit:'u1',patrol:'หมู่แดง',role:'ลูกหมู่'}]});
  const ss=[0,1,2,3,4,5].map(w=>({id:'s'+w,unit:'u4',term:'2/2569',d:`2026-11-${String(2+w*4).padStart(2,'0')}`,topic:'คาบที่ '+(w+1),hrs:1,marks:Object.fromEntries(N.map((n,i)=>['m'+(i+1),(i+w)%7==0?'a':w==2&&i==0?'l':'p'])),who:'ครู'}));
  await api('ss',{m:'POST',b:ss});
  await api('aw',{m:'POST',b:[{id:'a1',mid:'m1',kind:'r',item:'ลูกเสือตรี',d:'2026-09-20',note:'',who:''},{id:'a2',mid:'m1',kind:'b',item:'นักบริการ',d:'2026-10-02',note:'',who:''},{id:'a3',mid:'m1',kind:'b',item:'นักปฐมพยาบาล',d:'2026-11-12',note:'',who:''}]});
  await api('ac',{m:'POST',b:[{id:'ac1',title:'เข้าค่ายพักแรมลูกเสือสามัญ',kind:'เข้าค่ายพักแรม',d1:'2026-12-18',d2:'2026-12-19',place:'ค่ายลูกเสือดอยเต่า',mids:[],note:'',link:'',info:{reg:{on:1,close:'2026-12-31',max:30,units:['u4'],at:'2026-11-29 08:00'}},who:'ครู'},
    {id:'ac2',title:'บำเพ็ญประโยชน์วันพ่อ',kind:'บำเพ็ญประโยชน์',d1:'2026-12-05',d2:'',place:'วัดบ้านไร่',mids:[],note:'',link:'',info:{reg:{on:1,close:'',max:0,units:[]}},who:'ครู'}]});
  // ภารกิจ + เปิดข้อสอบตัวอย่าง + ดาวของเพื่อนในกอง (เพื่อให้กระดานดาวมีข้อมูล)
  const m1=(await api('tw/mission',{m:'POST',b:{title:'ผูกเงื่อนพิรอดแล้วถ่ายรูปส่งครู',body:'ผูกเงื่อนพิรอดกับเชือก 2 เส้น ถ่ายรูปให้เห็นเงื่อนชัด ๆ',units:['u4'],stars:3,due:'2026-12-15',photo:1}})).j;
  await api('tw/mission',{m:'POST',b:{title:'ช่วยงานบ้าน 1 อย่าง',body:'เล่าว่าช่วยอะไรที่บ้าน',units:[],stars:1,due:'',photo:0}});
  await api('tw/quizon',{m:'POST',b:{id:'sample-s1',active:1}});await api('tw/quizon',{m:'POST',b:{id:'sample-c1',active:1}});
  srv.db._db.exec("INSERT INTO stars(id,mid,src,ref,n,d,note,who) VALUES('x1','m2','mission','x',4,'2026-11-20','ภารกิจ','ครู'),('x2','m3','good','x',2,'2026-11-21','บันทึกความดี','ครู'),('x3','m5','quiz','x',3,'2026-11-22','แบบทดสอบ','ครู')");
  return m1.id}

async function bigJpeg(page,file){const b64=await page.evaluate(()=>{const W=3000,H=2200,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  let g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#9fd3ff');g.addColorStop(.62,'#e8f6ff');g.addColorStop(.62,'#7cc576');g.addColorStop(1,'#3f8f45');x.fillStyle=g;x.fillRect(0,0,W,H);
  for(let i=0;i<60000;i++){x.fillStyle=`rgba(${Math.random()*80|0},${100+Math.random()*90|0},${Math.random()*60|0},.35)`;x.fillRect(Math.random()*W,H*.62+Math.random()*H*.38,4,10)}
  x.lineCap='round';const rope=(c,w,pts)=>{x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)x.quadraticCurveTo(...pts[i]);x.stroke()};
  rope('#8a5a2b',90,[[300,1250],[1100,1000,1450,1150],[1800,1300,1550,1150],[1300,950,1550,900],[1900,850,2700,1100]]);rope('#c49a5c',60,[[300,1150],[1000,1350,1450,1150],[1800,950,1550,1150],[1300,1350,1600,1300],[2000,1250,2700,1000]]);
  x.fillStyle='rgba(255,255,255,.9)';x.font='bold 150px sans-serif';x.fillText('เงื่อนพิรอด',1050,560);return c.toDataURL('image/jpeg',.98).split(',')[1]});
  fs.writeFileSync(file,Buffer.from(b64,'base64'));return fs.statSync(file).size}
// ---- แจ้งเตือน: เครื่องผู้รับจำลอง (สร้างกุญแจเหมือนเบราว์เซอร์) แล้วถอดรหัสข้อความที่เซิร์ฟเวอร์ส่งมา ----
const{webcrypto:wc}=require('crypto'),te=new TextEncoder(),b64u=b=>Buffer.from(b).toString('base64url');
async function fakeSub(){const k=await wc.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits']),pub=new Uint8Array(await wc.subtle.exportKey('raw',k.publicKey)),auth=wc.getRandomValues(new Uint8Array(16));
  return{k,pub,auth,json:{endpoint:U+'/__push/'+Math.random().toString(36).slice(2),keys:{p256dh:b64u(pub),auth:b64u(auth)}}}}
async function decrypt(sub,body){const H=async(salt,ikm,info,len)=>new Uint8Array(await wc.subtle.deriveBits({name:'HKDF',hash:'SHA-256',salt,info},await wc.subtle.importKey('raw',ikm,'HKDF',false,['deriveBits']),len*8));
  const salt=body.subarray(0,16),idl=body[20],asPub=body.subarray(21,21+idl),ct=body.subarray(21+idl);
  const ecdh=new Uint8Array(await wc.subtle.deriveBits({name:'ECDH',public:await wc.subtle.importKey('raw',asPub,{name:'ECDH',namedCurve:'P-256'},false,[])},sub.k.privateKey,256));
  const ikm=await H(sub.auth,ecdh,Buffer.concat([te.encode('WebPush: info\0'),sub.pub,asPub]),32),cek=await H(salt,ikm,te.encode('Content-Encoding: aes128gcm\0'),16),nonce=await H(salt,ikm,te.encode('Content-Encoding: nonce\0'),12);
  const pt=new Uint8Array(await wc.subtle.decrypt({name:'AES-GCM',iv:nonce},await wc.subtle.importKey('raw',cek,'AES-GCM',false,['decrypt']),ct));assert.equal(pt[pt.length-1],2);return JSON.parse(Buffer.from(pt.subarray(0,-1)).toString())}
async function jwtOK(h){const m=/^vapid t=([^,]+), k=(.+)$/.exec(h);const[a,b,sg]=m[1].split('.');const c=JSON.parse(Buffer.from(b,'base64url'));assert(c.aud&&c.exp>Date.now()/1e3&&c.sub);
  return wc.subtle.verify({name:'ECDSA',hash:'SHA-256'},await wc.subtle.importKey('raw',Buffer.from(m[2],'base64url'),{name:'ECDSA',namedCurve:'P-256'},false,['verify']),Buffer.from(sg,'base64url'),te.encode(a+'.'+b))}
async function pushesFor(sub,n,ms=8000){const t=Date.now();for(;;){await srv.settle();const L=srv.push.filter(x=>x.path==new URL(sub.json.endpoint).pathname);if(L.length>=n||Date.now()-t>ms)return Promise.all(L.map(async x=>{assert.equal(x.headers['content-encoding'],'aes128gcm');assert(await jwtOK(x.headers.authorization),'ลายเซ็น VAPID ต้องถูกต้อง');return decrypt(sub,x.body)}));await new Promise(r=>setTimeout(r,150))}}
const shot=(p,n,full)=>p.screenshot({path:path.join(SHOTS,n+'.png'),fullPage:full??(p.viewportSize().width>500)});

async function run(){
  const{start}=await import('./dev-server.mjs');srv=await start({port:8788});U=srv.url;const MID=await seed();log('เปิดเซิร์ฟเวอร์ทดสอบ + ใส่ข้อมูลตัวอย่าง');
  const br=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
  const ctx=async(mobile)=>{const c=await br.newContext(mobile?{viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:'th-TH'}:{viewport:{width:1280,height:860},locale:'th-TH'});
    await c.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errors.push((mobile?'[มือถือ] ':'[คอม] ')+e.message));p.on('console',m=>{if(m.type()=='error'&&!/Failed to load resource/.test(m.text()))errors.push(m.text())});p.on('dialog',d=>d.accept(d.type()=='prompt'?'ช่วยถ่ายรูปให้เห็นเงื่อนชัดกว่านี้นะ':undefined));return p};
  const img=path.join(SHOTS,'_big.jpg');

  // ---------- นักเรียน (มือถือ 390px) ----------
  const s=await ctx(true);await s.goto(U+'/');await s.waitForSelector('.stbtn');
  assert(await s.isVisible('.tbox summary'),'หน้าเข้าระบบต้องมีส่วนของครู');assert(!(await s.isVisible('#pw')),'ช่องรหัสครูต้องย่อไว้');await shot(s,'m01_login');log('หน้าเข้าระบบ: ปุ่มนักเรียน 2 ปุ่ม (เข้าห้อง / ลงทะเบียนครั้งแรก) · ส่วนครูย่อไว้');
  const size=await bigJpeg(s,img);
  await s.click('.stbtn');await s.fill('#sc','9999');await s.click('text=ถัดไป');await s.waitForSelector('.err:has-text("ยังไม่มีรหัสนี้")');log('รหัสที่ไม่มีในระบบ → แนะนำให้ลงทะเบียนครั้งแรก');
  await s.fill('#sc','2001');await s.click('text=ถัดไป');await s.waitForSelector('text=ใช่เราไหม?');assert(await s.isVisible('text=ด.ช.ภูมิ ใจดี'));await shot(s,'m02_confirm');
  await s.click('text=ใช่ ฉันเอง');await s.fill('#p1','1111');await s.fill('#p2','1111');await s.waitForSelector('.err:has-text("เดาง่าย")');
  await s.fill('#p1','4826');await s.fill('#p2','4862');await s.click('text=บันทึก PIN');await s.waitForSelector('.err:has-text("ไม่ตรงกัน")');
  await s.fill('#p2','4826');await s.waitForSelector('.shero');log('ครั้งแรก: ยืนยันชื่อ → ตั้ง PIN (กัน PIN ง่าย/ไม่ตรงกัน) → เข้าห้อง');
  const row=srv.db._db.prepare("SELECT * FROM st_auth WHERE mid='m1'").get();assert(row.hash&&row.salt&&!JSON.stringify(row).includes('4826'),'PIN ต้องเก็บเป็น hash');log('PIN ในฐานข้อมูลเป็น hash + salt (ไม่มีเลข PIN)');
  assert((await s.textContent('.attw')).includes('%'));assert(await s.isVisible('.bi.got'));assert(await s.isVisible('.bi.lockd'));
  await s.waitForSelector('#snews .sni');const nn=await s.$$eval('#snews .sni',e=>e.map(x=>x.textContent));assert(nn.some(t=>t.includes('ภารกิจใหม่'))&&nn.some(t=>t.includes('แบบทดสอบใหม่'))&&nn.some(t=>t.includes('เปิดรับสมัคร')),'ต้องมีแจ้งเตือนของใหม่');
  assert.equal((await s.textContent('.bnav button:has-text("ภารกิจ") .nb')).trim(),'2');log('แจ้งเตือน: “มีอะไรใหม่” หน้าแรก + ตัวเลขบนเมนู (ภารกิจใหม่ แบบทดสอบใหม่ กิจกรรมเปิดรับสมัคร)');
  await s.waitForTimeout(400);await shot(s,'m03_home');log('หน้าของฉัน: เวลาเรียน % · กอง หมู่ ตำแหน่ง ดาว · สมุดเครื่องหมาย (ได้แล้วเป็นสี/ยังไม่ได้เป็นเงาล็อก)');

  await s.click('.bnav button:has-text("ภารกิจ")');await s.waitForSelector('.smc');await shot(s,'m04_missions');
  await s.waitForSelector('.bnav button:has-text("ภารกิจ") .nb',{state:'detached',timeout:8000});log('เปิดดูหมวดแล้ว ตัวเลขแจ้งเตือนของหมวดนั้นหายไป');
  await s.click(`#sf_${MID} button`);await s.fill(`#st_${MID}`,'ผูกเงื่อนพิรอดได้แล้วครับ ใช้เชือก 2 เส้น');
  await s.click(`#sb_${MID}`);await s.waitForSelector('.toast:has-text("ต้องแนบรูป")');
  await s.setInputFiles(`#sf_${MID} input[type=file]`,img);await s.waitForSelector(`#ph_${MID} .pvw img`);await shot(s,'m05_mission_form');
  await s.click(`#sb_${MID}`);await s.waitForSelector('.smc.s-wait');
  const up=[...srv.gas.values()].pop(),kb=Buffer.from(up.data,'base64').length/1024;assert(kb<=100,'รูปต้องไม่เกิน 100 KB');
  const dim=await s.evaluate(async d=>{const i=new Image();i.src='data:image/jpeg;base64,'+d;await i.decode();return[i.naturalWidth,i.naturalHeight]},up.data);assert(Math.max(...dim)<=1024);
  log(`ส่งภารกิจ + รูป: ย่อจาก ${(size/1024).toFixed(0)} KB (3000×2200) เหลือ ${kb.toFixed(0)} KB (${dim.join('×')}) → เก็บใน Drive จำลอง D1 มีแค่ fileId`);
  const sub=srv.db._db.prepare("SELECT photo FROM subs WHERE mid='m1'").get();assert(/^f\d{4}x/.test(sub.photo));

  await s.click('.bnav button:has-text("ความดี")');await s.waitForSelector('textarea');await s.fill('textarea','ช่วยคุณยายข้างบ้านถือของจากตลาด');await s.setInputFiles('.sform input[type=file]',img);await s.waitForSelector('.sform .pvw img');
  await s.click('text=บันทึกความดี >> nth=-1');await s.waitForSelector('.gi .bd:has-text("รอครูรับรอง")');assert(!(await s.isVisible('.sform')),'บันทึกแล้ววันนี้ต้องไม่มีฟอร์มใหม่');
  const r2=await s.evaluate(async()=>(await fetch('/api/st/good',{method:'POST',headers:STH(),body:JSON.stringify({d:'2026-11-01',txt:'ย้อนหลัง'})})).status);assert.equal(r2,400);
  await shot(s,'m06_good');log('บันทึกความดี + รูป ได้วันละ 1 ครั้ง (บันทึกย้อนหลังไม่ได้)');

  await s.click('.bnav button:has-text("ทดสอบ")');await s.waitForSelector('.qz');assert(!(await s.isVisible('text=ความรู้พื้นฐานลูกเสือสำรอง')),'ลูกเสือสามัญต้องไม่เห็นชุดของสำรอง');
  await s.click('.qz button');await s.waitForSelector('.sqq');const ans=[1,1,3,1,2,0];
  for(let i=0;i<ans.length;i++)await s.click(`#qq${i} .qo >> nth=${i==0?0:ans[i]}`);await shot(s,'m07_quiz');
  await s.click('#qsb');await s.waitForSelector('.qres');assert((await s.textContent('.qsc')).includes('5'));assert(await s.isVisible('.gotst'));await shot(s,'m08_quiz_result');
  await s.click('text=ทำอีกครั้ง');await s.waitForSelector('.sqq');for(let i=0;i<ans.length;i++)await s.click(`#qq${i} .qo >> nth=${ans[i]}`);await s.click('#qsb');await s.waitForSelector('.qres');assert(!(await s.isVisible('.gotst')),'ผ่านครั้งที่ 2 ต้องไม่ได้ดาวซ้ำ');
  const qt=srv.db._db.prepare("SELECT * FROM qtries WHERE mid='m1'").get();assert.equal(qt.best,6);assert.equal(qt.tries,2);log('แบบทดสอบ: เห็นเฉพาะประเภทของตัวเอง · ตรวจอัตโนมัติ · เก็บคะแนนสูงสุด · ได้ดาวครั้งแรกที่ผ่านเท่านั้น');

  await s.click('.bnav button:has-text("กิจกรรม")');await s.waitForSelector('.sra');await s.click('.sra:has-text("เข้าค่าย") button:has-text("สมัคร")');await s.waitForSelector('.sra:has-text("เข้าค่าย") .bd:has-text("รอครูยืนยัน")');
  await s.click('.sra:has-text("วันพ่อ") button:has-text("สมัคร")');await s.waitForSelector('.sra:has-text("วันพ่อ") .bd:has-text("รอครูยืนยัน")');await s.click('.sra:has-text("วันพ่อ") button:has-text("ยกเลิก")');await s.waitForSelector('.sra:has-text("วันพ่อ") button:has-text("สมัครเข้าร่วม")');
  await shot(s,'m09_reg');log('สมัคร/ยกเลิกกิจกรรมได้');
  await s.click('.bnav button:has-text("ดาว")');await s.waitForSelector('.rkbd');await s.click('.sbseg button:has-text("ดาวรายหมู่")');await s.waitForSelector('.pb');assert(await s.isVisible('.pb.me'));const bt=await s.textContent('.card:has(.pb)');assert(!bt.includes('ภูมิ')&&!bt.includes('ใบเตย'),'กระดานดาวต้องไม่มีชื่อรายคน');
  await shot(s,'m10_board');log('กระดานดาว: ยอดรวมรายหมู่ ไม่มีชื่อรายคน');

  // ---------- ความปลอดภัยของ API ฝั่งนักเรียน ----------
  const tok=await s.evaluate(()=>STK),H={'content-type':'application/json','x-st-token':tok};
  assert.equal((await api('all',{h:H})).s,401);assert.equal((await api('tw/all',{h:H})).s,401);assert.equal((await api('mb',{m:'POST',h:H,b:[{id:'zz',name:'x'}]})).s,401);
  assert.equal((await api('tw/review',{m:'POST',h:{...H,'x-mode':'teacher'},b:{kind:'sub',id:MID+'|m1',ok:true}})).s,401);
  const me=(await api('st/me',{h:H})).j;assert.equal(me.me.name,'ด.ช.ภูมิ ใจดี');assert(!JSON.stringify(me).includes('ใบเตย'));
  // นักเรียนอีกคนดูรูปของคนอื่นไม่ได้
  const o=(await api('st/setpin',{m:'POST',h:{'content-type':'application/json'},b:{code:'2002',pin:'7351'}})).j;const H2={'x-st-token':o.token};
  assert.equal((await fetch(U+'/api/img/'+sub.photo,{headers:H2})).status,403);assert.equal((await fetch(U+'/api/img/'+sub.photo)).status,401);assert.equal((await fetch(U+'/api/img/'+sub.photo,{headers:H})).status,200);
  assert.equal((await api('all',{h:{...T,'x-app-password':''}})).s,401);assert.equal((await api('all',{h:{...T,'x-app-password':'000000'}})).s,401);
  for(let i=0;i<5;i++)await api('st/login',{m:'POST',h:{'content-type':'application/json'},b:{code:'2002',pin:'0000'}});
  const lk=await api('st/login',{m:'POST',h:{'content-type':'application/json'},b:{code:'2002',pin:'7351'}});assert.equal(lk.s,423);
  // แจ้งเตือนบนมือถือ: ลงทะเบียนเครื่องจำลองของ m1
  const PS=await fakeSub();assert.equal((await api('st/push',{m:'POST',h:H,b:PS.json})).s,200);assert.equal((await api('st/push',{m:'POST',h:H,b:{endpoint:U+'/__push/x',keys:{p256dh:'bad',auth:'x'}}})).s,400);
  const{okEndpoint}=await import('../lib/push.js');assert(okEndpoint('https://fcm.googleapis.com/fcm/send/abc')&&okEndpoint('https://web.push.apple.com/x')&&!okEndpoint('https://evil.example.com/x')&&!okEndpoint('http://fcm.googleapis.com/x'));
  assert(await s.isVisible('#spush .spush button:has-text("เปิดแจ้งเตือน")')||(await s.evaluate(()=>sgo('me')),await s.waitForSelector('#spush .spush button:has-text("เปิดแจ้งเตือน")'),true));
  log('ความปลอดภัย: token นักเรียนเรียก API ครูไม่ได้ · ดูรูปคนอื่นไม่ได้ · ครูต้องใช้รหัส 123456 · PIN ผิด 5 ครั้งล็อก 10 นาที');

  // ---------- นักเรียนที่ยังไม่มีในทะเบียน: ลงทะเบียนเอง ----------
  const n=await ctx(true);await n.goto(U+'/');await n.click('.stbtn');await n.fill('#sc','3001');await n.click('text=ถัดไป');await n.waitForSelector('.err:has-text("ยังไม่มีรหัสนี้")');
  await n.click('button:has-text("ลงทะเบียนครั้งแรก")');await n.waitForSelector('.sreg');assert.equal(await n.inputValue('#r1'),'3001');
  await n.click('.seg3 label:has-text("เด็กหญิง")');await n.fill('#r3','ด.ญ.ขวัญใจ');await n.fill('#r4','รักเรียน');await n.selectOption('#r5','ป.4');await n.fill('#p1','3958');await n.fill('#p2','3958');await shot(n,'m15_register');
  await n.click('text=ลงทะเบียนและเข้าห้อง');await n.waitForSelector('.shero');assert((await n.textContent('.shero')).includes('กอง 1 (ป.4)'));
  const nm=srv.db._db.prepare("SELECT * FROM members WHERE code='3001'").get();assert.equal(nm.name,'ด.ญ.ขวัญใจ รักเรียน');assert.equal(nm.sex,'ญ');assert.equal(nm.unit,'u4');assert.equal(nm.patrol,'');
  assert.equal((await api('st/register',{m:'POST',h:{'content-type':'application/json'},b:{code:'3001',pre:'ด.ช.',first:'ก',last:'ข',cls:'ป.4',pin:'4826'}})).s,409);
  assert.equal((await api('st/register',{m:'POST',h:{'content-type':'application/json'},b:{code:'2001',pre:'ด.ช.',first:'ก',last:'ข',cls:'ป.4',pin:'4826'}})).s,409);
  await n.click('.bnav button:has-text("ทดสอบ")');await n.waitForSelector('.qz');log('นักเรียนที่ยังไม่มีในทะเบียน ลงทะเบียนเองได้ (รหัส ชื่อ ชั้น PIN) → เข้ากองตามชั้นอัตโนมัติ · รหัสซ้ำลงทะเบียนไม่ได้');

  // ---------- ครู (จอคอม) ----------
  const t=await ctx(false);await t.goto(U+'/');await t.waitForSelector('.stbtn');await shot(t,'d01_login');
  await t.click('.tbox summary');await t.fill('#pw','111111');await t.click('text=เข้าใช้งาน (ครู)');await t.waitForSelector('.err:has-text("ไม่ถูกต้อง")');
  await t.fill('#pw','123456');await t.click('text=เข้าใช้งาน (ครู)');await t.waitForSelector('.hero2');
  const nb=await t.textContent('#nav button:has-text("งานนักเรียน") .nb');assert.equal(nb.trim(),'4');log('ครูเข้าด้วยรหัส 123456 (ไม่มีชื่อผู้ใช้) · เมนู “งานนักเรียน” มีตัวเลขรอดำเนินการ 4 (งาน 2 · ใบสมัคร 1 · ลงทะเบียนใหม่ 1)');
  await t.click('#nav button:has-text("งานนักเรียน")');await t.waitForSelector('.rvc');await t.waitForFunction(()=>[...document.querySelectorAll('.rvp img')].every(i=>i.complete&&i.naturalWidth>0));
  await shot(t,'d02_review');
  const subCard=t.locator('.rvc[data-k="sub"]');await subCard.locator('button:has-text("ผ่าน")').click();await t.waitForSelector('.rvc[data-k="sub"]',{state:'detached'});
  const gCard=t.locator('.rvc[data-k="good"]');await gCard.locator('button:has-text("ส่งกลับแก้ไข")').click();await t.waitForSelector('.toast:has-text("เขียนความเห็น")');
  await gCard.locator('textarea').fill('ดีมากเลย แต่ช่วยเล่าเพิ่มว่าถือของอะไรให้คุณยายบ้างนะ');await gCard.locator('button:has-text("ส่งกลับแก้ไข")').click();await t.waitForSelector('.card.empty:has-text("ตรวจครบแล้ว")');
  assert.equal(srv.db._db.prepare("SELECT SUM(n) t FROM stars WHERE mid='m1'").get().t,5);
  const P1=await pushesFor(PS,2);assert(P1.some(x=>x.title.includes('ภารกิจผ่านแล้ว +3 ดาว')&&x.body.includes('เงื่อนพิรอด')&&x.url=='/?go=mis'));assert(P1.some(x=>x.title.includes('ขอให้แก้บันทึกความดี')&&x.body.includes('ถือของอะไร')));
  log('แจ้งเตือนบนมือถือ (Web Push): ผลตรวจถูกเข้ารหัส aes128gcm + ลายเซ็น VAPID ถูกต้อง ถอดรหัสได้ข้อความ “ภารกิจผ่านแล้ว +3 ดาว”');log('ตรวจงาน: “ผ่าน” ได้ 3 ดาว · “ส่งกลับแก้ไข” ต้องมีความเห็น');
  await t.click('.tabs button:has-text("ใบสมัคร")');await t.waitForSelector('.card:has-text("เข้าค่าย") button:has-text("ยืนยัน")');await shot(t,'d03_regs');
  await t.click('.card:has-text("เข้าค่าย") button:has-text("ยืนยัน")');await t.waitForSelector('.card:has-text("เข้าค่าย") .bd:has-text("ยืนยันแล้ว")');
  assert.deepEqual(JSON.parse(srv.db._db.prepare("SELECT mids FROM acts WHERE id='ac1'").get().mids),['m1']);
  assert((await pushesFor(PS,3)).some(x=>x.title.includes('ยืนยันชื่อเข้าร่วม')));log('ยืนยันใบสมัคร → ชื่อเข้า acts.mids อัตโนมัติ');
  await t.click('.tabs button:has-text("ลงทะเบียนใหม่")');await t.waitForSelector('.nwt tr.nwq');await shot(t,'d11_newreg');
  await t.selectOption('.nwt tr:has-text("ขวัญใจ") td[data-l="หมู่"] select','หมู่สิงห์');await t.waitForSelector('.nwt tr:not(.nwq):has-text("ขวัญใจ")');
  assert.equal(srv.db._db.prepare("SELECT patrol FROM members WHERE code='3001'").get().patrol,'หมู่สิงห์');assert(!(await t.isVisible('#nav button:has-text("งานนักเรียน") .nb')),'จัดหมู่แล้วตัวเลขต้องหายไป');log('ครูจัดหมู่ให้นักเรียนที่ลงทะเบียนเอง (ที่ งานนักเรียน → ลงทะเบียนใหม่)');
  await t.click('.tabs button:has-text("ภารกิจ")');await t.waitForSelector('#msf');
  await t.fill('#q1','เก็บขยะรอบโรงเรียน 10 ชิ้น');await t.fill('#q3','2');await t.click('button:has-text("บันทึกภารกิจ")');await t.waitForSelector('.msc:has-text("เก็บขยะ")');
  assert((await pushesFor(PS,4)).some(x=>x.title=='🚩 ภารกิจใหม่ +2 ดาว'&&x.body=='เก็บขยะรอบโรงเรียน 10 ชิ้น'));log('ครูสร้างภารกิจใหม่ → แจ้งเตือนเด้งไปที่มือถือนักเรียน');await t.click('.msc button:has-text("งานที่ส่ง")');await t.waitForSelector('.sbi');await shot(t,'d04_missions');
  await t.click('.tabs button:has-text("แบบทดสอบ")');await t.waitForSelector('.smp');await shot(t,'d05_quizzes');
  await t.click('.msc:has-text("ลูกเสือสำรอง") button:has-text("แก้ไข")');await t.waitForSelector('#qe .qb');await t.click('text=เพิ่มข้อ');
  await t.fill('#qe .qb >> nth=5 >> textarea','ลูกเสือสำรองมีกี่หมู่ในหนึ่งกอง (ตัวอย่างคำถามใหม่)');for(let k=0;k<4;k++)await t.fill(`#qe .qb >> nth=5 >> .qc >> nth=${k}`,['2 – 3 หมู่','4 – 6 หมู่','10 หมู่','20 หมู่'][k]);
  await t.check('#qe .qb >> nth=5 >> input[type=radio] >> nth=1');await shot(t,'d06_quiz_editor');await t.click('text=บันทึกชุดข้อสอบ');await t.waitForSelector('.tabs');
  await t.click('.tabs button:has-text("แบบทดสอบ")');await t.waitForSelector('.msc:has-text("ลูกเสือสำรอง") .tg');
  const c1=await t.isChecked('.msc:has-text("ลูกเสือสำรอง") .tg input');if(c1){await t.click('.msc:has-text("ลูกเสือสำรอง") .tg span');await t.waitForSelector('.toast:has-text("ปิด")')}
  const qz=srv.db._db.prepare("SELECT * FROM quizzes WHERE id='sample-c1'").get();assert.equal(qz.sample,0);assert.equal(JSON.parse(qz.qs).length,6);assert.equal(JSON.parse(qz.qs)[5].a,1);log('แก้ไขชุดข้อสอบตัวอย่าง (ป้าย “ตัวอย่าง” หายเมื่อครูบันทึก)');
  await t.click('.tabs button:has-text("บอร์ดยศ")');await t.waitForSelector('.rkbd');await t.click('.sbseg button:has-text("ดาวรายหมู่")');await t.waitForSelector('.pb');await shot(t,'d07_board');
  await t.click('#nav button:has-text("กิจกรรม/ค่าย")');await t.click('.acc:has-text("เข้าค่าย") button:has-text("แก้ไข")');await t.waitForSelector('#rgOn:checked');await t.locator('#rgB').scrollIntoViewIfNeeded();await t.screenshot({path:path.join(SHOTS,'d08_act_reg.png')});log('ฟอร์มกิจกรรม: เปิดรับสมัคร (วันปิดรับ กอง จำนวนรับ)');
  await t.click('#nav button:has-text("ทะเบียนลูกเสือ")');await t.selectOption('#us','u4');await t.waitForSelector('button:has-text("รีเซ็ต PIN")');await t.click('tr:has-text("ภูมิ") button:has-text("รีเซ็ต PIN")');await t.waitForSelector('.toast:has-text("รีเซ็ต PIN แล้ว")');
  assert.equal(srv.db._db.prepare("SELECT COUNT(*) n FROM st_auth WHERE mid='m1'").get().n,0);log('ครูรีเซ็ต PIN ที่ทะเบียนลูกเสือได้');

  // ---------- นักเรียนหลังครูตรวจ + รีเซ็ต PIN ----------
  await s.reload();await s.waitForSelector('#sc');log('PIN ถูกรีเซ็ต → token เดิมใช้ไม่ได้ กลับหน้าเข้าระบบนักเรียน');
  await s.fill('#sc','2001');await s.click('text=ถัดไป');await s.waitForSelector('text=ใช่ ฉันเอง');await s.click('text=ใช่ ฉันเอง');await s.fill('#p1','5927');await s.fill('#p2','5927');await s.waitForSelector('.shero');
  assert.equal((await s.textContent('.shst b')).trim(),'5');
  await s.waitForSelector('#snews .sni.ok:has-text("ภารกิจผ่านแล้ว")');await s.waitForSelector('#snews .sni.bad:has-text("แก้บันทึกความดี")');await shot(s,'m16_news');log('แจ้งเตือนผลตรวจจากครู (ผ่าน/ขอให้แก้) ขึ้นหน้าแรก');
  await s.click('.bnav button:has-text("ภารกิจ")');await s.waitForSelector('.smc.s-pass');await s.click('.bnav button:has-text("ความดี")');await s.waitForSelector('.note.warn:has-text("ถือของอะไร")');await shot(s,'m11_good_back');
  await s.click('.bnav button:has-text("ฉัน")');await s.waitForSelector('.shero');
  // เข้าครั้งต่อไป: รหัส + PIN
  await s.evaluate(()=>{localStorage.removeItem('sttok')});await s.reload();await s.click('.stbtn');await s.fill('#sc','2001');await s.click('text=ถัดไป');await s.waitForSelector('#sp');await shot(s,'m12_pin');await s.fill('#sp','5927');await s.waitForSelector('.shero');
  log('เข้าครั้งถัดไปด้วยรหัส + PIN · เห็นผลตรวจ (ผ่านได้ดาว / ครูขอให้แก้พร้อมความเห็น)');

  // ---------- จอคอม: นักเรียน · มือถือ: ครู ----------
  const sd=await ctx(false);await sd.goto(U+'/');await sd.click('.stbtn');await sd.fill('#sc','2001');await sd.click('text=ถัดไป');await sd.fill('#sp','5927');await sd.waitForSelector('.shero');await sd.waitForTimeout(300);await shot(sd,'d09_student_home');
  await sd.click('#nav button:has-text("กระดานดาว")');await sd.waitForSelector('.rkbd');await sd.click('.sbseg button:has-text("ดาวรายหมู่")');await sd.waitForSelector('.pb');await shot(sd,'d10_student_board');
  const tm=await ctx(true);await tm.goto(U+'/');await tm.click('.tbox summary');await tm.fill('#pw','123456');await tm.click('text=เข้าใช้งาน (ครู)');await tm.waitForSelector('.hero2');await tm.evaluate(()=>go('tw'));await tm.waitForSelector('.tabs');
  await sd.evaluate(()=>sgo('mis'));await sd.waitForSelector('.smc');
  await api('st/sub',{m:'POST',h:H2,b:{mission:(await api('tw/all')).j.ms.find(x=>!x.photo).id,txt:'ช่วยแม่ล้างจานหลังอาหารเย็น และเก็บโต๊ะให้เรียบร้อย'}});
  await tm.evaluate(()=>tw('rv'));await tm.waitForSelector('.rvc');await shot(tm,'m13_teacher_review');
  await tm.click('.top button');await tm.waitForTimeout(300);await tm.screenshot({path:path.join(SHOTS,'m14_teacher_menu.png')});log('ครูใช้บนมือถือได้ (ตรวจงาน + เมนูมีตัวเลขรอตรวจ)');

  // ลบงาน → ลบรูปใน Drive ด้วย
  const before=srv.gas.size;const sb=(await api('tw/all')).j.sb.find(x=>x.mid=='m1');assert.equal((await api('tw/sub/'+encodeURIComponent(sb.id),{m:'DELETE'})).s,200);assert.equal(srv.gas.size,before-1);
  assert.equal(srv.db._db.prepare("SELECT COUNT(*) n FROM stars WHERE id=?").get('sub:'+sb.id).n,0);log('ลบงาน → ลบไฟล์ใน Drive และดาวของงานนั้นด้วย');
  await br.close();await srv.close();fs.unlinkSync(img);
  if(errors.length){console.log('\n✗ JavaScript error ในหน้าเว็บ:\n'+errors.join('\n'));process.exit(1)}
  console.log(`\nผ่านทั้งหมด ${step} ข้อ · ภาพหน้าจออยู่ที่ tests/shots/`)}
run().catch(async e=>{console.error('\n✗ ไม่ผ่าน:',e.message,'\n',e.stack.split('\n').slice(1,4).join('\n'));if(errors.length)console.log(errors.join('\n'));try{await srv.close()}catch(x){}process.exit(1)});
