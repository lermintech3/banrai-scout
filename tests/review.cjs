// ทดสอบ: ครูตรวจงานเสร็จแล้วยังเห็นสิ่งที่นักเรียนส่ง (รูป ข้อความ ไฟล์ ความเห็น) ในแท็บ “ตรวจแล้ว” · ค้นหา/กรอง · ส่งกลับ/ให้ผ่านจากงานที่ตรวจแล้ว
// รัน: node tests/review.cjs   (ต้องมี playwright เหมือน tests/e2e.cjs) · ภาพหน้าจออยู่ใน tests/shots/review-*.png
const path=require('path'),fs=require('fs'),assert=require('assert');
const{chromium}=require('playwright');
const SHOTS=path.join(__dirname,'shots');fs.mkdirSync(SHOTS,{recursive:true});
const T={'content-type':'application/json','x-mode':'teacher','x-app-password':'123456'},A={...T,'x-mode':'admin','x-app-password':'admin'};
let U,srv,br,errors=[],step=0;
const log=t=>console.log(`  ✓ ${++step}. ${t}`);
async function api(p,{m='GET',h=T,b}={}){const r=await fetch(U+'/api/'+p,{method:m,headers:h,body:b?JSON.stringify(b):undefined});let j=null;try{j=await r.json()}catch(e){}return{s:r.status,j}}

async function run(){
  const{start}=await import('./dev-server.mjs');srv=await start({port:8806});U=srv.url;
  await api('un',{m:'POST',h:A,b:[{id:'u4',name:'กองลูกเสือสามัญที่ 1 (ป.4)',ty:'s',cls:'ป.4',leader:'',ord:1}]});
  br=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
  const ctx=async mobile=>{const c=await br.newContext(mobile?{viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:'th-TH'}:{viewport:{width:1280,height:900},locale:'th-TH'});
    await c.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()=='error'&&!/Failed to load resource/.test(m.text()))errors.push(m.text())});p.on('dialog',d=>d.accept());return p};
  const t=await ctx(0);await t.goto(U);
  // รูป JPEG จริงจาก canvas (ภาพเงื่อนสีส้มบนพื้นเขียว)
  const jpg=await t.evaluate(()=>{const c=document.createElement('canvas');c.width=320;c.height=240;const g=c.getContext('2d');g.fillStyle='#7BC67E';g.fillRect(0,0,320,240);g.strokeStyle='#E8743B';g.lineWidth=14;g.beginPath();g.arc(130,120,50,0,6.3);g.stroke();g.beginPath();g.arc(190,120,50,0,6.3);g.stroke();return c.toDataURL('image/jpeg',.8)});
  const reg=async(code,first)=>(await api('st/register',{m:'POST',h:{'content-type':'application/json'},b:{code,pre:'ด.ช.',first,last:'ใจดี',cls:'ป.4',pin:'4826'}})).j.token;
  const k1=await reg('4001','ภูผา'),k2=await reg('4002','ธารา'),SH=k=>({'content-type':'application/json','x-st-token':k});
  const ms=(await api('tw/mission',{m:'POST',b:{title:'ผูกเงื่อนพิรอดแล้วถ่ายรูปส่งครู',body:'',units:[],stars:2,photo:1}})).j.id;
  assert.equal((await api('st/sub',{m:'POST',h:SH(k1),b:{mission:ms,txt:'ผูกเงื่อนพิรอดกับเชือกที่บ้าน ลองหลายรอบจนแน่น',photo:jpg}})).s,200);
  assert.equal((await api('st/sub',{m:'POST',h:SH(k2),b:{mission:ms,txt:'ผูกกับพ่อ',photo:jpg}})).s,200);
  assert.equal((await api('st/good',{m:'POST',h:SH(k1),b:{txt:'ช่วยแม่กวาดบ้านและรดน้ำต้นไม้',photo:jpg}})).s,200);

  const login=async p=>{await p.goto(U+'/');await p.click('.tbox summary');await p.fill('#pw','123456');await p.click('text=เข้าใช้งาน (ครู)');await p.waitForSelector('.hero2')};await login(t);
  await t.evaluate(()=>go('tw'));await t.waitForSelector('.rvc');assert.equal(await t.locator('.rvc').count(),3);assert.match(await t.textContent('.rvseg'),/รอตรวจ \(3\).*ตรวจแล้ว \(0\)/);
  // ตรวจครบทั้ง 3 งาน (ผ่าน 2 · ส่งกลับ 1)
  const doCard=async(txt,ok)=>{const c=t.locator('.rvc',{hasText:txt}).first();if(!ok)await c.locator('.rvm').fill('ขอรูปที่เห็นเงื่อนชัด ๆ อีกรูปนะ');await c.locator(ok?'.okb':'button.red').click();await t.waitForTimeout(500)};
  await doCard('ภูผา',1);await doCard('ธารา',0);await doCard('ความดี',1);
  await t.waitForSelector('.card.empty');assert.match(await t.textContent('.card.empty'),/ดูงานที่ตรวจแล้ว \(3\)/);
  log('ครูตรวจงานครบ 3 ชิ้น (ผ่าน 2 · ส่งกลับ 1) → หน้ารอตรวจว่าง มีปุ่มไปดู “งานที่ตรวจแล้ว”');

  await t.click('text=ดูงานที่ตรวจแล้ว');await t.waitForSelector('.rvdc');assert.equal(await t.locator('.rvdc').count(),3);
  await t.waitForFunction(()=>[...document.querySelectorAll('.rvdc img[data-fid]')].every(i=>i.complete&&i.naturalWidth>0),null,{timeout:8000});
  assert.equal(await t.locator('.rvdc img[data-fid]').count(),3,'เห็นรูปที่นักเรียนส่งครบทุกงาน');
  const c1=t.locator('.rvdc',{hasText:'ภูผา'}).filter({hasText:'ผูกเงื่อน'});assert.match(await c1.textContent(),/ลองหลายรอบจนแน่น/);assert.match(await c1.textContent(),/ผ่าน/);assert.match(await c1.textContent(),/โดย/);
  assert.match(await t.locator('.rvdc',{hasText:'ธารา'}).textContent(),/ครู: ขอรูปที่เห็นเงื่อนชัด/);
  await t.screenshot({path:path.join(SHOTS,'review-done-desktop.png'),fullPage:true});
  await c1.locator('img').click();await t.waitForSelector('.zm img');await t.click('.zm');
  log('แท็บ “ตรวจแล้ว”: เห็นรูป ข้อความ ผลตรวจ ความเห็นครู ผู้ตรวจ · แตะรูปดูภาพใหญ่ได้');

  await t.click('.uchips button:has-text("บันทึกความดี")');assert.equal(await t.locator('.rvdc').count(),1);await t.click('.uchips button:has-text("ทั้งหมด")');
  await t.fill('.rvq','ธารา');await t.waitForTimeout(600);assert.equal(await t.locator('.rvdc').count(),1);assert.equal(await t.evaluate(()=>document.activeElement.classList.contains('rvq')),true,'ค้นหาต่อได้ไม่หลุดช่องพิมพ์');
  await t.locator('.rvdc button',{hasText:'ให้ผ่าน'}).click();await t.waitForSelector('.rvdc');await t.waitForTimeout(400);
  assert.equal(srv.db._db.prepare("SELECT st FROM subs WHERE mid=(SELECT id FROM members WHERE code='4002')").get().st,'pass');
  assert.equal(await t.locator('.rvseg button.on',{hasText:'ตรวจแล้ว'}).count(),1,'ยังอยู่หน้าตรวจแล้ว');
  log('กรองประเภท/ค้นชื่อได้ · ให้ผ่านงานที่เคยส่งกลับได้จากหน้าตรวจแล้ว');

  const m=await ctx(1);await login(m);await m.evaluate(()=>{TWV='done';go('tw')});await m.waitForSelector('.rvdc img[data-fid]');
  await m.waitForFunction(()=>[...document.querySelectorAll('.rvdc img[data-fid]')].every(i=>i.complete&&i.naturalWidth>0),null,{timeout:8000});
  await m.screenshot({path:path.join(SHOTS,'review-done-mobile.png')});
  log('มือถือ: การ์ดงานที่ตรวจแล้วเรียงคอลัมน์เดียว รูปแสดงครบ');
  assert.deepEqual(errors,[],'ไม่มี error ในหน้าเว็บ');console.log(`\nผ่านทั้งหมด ${step} ข้อ`)}
run().catch(e=>{console.error('\n✗ ไม่ผ่าน:',e.message,errors.length?'\nerrors: '+errors.join('\n'):'');process.exitCode=1}).finally(async()=>{if(br)await br.close();if(srv)await srv.close()});
