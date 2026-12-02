// ทดสอบ: สร้างตัวละครเอง (ผจญภัยลูกเสือ เฟส 1) — รหัส c…… เก็บในรูปโปรไฟล์ · แสดงในหัวโปรไฟล์/แถบล่าง/บอร์ดยศ
// รัน: node tests/char.cjs   (ต้องมี playwright เหมือน tests/e2e.cjs) · ภาพหน้าจออยู่ใน tests/shots/char-*.png
const path=require('path'),fs=require('fs'),assert=require('assert');
const{chromium}=require('playwright');
const SHOTS=path.join(__dirname,'shots');fs.mkdirSync(SHOTS,{recursive:true});
const T={'content-type':'application/json','x-mode':'teacher','x-app-password':'123456'},A={...T,'x-mode':'admin','x-app-password':'admin'};
let U,srv,br,errors=[],step=0;
const log=t=>console.log(`  ✓ ${++step}. ${t}`);
const shot=(p,n,full)=>p.screenshot({path:path.join(SHOTS,'char-'+n+'.png'),fullPage:!!full});
async function api(p,{m='GET',h=T,b}={}){const r=await fetch(U+'/api/'+p,{method:m,headers:h,body:b?JSON.stringify(b):undefined});let j=null;try{j=await r.json()}catch(e){}return{s:r.status,j}}

async function run(){
  const{start}=await import('./dev-server.mjs');srv=await start({port:8797});U=srv.url;
  await api('un',{m:'POST',h:A,b:[{id:'u5',name:'กองลูกเสือสามัญที่ 1 (ป.5)',ty:'s',cls:'ป.5',leader:'',ord:1}]});
  const reg=async(code,first,pre)=>(await api('st/register',{m:'POST',h:{'content-type':'application/json'},b:{code,pre,first,last:'ใจดี',cls:'ป.5',pin:'4826'}})).j.token;
  const tok=await reg('5001','ฝน','ด.ญ.');const SH=t=>({'content-type':'application/json','x-st-token':t});

  // ---------- API ----------
  for(const bad of ['c','c0000000','c300000','c030000','c004000','c000400','c000060','c000006','c00000x'])
    assert.equal((await api('st/avatar',{m:'POST',h:SH(tok),b:{av:bad}})).s,400,'รหัสตัวละครผิดรูปแบบ: '+bad);
  assert.equal((await api('st/avatar',{m:'POST',h:SH(tok),b:{av:'c123355'}})).j.av,'c123355');
  assert.equal((await api('st/me',{h:SH(tok)})).j.av,'c123355');
  await api('st/avatar',{m:'POST',h:SH(tok),b:{av:''}});
  log('API: รับรหัสตัวละคร c + 6 หลักที่อยู่ในช่วง · ปฏิเสธรหัสผิดรูปแบบ');

  // ---------- นักเรียน: สร้างตัวละคร ----------
  br=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
  const c=await br.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:'th-TH'});
  await c.route(/fonts\.(googleapis|gstatic)\.com|wikimedia\.org/,r=>r.abort());
  await c.addInitScript(t=>{if(!sessionStorage.getItem('_s')){localStorage.setItem('sttok',t);sessionStorage.setItem('_s','1')}},tok);
  const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()=='error'&&!/Failed to load resource/.test(m.text()))errors.push(m.text())});
  await p.goto(U);await p.waitForSelector('.shero');
  await p.click('.shav');await p.waitForSelector('.chgo');await shot(p,'picker');
  await p.click('.chgo');await p.waitForSelector('#chst svg');
  assert.match(await p.textContent('.chst-n'),/ฝน · เนตรนารี/,'นักเรียนหญิงเริ่มเป็นเนตรนารี');
  assert.equal(await p.locator('.chrow').count(),6);
  assert.equal(await p.evaluate(()=>chKey(CHN)),'c101011','ค่าเริ่มต้นเนตรนารี ผมยาว');
  await p.click('.chrow:nth-child(3) .chpl:nth-child(3)');   // มวยผม
  await p.click('.chrow:nth-child(2) .chsw:nth-child(3)');   // ผิวสีเข้ม
  await p.click('.chrow:nth-child(5) .chsw:nth-child(4)');   // ผ้าผูกคอเขียวมิ้นต์
  await p.click('.chrow:nth-child(6) .chsw:nth-child(3)');   // พื้นหลังเขียวอ่อน
  assert.equal(await p.evaluate(()=>chKey(CHN)),'c122032');
  assert.equal(await p.locator('.chpl.on').count(),2);assert.equal(await p.locator('.chsw.on').count(),4);
  await shot(p,'builder',1);
  await p.click('.chpl:has-text("ลูกเสือ") >> nth=0');assert.equal(await p.evaluate(()=>chKey(CHN)),'c022032','เปลี่ยนเป็นลูกเสือ ทรงมวยคงเดิม');
  await p.click('text=สุ่มแบบ');assert.ok(chOKn(await p.evaluate(()=>chKey(CHN))));
  await p.evaluate(()=>{CHN=chParse('c122032');chDraw()});
  await p.click('#avsv');await p.waitForSelector('.shero');
  assert.equal(srv.db._db.prepare("SELECT av FROM st_prof f JOIN members m ON m.id=f.mid WHERE m.code='5001'").get().av,'c122032');
  assert.equal(await p.locator('.shav .avi svg').count(),1);assert.equal(await p.locator('#bnav .avi.ic svg').count(),1);
  await shot(p,'me');
  log('นักเรียน: รูปโปรไฟล์ → “สร้างตัวละครของฉันเอง” → ปรับ 6 อย่าง (ชุด ผิว ทรงผม สีผม ผ้าผูกคอ พื้นหลัง) · สุ่มแบบ · บันทึกแล้วขึ้นที่หัวโปรไฟล์และแถบล่าง');

  // เปิดใหม่: ตัวละครเดิมโหลดกลับมา · ปุ่ม กลับ ไปหน้าเลือกรูป
  await p.click('.shav');await p.waitForSelector('.chgo');await p.click('.chgo');await p.waitForSelector('#chst svg');
  assert.equal(await p.evaluate(()=>chKey(CHN)),'c122032');
  await p.click('text=‹ กลับ');await p.waitForSelector('.avgrid');assert.equal(await p.locator('#avm').count(),1,'ไม่มีหน้าต่างซ้อน');
  await p.click('.avop[data-k="p3"]');await p.click('#avsv');await p.waitForSelector('.shero');
  assert.equal((await api('st/me',{h:SH(tok)})).j.av,'p3','กลับไปใช้ตัวการ์ตูนสำเร็จรูปได้');
  log('เปิดใหม่โหลดตัวละครเดิม · ปุ่มกลับไม่ซ้อนหน้าต่าง · เปลี่ยนกลับเป็นตัวการ์ตูนสำเร็จรูปได้');

  assert.deepEqual(errors,[],'ไม่มี error ในหน้าเว็บ');
}
const chOKn=v=>/^c[01][0-2][0-3][0-3][0-5][0-5]$/.test(v);
run().then(()=>console.log('ผ่านทั้งหมด'),e=>{console.error(e);process.exitCode=1}).finally(async()=>{if(br)await br.close();if(srv)await srv.close()});
