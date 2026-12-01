// ทดสอบ: ระดับยศแบบ SF ตามดาวสะสม — ไอคอนหลังชื่อ · การ์ดความคืบหน้า · ฉลองเลื่อนยศ · บอร์ดระดับยศ (นักเรียน/ครู) · ความเร็วการเลื่อนยศ
// รัน: node tests/rank.cjs
const path=require('path'),fs=require('fs'),assert=require('assert');
const{chromium}=require('playwright');
const SHOTS=path.join(__dirname,'shots');fs.mkdirSync(SHOTS,{recursive:true});
let U,srv,br,errors=[],step=0;const log=t=>console.log(`  ✓ ${++step}. ${t}`);
const A={'content-type':'application/json','x-mode':'admin','x-app-password':'admin'};
async function api(p,{m='GET',h=A,b}={}){const r=await fetch(U+'/api/'+p,{method:m,headers:h,body:b?JSON.stringify(b):undefined});let j=null;try{j=await r.json()}catch(e){}return{s:r.status,j}}
const db=()=>srv.db._db;let sid=0;
const star=(mid,n)=>db().prepare('INSERT INTO stars(id,mid,src,ref,n,d,note,who) VALUES(?,?,?,?,?,?,?,?)').run('t'+(++sid),mid,'t','',n,'2026-12-01','ทดสอบ','ครู');
async function run(){
  const{start}=await import('./dev-server.mjs');srv=await start({port:8804});U=srv.url;
  const reg=async(code,pre,first,cls)=>(await api('st/register',{m:'POST',h:{'content-type':'application/json'},b:{code,pre,first,last:'ใจดี',cls,pin:'4826'}})).j.token;
  const tA=await reg('7001','ด.ช.','ภูผา','ป.5');await reg('7002','ด.ญ.','ฟ้าใส','ป.5');await reg('7003','ด.ช.','ก้องภพ','ป.6');await reg('7004','ด.ญ.','ใบเตย','ป.4');
  const mid=c=>db().prepare('SELECT id FROM members WHERE code=?').get(c).id;
  star(mid('7001'),40);star(mid('7002'),175);star(mid('7003'),12);
  br=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
  const ctx=async(mobile,token)=>{const c=await br.newContext(mobile?{viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:'th-TH'}:{viewport:{width:1280,height:900},locale:'th-TH'});
    await c.route(/fonts\.(googleapis|gstatic)\.com|upload\.wikimedia\.org/,r=>r.abort());await c.addInitScript(()=>{window.__rkTest=1});if(token)await c.addInitScript(t=>{if(!sessionStorage.getItem('_s')){localStorage.setItem('sttok',t);sessionStorage.setItem('_s','1')}},token);
    const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()=='error'&&!/Failed to load resource/.test(m.text()))errors.push(m.text())});return p};
  // ---------- เกณฑ์ยศ ----------
  const s=await ctx(true,tA);await s.goto(U+'/');await s.waitForSelector('.shero');
  const T=await s.evaluate(()=>[[0,1],[2,1],[3,1],[169,1],[170,1],[199,1],[200,1],[260,1],[5,2],[6,2],[340,2]].map(([t,m])=>{const r=rkOf(t,m);return [r.i,r.p,r.need]}));
  assert.deepEqual(T,[[0,0,3],[0,0,1],[1,0,3],[16,0,1],[17,0,30],[17,0,1],[17,1,30],[17,3,0+30-(260-170)%30]].concat([[0,0,1],[1,0,6],[17,0,60]]));
  log('เกณฑ์ยศ: 18 ยศ (ทหารฝึกหัด → จอมพล ที่ 170 ดาว) · หลังจอมพลได้ดาวเกียรติยศทุก 30 ดาว · ความเร็ว ×2 เกณฑ์เพิ่มเป็นสองเท่า');
  // ---------- นักเรียน: ฉลองครั้งแรก + ไอคอนหลังชื่อ + การ์ดความคืบหน้า ----------
  await s.waitForSelector('.rkup');assert((await s.textContent('.rkup h2')).includes('ระบบยศมาแล้ว'));await s.screenshot({path:path.join(SHOTS,'k01_rank_intro.png')});await s.click('.rkup .rkok');
  assert.equal(await s.getAttribute('.shero h2 .rki','aria-label'),'ยศ ร้อยตรี');assert(!(await s.textContent('.shero')).includes('ร้อยตรี'),'ไม่แสดงชื่อยศเป็นตัวหนังสือ');
  assert((await s.textContent('.rkc')).includes('อีก 5 ดาวเลื่อนยศ'));await s.screenshot({path:path.join(SHOTS,'k02_rank_home.png')});
  await s.reload();await s.waitForSelector('.shero');await s.waitForTimeout(300);assert.equal(await s.locator('.rkup').count(),0,'เปิดซ้ำไม่ฉลองซ้ำ');
  star(mid('7001'),6);await s.reload();await s.waitForSelector('.rkup');assert((await s.textContent('.rkup h2')).includes('เลื่อนยศแล้ว'));
  assert.equal(await s.getAttribute('.rkup .rki','aria-label'),'ยศ ร้อยโท');await s.screenshot({path:path.join(SHOTS,'k03_rank_up.png')});await s.click('.rkup .rkok');
  log('นักเรียน: ไอคอนยศหลังชื่อ (ไม่มีชื่อยศ) · การ์ด "อีก N ดาวเลื่อนยศ" · เปิดครั้งแรกแนะนำยศ · ดาวถึงเกณฑ์ → ฉลองเลื่อนยศครั้งเดียว');
  // ---------- บอร์ดระดับยศ (นักเรียน) ----------
  await s.click('.rkc');await s.waitForSelector('.rkbd');const rows=await s.$$eval('.rkrow',x=>x.map(r=>[r.querySelector('.rki').getAttribute('aria-label'),[...r.querySelectorAll('.rkp1 b')].map(b=>b.textContent)]));
  assert.equal(rows[0][0],'ยศ จอมพล');assert.deepEqual(rows[0][1],['ฟ้าใส']);assert.equal(rows[1][0],'ยศ ร้อยโท');assert(rows.some(r=>r[0]=='ยศ ทหารฝึกหัด'&&r[1].includes('ใบเตย')));
  assert.equal(await s.locator('.rkp1.me').count(),1);assert.equal(await s.locator('.rkp1 small .ic').count(),0,'นักเรียนไม่เห็นจำนวนดาวของเพื่อน');
  await s.click('.rklg summary');assert.equal(await s.locator('.rklgg > span').count(),18);await s.screenshot({path:path.join(SHOTS,'k04_rank_board.png'),fullPage:true});
  await s.click('.sbseg button:has-text("ดาวรายหมู่")');await s.waitForSelector('.pb');
  log(`บอร์ดระดับยศ: จัดกลุ่มตามยศจากสูงไปต่ำ (${rows.length} ระดับ) · ไฮไลต์ตัวเอง · ไม่โชว์ดาวของเพื่อน · ตารางยศ 18 ระดับ · สลับไปดาวรายหมู่ได้`);
  // ---------- ครู ----------
  const t=await ctx(false);await t.goto(U+'/');await t.click('.tbox summary');await t.click('text=เข้าสู่ระบบผู้ดูแล');await t.fill('#pw','admin');await t.click('button:has-text("เข้าสู่ระบบผู้ดูแล")');await t.waitForSelector('.hero2');
  await t.evaluate(()=>{MBV='';CU=D.un.find(u=>u.ty=='s').id;go('mb')});await t.waitForSelector('a.nmk');assert.equal(await t.getAttribute('tr:has-text("ฟ้าใส") .rki','aria-label'),'ยศ จอมพล');
  await t.evaluate(()=>go('tw',0,'bd'));await t.waitForSelector('.rkbd');assert((await t.textContent('.rkp1:has-text("ฟ้าใส")')).includes('175'));
  await t.screenshot({path:path.join(SHOTS,'k05_teacher_rank_board.png'),fullPage:true});
  await t.evaluate(()=>go('set'));await t.waitForSelector('#s9');await t.selectOption('#s9','2');await t.click('button:has-text("บันทึกการตั้งค่า")');await t.waitForTimeout(400);
  assert.equal((await api('all')).j.cfg.rankSpeed,2);await t.evaluate(()=>{MBV='';CU=D.un.find(u=>u.ty=='s').id;go('mb')});await t.waitForSelector('a.nmk');assert.equal(await t.getAttribute('tr:has-text("ฟ้าใส") .rki','aria-label'),'ยศ พันโท');
  await s.evaluate(()=>sgo('me'));await s.waitForSelector('.shero');assert.equal(await s.getAttribute('.shero h2 .rki','aria-label'),'ยศ จ่าสิบตรี');
  log('ครู: ไอคอนยศในทะเบียนลูกเสือ · แท็บ "บอร์ดยศ / ดาว" เห็นดาวรายคน · ตั้งค่าความเร็ว "ท้าทาย" → ยศคำนวณใหม่ทั้งฝั่งครูและนักเรียน (ยศไม่ถูกบันทึกถาวร จึงปรับย้อนได้)');
  // รายงานทางการไม่มีไอคอนยศ
  await t.evaluate(()=>go('rep'));await t.waitForSelector('#pp .sheet');assert.equal(await t.locator('#pp .rki').count(),0);
  log('รายงานทางการไม่มีไอคอนยศ');
  await br.close();await srv.close();if(errors.length)throw new Error(errors.join('\n'));console.log(`\nผ่านทั้งหมด ${step} ข้อ`)}
run().catch(async e=>{console.error('\n✗ ไม่ผ่าน:',e.message);try{await br.close();await srv.close()}catch(x){}process.exit(1)});
