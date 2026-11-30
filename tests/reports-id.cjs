// ทดสอบ: ตัวเลือก “แสดงเลขประจำตัว” ในรายงาน (รายชื่อแยกตามหมู่ · ทะเบียนกอง · ระเบียนรายบุคคล)  รัน: node tests/reports-id.cjs
const path=require('path'),assert=require('assert');const{chromium}=require('playwright');
(async()=>{const{start}=await import('./dev-server.mjs');const srv=await start({port:8794});const U=srv.url,T={'content-type':'application/json','x-mode':'teacher','x-app-password':'123456'};
 await fetch(U+'/api/mb',{method:'POST',headers:T,body:JSON.stringify([{id:'a1',code:'5501',name:'ด.ช.ทดสอบ หนึ่ง',cls:'ป.5',sex:'ช',unit:'',patrol:'ลูกเสือ หมู่ที่ 1',role:'นายหมู่'},{id:'a2',code:'5502',name:'ด.ญ.ทดสอบ สอง',cls:'ป.5',sex:'ญ',unit:'',patrol:'เนตรนารี หมู่ที่ 1',role:'ลูกหมู่'}])});
 const br=await chromium.launch({executablePath:process.env.CHROME_PATH});const p=await br.newPage({viewport:{width:1280,height:900}});const err=[];p.on('pageerror',e=>err.push(e.message));
 await p.goto(U+'/');await p.click('.tbox summary');await p.fill('#pw','123456');await p.click('text=เข้าใช้งาน (ครู)');await p.waitForSelector('.hero2');
 for(const t of['pat','roll','card']){await p.evaluate(t=>go('rep',0,{t,u:D.un.find(u=>u.ty=='s').id}),t);await p.waitForSelector('#pp table');if(t=='card')await p.selectOption('#rM','a1');
   assert(await p.isVisible('#rid'),t+' มีตัวเลือก');let tx=await p.textContent('#pp');assert(tx.includes('เลขประจำตัว')&&tx.includes('๕๕๐๑'),t+' แสดงเลข');
   await p.uncheck('#rid');tx=await p.textContent('#pp');assert(!tx.includes('เลขประจำตัว')&&!tx.includes('๕๕๐๑'),t+' ซ่อนเลข');assert(tx.includes('ทดสอบ'),t+' ยังมีชื่อ');
   if(t=='card')await p.screenshot({path:path.join(__dirname,'shots','r_card_noid.png')});await p.check('#rid')}
 await p.evaluate(()=>go('rep',0,{t:'att'}));await p.waitForSelector('#pp table');assert(!(await p.isVisible('#rid')),'รายงานที่ไม่มีเลขประจำตัวไม่แสดงตัวเลือก');
 await p.evaluate(()=>go('rep',0,{t:'pat',u:D.un.find(u=>u.ty=='s').id}));await p.uncheck('#rid');await p.reload();await p.waitForSelector('.hero2');await p.evaluate(()=>go('rep',0,{t:'pat',u:D.un.find(u=>u.ty=='s').id}));await p.waitForSelector('#pp table');
 assert(!(await p.isChecked('#rid')),'จำค่าที่ติ๊กออก');assert(!(await p.textContent('#pp')).includes('เลขประจำตัว'));
 await br.close();await srv.close();if(err.length)throw new Error(err.join('\n'));console.log('OK: pat/roll/card ซ่อนเลขประจำตัวได้ · จำค่า · รายงานอื่นไม่มีตัวเลือก')})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});
