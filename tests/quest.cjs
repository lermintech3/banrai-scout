// ทดสอบ: ภารกิจประจำวัน (เช็กอิน · คำถามประจำวัน · เกมประจำวัน) → ตราประทับ · สมุดตราประทับ · เกมแพ็กเป้เข้าค่าย · เกมเรียงคำปฏิญาณ · สติกเกอร์/กรอบใหม่ · ผู้ดูแลปิดได้
// รัน: node tests/quest.cjs   (ต้องมี playwright เหมือน tests/e2e.cjs) · ภาพหน้าจออยู่ใน tests/shots/quest-*.png
const path=require('path'),fs=require('fs'),assert=require('assert');
const{chromium}=require('playwright');
const SHOTS=path.join(__dirname,'shots');fs.mkdirSync(SHOTS,{recursive:true});
const T={'content-type':'application/json','x-mode':'teacher','x-app-password':'123456'},A={...T,'x-mode':'admin','x-app-password':'admin'};
let U,srv,br,errors=[],step=0;
const log=t=>console.log(`  ✓ ${++step}. ${t}`);
const shot=(p,n,full)=>p.screenshot({path:path.join(SHOTS,'quest-'+n+'.png'),fullPage:!!full});
async function api(p,{m='GET',h=T,b}={}){const r=await fetch(U+'/api/'+p,{method:m,headers:h,body:b?JSON.stringify(b):undefined});let j=null;try{j=await r.json()}catch(e){}return{s:r.status,j}}
const day=n=>new Date(Date.now()+7*36e5+n*864e5).toISOString().slice(0,10);
const GOAL={knot:[50,70],dir:[80,120],fast:[5,8],catch:[15,25],pack:[90,120],order:[60,70]};

async function run(){
  const{start}=await import('./dev-server.mjs');srv=await start({port:8805});U=srv.url;const db=srv.db._db;
  await api('un',{m:'POST',h:A,b:[{id:'u4',name:'กองลูกเสือสามัญที่ 1 (ป.4)',ty:'s',cls:'ป.4',leader:'',ord:1},{id:'u1',name:'กองลูกเสือสำรองที่ 1 (ป.1)',ty:'c',cls:'ป.1',leader:'',ord:2}]});
  const reg=async(code,first,cls,pre)=>(await api('st/register',{m:'POST',h:{'content-type':'application/json'},b:{code,pre,first,last:'ใจดี',cls,pin:'4826'}})).j.token;
  const tok=await reg('4001','มะลิ','ป.4','ด.ญ.'),tok1=await reg('1001','ต้นข้าว','ป.1','ด.ช.');const SH=t=>({'content-type':'application/json','x-st-token':t});
  const mid=db.prepare("SELECT id FROM members WHERE code='4001'").get().id;

  // ---------- API ----------
  let me=(await api('st/me',{h:SH(tok)})).j,q=me.quest;
  assert.equal(me.cfg.fun.dq,1);assert.equal(q.d,day(0));assert.deepEqual(q.L.map(x=>x.k),['ci','dq','g']);assert.equal(q.all,0);assert.equal(q.stamped,0);
  const g=q.L[2].g;assert.ok(GOAL[g],'เกมประจำวันเป็นหนึ่งใน 6 เกม');assert.equal(q.L[2].goal,GOAL[g][1],'สามัญใช้เป้าหมายของสามัญ');
  const q1=(await api('st/me',{h:SH(tok1)})).j.quest,g1=q1.L[2];assert.equal(g1.goal,GOAL[g1.g][0],'สำรองใช้เป้าหมายที่ง่ายกว่า');
  let r=(await api('st/dq',{m:'POST',h:SH(tok),b:{ok:1}})).j;assert.equal(r.dq.n,1);assert.equal(r.dq.c,1);assert.equal(r.dq.d,day(0));assert.equal(r.quest.L[1].done,1);assert.equal(r.stamp,0);
  r=(await api('st/dq',{m:'POST',h:SH(tok),b:{ok:1}})).j;assert.equal(r.already,1);assert.equal(r.dq.n,1,'ตอบซ้ำวันเดียวกันไม่นับ');
  r=(await api('st/checkin',{m:'POST',h:SH(tok)})).j;assert.equal(r.quest.L[0].done,1);assert.equal(r.stamp,0);
  const other=Object.keys(GOAL).find(x=>x!=g);
  r=(await api('st/game',{m:'POST',h:SH(tok),b:{g:other,score:999}})).j;assert.equal(r.quest.L[2].done,0,'เล่นเกมอื่นไม่นับภารกิจ');
  r=(await api('st/game',{m:'POST',h:SH(tok),b:{g,score:GOAL[g][1]-1}})).j;assert.equal(r.quest.L[2].day,GOAL[g][1]-1);assert.equal(r.quest.L[2].done,0);assert.equal(r.stamp,0);
  r=(await api('st/game',{m:'POST',h:SH(tok),b:{g,score:GOAL[g][1]}})).j;assert.equal(r.stamp,1,'ครบ 3 ข้อได้ตรา');assert.equal(r.quest.all,1);assert.equal(r.quest.stamped,1);assert.equal(r.dq.sn,1);assert.deepEqual(r.dq.h,[day(0)]);
  r=(await api('st/game',{m:'POST',h:SH(tok),b:{g,score:1}})).j;assert.equal(r.stamp,0,'ได้ตราวันละครั้ง');assert.equal(r.games[g].day,GOAL[g][1],'เก็บคะแนนสูงสุดของวัน');assert.equal(r.dq.sn,1);
  me=(await api('st/me',{h:SH(tok)})).j;assert.equal(me.quest.stamped,1);assert.equal(me.fun.dq.sn,1);
  assert.equal((await api('st/dq',{m:'POST',b:{ok:1}})).s,401,'ครูเรียก API ของนักเรียนไม่ได้');
  // ข้ามวัน: ภารกิจของเมื่อวานไม่นับวันนี้ · ตราเก่าเกิน 70 วันถูกตัดออก (นับรวมยังอยู่)
  db.prepare('UPDATE st_fun SET dq=?,ci=?,games=? WHERE mid=?').run(JSON.stringify({d:day(-1),ok:1,n:9,c:7,sn:12,h:[day(-90),day(-3),day(-1)]}),JSON.stringify({last:day(-1),streak:3,best:3,n:3,h:[]}),JSON.stringify({[g]:{best:200,plays:3,last:day(-1),day:200}}),mid);
  me=(await api('st/me',{h:SH(tok)})).j;assert.equal(me.quest.L.filter(x=>x.done).length,0,'วันใหม่เริ่มใหม่');
  await api('st/checkin',{m:'POST',h:SH(tok)});await api('st/dq',{m:'POST',h:SH(tok),b:{ok:0}});r=(await api('st/game',{m:'POST',h:SH(tok),b:{g:me.quest.L[2].g,score:999}})).j;
  assert.equal(r.stamp,1);assert.equal(r.dq.sn,13);assert.deepEqual(r.dq.h,[day(-3),day(-1),day(0)]);assert.equal(r.dq.c,7,'ตอบผิดก็ผ่านภารกิจ แต่ไม่นับข้อถูก');assert.equal(r.dq.n,10);
  // ผู้ดูแลปิดเกม → ภารกิจเหลือ 2 ข้อ · ปิดภารกิจประจำวัน → ไม่มีภารกิจ ตอบคำถามไม่ได้
  await api('cfg',{m:'PUT',h:A,b:{fun:{games:0,ci:1,ciStars:0}}});assert.deepEqual((await api('st/me',{h:SH(tok1)})).j.quest.L.map(x=>x.k),['ci','dq']);
  await api('cfg',{m:'PUT',h:A,b:{fun:{games:1,ci:1,ciStars:0,dq:0}}});assert.equal((await api('st/me',{h:SH(tok1)})).j.quest,null);
  assert.equal((await api('st/dq',{m:'POST',h:SH(tok1),b:{ok:1}})).s,403);
  await api('cfg',{m:'PUT',h:A,b:{fun:{games:1,ci:1,ciStars:0,dq:1}}});
  log('API: ภารกิจ 3 ข้อ (เช็กอิน · คำถาม · เกมประจำวันตามวัน+คน) เป้าหมายสำรอง/สามัญต่างกัน · ครบได้ตราวันละ 1 ดวง · ข้ามวันเริ่มใหม่ · ผู้ดูแลปิดได้');

  // ---------- หน้าเว็บ: นักเรียนสำรอง ทำภารกิจครบทั้ง 3 ข้อผ่านหน้าลานเล่น ----------
  br=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
  const ctx=async(mobile,token)=>{const c=await br.newContext(mobile?{viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:'th-TH'}:{viewport:{width:1280,height:900},locale:'th-TH'});
    await c.route(/fonts\.(googleapis|gstatic)\.com|wikimedia\.org/,r=>r.abort());if(token)await c.addInitScript(t=>{if(!sessionStorage.getItem('_s')){localStorage.setItem('sttok',t);sessionStorage.setItem('_s','1')}},token);
    const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()=='error'&&!/Failed to load resource/.test(m.text()))errors.push(m.text())});p.on('dialog',d=>d.accept());return p};
  const p=await ctx(1,tok1);await p.goto(U);await p.waitForSelector('.shero');
  assert.match(await p.textContent('.funstrip'),/ภารกิจวันนี้ 0\/3/);await p.click('.funstrip');await p.waitForSelector('#qst');
  assert.equal(await p.locator('#qst .ql').count(),3);assert.equal(await p.locator('#dqo button').count()>=2,true);assert.equal(await p.locator('.gm .gmq').count(),1,'ป้ายภารกิจบนการ์ดเกมประจำวัน');
  assert.equal(await p.locator('.gm').count(),6);assert.equal(await p.locator('.sk').count(),30);assert.equal(await p.locator('#stb .stb>span:not(.em)').count()>=28,true);
  await shot(p,'play',1);
  // คำถามประจำวัน: ตอบผิดก่อน (ข้อผิด) → ภารกิจผ่าน + เฉลย
  await p.evaluate(()=>{const z=dqPick(),i=z.o.findIndex(o=>o!=z.q.a);document.querySelectorAll('#dqo button')[i].click()});
  await p.waitForSelector('.dqr');assert.match(await p.textContent('.dqr'),/คำตอบ:/);assert.equal(await p.locator('#qst .ql.ok').count(),1);
  await p.locator('#dqc').screenshot({path:path.join(SHOTS,'quest-dq-done.png')});
  await p.locator('#qst .ql',{hasText:'เช็กอิน'}).locator('button').click();await p.waitForSelector('.cibtn.done');await p.waitForTimeout(300);assert.equal(await p.locator('#qst .ql.ok').count(),2);
  assert.match(await p.textContent('#qst .qcnt'),/2\/3/);
  // เกมประจำวัน: กดจากการ์ดภารกิจ แล้วจบเกมด้วยคะแนนตามเป้า
  const qg=await p.evaluate(()=>SME.quest.L[2]);await p.locator('#qst .ql').nth(2).locator('button').click();await p.waitForSelector('#gm-'+qg.g);
  await p.evaluate(x=>gEnd(x.g,x.goal),qg);await p.waitForSelector('.stpop');await shot(p,'stamp-pop');
  assert.match(await p.textContent('.gend .qnote'),/สำเร็จ/);await p.waitForSelector('.stpop',{state:'detached',timeout:4000});
  await p.click('text=กลับลานเล่น');await p.waitForSelector('#qst .qdone');assert.equal(await p.locator('#stb .stb>span.on').count(),1);
  assert.equal(await p.locator('.sk:not(.lk)',{hasText:'ตราประทับแรก'}).count(),1,'ได้สติกเกอร์ตราประทับแรก');
  await p.locator('#qst').screenshot({path:path.join(SHOTS,'quest-card-done.png')});await p.locator('#stb').screenshot({path:path.join(SHOTS,'quest-stampbook.png')});
  await p.click('#stb .stbn button:first-child');assert.match(await p.textContent('#stb .stbn'),/\d{4}/);await p.click('#stb .stbn button:last-child');
  await p.evaluate(()=>sgo('me'));await p.waitForSelector('.shero');assert.match(await p.textContent('.funstrip'),/ภารกิจวันนี้ 3\/3 ได้ตราแล้ว/);
  log('นักเรียน: หน้าแรกบอกภารกิจ 0/3 → ลานเล่น: ตอบคำถาม (ผิดก็ผ่าน + เฉลย) · เช็กอินจากการ์ดภารกิจ · เล่นเกมประจำวันครบเป้า → ปั๊มตรา · สมุดตราประทับ · สติกเกอร์ใหม่');

  // ---------- เกมแพ็กเป้: ผิด 1 ชิ้น (เห็นเหตุผล) ที่เหลือถูก ----------
  await p.evaluate(()=>sgo('play'));await p.waitForSelector('.g-pack');await p.click('.g-pack');await p.waitForSelector('#gpit span');
  for(let i=0;i<12;i++){const v=await p.evaluate(()=>GP.I[GP.i][2]);const ok=i!=2;await p.click(((v==1)==ok)?'.pky':'.pkn');
    if(i==2){await p.waitForSelector('.pkwhy.no');assert.match(await p.textContent('.pkwhy'),/ยังไม่ใช่/);await shot(p,'pack-wrong')}
    if(i==5){await p.waitForSelector('.pkwhy.ok');await shot(p,'pack')}
    await p.waitForFunction(n=>!document.getElementById('gm-pack')||(GP.i>n&&!GP.lock)||document.querySelector('.gend'),i,{timeout:5000})}
  await p.waitForSelector('.gend');assert.match(await p.textContent('.gend'),/จัดถูก 11 จาก 12 ชิ้น/);const sp=+await p.textContent('.gbig');assert.ok(sp>=110&&sp<=165,'คะแนน '+sp);
  log('เกมแพ็กเป้เข้าค่าย: 12 ชิ้น (ของควรเอา 7 · ไม่ควรเอา 5) ตอบผิดบอกเหตุผล · ของที่ถูกเข้าเป้ · คะแนน = 10 + โบนัสความเร็ว');

  // ---------- เกมเรียงคำปฏิญาณ: ตัดคำได้ครบไม่ตกหล่น · เล่นจนจบ (พลาด 1 ครั้ง) ----------
  const chk=await p.evaluate(()=>['pr-s','pr-c'].flatMap(id=>{const pr=KN.find(a=>a.id==id);return[...pr.b[0].items,...pr.b[1].items]}).map(s=>{const k=s.length<=14?3:s.length<=30?4:s.length<=50?5:6,C=ordChunks(s,k);return{s,ok:C.join('').replace(/\s/g,'')==s.replace(/\s/g,''),n:C.length,k}}));
  chk.forEach(c=>{assert.ok(c.ok,'ตัดคำแล้วต่อกลับได้ประโยคเดิม: '+c.s);assert.ok(c.n>=Math.min(3,c.k),'ได้อย่างน้อย 3 ชิ้น: '+c.s)});
  await p.click('text=กลับลานเล่น');await p.click('.g-order');await p.waitForSelector('#gop .odb');assert.equal(await p.evaluate(()=>GO.R.length),5,'สำรองมี 5 ข้อ (ปฏิญาณ 2 กฎ 2 คติพจน์ 1)');
  for(let r=0;r<5;r++){await p.waitForSelector('#gop .odb');
    if(r==0){await p.evaluate(()=>{const i=GO.P.findIndex(x=>x.t!=GO.C[0]);if(i>=0)document.querySelectorAll('#gop .odb')[i].click()});await p.evaluate(()=>{const i=GO.P.findIndex(x=>!x.used&&x.t==GO.C[GO.pos]);document.querySelectorAll('#gop .odb')[i].click()});await shot(p,'order')}
    while(await p.evaluate(()=>GO.pos<GO.C.length))await p.evaluate(()=>{const i=GO.P.findIndex(x=>!x.used&&x.t==GO.C[GO.pos]);document.querySelectorAll('#gop .odb')[i].click()});
    if(r==0){await p.waitForSelector('.odans.done');await shot(p,'order-done')}
    await p.waitForFunction(n=>GO.r>n||document.querySelector('.gend'),r,{timeout:5000})}
  await p.waitForSelector('.gend');assert.match(await p.textContent('.gend'),/เรียงครบ 5 ข้อ · พลาด 1 ครั้ง/);assert.equal(await p.textContent('.gbig'),'95');
  const G=(await api('st/me',{h:SH(tok1)})).j.fun.games;assert.ok(G.pack.plays>=1);assert.equal(G.order.best,95);
  log('เกมเรียงคำปฏิญาณ: ตัดคำภาษาไทยครบทุกข้อของสามัญ/สำรอง · แตะผิดสั่นเสียคะแนน · ข้อละ 20 คะแนน → 95 · ส่งสถิติขึ้นเซิร์ฟเวอร์');

  // ---------- นักเรียนสามัญ: ได้ตราแล้ววันนี้ · กรอบตราประทับปลดล็อก (13 ดวง) · โหมดมืด ----------
  const s=await ctx(1,tok);await s.goto(U);await s.waitForSelector('.shero');await s.evaluate(()=>sgo('play'));await s.waitForSelector('#qst .qdone');
  assert.match(await s.textContent('#stb'),/สะสมแล้ว 13 ดวง/);assert.equal(await s.locator('.sk:not(.lk)',{hasText:'นักสะสมตรา'}).count(),1);
  await s.evaluate(()=>sgo('skin'));await s.waitForSelector('.frg');assert.equal(await s.locator('.fro.lock',{hasText:'ตราประทับ'}).count(),0);
  await s.locator('.fro',{hasText:'ตราประทับ'}).click();await s.waitForTimeout(500);await s.locator('.sko',{hasText:'ราตรี'}).click();
  await s.evaluate(()=>sgo('me'));await s.waitForSelector('.shav.fr-stamp');await shot(s,'me-stamp-frame');
  await s.evaluate(()=>sgo('play'));await s.waitForSelector('#qst');await shot(s,'play-night',1);
  log('นักเรียนสามัญ: ได้ตราแล้ววันนี้ · สมุดตรา 13 ดวง · สติกเกอร์ “นักสะสมตรา” · กรอบตราประทับปลดล็อกและใช้ได้ · โหมดมืด');

  // ---------- ผู้ดูแล: สวิตช์ “ภารกิจประจำวัน” ----------
  const t=await ctx(0);await t.goto(U);await t.evaluate(()=>{sessionStorage.setItem('pw','admin');sessionStorage.setItem('md','admin')});await t.goto(U);
  await t.waitForSelector('#nav button',{timeout:8000});await t.evaluate(()=>go('set',1));await t.waitForSelector('#sk6');
  await t.locator('#sk6').setChecked(false,{force:true});await t.click('text=บันทึกการตั้งค่า');await t.waitForTimeout(500);
  assert.equal(JSON.parse(db.prepare("SELECT value FROM cfg WHERE key='main'").get().value).fun.dq,0);
  await p.evaluate(()=>sgo('me'));await p.waitForSelector('.shero');assert.doesNotMatch(await p.textContent('.funstrip'),/ภารกิจวันนี้/);
  await p.evaluate(()=>sgo('play'));await p.waitForSelector('#cin');assert.equal(await p.locator('#qst').count(),0);assert.equal(await p.locator('#dqc').count(),0);
  assert.equal(await p.locator('#stb').count(),1,'ยังดูสมุดตราที่สะสมไว้ได้');
  log('ผู้ดูแลปิด “ภารกิจประจำวัน” ที่ตั้งค่า → นักเรียนไม่เห็นภารกิจ/คำถาม แต่ยังดูสมุดตราที่สะสมไว้ได้');

  assert.deepEqual(errors,[],'ไม่มี error ในหน้าเว็บ');
  console.log(`\nผ่านทั้งหมด ${step} ข้อ`)}
run().catch(e=>{console.error('\n✗ ไม่ผ่าน:',e.message,errors.length?'\nerrors: '+errors.join('\n'):'');process.exitCode=1}).finally(async()=>{if(br)await br.close();if(srv)await srv.close()});
