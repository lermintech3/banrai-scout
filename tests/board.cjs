// ทดสอบ: นำเข้ารายชื่อ (ไม่มีรหัสนักเรียน) · จัดหมู่แบบลากวาง (เมาส์/มือถือ) · นักเรียนที่มีชื่ออยู่แล้วลงทะเบียนผูกกับรายชื่อเดิม
// รัน: node tests/board.cjs
const path=require('path'),fs=require('fs'),assert=require('assert');
const{chromium}=require('playwright');
const SHOTS=path.join(__dirname,'shots');fs.mkdirSync(SHOTS,{recursive:true});
let U,srv,br,errors=[],step=0;const log=t=>console.log(`  ✓ ${++step}. ${t}`);
const J={'content-type':'application/json'};
async function api(p,{m='GET',h=J,b}={}){const r=await fetch(U+'/api/'+p,{method:m,headers:h,body:b?JSON.stringify(b):undefined});let j=null;try{j=await r.json()}catch(e){}return{s:r.status,j}}
const db=()=>srv.db._db,mem=n=>db().prepare("SELECT * FROM members WHERE replace(name,' ','')=?").get(n.replace(/\s/g,''));
async function run(){
  const{start}=await import('./dev-server.mjs');srv=await start({port:8792});U=srv.url;
  br=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
  const ctx=async mobile=>{const c=await br.newContext(mobile?{viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:'th-TH'}:{viewport:{width:1366,height:900},locale:'th-TH'});
    await c.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()=='error'&&!/Failed to load resource/.test(m.text()))errors.push(m.text())});p.on('dialog',d=>d.accept(d.type()=='prompt'?'เนตรนารี หมู่ที่ 4':undefined));return p};
  const p=await ctx(false);await p.goto(U+'/');await p.click('.tbox summary');await p.click('text=เข้าสู่ระบบผู้ดูแล');await p.fill('#pw','admin');await p.click('button:has-text("เข้าสู่ระบบผู้ดูแล")');await p.waitForSelector('.hero2');
  // นำเข้า
  await p.evaluate(()=>go('imp'));await p.setInputFiles('#drp input[type=file]',path.join(__dirname,'fixtures-roster.xlsx'));await p.waitForSelector('.savebar button:has-text("นำเข้า 38")');
  assert.equal(await p.$$eval('.imtb .bd.ok',L=>L.length),38);await p.click('.savebar button');await p.waitForSelector('#mt');
  assert.equal(db().prepare('SELECT COUNT(*) n FROM members').get().n,38);const sc=db().prepare("SELECT id,patrols FROM units WHERE ty='s'").get();
  assert.deepEqual(JSON.parse(sc.patrols),['ลูกเสือ หมู่ที่ 1','ลูกเสือ หมู่ที่ 2','ลูกเสือ หมู่ที่ 3','เนตรนารี หมู่ที่ 1','เนตรนารี หมู่ที่ 2','เนตรนารี หมู่ที่ 3']);
  assert.equal(mem('ด.ญ.นิจวิภา สะพานทอง').patrol,'เนตรนารี หมู่ที่ 1');assert.equal(mem('ด.ญ.นิจวิภา สะพานทอง').sex,'ญ');assert.equal(mem('ด.ช.จรินธรณ์ เรือนแก้ว').unit,sc.id);
  log('นำเข้ารายชื่อสามัญ 38 คน (ไม่มีรหัสนักเรียน): เข้ากองสามัญตามชั้น · ลูกเสือ 3 หมู่ + เนตรนารี 3 หมู่ · ชื่อหมู่เข้ารายการของกอง');
  // นำเข้าซ้ำ → อัปเดต ไม่ซ้ำ
  await p.evaluate(()=>go('imp'));await p.setInputFiles('#drp input[type=file]',path.join(__dirname,'fixtures-roster.xlsx'));await p.waitForSelector('.savebar button');
  assert.equal(await p.$$eval('.imtb .bd.ok',L=>L.length),0);assert.equal(await p.$$eval('.imtb .bd.wn',L=>L.length),38);log('นำเข้าไฟล์เดิมซ้ำ → “อัปเดต” 38 รายการ ไม่เกิดรายชื่อซ้ำ (เทียบจากชื่อ-สกุล)');
  // กระดานลากวาง (คอม)
  await p.evaluate(()=>{MBV='';go('mb')});await p.click('button:has-text("จัดหมู่แบบลากวาง")');await p.waitForSelector('.pbcol[data-p="ลูกเสือ หมู่ที่ 1"] .pbk');
  assert.equal(await p.$$eval('.pbcol',L=>L.length),6);await p.screenshot({path:path.join(SHOTS,'b01_board_desktop.png'),fullPage:true});
  const src=await p.$('.pbk:has-text("จรินธรณ์")'),dst=await p.$('.pbcol[data-p="ลูกเสือ หมู่ที่ 3"]');const a=await src.boundingBox(),b=await dst.boundingBox();
  await p.mouse.move(a.x+40,a.y+a.height/2);await p.mouse.down();await p.mouse.move(a.x+80,a.y+30,{steps:5});await p.mouse.move(b.x+b.width/2,b.y+40,{steps:12});
  await p.waitForSelector('.pbcol.pbov[data-p="ลูกเสือ หมู่ที่ 3"]');await p.screenshot({path:path.join(SHOTS,'b02_board_dragging.png')});await p.mouse.up();
  await p.waitForSelector('.pbcol[data-p="ลูกเสือ หมู่ที่ 3"] .pbk:has-text("จรินธรณ์")');assert.equal(mem('ด.ช.จรินธรณ์ เรือนแก้ว').patrol,'ลูกเสือ หมู่ที่ 3');
  assert(!(await p.$('#pfm')),'ลากแล้วต้องไม่เปิดหน้าต่างของการ์ด');log('คอม: ลากการ์ดชื่อไปวางหมู่อื่น (ช่องปลายทางไฮไลต์) → บันทึกทันที');
  // แตะชื่อ → ตั้งนายหมู่ (นายหมู่เดิมกลายเป็นลูกหมู่)
  await p.click('.pbk:has-text("ภาณุพงษ์")');await p.click('#pfm .chip2:has-text("นายหมู่") >> nth=0');await p.waitForSelector('.pbk.rn:has-text("ภาณุพงษ์") .pbrb');
  await p.click('.pbk:has-text("รณทร")');await p.click('#pfm .chip2:has-text("นายหมู่") >> nth=0');await p.waitForSelector('.pbk.rn:has-text("รณทร")');
  assert.equal(mem('ด.ช.รณทร แหล่งหล้า').role,'นายหมู่');assert.equal(mem('ด.ช.ภาณุพงษ์ ซางสุภาพ').role,'ลูกหมู่');
  assert.equal(await p.textContent('.pbcol[data-p="ลูกเสือ หมู่ที่ 3"] .pbk >> nth=0').then(t=>t.includes('รณทร')),true,'นายหมู่ขึ้นก่อน');
  await p.click('.pbk:has-text("ภาณุกร")');await p.click('#pfm .chip2:has-text("เนตรนารี หมู่ที่ 2")');await p.waitForSelector('.pbcol[data-p="เนตรนารี หมู่ที่ 2"] .pbk:has-text("ภาณุกร")');
  log('แตะชื่อ: ตั้งนายหมู่/รองนายหมู่ (คนเดิมเป็นลูกหมู่อัตโนมัติ) หรือเลือกหมู่ที่จะย้ายไป');
  // ปุ่ม “ตั้งตำแหน่ง” บนการ์ด → รองนายหมู่ (ขึ้นลำดับที่ 2 ต่อจากนายหมู่) · ชั้นต่อท้ายชื่อ
  await p.click('.pbk:has-text("กชกร") .pbrole');await p.click('#pfm .chip2:has-text("รองนายหมู่")');await p.waitForSelector('.pbk.rr:has-text("กชกร")');
  const col3=()=>p.$$eval('.pbcol[data-p="ลูกเสือ หมู่ที่ 3"] .pbk',L=>L.map(x=>x.querySelector('.pbn b').textContent.trim()));
  let o3=await col3();assert(o3[0].includes('รณทร')&&o3[1].includes('กชกร')&&o3[1].endsWith('(ป.4)'),o3.join('|'));assert(await p.isVisible('.pbcol[data-p="ลูกเสือ หมู่ที่ 3"] .pbld:has-text("รองนายหมู่: กชกร")'));
  // ลากเลื่อนลำดับในหมู่: คนสุดท้ายขึ้นไปลำดับที่ 3
  const last=o3[o3.length-1].split(' (')[0],k=await p.$(`.pbcol[data-p="ลูกเสือ หมู่ที่ 3"] .pbk:has-text("${last.slice(5,12)}")`),t3=await p.$('.pbcol[data-p="ลูกเสือ หมู่ที่ 3"] .pbk >> nth=2');
  const ka=await k.boundingBox(),tb=await t3.boundingBox();await p.mouse.move(ka.x+40,ka.y+ka.height/2);await p.mouse.down();await p.mouse.move(ka.x+50,ka.y+ka.height/2-20,{steps:4});await p.mouse.move(tb.x+60,tb.y+8,{steps:10});
  await p.waitForSelector('.pbcol[data-p="ลูกเสือ หมู่ที่ 3"] .pbph');await p.screenshot({path:path.join(SHOTS,'b05_board_reorder.png')});await p.mouse.up();await p.waitForTimeout(400);
  o3=await col3();assert(o3[2].startsWith(last),'ลากขึ้นไปลำดับที่ 3: '+o3.join('|'));
  const ords=db().prepare("SELECT name,ord FROM members WHERE patrol='ลูกเสือ หมู่ที่ 3' ORDER BY ord").all().map(x=>x.name);assert.equal(ords[2].replace(/\s/g,''),last.replace(/\s/g,''));
  await p.evaluate(u=>go('rep',0,{t:'pat',u}),sc.id);await p.waitForSelector('#pp .pth');
  const rp=await p.$$eval('#pp .pgrp',G=>{const g=G.find(x=>x.textContent.includes('ลูกเสือ หมู่ที่ ๓'));return [...g.querySelectorAll('tbody tr')].map(r=>r.textContent).filter(t=>!t.includes('ชื่อ-สกุล'))});assert(rp[0].includes('รณทร')&&rp[1].includes('กชกร')&&rp[2].includes(last.split(' ')[0].slice(5)),'รายงานเรียงตามลำดับที่จัด');
  await p.evaluate(()=>go('mb',0,{board:1}));await p.waitForSelector('.pbk');
  log('ตั้งรองนายหมู่จากปุ่มบนการ์ด · ชั้นต่อท้ายชื่อ “(ป.4)” · ลากขึ้น-ลงเพื่อเรียงลำดับในหมู่ → รายงานเรียงตามนั้น');
  await p.click('.pbf .chip2:has-text("เนตรนารี")');assert.equal(await p.$$eval('.pbk:not(.hid)',L=>L.length),21);await p.click('.pbf .chip2:has-text("ทั้งหมด")');
  await p.click('button:has-text("เพิ่มหมู่")');await p.waitForSelector('.pbcol[data-p="เนตรนารี หมู่ที่ 4"]');log('กรองดูเฉพาะลูกเสือ/เนตรนารี · เพิ่มหมู่ใหม่ได้');
  // มือถือ: ลากที่ ⠿
  const t=await ctx(true);await t.goto(U+'/');await t.click('.tbox summary');await t.fill('#pw','123456');await t.click('text=เข้าใช้งาน (ครู)');await t.waitForSelector('.hero2');
  await t.evaluate(()=>{CU=D.un.find(u=>u.ty=='s').id;go('mb',0,{board:1})});await t.waitForSelector('.pbk');
  await t.evaluate(()=>{const h=[...document.querySelectorAll('.pbk')].find(k=>k.textContent.includes('อุรัสยา')).querySelector('.pbh'),c=document.querySelector('.pbcol[data-p="เนตรนารี หมู่ที่ 3"]');
    c.scrollIntoView({block:'center'});const a=h.getBoundingClientRect();h.scrollIntoView({block:'center'});const r=h.getBoundingClientRect(),ev=(t,x,y,el)=>(el||window).dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,pointerType:'touch',pointerId:7,clientX:x,clientY:y,button:0}));
    ev('pointerdown',r.x+5,r.y+5,h);ev('pointermove',r.x+20,r.y+20);window._ty=0});
  // เลื่อนไปที่หมู่ปลายทางแล้วปล่อย (จำลองนิ้วลากลงล่าง)
  await t.evaluate(async()=>{const c=document.querySelector('.pbcol[data-p="เนตรนารี หมู่ที่ 3"]');for(let i=0;i<80;i++){const r=c.getBoundingClientRect();if(r.top>60&&r.top<innerHeight-120)break;const y=r.top<60?20:innerHeight-20;window.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,cancelable:true,pointerType:'touch',pointerId:7,clientX:150,clientY:y}));await new Promise(z=>setTimeout(z,16))}
    const r=c.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+40;window.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,cancelable:true,pointerType:'touch',pointerId:7,clientX:x,clientY:y}));window.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerType:'touch',pointerId:7,clientX:x,clientY:y}))});
  await t.waitForSelector('.pbcol[data-p="เนตรนารี หมู่ที่ 3"] .pbk:has-text("อุรัสยา")');assert.equal(mem('ด.ญ.อุรัสยา อาสาเมือง').patrol,'เนตรนารี หมู่ที่ 3');
  await t.evaluate(()=>scrollTo(0,0));await t.screenshot({path:path.join(SHOTS,'b03_board_mobile.png')});log('มือถือ (ครู): ลากที่ปุ่ม ⠿ ข้ามหมู่ได้ หน้าเลื่อนตามนิ้วอัตโนมัติ');
  // นักเรียนที่มีชื่ออยู่แล้วลงทะเบียน → ผูกกับรายชื่อเดิม
  const reg=b=>api('st/register',{m:'POST',b:{pin:'4826',...b}});
  const r1=await reg({code:'9001',pre:'ด.ญ.',first:'นิจวิภา',last:'สะพานทอง',cls:'ป.6'});assert.equal(r1.s,200);assert(r1.j.claimed);assert.equal(r1.j.patrol,'เนตรนารี หมู่ที่ 1');
  const n=mem('ด.ญ.นิจวิภา สะพานทอง');assert.equal(n.code,'9001');assert.equal(db().prepare('SELECT COUNT(*) n FROM members').get().n,38,'ไม่เพิ่มคนใหม่');
  assert.equal((await reg({code:'9002',pre:'ด.ญ.',first:'นิจวิภา',last:'สะพานทอง',cls:'ป.6'})).s,409,'ลงทะเบียนชื่อเดิมซ้ำไม่ได้');
  assert.equal((await api('st/login',{m:'POST',b:{code:'9001',pin:'4826'}})).s,200);
  const s=await ctx(true);await s.goto(U+'/');await s.click('text=ลงทะเบียนครั้งแรก');await s.fill('#r1','9003');await s.click('.seg3 label:has-text("เด็กชาย")');await s.fill('#r3','จารุเดช');await s.fill('#r4','ปู่แก้วต๊ะ');await s.selectOption('#r5','ป.4');
  await s.fill('#p1','5927');await s.fill('#p2','5927');await s.click('text=ลงทะเบียนและเข้าห้อง');await s.waitForSelector('.shero:has-text("ลูกเสือ หมู่ที่ 1")');
  await s.waitForSelector('.toast:has-text("พบชื่อของเราในทะเบียนแล้ว")');await s.screenshot({path:path.join(SHOTS,'b04_claim_home.png')});
  log('นักเรียนที่มีชื่ออยู่แล้วแต่ยังไม่เคยลงทะเบียน: กรอกรหัส+ชื่อ → ผูกกับรายชื่อเดิม เข้าหมู่ที่ครูจัดไว้ทันที · คนที่ลงทะเบียนแล้วเข้าด้วยรหัส+PIN เหมือนเดิม');
  await br.close();await srv.close();
  if(errors.length){console.log('\n✗ JavaScript error:\n'+errors.join('\n'));process.exit(1)}
  console.log(`\nผ่านทั้งหมด ${step} ข้อ`)}
run().catch(async e=>{console.error('\n✗ ไม่ผ่าน:',e.message,'\n',e.stack.split('\n').slice(1,4).join('\n'));if(errors.length)console.log(errors.join('\n'));try{await br.close();await srv.close()}catch(x){}process.exit(1)});
