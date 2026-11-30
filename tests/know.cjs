// ทดสอบ: ความรู้ลูกเสือ (คำปฏิญาณ กฎ เงื่อนเชือก ฯลฯ) — นักเรียนอ่าน/ฝึกท่อง/ทดสอบ · ครูเพิ่มบทความ พิมพ์ใบความรู้ สร้างภารกิจ
// รัน: node tests/know.cjs
const path=require('path'),fs=require('fs'),assert=require('assert');
const{chromium}=require('playwright');
const SHOTS=path.join(__dirname,'shots');fs.mkdirSync(SHOTS,{recursive:true});
let U,srv,br,errors=[],step=0;const log=t=>console.log(`  ✓ ${++step}. ${t}`);
const A={'content-type':'application/json','x-mode':'admin','x-app-password':'admin'};
async function api(p,{m='GET',h=A,b}={}){const r=await fetch(U+'/api/'+p,{method:m,headers:h,body:b?JSON.stringify(b):undefined});let j=null;try{j=await r.json()}catch(e){}return{s:r.status,j}}
const db=()=>srv.db._db;
async function run(){
  const{start}=await import('./dev-server.mjs');srv=await start({port:8803});U=srv.url;
  const reg=async(code,first,cls)=>(await api('st/register',{m:'POST',h:{'content-type':'application/json'},b:{code,pre:'ด.ช.',first,last:'ใจดี',cls,pin:'4826'}})).j.token;
  const tS=await reg('8001','ภูผา','ป.5'),tC=await reg('8002','น้ำใส','ป.2');
  br=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
  const ctx=async(mobile,token)=>{const c=await br.newContext(mobile?{viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:'th-TH'}:{viewport:{width:1280,height:900},locale:'th-TH'});
    await c.route(/fonts\.(googleapis|gstatic)\.com|upload\.wikimedia\.org/,r=>r.abort());if(token)await c.addInitScript(t=>{if(!sessionStorage.getItem('_s')){localStorage.setItem('sttok',t);sessionStorage.setItem('_s','1')}},token);
    const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()=='error'&&!/Failed to load resource/.test(m.text()))errors.push(m.text())});return p};
  // ---------- นักเรียนสามัญ (มือถือ) ----------
  const s=await ctx(true,tS);await s.goto(U+'/');await s.waitForSelector('.shero');
  assert.equal(await s.locator('#bnav button').count(),7);await s.click('#bnav button:has-text("ความรู้")');await s.waitForSelector('.knhero');
  assert.equal(await s.textContent('.knlv .chip2.on'),'ลูกเสือสามัญ');assert(await s.isVisible('.knc:has-text("เงื่อนเชือก")'));
  await s.screenshot({path:path.join(SHOTS,'n01_know_home.png')});
  await s.click('.knc:has-text("คำปฏิญาณ")');await s.waitForSelector('.kni2');
  const titles=await s.$$eval('.kni2 b',x=>x.map(e=>e.textContent));assert(titles.some(t=>t.includes('ลูกเสือสามัญ')));assert(!titles.some(t=>t.includes('ลูกเสือสำรอง')),'นักเรียนสามัญไม่ควรเห็นหัวข้อสำรองเป็นค่าเริ่มต้น');
  await s.click('.kni2:has-text("คำปฏิญาณและกฎของลูกเสือสามัญ")');await s.waitForSelector('.knrec');
  const txt=await s.textContent('#knart');for(const w of['ด้วยเกียรติของข้า ข้าสัญญาว่า','ข้าจะช่วยเหลือผู้อื่นทุกเมื่อ','ลูกเสือมีความจงรักภักดีต่อชาติ ศาสนา พระมหากษัตริย์ และซื่อตรงต่อผู้มีพระคุณ','ลูกเสือประพฤติชอบด้วยกาย วาจา ใจ','จงเตรียมพร้อม'])assert(txt.includes(w),w);
  assert.equal(await s.locator('.knrec >> nth=1 >> .knol li').count(),10);await s.screenshot({path:path.join(SHOTS,'n02_promise.png'),fullPage:true});
  log('นักเรียนสามัญ: เมนู “ความรู้” ที่แถบล่าง · เห็นหัวข้อของสามัญ · คำปฏิญาณ 3 ข้อ กฎ 10 ข้อ คติพจน์ ตรงตามถ้อยคำทางการ');
  // ฝึกท่อง: เติมคำ → มีช่องว่างให้แตะ · ปิดทั้งหมด → ทุกคำถูกซ่อน
  await s.click('.knrec >> nth=1 >> .seg button:has-text("เติมคำ")');await s.waitForSelector('.knrec >> nth=1 >> .kbl');
  const nb=await s.locator('.knrec >> nth=1 >> .kbl').count();assert(nb>=10);await s.locator('.knrec >> nth=1 >> .kbl >> nth=0').click();assert.equal(await s.locator('.knrec >> nth=1 >> .kbl.on').count(),1);
  await s.click('.knrec >> nth=1 >> .seg button:has-text("ปิดทั้งหมด")');assert.equal(await s.locator(".knrec >> nth=1 >> .kbl").count(),10);
  await s.screenshot({path:path.join(SHOTS,'n03_drill.png')});
  log(`ฝึกท่องจำ: โหมดเติมคำ (${nb} ช่อง แตะเพื่อดูคำ) · โหมดปิดทั้งหมด`);
  // เงื่อนเชือก: มีภาพ วิธีผูก ลิงก์วิดีโอ · อ่านแล้วถูกนับ
  await s.click('.knbar button:has-text("คำปฏิญาณ")');await s.click('.knbar button:has-text("หมวดทั้งหมด")');await s.click('.knc:has-text("เงื่อนเชือก")');
  assert.equal(await s.locator('.kni2').count(),7);await s.click('.kni2:has-text("เงื่อนบ่วงสายธนู")');await s.waitForSelector('.knah .kart');
  assert((await s.textContent('#knart')).includes('กระต่าย'));
  // ภาพถ่ายจาก Wikimedia Commons พร้อมเครดิต · โหลดไม่ได้ → ใช้ภาพ 3 มิติแทน
  const cap=await s.textContent('.knphoto figcaption');assert(cap.includes('USCG PTC Developer')&&cap.includes('Wikimedia Commons')&&cap.includes('CC BY-SA 4.0'),cap);
  assert((await s.getAttribute('.knphoto img','src')).startsWith('https://upload.wikimedia.org/wikipedia/commons/thumb/7/78/Knot-bowline-ABoK_1010-USCG.jpg/960px-'));
  await s.waitForSelector('.knphoto .kph.fb');assert(await s.isVisible('.knphoto .kfb .kart'));assert(await s.isVisible('.k3b .kart'));assert(await s.isVisible('.knwarn'));assert((await s.getAttribute('.knyt a','href')).startsWith('https://www.youtube.com/results?search_query='));
  await s.screenshot({path:path.join(SHOTS,'n04_knot.png'),fullPage:true});
  const rd=await s.evaluate(()=>Object.keys(knP().read));assert(rd.includes('kt-bowline')&&rd.includes('pr-s'));
  log('เงื่อนเชือก 7 แบบ: ภาพถ่ายจริง (Wikimedia Commons) พร้อมเครดิต · ออฟไลน์ใช้ภาพ 3 มิติแทน · ภาพประกอบ ใช้ทำอะไร วิธีผูก ข้อควรระวัง ลิงก์วิดีโอ · จำว่าอ่านเรื่องไหนแล้ว');
  // ทดสอบความรู้ 10 ข้อ
  await s.evaluate(()=>knQuiz());await s.waitForSelector('.knop');let ok=0;
  for(let i=0;i<10;i++){const a=await s.evaluate(()=>KNS.quiz.Q[KNS.quiz.i].a);const opts=await s.$$eval('.knop button',x=>x.map(e=>e.textContent));assert(opts.includes(a),'ตัวเลือกต้องมีคำตอบที่ถูก');assert.equal(new Set(opts).size,opts.length,'ตัวเลือกซ้ำ');
    const pick=i<8?opts.indexOf(a):opts.findIndex(o=>o!=a);if(pick==opts.indexOf(a))ok++;await s.locator('.knop button').nth(pick).click();await s.click('button:has-text("ข้อต่อไป"),button:has-text("ดูคะแนน")')}
  await s.waitForSelector('.kndone');assert((await s.textContent('.kndone h2')).includes(`${ok}/10`));assert.equal(await s.evaluate(()=>knP().best.s),ok);
  await s.screenshot({path:path.join(SHOTS,'n05_quiz_done.png')});
  // ข้อสอบของสามัญต้องไม่มีกฎสำรอง
  const bank=await s.evaluate(()=>knBank('s').map(q=>q.q));assert(!bank.some(q=>q.includes('สำรอง ข้อ')));assert(bank.length>=40);
  log(`ทดสอบความรู้: สุ่ม 10 ข้อ ตัวเลือกไม่ซ้ำ มีคำตอบถูกทุกข้อ · ได้ ${ok}/10 บันทึกคะแนนสูงสุด · คลังข้อสอบสามัญ ${bank.length} ข้อ ไม่มีกฎสำรองปน`);
  // ---------- นักเรียนสำรอง ----------
  const c=await ctx(true,tC);await c.goto(U+'/');await c.waitForSelector('.shero');await c.evaluate(()=>sgo('know'));await c.waitForSelector('.knhero');
  assert.equal(await c.textContent('.knlv .chip2.on'),'ลูกเสือสำรอง');await c.click('.knc:has-text("คำปฏิญาณ")');await c.click('.kni2:has-text("ลูกเสือสำรอง")');
  const ct=await c.textContent('#knart');for(const w of['ข้าสัญญาว่า','ข้าจะยึดมั่นในกฎของลูกเสือสำรองและบำเพ็ญประโยชน์ต่อผู้อื่นทุกวัน','ลูกเสือสำรองทำตามลูกเสือรุ่นพี่','ลูกเสือสำรองไม่ทำตามใจตนเอง','ทำดีที่สุด'])assert(ct.includes(w),w);
  assert(!ct.includes('ด้วยเกียรติของข้า'));log('นักเรียนสำรอง: เห็นคำปฏิญาณ 2 ข้อ กฎ 2 ข้อ “ทำดีที่สุด” เป็นค่าเริ่มต้น');
  // ---------- ครู ----------
  const t=await ctx(false);t.on('dialog',d=>d.accept());await t.goto(U+'/');await t.click('.tbox summary');await t.click('text=เข้าสู่ระบบผู้ดูแล');await t.fill('#pw','admin');await t.click('button:has-text("เข้าสู่ระบบผู้ดูแล")');await t.waitForSelector('.hero2');
  await t.click('#nav button:has-text("ความรู้ลูกเสือ")');await t.waitForSelector('.knhero');assert.equal(await t.textContent('.knlv .chip2.on'),'ทุกประเภท');
  await t.click('#knf button:has-text("เพิ่มบทความ")');await t.fill('#kt','เพลงประจำกองโรงเรียนบ้านไร่');await t.selectOption('#kc','my');await t.selectOption('#kl','s');
  await t.fill('#kb','ร้องก่อนเข้าแถวทุกครั้ง\n\nท่อนแรกให้หมู่ที่ 1 นำร้อง');await t.fill('#kk','https://www.youtube.com/watch?v=abc');await t.click('#knf button:has-text("บันทึก")');
  await t.waitForSelector('.knmi:has-text("เพลงประจำกอง")');const row=db().prepare('SELECT * FROM knows').get();assert.equal(row.lv,'s');assert.equal(row.vis,1);assert.equal(row.cat,'my');
  // ซ่อนไม่ให้นักเรียนเห็น / สำรองไม่เห็นบทความของสามัญ
  assert.equal((await api('st/know',{h:{'x-st-token':tS}})).j.list.length,1);assert.equal((await api('st/know',{h:{'x-st-token':tC}})).j.list.length,0);
  await s.evaluate(()=>sgo('know'));await s.waitForSelector('.knc:has-text("บทความจากครู")');await s.click('.knc:has-text("บทความจากครู")');await s.click('.kni2:has-text("เพลงประจำกอง")');
  assert((await s.textContent('#knart')).includes('ท่อนแรกให้หมู่ที่ 1 นำร้อง'));assert.equal(await s.locator('.knsec').count(),2);
  await t.click('.knmi:has-text("เพลงประจำกอง") button >> nth=1');await t.uncheck('#ko');await t.click('#knf button:has-text("บันทึก")');await t.waitForSelector('.knmi:has-text("ซ่อนอยู่")');
  assert.equal((await api('st/know',{h:{'x-st-token':tS}})).j.list.length,0);
  log('ครูเพิ่มบทความเอง (หมวด/ประเภท/ลิงก์) → นักเรียนสามัญเห็น สำรองไม่เห็น · กดซ่อนแล้วนักเรียนไม่เห็น');
  // พิมพ์ใบความรู้ + สร้างภารกิจ
  await t.evaluate(()=>{KNS.cat='kt';KNS.id='kt-reef';knR()});await t.waitForSelector('.knbt');
  await t.evaluate(()=>{window.print=()=>{window.__printed=document.querySelectorAll('#knp .knsh').length}});await t.click('.knbt button:has-text("พิมพ์ใบความรู้")');
  await t.waitForFunction(()=>window.__printed===1);await t.emulateMedia({media:'print'});await t.pdf({path:'/tmp/kn_sheet.pdf',format:'A4'});await t.emulateMedia({media:'screen'});
  await t.evaluate(()=>dispatchEvent(new Event('afterprint')));assert.equal(await t.evaluate(()=>document.body.classList.contains('knprinting')),false);
  await t.click('.knbt button:has-text("สร้างภารกิจ")');await t.waitForSelector('#twc input');await t.waitForTimeout(200);
  assert.equal(await t.evaluate(()=>ME&&ME.title),'ฝึกผูกเงื่อนพิรอด');await t.screenshot({path:path.join(SHOTS,'n06_mission_prefill.png')});
  log('ครู: พิมพ์ใบความรู้ (A4) · กด “สร้างภารกิจ” จากหัวข้อเงื่อน → ฟอร์มภารกิจกรอกให้แล้ว');
  await t.evaluate(()=>{KNS.cat='';KNS.id='';go('kn')});await t.waitForSelector('.kncg');await t.screenshot({path:path.join(SHOTS,'n07_teacher_home.png'),fullPage:true});
  await br.close();await srv.close();if(errors.length)throw new Error(errors.join('\n'));console.log(`\nผ่านทั้งหมด ${step} ข้อ`)}
run().catch(async e=>{console.error('\n✗ ไม่ผ่าน:',e.message);try{await br.close();await srv.close()}catch(x){}process.exit(1)});
