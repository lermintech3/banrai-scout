// ทดสอบ: นักเรียนลงทะเบียนเองแล้วไม่เกิดรายชื่อซ้ำ (ชื่อตรง/สะกดต่างเล็กน้อย) · ครูรวมรายชื่อซ้ำเป็นคนเดียว
// รัน: node tests/dup.cjs
const path=require('path'),fs=require('fs'),assert=require('assert');const{chromium}=require('playwright');
const SHOTS=path.join(__dirname,'shots');let U,srv,br,errors=[],step=0;const log=t=>console.log(`  ✓ ${++step}. ${t}`);
const T={'content-type':'application/json','x-mode':'teacher','x-app-password':'123456'},J={'content-type':'application/json'};
async function api(p,{m='GET',h=T,b}={}){const r=await fetch(U+'/api/'+p,{method:m,headers:h,body:b?JSON.stringify(b):undefined});let j=null;try{j=await r.json()}catch(e){}return{s:r.status,j}}
const db=()=>srv.db._db,n=()=>db().prepare('SELECT COUNT(*) n FROM members').get().n,mem=id=>db().prepare('SELECT * FROM members WHERE id=?').get(id);
(async()=>{const{start}=await import('./dev-server.mjs');srv=await start({port:8799});U=srv.url;
  // รายชื่อที่ครูจัดหมู่ไว้ (บางชื่อพิมพ์มาจาก Word: ํา แยก 2 ตัว, เว้นวรรคหลังคำนำหน้า)
  await api('mb',{m:'POST',b:[{id:'r1',code:'',name:'ด.ช.จรินธรณ์ เรือนแก้ว',cls:'ป.6',sex:'ช',unit:'',patrol:'ลูกเสือ หมู่ที่ 1',role:'นายหมู่'},
    {id:'r2',code:'',name:'ด.ญ. กัญญาพัชร์  แสนคํา',cls:'ป.4',sex:'ญ',unit:'',patrol:'เนตรนารี หมู่ที่ 2',role:'ลูกหมู่'},
    {id:'r3',code:'',name:'ด.ญ.วิลาวัลย์ กันตี',cls:'ป.5',sex:'ญ',unit:'',patrol:'เนตรนารี หมู่ที่ 2',role:'รองนายหมู่'},
    {id:'r4',code:'',name:'ด.ช.ธนดล นาคเจริญ',cls:'ป.5',sex:'ช',unit:'',patrol:'ลูกเสือ หมู่ที่ 2',role:'ลูกหมู่'}]});
  const reg=b=>api('st/register',{m:'POST',h:J,b:{pin:'4826',cls:'ป.6',...b}});const N0=n();
  let r=await reg({code:'8001',pre:'ด.ญ.',first:'กัญญาพัชร์',last:'แสนคำ',cls:'ป.4'});assert.equal(r.s,200);assert(r.j.claimed);assert.equal(n(),N0);assert.equal(mem('r2').code,'8001');
  r=await reg({code:'8002',pre:'ด.ญ.',first:'จรินธรณ์',last:'เรือนแก้ว'});assert(r.j.claimed,'เลือกคำนำหน้าผิดก็ยังเจอ');assert.equal(mem('r1').code,'8002');assert.equal(n(),N0);
  log('ชื่อตรงกัน (ไม่สนคำนำหน้า เว้นวรรค และ ํา/ำ จากไฟล์ Word) → ใช้รายชื่อเดิมทันที ไม่เพิ่มคน');
  r=await reg({code:'8003',pre:'ด.ญ.',first:'วิลาวรรณ',last:'กันตี',cls:'ป.5'});assert.equal(r.s,300);assert.equal(r.j.maybe[0].id,'r3');assert.equal(n(),N0);
  r=await reg({code:'8003',pre:'ด.ญ.',first:'วิลาวรรณ',last:'กันตี',cls:'ป.5',claim:'r3'});assert(r.j.claimed);assert.equal(r.j.patrol,'เนตรนารี หมู่ที่ 2');assert.equal(mem('r3').name,'ด.ญ.วิลาวัลย์ กันตี','ใช้ชื่อที่ครูบันทึก');assert.equal(mem('r3').role,'รองนายหมู่');
  assert.equal((await reg({code:'8009',pre:'ด.ช.',first:'สมศักดิ์',last:'ทดสอบ',cls:'ป.5',claim:'r4'})).s,400,'เลือกรายชื่อที่ไม่ใกล้เคียงไม่ได้');
  log('ชื่อสะกดต่างเล็กน้อย → ถาม “ใช่เราไหม?” · กดยืนยันแล้วเข้าหมู่/ตำแหน่งเดิม · เลือกชื่อคนอื่นที่ไม่ใกล้เคียงไม่ได้');
  br=await chromium.launch({executablePath:process.env.CHROME_PATH});
  const s=await (await br.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true})).newPage();s.on('pageerror',e=>errors.push(e.message));
  await s.goto(U+'/');await s.click('text=ลงทะเบียนครั้งแรก');await s.fill('#r1','8004');await s.click('.seg3 label:has-text("เด็กชาย")');await s.fill('#r3','ธนดน');await s.fill('#r4','นาคเจริญ');await s.selectOption('#r5','ป.5');
  await s.fill('#p1','5927');await s.fill('#p2','5927');await s.click('text=ลงทะเบียนและเข้าห้อง');await s.waitForSelector('text=ใช่เราไหม?');await s.screenshot({path:path.join(SHOTS,'d01_maybe.png')});
  await s.click('.mby .stbtn:has-text("ธนดล")');await s.waitForSelector('.shero:has-text("ลูกเสือ หมู่ที่ 2")');assert.equal(mem('r4').code,'8004');assert.equal(n(),N0);
  log('หน้าจอนักเรียน: “ใช่เราไหม?” กดชื่อตัวเอง → เข้าห้องลูกเสือในหมู่ที่ครูจัดไว้');
  // เกิดรายชื่อซ้ำ (นักเรียนกด “ไม่ใช่ชื่อเรา”) → ครูรวม
  await api('mb',{m:'POST',b:[{id:'r5',code:'',name:'ด.ญ.ญานิศา อินทะแสน',cls:'ป.5',sex:'ญ',unit:'',patrol:'เนตรนารี หมู่ที่ 1',role:'นายหมู่',ord:1}]});
  const dk=(await reg({code:'8005',pre:'ด.ญ.',first:'ญานิสา',last:'อินทะแสน',cls:'ป.5',nomatch:1})).j.token;assert.equal(n(),N0+2);
  const did=db().prepare("SELECT id FROM members WHERE code='8005'").get().id;
  const tt=(await api('tw/mission',{m:'POST',b:{title:'ภารกิจทดสอบ',body:'',units:[],stars:2,photo:0}})).j.id;await api('st/sub',{m:'POST',h:{...J,'x-st-token':dk},b:{mission:tt,txt:'ทำแล้ว'}});
  await api('tw/review',{m:'POST',b:{kind:'sub',id:tt+'|'+did,ok:1}});assert.equal(db().prepare('SELECT SUM(n) t FROM stars WHERE mid=?').get(did).t,2);
  const p=await (await br.newContext({viewport:{width:1280,height:900}})).newPage();p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
  await p.goto(U+'/');await p.click('.tbox summary');await p.fill('#pw','123456');await p.click('text=เข้าใช้งาน (ครู)');await p.waitForSelector('.hero2');
  await p.evaluate(()=>go('tw',0,'nw'));await p.waitForSelector('.dupb');await p.click('.dupb');await p.waitForSelector('.dpp');await p.screenshot({path:path.join(SHOTS,'d02_merge.png')});
  assert((await p.textContent('.dps.dkeep')).includes('ญานิศา'),'คนที่มีหมู่เป็นหลัก');await p.click('.dpp button:has-text("รวมเป็นคนเดียว")');await p.waitForFunction(()=>!document.querySelector('#pfm .dpp'));
  assert.equal(n(),N0+1);const m5=mem('r5');assert.equal(m5.code,'8005');assert.equal(m5.patrol,'เนตรนารี หมู่ที่ 1');assert.equal(m5.role,'นายหมู่');assert.equal(m5.name,'ด.ญ.ญานิศา อินทะแสน');assert(m5.unit,'ได้กองจากอีกรายการ');
  assert.equal(db().prepare('SELECT SUM(n) t FROM stars WHERE mid=?').get('r5').t,2,'ดาวย้ายมาด้วย');assert.equal(db().prepare('SELECT COUNT(*) n FROM subs WHERE mid=?').get('r5').n,1,'งานที่ส่งย้ายมา');
  assert.equal((await api('st/me',{h:{'x-st-token':dk}})).j.me.patrol,'เนตรนารี หมู่ที่ 1','token เดิมใช้ต่อได้');assert.equal((await api('st/login',{m:'POST',h:J,b:{code:'8005',pin:'4826'}})).s,200);
  log('ครู: งานนักเรียน → ลงทะเบียนใหม่ แจ้ง “อาจซ้ำกับ…” → รวมเป็นคนเดียว: เก็บหมู่/ตำแหน่งเดิม ย้ายรหัส PIN ดาว งานที่ส่งมา · นักเรียนเข้าใช้ต่อได้ทันที');
  await p.evaluate(()=>go('mb'));await p.waitForSelector('#mt');assert(!(await p.$('.dupbar')),'ไม่มีรายชื่อซ้ำแล้ว');
  await br.close();await srv.close();if(errors.length)throw new Error(errors.join('\n'));console.log(`\nผ่านทั้งหมด ${step} ข้อ`)})().catch(async e=>{console.error('\n✗ ไม่ผ่าน:',e.message,'\n',(e.stack||'').split('\n').slice(1,3).join('\n'));try{await br.close();await srv.close()}catch(x){}process.exit(1)});
