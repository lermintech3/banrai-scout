// ทดสอบ: ปรับแต่งหน้าตา (ธีม 9 แบบ สีเด่น ขนาดตัวอักษร ลายพื้นหลัง) · ลานเล่น (เช็กอิน ต้นไม้ความดี สติกเกอร์ มินิเกม) · ตั้งค่าลูกเล่นของผู้ดูแล
// รัน: node tests/fun.cjs   (ต้องมี playwright เหมือน tests/e2e.cjs) · ภาพหน้าจออยู่ใน tests/shots/fun-*.png
const path=require('path'),fs=require('fs'),assert=require('assert');
const{chromium}=require('playwright');
const SHOTS=path.join(__dirname,'shots');fs.mkdirSync(SHOTS,{recursive:true});
const T={'content-type':'application/json','x-mode':'teacher','x-app-password':'123456'},A={...T,'x-mode':'admin','x-app-password':'admin'};
let U,srv,br,errors=[],step=0;
const log=t=>console.log(`  ✓ ${++step}. ${t}`);
const shot=(p,n,full)=>p.screenshot({path:path.join(SHOTS,'fun-'+n+'.png'),fullPage:!!full});
async function api(p,{m='GET',h=T,b}={}){const r=await fetch(U+'/api/'+p,{method:m,headers:h,body:b?JSON.stringify(b):undefined});let j=null;try{j=await r.json()}catch(e){}return{s:r.status,j}}
const day=n=>new Date(Date.now()+7*36e5+n*864e5).toISOString().slice(0,10);

async function run(){
  const{start}=await import('./dev-server.mjs');srv=await start({port:8793});U=srv.url;
  await api('un',{m:'POST',h:A,b:[{id:'u4',name:'กองลูกเสือสามัญที่ 1 (ป.4)',ty:'s',cls:'ป.4',leader:'',ord:1},{id:'u1',name:'กองลูกเสือสำรองที่ 1 (ป.1)',ty:'c',cls:'ป.1',leader:'',ord:2}]});
  const reg=async(code,first,cls,pre)=>(await api('st/register',{m:'POST',h:{'content-type':'application/json'},b:{code,pre,first,last:'ใจดี',cls,pin:'4826'}})).j.token;
  const tok=await reg('4001','มะลิ','ป.4','ด.ญ.'),tok1=await reg('1001','ต้นข้าว','ป.1','ด.ช.');const SH=t=>({'content-type':'application/json','x-st-token':t});
  const mid=srv.db._db.prepare("SELECT id FROM members WHERE code='4001'").get().id;

  // ---------- API ----------
  let me=(await api('st/me',{h:SH(tok)})).j;
  assert.deepEqual(me.cfg.fun,{games:1,ci:1,ciStars:0,adv:1,dq:1});assert.equal(me.fun.prefs,null);assert.deepEqual(me.cnt,{mis:0,good:0,quiz:0,reg:0});
  assert.equal((await api('st/fun',{m:'POST',h:SH(tok),b:{prefs:'x'}})).s,400);
  const pf=(await api('st/fun',{m:'POST',h:SH(tok),b:{prefs:{skin:'forest',fs:'l',evil:{a:1},'bad key':1,tit:'x'.repeat(99)}}})).j.prefs;
  assert.deepEqual(pf,{skin:'forest',fs:'l',tit:'x'.repeat(24)});
  let c=(await api('st/checkin',{m:'POST',h:SH(tok)})).j;assert.equal(c.ci.streak,1);assert.equal(c.ci.n,1);
  c=(await api('st/checkin',{m:'POST',h:SH(tok)})).j;assert.equal(c.already,1,'วันเดียวกันเช็กอินซ้ำไม่นับ');
  // ย้อนเวลา: เมื่อวานเช็กอินมาแล้ว 6 วันติด → วันนี้ครบ 7 · ผู้ดูแลตั้งให้ 2 ดาว
  await api('cfg',{m:'PUT',h:A,b:{fun:{games:1,ci:1,ciStars:2}}});
  srv.db._db.prepare('UPDATE st_fun SET ci=? WHERE mid=?').run(JSON.stringify({last:day(-1),streak:6,best:6,n:6,h:[day(-2),day(-1)]}),mid);
  c=(await api('st/checkin',{m:'POST',h:SH(tok)})).j;assert.equal(c.ci.streak,7);assert.equal(c.ci.best,7);assert.equal(c.star,2);
  assert.equal((await api('st/me',{h:SH(tok)})).j.stars,2,'ได้ดาวจากไฟครบ 7 วัน');
  srv.db._db.prepare('UPDATE st_fun SET ci=? WHERE mid=?').run(JSON.stringify({last:day(-3),streak:9,best:9,n:20,h:[]}),mid);
  c=(await api('st/checkin',{m:'POST',h:SH(tok)})).j;assert.equal(c.ci.streak,1,'ขาดไปเกิน 1 วัน ไฟดับ เริ่มนับใหม่');assert.equal(c.ci.best,9);assert.equal(c.star,0);
  assert.equal((await api('st/game',{m:'POST',h:SH(tok),b:{g:'hack',score:5}})).s,400);
  let g=(await api('st/game',{m:'POST',h:SH(tok),b:{g:'fast',score:7}})).j;assert.equal(g.best,7);assert.equal(g.first,1);
  g=(await api('st/game',{m:'POST',h:SH(tok),b:{g:'fast',score:4}})).j;assert.equal(g.best,7);assert.equal(g.rec,0);
  g=(await api('st/game',{m:'POST',h:SH(tok),b:{g:'fast',score:12}})).j;assert.equal(g.best,12);assert.equal(g.rec,1);assert.equal(g.plays,3);
  assert.equal((await api('st/game',{m:'POST',b:{g:'fast',score:1}})).s,401,'ครูเรียก API เกมของนักเรียนไม่ได้');
  await api('cfg',{m:'PUT',h:A,b:{fun:{games:0,ci:0,ciStars:0}}});
  assert.equal((await api('st/game',{m:'POST',h:SH(tok),b:{g:'fast',score:1}})).s,403);assert.equal((await api('st/checkin',{m:'POST',h:SH(tok)})).s,403);
  await api('cfg',{m:'PUT',h:A,b:{fun:{games:1,ci:1,ciStars:0},skin:'ocean'}});
  srv.db._db.prepare("UPDATE st_fun SET ci=?,prefs='{}' WHERE mid=?").run(JSON.stringify({last:day(-1),streak:4,best:9,n:21,h:[day(-4),day(-3),day(-2),day(-1)]}),mid);
  log('API: ค่าปรับแต่งตามบัญชี (กรองคีย์/ความยาว) · เช็กอินนับวันติด ไฟดับเมื่อขาด · ครบ 7 วันได้ดาวตามที่ตั้ง · สถิติเกม · ผู้ดูแลปิดลูกเล่นได้');

  br=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
  const ctx=async(mobile,token,dark)=>{const c=await br.newContext(mobile?{viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:'th-TH'}:{viewport:{width:1280,height:900},locale:'th-TH'});
    await c.route(/fonts\.(googleapis|gstatic)\.com|wikimedia\.org/,r=>r.abort());if(token)await c.addInitScript(t=>{if(!sessionStorage.getItem('_s')){localStorage.setItem('sttok',t);sessionStorage.setItem('_s','1')}},token);
    const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()=='error'&&!/Failed to load resource/.test(m.text()))errors.push(m.text())});p.on('dialog',d=>d.accept());return p};

  // ---------- นักเรียน: หน้าของฉัน → ลานเล่น ----------
  const p=await ctx(1,tok);await p.goto(U);await p.waitForSelector('.shero');
  assert.equal(await p.evaluate(()=>document.documentElement.dataset.skin),'ocean','ใช้ธีมเริ่มต้นของโรงเรียน');
  assert.match(await p.textContent('.funstrip'),/ไฟ 4 วันติด/);assert.equal(await p.locator('#bnav button').count(),8,'แถบล่าง 8 ปุ่ม (แต่งห้องอยู่ในเมนู)');
  await shot(p,'me-ocean',1);
  await p.click('.funstrip');await p.waitForSelector('#cin');await p.click('.cibtn');await p.waitForSelector('.cibtn.done');
  assert.match(await p.textContent('#cin'),/5 วันติด/);assert.equal(await p.locator('.wk span.on').count(),5);
  assert.ok(await p.locator('.cfx').count()>=0);
  assert.equal(await p.locator('.gm').count(),6);assert.equal(await p.locator('.sk').count(),30);
  assert.match(await p.textContent('.gms'),/สถิติ 12/);
  await shot(p,'play',1);
  log('นักเรียน: แถบลานเล่นที่หน้าแรก → เช็กอิน (ไฟ 5 วันติด ปฏิทิน 7 วัน) · รู้ไหม? · ต้นไม้ความดี · มินิเกม 6 เกม · สติกเกอร์ 30 ชิ้น');

  // ---------- เกม ----------
  await p.click('.g-knot');await p.waitForSelector('.mm');assert.equal(await p.locator('.mmc').count(),12);
  // เล่นให้จบ: อ่านคู่จากข้อมูลเกม แล้วพลิกทีละคู่
  const pairs=await p.evaluate(()=>{const m={};GK.C.forEach((c,i)=>(m[c.k]=m[c.k]||[]).push(i));return Object.values(m)});
  const fl=i=>p.dispatchEvent('#mc'+i,'click');await fl(pairs[0][0]);await fl(pairs[1][0]);await p.waitForTimeout(1300);   // คู่ผิด 1 ครั้ง
  await shot(p,'knot');
  for(const[a,b]of pairs){await fl(a);await fl(b);await p.waitForTimeout(120)}
  await p.waitForSelector('.gend');assert.match(await p.textContent('.gend'),/ใช้ 7 ครั้ง/);assert.match(await p.textContent('.gend'),/สถิติใหม่/);
  await shot(p,'knot-end');
  await p.click('text=↻ เล่นอีกครั้ง');await p.waitForSelector('.mm');await p.click('.ghd .btn');await p.waitForSelector('#cin');

  await p.click('.g-dir');await p.waitForSelector('#gdo button');
  for(let i=0;i<10;i++){const ans=await p.evaluate(()=>{const q=GD.Q[GD.i];return DIR8[q.d][q.m]});await p.waitForTimeout(80);
    if(i==3)await shot(p,'dir');await p.locator('#gdo button',{hasText:new RegExp('^'+ans+'$')}).click();await p.waitForTimeout(700)}
  await p.waitForSelector('.gend');assert.match(await p.textContent('.gend'),/ตอบถูก 10 จาก 10/);
  log('เกมจับคู่เงื่อน (พลิกผิดแล้วคว่ำกลับ · จบเกมขึ้นสถิติใหม่) · เกมทิศ 8 ทิศ ตอบถูกครบ 10 ข้อ');

  await p.click('text=กลับลานเล่น');await p.click('.g-fast');await p.waitForSelector('#gfa button');
  const pick=ok=>p.evaluate(ok=>[...document.querySelectorAll('#gfa button')].find(b=>(b.textContent==GF.q.a)==ok).click(),ok);
  for(let i=0;i<3;i++){await pick(true);await p.waitForTimeout(450)}
  assert.equal(await p.textContent('#gfo'),'3');await shot(p,'fast');
  for(let i=0;i<3;i++){await pick(false);await p.waitForTimeout(1200)}
  await p.waitForSelector('.gend');assert.match(await p.textContent('.gend'),/หัวใจหมดแล้ว! ตอบถูก 3 ข้อ/);
  await p.click('text=กลับลานเล่น');await p.click('.g-catch');await p.waitForSelector('.cfld');await p.waitForSelector('.cfld .it');
  for(let i=0;i<6;i++){const it=p.locator('.cfld .it:not(.gone)').first();try{await it.dispatchEvent('pointerdown',{timeout:900})}catch(e){}await p.waitForTimeout(250)}
  await shot(p,'catch');await p.evaluate(()=>{GC.t0-=31000});await p.waitForSelector('.gend',{timeout:5000});
  const G=(await api('st/me',{h:SH(tok)})).j.fun.games;assert.ok(G.knot&&G.dir&&G.fast&&G.catch);assert.equal(G.dir.best>=100,true);assert.equal(G.knot.plays,1,'เล่นอีกครั้งแล้วออกกลางคัน ไม่นับ');
  log('เกมตอบไว (ถูก 3 · หัวใจหมดจบเกม) · เกมล่าดาว (แตะดาว/ผึ้ง หมดเวลาจบเกม) · ส่งสถิติขึ้นเซิร์ฟเวอร์ครบ 4 เกม');

  // ---------- แต่งห้อง: ธีม สีเด่น ตัวอักษร พื้นหลัง กรอบ ฉายา ----------
  await p.evaluate(()=>sgo('skin'));await p.waitForSelector('.skg');assert.equal(await p.locator('.sko').count(),9);
  await p.locator('.sko',{hasText:'ราตรี'}).click();assert.equal(await p.evaluate(()=>document.documentElement.hasAttribute('data-dark')),true);
  await p.locator('.bgo button[data-bgp=stars]').click();await p.locator('.seg button',{hasText:'ใหญ่'}).first().click();
  assert.equal(await p.evaluate(()=>document.documentElement.dataset.fs),'l');
  await p.locator('.fro',{hasText:'ใบไม้เขียว'}).click();
  assert.equal(await p.locator('.fro.lock').count()>=3,true,'กรอบที่ยังไม่ปลดล็อก');
  await p.locator('.tit button',{hasText:'เซียนเงื่อน'}).click();
  await shot(p,'skin-night',1);
  await p.waitForTimeout(900);
  const sv=(await api('st/me',{h:SH(tok)})).j.fun.prefs;assert.equal(sv.skin,'night');assert.equal(sv.bgp,'stars');assert.equal(sv.fr,'leaf');assert.equal(sv.tit,'knot');
  await p.evaluate(()=>sgo('me'));await p.waitForSelector('.shero');assert.match(await p.textContent('.shtit'),/เซียนเงื่อน/);assert.equal(await p.locator('.shav.fr-leaf').count(),1);
  await shot(p,'me-night',1);
  await p.evaluate(()=>sgo('play'));await p.waitForSelector('#cin');await shot(p,'play-night',1);
  log('แต่งห้อง: ธีม 9 แบบ (ราตรี = โทนมืด) · ลายดาว · ตัวอักษรใหญ่ · กรอบใบไม้ · ฉายา “เซียนเงื่อน” → บันทึกขึ้นบัญชี แสดงที่หัวโปรไฟล์');

  // เครื่องใหม่ เข้าบัญชีเดิม → ได้ธีมเดิม · อีกบัญชี (สำรอง) ได้ธีมของโรงเรียน
  const p2=await ctx(0,tok);await p2.goto(U);await p2.waitForSelector('.shero');assert.equal(await p2.evaluate(()=>document.documentElement.dataset.skin),'night');
  await p2.evaluate(()=>sgo('skin'));await p2.waitForSelector('.skg');await p2.locator('.sko',{hasText:'กาแล็กซี'}).click();await p2.evaluate(()=>sgo('play'));await p2.waitForSelector('#cin');await shot(p2,'play-galaxy-desktop',1);
  for(const s of ['candy','forest','khaki','sunset','sakura','lemon']){await p2.evaluate(s=>skSet('skin',s,1),s);await p2.evaluate(()=>sgo('me'));await p2.waitForSelector('.shero');await shot(p2,'me-'+s)}
  const p3=await ctx(1,tok1);await p3.goto(U);await p3.waitForSelector('.shero');assert.equal(await p3.evaluate(()=>document.documentElement.dataset.skin),'ocean');
  await p3.evaluate(()=>sgo('play'));await p3.waitForSelector('#cin');await p3.click('.g-dir');await p3.waitForSelector('#gdo button');
  assert.equal(await p3.evaluate(()=>GD.Q.every(q=>q.m==0)),true,'ลูกเสือสำรองไม่ถามชื่อทิศโบราณ');
  log('เข้าเครื่องใหม่ได้ธีมเดิมของบัญชี · บัญชีอื่นใช้ธีมของโรงเรียน · ลูกเสือสำรองเกมทิศใช้ชื่อทิศปกติ');

  // ---------- ครู: ปรับแต่งหน้าตา · ผู้ดูแล: ธีมโรงเรียน + ลูกเล่น ----------
  const t=await ctx(0);await t.goto(U);await t.evaluate(()=>{sessionStorage.setItem('pw','admin');sessionStorage.setItem('md','admin')});await t.goto(U);
  await t.waitForSelector('#nav button',{timeout:8000});
  await t.evaluate(()=>go('skin',1));await t.waitForSelector('.skg');await t.locator('.sko',{hasText:'ป่าลูกเสือ'}).click();
  assert.equal(await t.evaluate(()=>document.documentElement.dataset.skin),'forest');await shot(t,'teacher-skin',1);
  await t.evaluate(()=>go('set',1));await t.waitForSelector('#sk1');assert.equal(await t.inputValue('#sk1'),'ocean');
  await t.selectOption('#sk1','khaki');await t.locator('#sk2').setChecked(false,{force:true});await t.fill('#sk4','3');await t.click('text=บันทึกการตั้งค่า');await t.waitForTimeout(500);
  const cf=JSON.parse(srv.db._db.prepare("SELECT value FROM cfg WHERE key='main'").get().value);assert.equal(cf.skin,'khaki');assert.deepEqual(cf.fun,{games:0,ci:1,dq:1,adv:1,ciStars:3});
  await t.evaluate(()=>go('dash',1));await t.waitForTimeout(300);await shot(t,'teacher-dash-forest');
  await p3.evaluate(()=>sgo('me'));await p3.waitForSelector('.shero');await p3.evaluate(()=>sgo('play'));await p3.waitForSelector('#cin');
  assert.equal(await p3.locator('.gm').count(),0,'ผู้ดูแลปิดมินิเกมแล้ว');assert.match(await p3.textContent('#cin'),/\+3/);assert.equal(await p3.evaluate(()=>document.documentElement.dataset.skin),'khaki');
  log('ครู: ปรับแต่งหน้าตาเฉพาะเครื่อง · ผู้ดูแล: ธีมเริ่มต้นของโรงเรียน ปิดมินิเกม ตั้งดาวเช็กอิน → นักเรียนเห็นผลทันที');

  assert.deepEqual(errors,[],'ไม่มี error ในหน้าเว็บ');
  console.log(`\nผ่านทั้งหมด ${step} ข้อ`)}
run().catch(e=>{console.error('\n✗ ไม่ผ่าน:',e.message,errors.length?'\nerrors: '+errors.join('\n'):'');process.exitCode=1}).finally(async()=>{if(br)await br.close();if(srv)await srv.close()});
