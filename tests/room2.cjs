// ทดสอบ: รูปโปรไฟล์นักเรียน · หน้าแรก “วันนี้ทำอะไรดี?” · ภารกิจอัตโนมัติ (กิจวัตรรายสัปดาห์ / วันสำคัญรายปี)
// รัน: node tests/room2.cjs   (ต้องมี playwright เหมือน tests/e2e.cjs)
const path=require('path'),fs=require('fs'),assert=require('assert');
const{chromium}=require('playwright');
const SHOTS=path.join(__dirname,'shots');fs.mkdirSync(SHOTS,{recursive:true});
const T={'content-type':'application/json','x-mode':'teacher','x-app-password':'123456'},A={...T,'x-mode':'admin','x-app-password':'admin'};
let U,srv,br,errors=[],step=0;
const log=t=>console.log(`  ✓ ${++step}. ${t}`);
const shot=(p,n,full)=>p.screenshot({path:path.join(SHOTS,n+'.png'),fullPage:!!full});
async function api(p,{m='GET',h=T,b}={}){const r=await fetch(U+'/api/'+p,{method:m,headers:h,body:b?JSON.stringify(b):undefined});let j=null;try{j=await r.json()}catch(e){}return{s:r.status,j}}
const tick=now=>api('tick?now='+encodeURIComponent(now));
const mis=()=>srv.db._db.prepare("SELECT id,title,due,active,auto FROM missions WHERE COALESCE(auto,'')<>'' ORDER BY id").all().map(x=>({...x}));

async function run(){
  const{start}=await import('./dev-server.mjs');srv=await start({port:8790,env:{ALLOW_FAKE_NOW:'1'}});U=srv.url;
  await api('un',{m:'POST',h:A,b:[{id:'u4',name:'กองลูกเสือสามัญที่ 1 (ป.4)',ty:'s',cls:'ป.4',leader:'',ord:1},{id:'u5',name:'กองลูกเสือสามัญที่ 2 (ป.5)',ty:'s',cls:'ป.5',leader:'',ord:2}]});
  const reg=async(code,first,cls='ป.4',pre='ด.ญ.')=>(await api('st/register',{m:'POST',h:{'content-type':'application/json'},b:{code,pre,first,last:'ใจดี',cls,pin:'4826'}})).j.token;
  const tok=await reg('4001','มะลิ'),tok5=await reg('5001','ต้นกล้า','ป.5','ด.ช.');const SH=t=>({'content-type':'application/json','x-st-token':t});
  br=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
  const ctx=async(mobile,token)=>{const c=await br.newContext(mobile?{viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:'th-TH'}:{viewport:{width:1280,height:900},locale:'th-TH'});
    await c.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());if(token)await c.addInitScript(t=>{if(!sessionStorage.getItem('_s')){localStorage.setItem('sttok',t);sessionStorage.setItem('_s','1')}},token);
    const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()=='error'&&!/Failed to load resource/.test(m.text()))errors.push(m.text())});p.on('dialog',d=>d.accept());return p};

  // ---------- ภารกิจอัตโนมัติ: API ----------
  const base={title:'ทำความดีที่บ้านวันหยุด',body:'ทำความดี 1 อย่าง',units:['u4'],stars:2,photo:1,kind:'week',wd:6,span:2,hr:7};
  assert.equal((await api('tw/auto',{m:'POST',b:{...base,title:''}})).s,400);assert.equal((await api('tw/auto',{m:'POST',b:{...base,kind:'year',md:'13-40'}})).s,400);
  assert.equal((await api('st/missions',{h:SH(tok)})).s,200);assert.equal((await api('tw/auto',{m:'POST',h:SH(tok),b:base})).s,401);
  const w=(await api('tw/auto',{m:'POST',b:base})).j.id;
  assert.equal((await tick('2026-12-04 20:00')).j.made,0);assert.equal((await tick('2026-12-05 06:30')).j.made,0,'ก่อน 07:00 ยังไม่เปิด');
  assert.equal((await tick('2026-12-05 07:10')).j.made,1);assert.equal((await tick('2026-12-05 09:00')).j.made,0,'ห้ามสร้างซ้ำ');
  let L=mis();assert.equal(L.length,1);assert.equal(L[0].id,`auto-${w}-2026-12-05`);assert.equal(L[0].due,'2026-12-06');assert.equal(L[0].title,'ทำความดีที่บ้านวันหยุด (5–6 ธ.ค.)');assert.equal(L[0].auto,'w:'+w);
  assert((await api('st/missions',{h:SH(tok)})).j.list.some(z=>z.id==L[0].id&&z.auto=='w'),'กอง u4 เห็นภารกิจ');assert(!(await api('st/missions',{h:SH(tok5)})).j.list.some(z=>z.id==L[0].id),'กองอื่นไม่เห็น');
  assert.equal((await api('st/news',{h:SH(tok)})).j.items[0].x,'ทำความดีที่บ้านวันหยุด (5–6 ธ.ค.)');
  log('ทุกสัปดาห์ (เสาร์ 07:00 · ส่งได้ 2 วัน): เปิดตรงเวลา ชื่อมีช่วงวันที่ “(5–6 ธ.ค.)” · ไม่สร้างซ้ำ · เห็นเฉพาะกองที่เลือก · ขึ้น “มีอะไรใหม่”');
  assert.equal((await api('mission/'+encodeURIComponent(L[0].id),{m:'DELETE'})).s,404);await api('tw/mission/'+encodeURIComponent(L[0].id),{m:'DELETE'});
  assert.equal((await tick('2026-12-06 10:00')).j.made,0,'ครูลบรอบนี้แล้ว ไม่สร้างกลับมา');
  assert.equal((await tick('2026-12-12 07:05')).j.made,1);assert.equal((await tick('2026-12-20 08:00')).j.made,1);
  L=mis();assert.deepEqual(L.map(x=>x.id),[`auto-${w}-2026-12-12`,`auto-${w}-2026-12-19`]);
  await tick('2026-12-27 08:00');L=mis();assert.equal(L.find(x=>x.id.endsWith('12-12')).active,0,'เลยกำหนดเกิน 7 วัน → ปิด');assert.equal(L.find(x=>x.id.endsWith('12-26')).active,1);
  log('ครูลบรอบไหนก็ไม่ถูกสร้างกลับ · รอบถัดไปมาตามสัปดาห์ · รอบที่เลยกำหนดเกิน 7 วันปิดเอง');
  await api('tw/auto',{m:'POST',b:{...base,id:w,active:0}});assert.equal((await tick('2027-01-02 08:00')).j.made,0,'หยุดชั่วคราว');
  const y=(await api('tw/auto',{m:'POST',b:{title:'วันพ่อแห่งชาติ: ทำการ์ดหรือช่วยงานพ่อ',body:'ทำการ์ดให้พ่อ',units:[],stars:3,photo:1,kind:'year',md:'12-05',pre:1,span:3,hr:7,d2:'2028-12-31'}})).j.id;
  assert.equal((await tick('2027-12-03 23:00')).j.made,0);assert.equal((await tick('2027-12-04 07:00')).j.made,1);
  const yy=mis().find(x=>x.auto=='y:'+y);assert.equal(yy.due,'2027-12-06');assert.equal(yy.title,'วันพ่อแห่งชาติ: ทำการ์ดหรือช่วยงานพ่อ (4–6 ธ.ค.)');
  assert.equal((await tick('2029-12-04 08:00')).j.made,0,'เลยช่วงที่ใช้ (d2) แล้ว');
  log('ทุกปีตามวันสำคัญ (วันพ่อ 5 ธ.ค. เปิดก่อน 1 วัน ส่งได้ถึง 6 ธ.ค.) · หยุดชั่วคราวได้ · ใช้ได้เฉพาะช่วงวันที่ที่กำหนด');
  // ภารกิจที่ส่งงานได้จริง
  await api('tw/auto',{m:'POST',b:{...base,id:w,active:1}});assert.equal((await tick('2030-01-05 08:00')).j.made,1);const cur=mis().find(x=>x.active&&x.auto=='w:'+w);
  assert.equal((await api('st/sub',{m:'POST',h:SH(tok),b:{mission:cur.id,txt:'ช่วยแม่ล้างจาน',photo:''}})).s,400,'ต้องแนบรูป');

  // ---------- ครู: แท็บ ภารกิจอัตโนมัติ (มือถือ) ----------
  const t=await ctx(true);await t.goto(U+'/');await t.click('.tbox summary');await t.fill('#pw','123456');await t.click('text=เข้าใช้งาน (ครู)');await t.waitForSelector('.hero2');
  await t.evaluate(()=>go('tw'));await t.waitForSelector('.tabs');await t.click('.tabs button:has-text("ภารกิจอัตโนมัติ")');await t.waitForSelector('.msc:has-text("วันพ่อแห่งชาติ")');
  assert(await t.isVisible('.msc:has-text("ทำความดีที่บ้านวันหยุด") .bd.au:has-text("ทุกวันเสาร์")'));await shot(t,'r05_teacher_auto_list',true);
  await t.click('text=ตั้งภารกิจอัตโนมัติ');await t.waitForSelector('#auf');await t.click('.chip2:has-text("ช่วยงานบ้านวันหยุด")');assert.equal(await t.inputValue('#a1'),'ช่วยงานบ้านวันหยุด');
  await t.selectOption('#a5','3');await t.waitForSelector('#aupv:has-text("ถึงวันจันทร์")');await t.check('#auf .aU >> nth=1');
  await t.evaluate(()=>scrollTo(0,0));await shot(t,'r06_teacher_auto_form',true);
  await t.click('#auf button:has-text("บันทึก")');await t.waitForSelector('.msc:has-text("ช่วยงานบ้านวันหยุด")');
  const a3=(await api('tw/all')).j.au.find(a=>a.title=='ช่วยงานบ้านวันหยุด');assert.equal(a3.span,3);assert.deepEqual(a3.units,['u5']);assert.equal(a3.wd,6);
  await t.click('.tabs button:has-text("อัตโนมัติ")');await t.click('.msc:has-text("วันพ่อ") button:has-text("แก้ไข")');await t.waitForSelector('#a4m');
  await t.selectOption('#a3','year');assert.equal(await t.inputValue('#a4m'),'12');await t.click('#auf button:has-text("ยกเลิก")');
  log('ครู: แท็บ “ภารกิจอัตโนมัติ” เลือกแม่แบบ (กิจวัตรวันหยุด / วันสำคัญ) · ปรับวัน เวลา กอง · ดูตัวอย่างรอบก่อนบันทึก');
  await t.click('.tabs button:has-text("ภารกิจ") >> nth=0');await t.waitForSelector('.msc .bd.au');await t.waitForSelector('details.msoff');log('แท็บภารกิจ: ป้าย “อัตโนมัติ” · ภารกิจที่ปิดแล้วพับเก็บไว้');

  // ---------- นักเรียน: รูปโปรไฟล์ + หน้าแรก ----------
  const s=await ctx(true,tok);await s.goto(U+'/');await s.waitForSelector('.shero');
  assert.equal((await s.textContent('.t-mis b')).trim(),'1');assert(await s.isVisible('.t-good:has-text("ยังไม่บันทึก")'));assert(await s.isVisible('.t-quiz.done'),'ยังไม่มีแบบทดสอบเปิด');
  await shot(s,'r01_student_home');
  await s.click('.shav');await s.waitForSelector('.avgrid');
  assert.deepEqual(await s.$$eval('.avop',x=>x.slice(0,2).map(e=>e.dataset.k)),['p12','p13'],'อีโมจิลูกเสือ/เนตรนารีต้องมาก่อน');
  assert.equal(await s.getAttribute('.avop.on','data-k'),await s.evaluate(()=>SME.me.sex=='ญ'?'p13':'p12'),'รูปเริ่มต้นต้องเป็นอีโมจิตามเพศ');
  await s.click('.avop[data-k="p6"]');await shot(s,'r02_avatar_picker');await s.click('#avsv');await s.waitForSelector('.shero');
  assert.equal((await api('st/me',{h:SH(tok)})).j.av,'p6');assert(await s.isVisible('.bnav .avi'));
  const img=path.join(SHOTS,'_face.jpg');const b64=await s.evaluate(()=>{const c=document.createElement('canvas');c.width=1200;c.height=900;const x=c.getContext('2d');const g=x.createRadialGradient(600,420,40,600,450,520);g.addColorStop(0,'#ffd9b3');g.addColorStop(1,'#3a7bd5');x.fillStyle=g;x.fillRect(0,0,1200,900);for(let i=0;i<4000;i++){x.fillStyle=`hsl(${Math.random()*360},70%,60%)`;x.fillRect(Math.random()*1200,Math.random()*900,6,6)}return c.toDataURL('image/jpeg',.95).split(',')[1]});fs.writeFileSync(img,Buffer.from(b64,'base64'));
  await s.click('.shav');await s.waitForSelector('.avgrid');await s.setInputFiles('#avm input[type=file]',img);await s.waitForSelector('#avpv img.avi');await s.click('#avsv');await s.waitForSelector('.shero img.avi');
  const av=(await api('st/me',{h:SH(tok)})).j.av;assert(av.startsWith('data:image/jpeg;base64,/9j/')&&av.length<42000,'รูปถ่ายถูกย่อ ≤ 30 KB');await shot(s,'r03_student_home_photo');
  assert.equal((await api('st/avatar',{m:'POST',h:SH(tok),b:{av:'data:image/png;base64,AAAA'}})).s,400);assert.equal((await api('st/avatar',{m:'POST',h:SH(tok),b:{av:'data:image/jpeg;base64,/9j/'+'A'.repeat(50000)}})).s,400);
  log(`รูปโปรไฟล์: เลือกตัวการ์ตูน 12 แบบ หรือถ่าย/เลือกรูป → ครอปสี่เหลี่ยม ย่อเหลือ ${Math.round(av.length*3/4/1024)} KB · แสดงที่หัวโปรไฟล์ + เมนูล่าง · กันไฟล์ผิดชนิด/ใหญ่เกิน`);
  await s.click('.t-mis');await s.waitForSelector('.smc .bd.au:has-text("ประจำสัปดาห์")');await shot(s,'r04_student_missions');log('นักเรียน: ปุ่ม “วันนี้ทำอะไรดี?” พาไปหน้าภารกิจ · ภารกิจอัตโนมัติมีป้าย “ประจำสัปดาห์”');
  // ครูเห็นรูปในระเบียน และลบได้
  const mid=srv.db._db.prepare("SELECT id FROM members WHERE code='4001'").get().id;
  await t.evaluate(id=>{go('mb');setTimeout(()=>pf(id),300)},mid);await t.waitForSelector('#pfm #pfav img.avi');await t.click('#pfavx button');await t.waitForFunction(()=>!document.querySelector('#pfav img'));
  assert.equal((await api('st/me',{h:SH(tok)})).j.av,'');log('ครู: เห็นรูปโปรไฟล์ในระเบียนรายบุคคล และลบรูปที่ไม่เหมาะสมได้');
  // จอคอม
  const sd=await ctx(false,tok5);await sd.goto(U+'/');await sd.waitForSelector('.shero');await sd.waitForTimeout(300);await shot(sd,'r07_student_home_desktop');

  await br.close();await srv.close();fs.unlinkSync(img);
  if(errors.length){console.log('\n✗ JavaScript error ในหน้าเว็บ:\n'+errors.join('\n'));process.exit(1)}
  console.log(`\nผ่านทั้งหมด ${step} ข้อ`)}
run().catch(async e=>{console.error('\n✗ ไม่ผ่าน:',e.message,'\n',e.stack.split('\n').slice(1,4).join('\n'));if(errors.length)console.log(errors.join('\n'));try{await br.close();await srv.close()}catch(x){}process.exit(1)});
