// ทดสอบ: กองและผู้กำกับ — จัดกองแบบเร็ว (สำรอง ป.1–3 / สามัญ ป.4–6) · ชื่อหมู่ของกองให้เลือก · ทำเนียบผู้กำกับ (ผอ. ขึ้นก่อน)
// รัน: node tests/units.cjs
const path=require('path'),fs=require('fs'),assert=require('assert');
const{chromium}=require('playwright');
const SHOTS=path.join(__dirname,'shots');fs.mkdirSync(SHOTS,{recursive:true});
const T={'content-type':'application/json','x-mode':'teacher','x-app-password':'123456'};
let U,srv,br,errors=[],step=0;const log=t=>console.log(`  ✓ ${++step}. ${t}`);
async function api(p,{m='GET',h=T,b}={}){const r=await fetch(U+'/api/'+p,{method:m,headers:h,body:b?JSON.stringify(b):undefined});let j=null;try{j=await r.json()}catch(e){}return{s:r.status,j}}
async function run(){
  const{start}=await import('./dev-server.mjs');srv=await start({port:8791});U=srv.url;
  await api('mb',{m:'POST',b:[['k1','101','ด.ช.ต้น ใจดี','ป.2'],['k2','102','ด.ญ.ฝน ใจงาม','ป.3'],['k3','201','ด.ช.ภู ใจกล้า','ป.5'],['k4','202','ด.ญ.ดาว ใจดี','ป.6']].map(([id,code,name,cls])=>({id,code,name,cls,sex:name.startsWith('ด.ญ')?'ญ':'ช',unit:'',patrol:'',role:'ลูกหมู่'}))});
  br=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
  const c=await br.newContext({viewport:{width:1280,height:900},locale:'th-TH'});await c.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
  const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()=='error'&&!/Failed to load resource/.test(m.text()))errors.push(m.text())});
  let ans=[];p.on('dialog',d=>d.accept(d.type()=='prompt'?ans.shift()||'':undefined));
  await p.goto(U+'/');await p.click('.tbox summary');await p.click('text=เข้าสู่ระบบผู้ดูแล');await p.fill('#pw','admin');await p.click('button:has-text("เข้าสู่ระบบผู้ดูแล")');await p.waitForSelector('.hero2');
  await p.evaluate(()=>go('un'));await p.waitForSelector('.uqo');
  await p.waitForSelector('.uc:has-text("กองลูกเสือสามัญ")');
  const un=srv.db._db.prepare('SELECT name,ty,cls FROM units ORDER BY ord').all().map(x=>({...x}));
  assert.deepEqual(un,[{name:'กองลูกเสือสำรอง',ty:'c',cls:'ป.1,ป.2,ป.3'},{name:'กองลูกเสือสามัญ',ty:'s',cls:'ป.4,ป.5,ป.6'}]);
  const uid=n=>srv.db._db.prepare('SELECT id FROM units WHERE name=?').get(n).id,mu=id=>srv.db._db.prepare('SELECT unit FROM members WHERE id=?').get(id).unit;
  assert.equal(mu('k1'),uid('กองลูกเสือสำรอง'));assert.equal(mu('k3'),uid('กองลูกเสือสามัญ'));
  log('ยังไม่มีกอง → ระบบสร้างให้อัตโนมัติ: กองลูกเสือสำรอง ป.1–3 · กองลูกเสือสามัญ ป.4–6 · นักเรียนเข้ากองตามชั้นเอง');
  // ชื่อหมู่ของกอง
  await p.click('.uc:has-text("กองลูกเสือสามัญ") button:has-text("แก้ไข")');await p.waitForSelector('#u6s .chip2');
  for(const n of['หมู่ช้าง','หมู่เสือ','หมู่หมี'])await p.click(`#u6s .chip2:has-text("${n}")`);
  assert.equal(await p.inputValue('#u6'),'หมู่ช้าง, หมู่เสือ, หมู่หมี');await p.fill('#u6','หมู่ช้าง, หมู่เสือ, หมู่หมี, หมู่ดอยเต่า');
  await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:path.join(SHOTS,'u01_units_form.png')});
  await p.click('button:has-text("บันทึกกอง")');await p.waitForSelector('.uc:has-text("หมู่ดอยเต่า")');
  assert.deepEqual(JSON.parse(srv.db._db.prepare("SELECT patrols FROM units WHERE ty='s'").get().patrols),['หมู่ช้าง','หมู่เสือ','หมู่หมี','หมู่ดอยเต่า']);
  log('ตั้งชื่อหมู่ของกองเอง (กดเลือกจากชื่อแนะนำ หรือพิมพ์เพิ่ม เช่น “หมู่ดอยเต่า”)');
  // ผู้กำกับ: ผอ. + ครูหลายคน
  const addL=async(name,spos,unit)=>{await p.click('button:has-text("เพิ่มผู้กำกับ")');await p.fill('#l1',name);await p.fill('#l2',spos);if(unit)await p.check(`#ldf .ck:has-text("${unit}") input`);await p.click('button:has-text("บันทึกผู้กำกับ")');await p.waitForSelector(`.ldc:has-text("${name}")`)};
  await addL('นางสาวสุดา รักเรียน','ผู้กำกับลูกเสือ','กองลูกเสือสำรอง');await addL('นายสมชาย ใจดี','ผู้กำกับลูกเสือ','กองลูกเสือสามัญ');await addL('นายประเสริฐ ดีงาม','ผู้อำนวยการลูกเสือโรงเรียน');
  assert.deepEqual(await p.$$eval('.ldc b',L=>L.map(x=>x.textContent)),['นายประเสริฐ ดีงาม','นางสาวสุดา รักเรียน','นายสมชาย ใจดี']);
  assert(await p.isVisible('.uc:has-text("กองลูกเสือสามัญ"):has-text("นายสมชาย")'));
  await p.evaluate(()=>scrollTo(0,document.body.scrollHeight));await p.screenshot({path:path.join(SHOTS,'u02_leaders.png'),fullPage:true});
  log('ทำเนียบผู้กำกับ: เพิ่มครูได้หลายคน + ผู้อำนวยการลูกเสือโรงเรียน (ผอ.) ขึ้นก่อน · ชื่อผู้กำกับขึ้นที่การ์ดกอง');
  // ทะเบียน: เลือกหมู่จากรายการ / พิมพ์หมู่อื่น
  await p.evaluate(id=>setU(id,()=>go('mb')),uid('กองลูกเสือสามัญ'));await p.waitForSelector('#mt');
  const sel='#mt tr:has-text("ด.ช.ภู") select >> nth=0';assert((await p.locator(sel).locator('option').evaluateAll(O=>O.map(o=>o.value))).includes('หมู่ดอยเต่า'));
  await p.selectOption(sel,'หมู่ดอยเต่า');await p.waitForTimeout(300);assert.equal(srv.db._db.prepare("SELECT patrol FROM members WHERE id='k3'").get().patrol,'หมู่ดอยเต่า');
  ans=['หมู่พิเศษ'];await p.selectOption('#mt tr:has-text("ด.ญ.ดาว") select >> nth=0','+');await p.waitForTimeout(300);assert.equal(srv.db._db.prepare("SELECT patrol FROM members WHERE id='k4'").get().patrol,'หมู่พิเศษ');
  log('ทะเบียนลูกเสือ: เลือกหมู่จากรายชื่อหมู่ของกอง หรือ “+ หมู่อื่น…” พิมพ์เอง');
  // ลงทะเบียนเองเข้ากองอัตโนมัติ + คำเรียกเนตรนารี
  const tk=(await api('st/register',{m:'POST',h:{'content-type':'application/json'},b:{code:'301',pre:'ด.ญ.',first:'ใบบัว',last:'ใจงาม',cls:'ป.1',pin:'4826'}})).j.token;assert(tk);
  assert.equal(srv.db._db.prepare("SELECT unit FROM members WHERE code='301'").get().unit,uid('กองลูกเสือสำรอง'));
  await p.selectOption('#mt tr:has-text("ด.ช.ภู") select >> nth=1','นายหมู่');await p.waitForTimeout(300);
  // รายงาน: รายชื่อแยกตามหมู่
  await p.click('button:has-text("พิมพ์รายชื่อแยกตามหมู่")');await p.waitForSelector('#pp .ptall');
  assert.equal(await p.inputValue('#rt'),'pat');const tx=await p.textContent('#pp');
  for(const x of['รายชื่อลูกเสือ-เนตรนารีแยกตามหมู่','กองลูกเสือสามัญ','หมู่ดอยเต่า','หมู่พิเศษ','ด.ช.ภู ใจกล้า','ด.ญ.ดาว ใจดี','นายสมชาย ใจดี','ลายมือชื่อ'])assert(tx.includes(x),x);
  assert.equal(await p.$$eval('#pp .pts tbody tr',R=>R.length),3);await p.screenshot({path:path.join(SHOTS,'u03_patrol_report.png'),fullPage:true});
  await p.selectOption('#rU','*');await p.waitForFunction(()=>document.querySelectorAll('#pp .pts').length==2);
  log('รายงาน “รายชื่อแยกตามหมู่”: สรุปจำนวนต่อหมู่ (ลูกเสือ/เนตรนารี) + ตารางรายชื่อแต่ละหมู่ · เลือกทุกกองได้ · พิมพ์/PDF');
  await p.evaluate(()=>pf('k4'));await p.waitForSelector('#pfm:has-text("เนตรนารีสามัญ")');await p.click('#pfm button:has-text("ปิด")');
  log('เด็กหญิงขึ้นเป็น “เนตรนารีสำรอง/สามัญ” อยู่กองเดียวกับเด็กชาย');
  await br.close();await srv.close();
  if(errors.length){console.log('\n✗ JavaScript error:\n'+errors.join('\n'));process.exit(1)}
  console.log(`\nผ่านทั้งหมด ${step} ข้อ`)}
run().catch(async e=>{console.error('\n✗ ไม่ผ่าน:',e.message,'\n',e.stack.split('\n').slice(1,4).join('\n'));if(errors.length)console.log(errors.join('\n'));try{await br.close();await srv.close()}catch(x){}process.exit(1)});
