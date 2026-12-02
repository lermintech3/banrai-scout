// ทดสอบ: ผจญภัยลูกเสือ (แผนที่ 6 ฐาน · ของเข้าค่าย) · ค่ายหมู่ (รวมของ สร้างอัตโนมัติ ส่งกำลังใจ เยี่ยมค่าย) · ค่ายกลางคืน (นัด เห็นกันรอบกองไฟ ท่าทาง ข้อความผู้กำกับ)
// รัน: node tests/adv.cjs   (ต้องมี playwright เหมือน tests/e2e.cjs) · ภาพหน้าจออยู่ใน tests/shots/adv-*.png
const path=require('path'),fs=require('fs'),assert=require('assert');
const{chromium}=require('playwright');
const SHOTS=path.join(__dirname,'shots');fs.mkdirSync(SHOTS,{recursive:true});
const T={'content-type':'application/json','x-mode':'teacher','x-app-password':'123456'},A={...T,'x-mode':'admin','x-app-password':'admin'};
let U,srv,br,errors=[],step=0;
const log=t=>console.log(`  ✓ ${++step}. ${t}`);
const shot=(p,n,full)=>p.screenshot({path:path.join(SHOTS,'adv-'+n+'.png'),fullPage:!!full});
async function api(p,{m='GET',h=T,b}={}){const r=await fetch(U+'/api/'+p,{method:m,headers:h,body:b?JSON.stringify(b):undefined});let j=null;try{j=await r.json()}catch(e){}return{s:r.status,j}}
const bkk=()=>new Date(Date.now()+7*36e5).toISOString();

async function run(){
  const{start}=await import('./dev-server.mjs');srv=await start({port:8798});U=srv.url;const db=()=>srv.db._db;
  await api('un',{m:'POST',h:A,b:[{id:'u5',name:'กองลูกเสือสามัญที่ 1 (ป.5)',ty:'s',cls:'ป.5',leader:'',ord:1},{id:'u1',name:'กองลูกเสือสำรองที่ 1 (ป.1)',ty:'c',cls:'ป.1',leader:'',ord:2}]});
  const reg=async(code,first,pre,cls='ป.5')=>(await api('st/register',{m:'POST',h:{'content-type':'application/json'},b:{code,pre,first,last:'ใจดี',cls,pin:'4826'}})).j.token;
  const tF=await reg('5001','ฝน','ด.ญ.'),tT=await reg('5002','ต้น','ด.ช.'),tM=await reg('5003','มิว','ด.ญ.'),tC=await reg('1001','ข้าว','ด.ช.','ป.1');
  const SH=t=>({'content-type':'application/json','x-st-token':t}),mid=c=>db().prepare('SELECT id FROM members WHERE code=?').get(c).id;
  db().prepare("UPDATE members SET patrol='หมู่เสือ' WHERE code IN ('5001','5002')").run();db().prepare("UPDATE members SET patrol='หมู่ช้าง' WHERE code='5003'").run();
  await api('st/avatar',{m:'POST',h:SH(tT),b:{av:'c002120'}});await api('st/avatar',{m:'POST',h:SH(tM),b:{av:'data:image/jpeg;base64,/9j/AAAA'}});

  // ---------- API: แผนที่ผจญภัย ----------
  assert.equal((await api('st/adv',{h:SH(tC)})).s,403,'ลูกเสือสำรองยังไม่เปิด');
  let a=(await api('st/adv',{h:SH(tF)})).j;assert.deepEqual(a.done,{});assert.deepEqual(a.inv,{w:0,r:0,t:0});
  assert.equal((await api('st/adv/clear',{m:'POST',h:SH(tF),b:{st:'code',stars:3}})).s,409,'ต้องผ่านฐานก่อนหน้า');
  assert.equal((await api('st/adv/clear',{m:'POST',h:SH(tF),b:{st:'hack',stars:3}})).s,400);
  a=(await api('st/adv/clear',{m:'POST',h:SH(tF),b:{st:'trail',stars:2}})).j;assert.deepEqual(a.got,{w:3,r:1,t:0});assert.equal(a.first,1);
  a=(await api('st/adv/clear',{m:'POST',h:SH(tF),b:{st:'trail',stars:3}})).j;assert.deepEqual(a.got,{w:0,r:0,t:0},'เล่นซ้ำวันเดียวกันไม่ได้ของ');assert.equal(a.done.trail.st,3);assert.equal(a.done.trail.n,2);
  const f=JSON.parse(db().prepare('SELECT adv FROM st_fun WHERE mid=?').get(mid('5001')).adv);f.done.trail.last='2000-01-01';db().prepare('UPDATE st_fun SET adv=? WHERE mid=?').run(JSON.stringify(f),mid('5001'));
  a=(await api('st/adv/clear',{m:'POST',h:SH(tF),b:{st:'trail',stars:1}})).j;assert.deepEqual(a.got,{w:1,r:0,t:0},'เล่นซ้ำวันใหม่ได้ไม้ 1');assert.equal(a.done.trail.st,3,'ดาวเก็บค่าดีที่สุด');
  await api('st/adv/clear',{m:'POST',h:SH(tF),b:{st:'code',stars:3}});a=(await api('st/adv/clear',{m:'POST',h:SH(tF),b:{st:'camp',stars:3}})).j;
  assert.deepEqual(a.inv,{w:7,r:3,t:2});assert.equal((await api('st/me',{h:SH(tF)})).j.stars,0,'ผจญภัยไม่ได้ดาว');
  log('API: ผ่านฐานตามลำดับ · ครั้งแรกได้ของตามฐาน · เล่นซ้ำได้ไม้ 1 ท่อน/วัน · เก็บดาวสูงสุด · ไม่เพิ่มดาวลูกเสือ · สำรองยังไม่เปิด');

  // ---------- API: ค่ายหมู่ ----------
  let c=(await api('st/camp',{h:SH(tF)})).j;assert.equal(c.built,0);assert.equal(c.members.length,2);assert.equal(c.patrol,'หมู่เสือ');
  assert.equal(c.members.find(x=>x.n=='ต้น').av,'c002120');assert.equal(c.others.length,1);assert.equal(c.others[0].p,'หมู่ช้าง');
  c=(await api('st/camp/give',{m:'POST',h:SH(tF)})).j;assert.deepEqual(c.made,['tent1','fire']);assert.equal(c.built,2);assert.deepEqual(c.pool,{w:1,r:2,t:0});assert.deepEqual(c.inv,{w:0,r:0,t:0});
  assert.equal((await api('st/camp/give',{m:'POST',h:SH(tF)})).s,400,'ไม่มีของแล้ว');
  for(let i=0;i<5;i++)assert.equal((await api('st/camp/cheer',{m:'POST',h:SH(tT),b:{k:i}})).s,200);
  assert.equal((await api('st/camp/cheer',{m:'POST',h:SH(tT),b:{k:0}})).s,429,'วันละ 5 ครั้ง');
  c=(await api('st/camp',{h:SH(tT)})).j;assert.equal(c.cheersLeft,0);assert.equal(c.feed.length,8);assert.equal(c.feed.filter(x=>x.k=='build').length,2);
  const v=(await api('st/camp/visit',{m:'POST',h:SH(tF),b:{p:'หมู่ช้าง'}})).j;assert.equal(v.members[0].n,'มิว');assert.equal(v.members[0].av,'','ไม่ส่งรูปถ่ายของเพื่อน');
  assert.equal((await api('st/camp/visit',{m:'POST',h:SH(tF),b:{p:'ไม่มีหมู่นี้'}})).s,404);
  const pc=(await api('tw/pcamps')).j;assert.equal(pc.list.length,1);assert.equal(pc.list[0].built,2);
  log('API: ค่ายหมู่ — เอาของมารวม สร้างเต็นท์+กองไฟอัตโนมัติ · ส่งกำลังใจวันละ 5 · เยี่ยมค่ายหมู่อื่น (ไม่ส่งรูปถ่าย) · ครูเห็นภาพรวม');

  // ---------- API: ค่ายกลางคืน ----------
  const d=bkk().slice(0,10);
  assert.equal((await api('tw/night',{m:'POST',b:{d,t1:'20:00',t2:'19:00'}})).s,400);
  const nid=(await api('tw/night',{m:'POST',b:{title:'ร้องเพลงรอบกองไฟ',d,t1:'00:00',t2:'23:59',units:[]}})).j.id;
  let n=(await api('st/night',{m:'POST',h:SH(tF)})).j;assert.equal(n.now.id,nid);assert.equal(n.here.length,1);
  n=(await api('st/night',{m:'POST',h:SH(tT),b:{emo:1}})).j;assert.equal(n.here.length,2);assert.equal(n.here.find(x=>x.n=='ต้น').emo,1);
  await api('tw/night/msg',{m:'POST',b:{id:nid,msg:'อีก 5 นาทีร้องเพลงกัน'}});
  const tn=(await api('tw/nights')).j.list[0];assert.equal(tn.live,1);assert.equal(tn.here.length,2);assert.equal(tn.msg,'อีก 5 นาทีร้องเพลงกัน');
  log('API: ครูนัดค่ายกลางคืน (ตรวจเวลา) · นักเรียนเห็นกันรอบกองไฟ + ท่าทาง · ข้อความผู้กำกับ · ครูเห็นใครอยู่');
  await api('cfg',{m:'PUT',h:A,b:{fun:{games:1,ci:1,ciStars:0,adv:0}}});assert.equal((await api('st/camp',{h:SH(tF)})).s,403,'ผู้ดูแลปิดได้');
  await api('cfg',{m:'PUT',h:A,b:{fun:{games:1,ci:1,ciStars:0,adv:1}}});

  // ---------- นักเรียน (มือถือ) ----------
  br=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
  const ctx=async(token)=>{const k=await br.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:'th-TH'});
    await k.route(/fonts\.(googleapis|gstatic)\.com|wikimedia\.org/,r=>r.abort());if(token)await k.addInitScript(t=>{if(!sessionStorage.getItem('_s')){localStorage.setItem('sttok',t);sessionStorage.setItem('_s','1')}},token);
    const p=await k.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()=='error'&&!/Failed to load resource/.test(m.text()))errors.push(m.text())});p.on('dialog',d=>d.accept());return p};
  const p=await ctx(tF);await p.goto(U);await p.waitForSelector('.shero');
  assert.equal(await p.locator('.advstrip').count(),1);assert.equal(await p.locator('#bnav button').count(),8,'แถบล่างคงเดิม');
  await p.click('.advstrip');await p.waitForSelector('.amap svg');
  assert.equal(await p.locator('.anode').count(),6);assert.match(await p.textContent('.ahd'),/3 \/ 6 ฐาน/);assert.match(await p.textContent('#asel'),/ภารกิจกู้ภัย/);
  await p.waitForSelector('#anight .nban.live');await shot(p,'map',1);
  // เล่นฐานที่ 4 (ปฐมพยาบาล): ตอบผิด 1 ข้อ → 2 ดาว
  const ans=async(wrong)=>{const r=await p.evaluate(()=>({a:AG.R[AG.k].a,grid:!!AG.R[AG.k].grid,n:(AG.R[AG.k].o||[]).length}));
    const k=wrong?(r.grid?(r.a+1)%36:(r.a+1)%r.n):r.a;await p.click(r.grid?'#tg'+k:'#ao'+k);await p.waitForSelector('#agnx')};
  await p.click('#asel .btn.big');await p.waitForSelector('.agopt');await shot(p,'aid-q');
  await ans(1);assert.equal(await p.locator('.agfb.no').count(),1);await shot(p,'aid-wrong');
  for(let i=0;i<5;i++){if(i)await ans(0);await p.click('#agnx')}
  await p.waitForSelector('.aend');assert.equal(await p.locator('.astars .on').count(),2);assert.match(await p.textContent('.aend'),/ผ้าใบ \+1/);await shot(p,'aid-end');
  // ฐานที่ 5 (ล่าสมบัติ): ตาราง 6×6
  await p.click('.aend .btn:has-text("ไปฐานต่อไป")');await p.waitForSelector('.tg');assert.equal(await p.locator('.tg button').count(),36);await shot(p,'map-q');
  for(let i=0;i<5;i++){await ans(0);await p.click('#agnx')}await p.waitForSelector('.aend');assert.equal(await p.locator('.astars .on').count(),3);
  log('นักเรียน: แถบผจญภัยที่หน้าแรก → แผนที่ 6 ฐาน (ผ่าน 3/6) + ป้ายค่ายกลางคืน · เล่นฐานปฐมพยาบาล (ตอบผิดเห็นเหตุผล ได้ 2 ดาว) · ฐานล่าสมบัติแตะตาราง 6×6 ได้ 3 ดาว');
  // ฐานที่ 6 ธงที่หายไป → จบบท
  await p.click('.aend .btn:has-text("ไปฐานต่อไป")');await p.waitForSelector('.agopt');for(let i=0;i<5;i++){await ans(0);await p.click('#agnx')}
  await p.waitForSelector('.awin');assert.match(await p.textContent('.aend'),/นำธงของหมู่กลับมาได้แล้ว/);await shot(p,'flag-win');
  // ดูหน้าตาฐานอื่น ๆ (เล่นซ้ำ)
  for(const[i,nm]of[[0,'trail'],[1,'code'],[2,'camp']]){await p.evaluate(i=>aPlay(i),i);await p.waitForSelector('.agq');if(nm=='camp'){await p.click('.acsc .spot[data-l="A"]');await p.waitForSelector('.agfb.no')}await shot(p,'st-'+nm)}
  log('ฐานสุดท้าย “ธงที่หายไป” จบบทที่ 1 · ฐานรอยทาง/รหัสลับ/ตั้งค่าย (แตะจุดบนภาพได้)');

  // ค่ายหมู่
  await p.evaluate(()=>sgo('camp'));await p.waitForSelector('.pcs');assert.match(await p.textContent('.plv'),/ระดับ 2/);assert.match(await p.textContent('.pcw'),/ต้น/);
  assert.equal(await p.locator('#pgive').count(),1);await p.click('#pgive');await p.waitForSelector('.plv:has-text("ระดับ")');
  const built=db().prepare("SELECT built FROM pcamp WHERE id LIKE '%หมู่เสือ'").get().built;assert.ok(built>=4,'เอาของจากฐาน 4–6 ไปสร้างเพิ่ม ('+built+')');
  await p.click('.pchs button >> nth=1');await p.waitForSelector('.pfeed li:has-text("ส่ง “เก่งมาก”")');await shot(p,'camp',1);
  await p.click('.pvis');await p.waitForSelector('.pvo');await p.click('.pvo');await p.waitForSelector('#pvv .pcs');await shot(p,'visit');await p.click('#pvm .ab .btn');
  log(`ค่ายหมู่: เห็นเพื่อนในหมู่ในฉาก · เอาของไปช่วยสร้าง (ค่ายระดับ ${built}) · ส่งกำลังใจขึ้นในรายการล่าสุด · เยี่ยมค่ายหมู่ช้าง`);

  // ค่ายกลางคืน
  await p.evaluate(()=>sgo('night'));await p.waitForSelector('#nscn svg');assert.match(await p.textContent('#nct'),/2 คน/);assert.match(await p.textContent('.nmsg'),/ร้องเพลง/);
  await p.click('.nemo button >> nth=2');await p.waitForTimeout(300);await api('st/night',{m:'POST',h:SH(tT),b:{emo:5}});await p.evaluate(()=>sNight());await p.waitForSelector('#nscn .nbub');await shot(p,'night');
  assert.equal(JSON.parse(JSON.stringify((await api('st/night',{m:'POST',h:SH(tF)})).j.here.find(x=>x.n=='ฝน').emo)),2);
  log('ค่ายกลางคืน: เห็นเพื่อนรอบกองไฟ + ข้อความผู้กำกับ · กดท่าทางแล้วขึ้นเหนือหัวตัวละคร');

  // ลูกเสือสำรอง: ไม่เห็นเมนูผจญภัย
  const pc1=await ctx(tC);await pc1.goto(U);await pc1.waitForSelector('.shero');assert.equal(await pc1.locator('.advstrip').count(),0);
  assert.equal(await pc1.evaluate(()=>[...document.querySelectorAll('#nav button')].some(b=>/ผจญภัย/.test(b.textContent))),false);

  // ---------- ครู: แท็บ ค่ายหมู่ ----------
  const t=await ctx();await t.goto(U+'/');await t.click('.tbox summary');await t.fill('#pw','123456');await t.click('text=เข้าใช้งาน (ครู)');await t.waitForSelector('.hero2');
  await t.evaluate(()=>go('tw'));await t.waitForSelector('.tabs');await t.click('.tabs button:has-text("ค่ายหมู่")');await t.waitForSelector('.cnr.live');
  assert.match(await t.textContent('.cnr.live'),/อยู่รอบกองไฟ 2 คน/);assert.match(await t.textContent('#tcn'),/หมู่เสือ/);
  await t.fill('#cn1','ดูดาวกับผู้กำกับ');await t.fill('#cn2','2099-01-10');await t.fill('#cn3','19:30');await t.fill('#cn4','20:30');await t.click('#tcn .btn:has-text("นัดเลย")');
  await t.waitForSelector('.cnr:has-text("ดูดาวกับผู้กำกับ")');await shot(t,'teacher',1);
  log('ครู: แท็บ “ค่ายหมู่” เห็นใครอยู่รอบกองไฟ · ส่งข้อความขึ้นจอ · นัดใหม่ · ตารางค่ายของแต่ละหมู่ · ลูกเสือสำรองไม่เห็นเมนูผจญภัย');

  assert.deepEqual(errors,[],'ไม่มี error ในหน้าเว็บ');
  console.log(`\nผ่านทั้งหมด ${step} ข้อ`)}
run().catch(e=>{console.error('\n✗ ไม่ผ่าน:',e.message,errors.length?'\nerrors: '+errors.join('\n'):'');process.exitCode=1}).finally(async()=>{if(br)await br.close();if(srv)await srv.close()});
