// ทดสอบปุ่ม "ติดตั้งลงหน้าจอ" (public/js/inst.js) กับมือถือ Android / iPhone / LINE / คอมพิวเตอร์ และกรณีติดตั้งแล้ว
// รัน: node tests/install.cjs   (ต้องมี playwright เหมือน tests/e2e.cjs)
const path=require('path'),fs=require('fs'),assert=require('assert');
const{chromium}=require('playwright');
const SHOTS=path.join(__dirname,'shots');fs.mkdirSync(SHOTS,{recursive:true});
const UA={
  android:'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
  ios:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
  line:'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36 Line/14.19.1',
  desk:'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'};
let U,srv,br,errors=[],step=0;
const log=t=>console.log(`  ✓ ${++step}. ${t}`);
const shot=(p,n)=>p.screenshot({path:path.join(SHOTS,n+'.png')});
// จำลองเหตุการณ์ beforeinstallprompt ของ Chrome (headless ไม่ยิงเอง)
const fireBIP=(p,outcome='accepted')=>p.evaluate(o=>{const e=new Event('beforeinstallprompt',{cancelable:true});window.__prompted=0;
  e.prompt=async()=>{window.__prompted++};e.userChoice=Promise.resolve({outcome:o});dispatchEvent(e)},outcome);
async function ctx(kind,{token,standalone,mobile=kind!='desk'}={}){
  const c=await br.newContext({...(mobile?{viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true}:{viewport:{width:1280,height:860}}),userAgent:UA[kind],locale:'th-TH'});
  await c.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
  await c.addInitScript(({token,standalone,kind})=>{if(kind=='ios'&&!standalone)delete window.PushManager;   // Safari บนเว็บ (ยังไม่เพิ่มหน้าจอโฮม) ไม่มี Web Push
    if(token&&!localStorage.getItem('__set')){localStorage.setItem('sttok',token);localStorage.setItem('__set','1')}
    if(standalone){Object.defineProperty(navigator,'standalone',{get:()=>true})}},{token,standalone,kind});
  const p=await c.newPage();p.on('pageerror',e=>errors.push(`[${kind}] `+e.message));p.on('console',m=>{if(m.type()=='error'&&!/Failed to load resource/.test(m.text()))errors.push(`[${kind}] `+m.text())});return p}
const vis=(p,s)=>p.isVisible(s);

async function run(){
  const{start}=await import('./dev-server.mjs');srv=await start({port:8789});U=srv.url;
  const A={'content-type':'application/json','x-mode':'admin','x-app-password':'admin'};
  await fetch(U+'/api/un',{method:'POST',headers:A,body:JSON.stringify([{id:'u4',name:'กองลูกเสือสามัญที่ 1 (ป.4)',ty:'s',cls:'ป.4',leader:'',ord:1}])});
  const reg=async code=>(await (await fetch(U+'/api/st/register',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({code,pre:'ด.ช.',first:'ภูมิ'+code,last:'ใจดี',cls:'ป.4',pin:'4826'})})).json()).token;
  br=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});

  // 1) Android: หน้าเข้าระบบ ยังไม่มีสัญญาณจากเบราว์เซอร์ → ปุ่มติดตั้งเปิดขั้นตอน ⋮
  let p=await ctx('android');await p.goto(U+'/');await p.waitForSelector('.stbtn');await p.waitForSelector('.lg2 .instc');
  await p.click('.instc .btn');assert(await vis(p,'.isteps:has-text("ติดตั้งแอป")'));await shot(p,'i01_android_login_steps');
  // เบราว์เซอร์พร้อมติดตั้ง → กดปุ่มเดียวขึ้นหน้าต่างติดตั้ง · ติดตั้งสำเร็จแล้วปุ่มหายและไม่กลับมาอีก
  await fireBIP(p);await p.waitForSelector('.instc .btn:has-text("ติดตั้ง")');assert(!(await p.$('.isteps')),'มีหน้าต่างติดตั้งแล้ว ไม่ต้องมีขั้นตอน');await shot(p,'i02_android_login_prompt');
  await p.click('.instc .btn');await p.waitForFunction(()=>!document.querySelector('.instc'));assert.equal(await p.evaluate(()=>window.__prompted),1);
  await p.reload();await p.waitForSelector('.stbtn');await p.waitForTimeout(300);assert(!(await p.$('.instc')),'ติดตั้งแล้วต้องไม่แสดงปุ่มอีก');
  log('Android: กดปุ่ม “ติดตั้ง” ขึ้นหน้าต่างติดตั้งของเครื่อง · ติดตั้งแล้วปุ่มหายถาวร');
  // ถอนการติดตั้งแล้วเบราว์เซอร์ยิงสัญญาณใหม่ → ปุ่มกลับมา · กดยกเลิกในหน้าต่างติดตั้ง ปุ่มยังอยู่
  await fireBIP(p,'dismissed');await p.waitForSelector('.instc');await p.click('.instc .btn');await p.waitForTimeout(200);assert(await p.$('.instc'),'กดยกเลิกแล้วปุ่มยังต้องอยู่');
  log('ถอนการติดตั้งแล้ว ปุ่มกลับมาเอง · กดยกเลิกในหน้าต่างติดตั้ง ปุ่มยังอยู่');
  // ไว้ทีหลัง → ซ่อน 7 วัน
  await p.click('.instc .ix');await p.waitForFunction(()=>!document.querySelector('.instc'));assert(+(await p.evaluate(()=>localStorage.getItem('instlater')))>Date.now()+6*864e5);
  log('ปุ่ม × “ไว้ทีหลัง” ซ่อน 7 วัน');await p.context().close();

  // 2) iPhone (Safari): หน้าแรกนักเรียน → การ์ดติดตั้งพร้อมขั้นตอนแชร์ และไม่ซ้ำกับการ์ดแจ้งเตือน
  p=await ctx('ios',{token:await reg('3101')});await p.goto(U+'/');await p.waitForSelector('.shero');await p.waitForSelector('.instc');await p.waitForTimeout(300);
  await p.click('.instc .btn');assert(await vis(p,'.isteps:has-text("เพิ่มไปยังหน้าจอโฮม")'));assert(await vis(p,'.isteps:has-text("เปิดแจ้งเตือน")'));
  assert(!(await p.$('#spush .spush')),'ไม่ต้องแสดงขั้นตอนเพิ่มหน้าจอโฮมซ้ำในการ์ดแจ้งเตือน');
  await p.evaluate(()=>scrollTo(0,document.querySelector('.instc').getBoundingClientRect().top+scrollY-80));await shot(p,'i03_ios_home_steps');
  await p.click('.idone a');await p.waitForFunction(()=>!document.querySelector('.instc'));await p.waitForSelector('#spush .spush:has-text("หน้าจอโฮม")');
  log('iPhone: ขั้นตอน แชร์ → เพิ่มไปยังหน้าจอโฮม · กด “ติดตั้งแล้ว” ปุ่มหาย (การ์ดแจ้งเตือนกลับมาบอกให้เปิดจากไอคอน)');await p.context().close();
  // เปิดจากไอคอนบนหน้าจอ (standalone) → ไม่แสดงปุ่ม
  p=await ctx('ios',{token:await reg('3102'),standalone:true});await p.goto(U+'/');await p.waitForSelector('.shero');await p.waitForTimeout(400);
  assert(!(await p.$('.instc')),'เปิดจากไอคอนแล้วต้องไม่มีปุ่มติดตั้ง');log('เปิดจากไอคอนบนหน้าจอแล้ว ไม่แสดงปุ่มติดตั้ง');await p.context().close();

  // 3) เปิดผ่าน LINE → บอกให้เปิดในเบราว์เซอร์
  p=await ctx('line');await p.goto(U+'/');await p.waitForSelector('.lg2 .instc');await p.click('.instc .btn');assert(await vis(p,'.isteps:has-text("เปิดในเบราว์เซอร์")'));
  log('เปิดผ่าน LINE: บอกให้เปิดในเบราว์เซอร์ก่อน');await p.context().close();

  // 4) คอมพิวเตอร์ (ครู): ไม่มีสัญญาณติดตั้ง → ไม่แสดง · มีสัญญาณ → แสดงปุ่มในหน้าภาพรวม
  p=await ctx('desk');await p.goto(U+'/');await p.waitForSelector('.tbox summary');await p.click('.tbox summary');await p.fill('#pw','123456');await p.click('text=เข้าใช้งาน (ครู)');
  await p.waitForSelector('.hero2');await p.waitForTimeout(300);assert(!(await p.$('.instc')),'คอมที่ติดตั้งไม่ได้ ไม่ต้องแสดง');
  await fireBIP(p);await p.waitForSelector('.instc');await shot(p,'i04_teacher_desktop');
  await p.click('.instc .btn');await p.waitForFunction(()=>!document.querySelector('.instc'));
  log('ครู (คอม): แสดงปุ่มเฉพาะเมื่อเบราว์เซอร์ติดตั้งได้ · ติดตั้งแล้วปุ่มหาย');await p.context().close();

  await br.close();await srv.close();
  if(errors.length){console.log('\n✗ JavaScript error ในหน้าเว็บ:\n'+errors.join('\n'));process.exit(1)}
  console.log(`\nผ่านทั้งหมด ${step} ข้อ`)}
run().catch(async e=>{console.error('\n✗ ไม่ผ่าน:',e.message,'\n',e.stack.split('\n').slice(1,4).join('\n'));if(errors.length)console.log(errors.join('\n'));try{await br.close();await srv.close()}catch(x){}process.exit(1)});
