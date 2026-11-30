// ทดสอบ: เตรียมเข้าค่าย (เช็กลิสต์ · ติดตามรายคน · พิมพ์ · นักเรียนเห็นรายการ) + ผู้กำกับประจำหมู่
// รัน: node tests/camp.cjs
const path=require('path'),fs=require('fs'),assert=require('assert'),{execFileSync}=require('child_process');
const{chromium}=require('playwright');
const SHOTS=path.join(__dirname,'shots');fs.mkdirSync(SHOTS,{recursive:true});
let U,srv,br,errors=[],step=0;const log=t=>console.log(`  ✓ ${++step}. ${t}`);
const A={'content-type':'application/json','x-mode':'admin','x-app-password':'admin'};
async function api(p,{m='GET',h=A,b}={}){const r=await fetch(U+'/api/'+p,{method:m,headers:h,body:b?JSON.stringify(b):undefined});let j=null;try{j=await r.json()}catch(e){}return{s:r.status,j}}
const db=()=>srv.db._db,camp=()=>{const r=db().prepare('SELECT * FROM camps').get();return r&&{...r,data:JSON.parse(r.data),units:JSON.parse(r.units)}};
async function run(){
  const{start}=await import('./dev-server.mjs');srv=await start({port:8798});U=srv.url;
  const M=[];['ลูกเสือ หมู่ที่ 1','เนตรนารี หมู่ที่ 1'].forEach((p,k)=>{for(let i=0;i<4;i++)M.push({id:`m${k}${i}`,code:'',name:`${k?'ด.ญ.':'ด.ช.'}${k?'ดาว':'ภู'}${'กขคง'[i]} ใจดี`,cls:'ป.'+(4+i%3),sex:k?'ญ':'ช',unit:'',patrol:p,role:i?'ลูกหมู่':'นายหมู่',ord:i+1})});
  M.push({id:'c1',code:'',name:'ด.ช.น้อย เล็ก',cls:'ป.2',sex:'ช',unit:'',patrol:'',role:'ลูกหมู่'});await api('mb',{m:'POST',b:M});
  br=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
  const ctx=async mobile=>{const c=await br.newContext(mobile?{viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:'th-TH'}:{viewport:{width:1280,height:900},locale:'th-TH'});
    await c.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()=='error'&&!/Failed to load resource/.test(m.text()))errors.push(m.text())});return p};
  const p=await ctx(false);let ans=[];p.on('dialog',d=>d.accept(d.type()=='prompt'?ans.shift()||'':undefined));
  await p.goto(U+'/');await p.click('.tbox summary');await p.click('text=เข้าสู่ระบบผู้ดูแล');await p.fill('#pw','admin');await p.click('button:has-text("เข้าสู่ระบบผู้ดูแล")');await p.waitForSelector('.hero2');
  const sid=await p.evaluate(()=>D.un.find(u=>u.ty=='s').id);
  // ---------- ผู้กำกับประจำหมู่ ----------
  await p.evaluate(()=>saveLds([{id:'l1',name:'นายสมชาย ใจดี',spos:'ผู้กำกับลูกเสือ',units:[]},{id:'l2',name:'นางสาวสุดา รักเรียน',spos:'ผู้กำกับลูกเสือ',units:[]}]));
  await p.evaluate(id=>{CU=id;go('mb',0,{board:1})},sid);await p.waitForSelector('.pbpl');
  await p.click('.pbcol[data-p="ลูกเสือ หมู่ที่ 1"] .pbpl button');await p.waitForSelector('#plc');await p.check('#plc label:has-text("นายสมชาย") input');await p.check('#plc label:has-text("นางสาวสุดา") input');
  await p.fill('#pln','นายวิทยา ช่วยงาน');await p.click('#pfm button:has-text("เพิ่ม") >> nth=0');await p.click('#pfm button:has-text("บันทึก")');
  await p.waitForSelector('.pbcol[data-p="ลูกเสือ หมู่ที่ 1"] .pbpl:has-text("นายวิทยา")');
  const pl=JSON.parse(db().prepare('SELECT pleads FROM units WHERE id=?').get(sid).pleads);assert.deepEqual(pl['ลูกเสือ หมู่ที่ 1'],['นายสมชาย ใจดี','นางสาวสุดา รักเรียน','นายวิทยา ช่วยงาน']);
  ans=['ลูกเสือ หมู่ช้าง'];await p.click('.pbcol[data-p="ลูกเสือ หมู่ที่ 1"] .pbm button >> nth=0');await p.waitForSelector('.pbcol[data-p="ลูกเสือ หมู่ช้าง"] .pbpl:has-text("นายสมชาย")');
  assert.deepEqual(Object.keys(JSON.parse(db().prepare('SELECT pleads FROM units WHERE id=?').get(sid).pleads)),['ลูกเสือ หมู่ช้าง']);await p.screenshot({path:path.join(SHOTS,'k01_patrol_leaders.png')});
  await p.evaluate(u=>go('rep',0,{t:'pat',u}),sid);await p.waitForSelector('#pp .ptall');assert((await p.textContent('#pp')).includes('ผู้กำกับประจำหมู่: นายสมชาย ใจดี, นางสาวสุดา รักเรียน, นายวิทยา ช่วยงาน'));
  const tk=(await api('st/register',{m:'POST',h:{'content-type':'application/json'},b:{code:'7001',pre:'ด.ช.',first:'ภูข',last:'ใจดี',cls:'ป.5',pin:'4826'}})).j.token;
  assert.deepEqual((await api('st/me',{h:{'x-st-token':tk}})).j.me.pleads,['นายสมชาย ใจดี','นางสาวสุดา รักเรียน','นายวิทยา ช่วยงาน']);
  log('ผู้กำกับประจำหมู่: เลือกจากทำเนียบหลายคน + พิมพ์ชื่อเพิ่ม · เปลี่ยนชื่อหมู่แล้วยังอยู่ · ขึ้นในรายงานและหน้านักเรียน');
  // ---------- เตรียมเข้าค่าย ----------
  await p.click('#nav button:has-text("เตรียมเข้าค่าย")');await p.waitForSelector('#cpnew');
  await p.fill('#c1','ค่ายพักแรมลูกเสือสามัญ 2569');await p.fill('#c2','2026-12-18');await p.fill('#c3','2026-12-19');await p.fill('#c4','ค่ายลูกเสือดอยเต่า');await p.fill('#c6','ค่าใช้จ่ายคนละ 150 บาท');
  await p.check(`.cU[value="${sid}"]`);await p.click('button:has-text("สร้างค่าย")');await p.waitForSelector('.cpl');
  let c=camp();assert.equal(c.data.lists.length,3);assert.deepEqual(c.data.cols,['ใบขออนุญาตผู้ปกครอง','ชำระค่าใช้จ่าย','แจ้งโรคประจำตัว/ยา']);assert.deepEqual(c.units,[sid]);assert.equal(c.data.lists[0].stu,1);
  log('สร้างค่ายจากแม่แบบ: สิ่งของนักเรียน (นักเรียนเห็น) · งานเอกสาร · อุปกรณ์กลาง · คอลัมน์ติดตาม 3 ช่อง');
  const L2=':nth-match(.cpl, 2)';await p.check(`${L2} .cpi >> nth=0 >> input[type=checkbox]`);await p.check(`${L2} .cpi >> nth=1 >> input[type=checkbox]`);
  await p.fill(`${L2} .cpadd textarea`,'จองรถบัส 2 คัน\nซื้อประกันเพิ่ม');await p.click(`${L2} .cpadd button`);await p.waitForSelector(`${L2} .cpi:has(input[value="ซื้อประกันเพิ่ม"])`);
  await p.click(`${L2} .cpi:has(input[value="จองรถบัส 2 คัน"]) .cpmv button >> nth=0`);await p.fill(`${L2} .cpie label:has-text("ผู้รับผิดชอบ") input`,'นายสมชาย ใจดี');await p.press(`${L2} .cpie label:has-text("ผู้รับผิดชอบ") input`,'Tab');
  await p.fill('#cpnl','ฐานกิจกรรม');await p.click('button:has-text("เพิ่มชุดรายการ")');await p.waitForSelector('.cplt[value="ฐานกิจกรรม"]');
  await p.fill('.cpl:has(.cplt[value="ฐานกิจกรรม"]) textarea','ฐานผูกเงื่อน');await p.press('.cpl:has(.cplt[value="ฐานกิจกรรม"]) textarea','Enter');await p.waitForSelector('.cpi:has(input[value="ฐานผูกเงื่อน"])');
  await p.waitForTimeout(900);c=camp();const l2=c.data.lists[1];
  assert.equal(l2.items.filter(i=>i.done).length,2);assert(l2.items.some(i=>i.t=='จองรถบัส 2 คัน'&&i.who=='นายสมชาย ใจดี'));assert.equal(c.data.lists[3].t,'ฐานกิจกรรม');
  await p.screenshot({path:path.join(SHOTS,'k02_camp_lists.png'),fullPage:true});
  log('เช็กลิสต์: ติ๊กเสร็จ · วางหลายบรรทัดเพิ่มทีเดียว · ใส่ผู้รับผิดชอบ · เพิ่มชุดรายการใหม่ · บันทึกอัตโนมัติ');
  // ติดตามรายคน
  await p.click('.tabs button:has-text("นักเรียนที่ไปค่าย")');await p.waitForSelector('.cpt');assert.equal(await p.$$eval('.cpt tbody tr',L=>L.length),8);
  await p.click('.cpt th:nth-child(4) .cpall');await p.waitForSelector('.cpt tbody tr:first-child .cptk:checked');
  await p.check('.cpt tbody tr:has-text("ภูข") .cptk >> nth=1');await p.check('.cpt tbody tr:has-text("ภูข") .cptk >> nth=2');await p.waitForSelector('.cpt tr.cpok:has-text("ภูข")');
  ans=['ส่งใบรับรองแพทย์'];await p.click('.cpt th button:has-text("คอลัมน์")');await p.waitForSelector('.cpch:has-text("ส่งใบรับรองแพทย์")');
  await p.click('.cpt tbody tr:has-text("ดาวง") button:has-text("ไม่ไป")');await p.waitForSelector('.chip2:has-text("ดาวง")');assert.equal(await p.$$eval('.cpt tbody tr',L=>L.length),7);
  await p.waitForTimeout(900);c=camp();const me=db().prepare("SELECT id FROM members WHERE code='7001'").get().id;assert.equal(Object.keys(c.data.tick[me]).length,3);assert.equal(c.data.cols.length,4);assert.equal(c.data.out.length,1);
  await p.screenshot({path:path.join(SHOTS,'k03_camp_people.png')});
  log('นักเรียนที่ไปค่าย: ตารางติ๊กรายคน (ติ๊กทุกคนทีเดียวได้) · เพิ่มคอลัมน์ “ส่งใบรับรองแพทย์” · ตัดคนไม่ไป · แถวพร้อมแล้วเป็นสีเขียว');
  // พิมพ์
  await p.click('.tabs button:has-text("พิมพ์")');await p.evaluate(()=>{window.print=()=>{}});await p.click('.cpprk button:has-text("สำหรับนักเรียน")');await p.waitForSelector('#cpp .pth',{state:'attached'});
  await p.emulateMedia({media:'print'});const f=path.join(SHOTS,'_camp.pdf');await p.pdf({path:f,format:'A4',preferCSSPageSize:true});await p.emulateMedia({media:'screen'});
  const tx=execFileSync('pdftotext',['-layout',f,'-']).toString().replace(/\s/g,'');fs.unlinkSync(f);assert(tx.includes('สิ่งของที่ต้องเตรียมไปค่าย')&&tx.includes('ไฟฉาย')&&tx.includes('ค่าใช้จ่ายคนละ๑๕๐บาท')&&!tx.includes('จองรถบัส'),'พิมพ์เฉพาะรายการนักเรียน');assert(!tx.includes('เตรียมเข้าค่าย'),'ไม่พิมพ์หน้าจอโปรแกรม');
  log('พิมพ์ “รายการสิ่งของสำหรับนักเรียน/ผู้ปกครอง” เฉพาะชุดที่นักเรียนเห็น พร้อมช่องติ๊กและที่ลงชื่อผู้ปกครอง');
  // นักเรียนเห็น
  const s=await ctx(true);await s.addInitScript(t=>{if(!sessionStorage.getItem('_s')){localStorage.setItem('sttok',t);sessionStorage.setItem('_s','1')}},tk);await s.goto(U+'/');await s.waitForSelector('.shero');
  await s.click('.bnav button:has-text("กิจกรรม")');await s.waitForSelector('.scp');const st=await s.textContent('.scp');
  assert(st.includes('ค่ายพักแรมลูกเสือสามัญ 2569')&&st.includes('ไฟฉาย')&&!st.includes('จองรถบัส')&&st.includes('✓ ใบขออนุญาตผู้ปกครอง')&&st.includes('ส่งใบรับรองแพทย์ (ยังไม่ครบ)'));
  await s.click('.scpi:has-text("ไฟฉาย")');await s.reload();await s.click('.bnav button:has-text("กิจกรรม")');await s.waitForSelector('.scpi.on:has-text("ไฟฉาย")');await s.evaluate(()=>document.querySelector('.scp').scrollIntoView());await s.screenshot({path:path.join(SHOTS,'k04_student_camp.png')});
  const k2=(await api('st/register',{m:'POST',h:{'content-type':'application/json'},b:{code:'7002',pre:'ด.ช.',first:'น้อย',last:'เล็ก',cls:'ป.2',pin:'4826'}})).j.token;assert.equal((await api('st/camps',{h:{'x-st-token':k2}})).j.list.length,0,'กองอื่นไม่เห็นค่ายนี้');
  log('นักเรียน: เห็นค่ายของตัวเองในหน้ากิจกรรม · รายการที่ต้องเตรียม (ติ๊กเองได้ จำในเครื่อง) · สถานะเอกสาร/ค่าใช้จ่ายที่ครูบันทึก · กองอื่นไม่เห็น');
  await p.click('#nav button:has-text("เตรียมเข้าค่าย")');await p.click('button:has-text("ค่ายทั้งหมด")');await p.waitForSelector('.cpc');await p.screenshot({path:path.join(SHOTS,'k05_camp_list.png')});
  await br.close();await srv.close();
  if(errors.length){console.log('\n✗ JavaScript error:\n'+errors.join('\n'));process.exit(1)}
  console.log(`\nผ่านทั้งหมด ${step} ข้อ`)}
run().catch(async e=>{console.error('\n✗ ไม่ผ่าน:',e.message,'\n',e.stack.split('\n').slice(1,4).join('\n'));if(errors.length)console.log(errors.join('\n'));try{await br.close();await srv.close()}catch(x){}process.exit(1)});
