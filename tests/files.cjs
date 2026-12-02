// ทดสอบ: ไฟล์แนบงาน (PDF/Word/เสียง/รูป) ในภารกิจและบันทึกความดี · จำกัดจำนวน/ขนาด/ชนิด · สิทธิ์เปิดไฟล์ · ลบงานแล้วไฟล์ถูกลบ · ผู้ดูแลตั้งค่า
// รัน: node tests/files.cjs   ภาพหน้าจอ: tests/shots/files-*.png
const path=require('path'),fs=require('fs'),os=require('os'),assert=require('assert');const{chromium}=require('playwright');
const SHOTS=path.join(__dirname,'shots');fs.mkdirSync(SHOTS,{recursive:true});
const T={'content-type':'application/json','x-mode':'teacher','x-app-password':'123456'},A={...T,'x-mode':'admin','x-app-password':'admin'};
let U,srv,br,errors=[],step=0;const log=t=>console.log(`  ✓ ${++step}. ${t}`);
async function api(p,{m='GET',h=T,b}={}){const r=await fetch(U+'/api/'+p,{method:m,headers:h,body:b?JSON.stringify(b):undefined});let j=null;try{j=await r.clone().json()}catch(e){}return{s:r.status,j,r}}
const b64=n=>Buffer.alloc(n,7).toString('base64');
(async()=>{try{
  const{start}=await import('./dev-server.mjs');srv=await start({port:8795});U=srv.url;
  await api('un',{m:'POST',h:A,b:[{id:'u4',name:'กองลูกเสือสามัญที่ 1',ty:'s',cls:'ป.4',leader:'',ord:1}]});
  const reg=async(code,first)=>(await api('st/register',{m:'POST',h:{'content-type':'application/json'},b:{code,pre:'ด.ญ.',first,last:'ใจดี',cls:'ป.4',pin:'4826'}})).j.token;
  const tok=await reg('4001','มะลิ'),tok2=await reg('4002','ชบา'),SH=t=>({'content-type':'application/json','x-st-token':t});
  const ms=(await api('tw/mission',{m:'POST',b:{title:'ส่งใบงานเรื่องเงื่อน',body:'แนบใบงานหรืออัดเสียงท่องคำปฏิญาณ',stars:2,units:[],photo:0,active:1}})).j;
  const mid=(ms&&ms.id)||srv.db._db.prepare('SELECT id FROM missions').get().id;

  // ---------- API ----------
  let r=await api('st/missions',{h:SH(tok)});assert.deepEqual(r.j.att,{n:2,kb:200});
  r=await api('st/sub',{m:'POST',h:SH(tok),b:{mission:mid,txt:'',files:[{name:'virus.exe',data:b64(100)}]}});assert.equal(r.s,400);assert.match(r.j.error,/ไม่รองรับ/);
  r=await api('st/sub',{m:'POST',h:SH(tok),b:{mission:mid,files:[{name:'ใบงาน.pdf',data:b64(210*1024)}]}});assert.equal(r.s,400);assert.match(r.j.error,/ใหญ่เกิน 200 KB/);
  r=await api('st/sub',{m:'POST',h:SH(tok),b:{mission:mid,files:[1,2,3].map(i=>({name:i+'.pdf',data:b64(10)}))}});assert.match(r.j.error,/ไม่เกิน 2 ไฟล์/);
  r=await api('st/sub',{m:'POST',h:SH(tok),b:{mission:mid,txt:'',files:[{name:'ใบงานเงื่อน.pdf',data:'data:application/pdf;base64,'+b64(5000)},{name:'ท่องคำปฏิญาณ.m4a',data:b64(80000)}]}});assert.equal(r.s,200,JSON.stringify(r.j));
  let my=(await api('st/missions',{h:SH(tok)})).j.list[0].sub;assert.equal(my.files.length,2);assert.equal(my.files[0].n,'ใบงานเงื่อน.pdf');assert.equal(my.files[0].m,'application/pdf');assert.equal(my.files[0].s,5000);
  const[pdf,aud]=my.files;assert.equal(srv.gas.size,2);
  // เปิดไฟล์: เจ้าของ ✓ ครู ✓ เพื่อน ✗ · ส่งชนิด/ชื่อจริง · กันเปิดเป็นหน้าเว็บ
  r=await api('img/'+pdf.id,{h:SH(tok)});assert.equal(r.s,200);assert.equal(r.r.headers.get('content-type'),'application/pdf');assert.match(r.r.headers.get('content-disposition'),/inline; filename\*=UTF-8''/);assert.equal(r.r.headers.get('content-security-policy'),'sandbox');
  assert.equal((await r.r.arrayBuffer()).byteLength,5000);
  r=await api('img/'+aud.id);assert.equal(r.s,200);assert.equal(r.r.headers.get('content-type'),'audio/mp4');
  assert.equal((await api('img/'+pdf.id,{h:SH(tok2)})).s,403,'เพื่อนเปิดไฟล์คนอื่นไม่ได้');
  // ส่งใหม่: เก็บไฟล์เดิม 1 ไฟล์ เพิ่ม Word 1 ไฟล์ → ไฟล์เสียงที่เอาออกถูกลบจาก Drive
  r=await api('st/sub',{m:'POST',h:SH(tok),b:{mission:mid,txt:'แก้ไขแล้ว',files:[{keep:pdf.id},{name:'รายงาน.docx',data:b64(3000)}]}});assert.equal(r.s,200);
  my=(await api('st/missions',{h:SH(tok)})).j.list[0].sub;assert.deepEqual(my.files.map(f=>f.n),['ใบงานเงื่อน.pdf','รายงาน.docx']);assert.equal(srv.gas.has(aud.id),false);assert.equal(srv.gas.size,2);
  r=await api('st/sub',{m:'POST',h:SH(tok2),b:{mission:mid,txt:'x',files:[{keep:pdf.id}]}});assert.equal(r.s,200);assert.deepEqual((await api('st/missions',{h:SH(tok2)})).j.list[0].sub.files,[],'เอาไฟล์ของคนอื่นมาใช้ไม่ได้');
  // บันทึกความดีแนบไฟล์ได้ · ลบงานแล้วไฟล์หาย
  r=await api('st/good',{m:'POST',h:SH(tok2),b:{txt:'ช่วยแม่ทำกับข้าว',files:[{name:'เมนู.txt',data:b64(200)}]}});assert.equal(r.s,200);
  const gd=(await api('st/goods',{h:SH(tok2)})).j;assert.equal(gd.list[0].files[0].n,'เมนู.txt');assert.equal(gd.att.kb,200);
  const gid=srv.db._db.prepare('SELECT id FROM goods').get().id,gf=gd.list[0].files[0].id;assert.equal((await api('tw/good/'+encodeURIComponent(gid),{m:'DELETE'})).s,200);assert.equal(srv.gas.has(gf),false,'ลบบันทึกแล้วไฟล์ถูกลบ');
  log('API: ชนิด/ขนาด/จำนวนตามที่ตั้ง · เปิดได้เฉพาะเจ้าของและครู · ส่งใหม่เก็บไฟล์เดิมได้ ไฟล์ที่เอาออกถูกลบ · ลบงานแล้วลบไฟล์');

  // ---------- ผู้ดูแลตั้งค่า ----------
  await api('cfg',{m:'PUT',h:A,b:{att:{n:1,kb:100}}});
  r=await api('st/good',{m:'POST',h:SH(tok2),b:{txt:'เก็บขยะ',files:[{name:'a.pdf',data:b64(150*1024)}]}});assert.match(r.j.error,/100 KB/);
  await api('cfg',{m:'PUT',h:A,b:{att:{n:0,kb:200}}});
  r=await api('st/good',{m:'POST',h:SH(tok2),b:{txt:'เก็บขยะ',files:[{name:'a.pdf',data:b64(100)}]}});assert.match(r.j.error,/ปิดการแนบไฟล์/);
  await api('cfg',{m:'PUT',h:A,b:{att:{n:2,kb:200}}});
  log('ผู้ดูแล: ลดเหลือ 1 ไฟล์ × 100 KB ใช้ได้ทันที · ปิดการแนบไฟล์ได้');

  // ---------- หน้าเว็บ ----------
  br=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,env:{...process.env,LANG:'C.UTF-8',LC_ALL:'C.UTF-8'}});   // ชื่อไฟล์ภาษาไทยตอนดาวน์โหลด
  const ctx=async(token,mobile=1)=>{const c=await br.newContext(mobile?{viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,acceptDownloads:true}:{viewport:{width:1280,height:900},acceptDownloads:true});
    await c.route(/fonts\.(googleapis|gstatic)\.com|wikimedia\.org/,r=>r.abort());if(token)await c.addInitScript(t=>{if(!sessionStorage.getItem('_s')){localStorage.setItem('sttok',t);sessionStorage.setItem('_s','1')}},token);
    const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()=='error'&&!/Failed to load resource|status of 4/.test(m.text()))errors.push(m.text())});p.on('dialog',d=>d.accept());return p};
  const mk=(n,sz)=>({name:n,mimeType:/mp3$/.test(n)?'audio/mpeg':'application/pdf',buffer:Buffer.alloc(sz,65)});   // ไฟล์ในหน่วยความจำ (Playwright ไม่ส่งไฟล์ที่พาธเป็นภาษาไทย)
  const p=await ctx(tok2);await p.goto(U);await p.waitForSelector('.shero');await p.evaluate(()=>sgo('mis'));await p.waitForSelector('#sf_'+mid.replace(/[^\w-]/g,'\\$&')+' button').catch(()=>{});
  await p.locator('.card',{hasText:'ส่งใบงานเรื่องเงื่อน'}).locator('[id^=sf_] button').click();await p.waitForSelector('.fdrop');
  const inp=p.locator('.fdrop input[type=file]');

  await inp.setInputFiles(mk('ใหญ่เกิน.pdf',260*1024));await p.waitForTimeout(300);assert.equal(await p.locator('.sfl .flc').count(),0);assert.match(await p.textContent('#ts'),/เกิน 200 KB/);
  await inp.setInputFiles([mk('ใบงานของชบา.pdf',40*1024),mk('เสียงท่องกฎ.mp3',90*1024)]);await p.waitForSelector('.sfl .flc >> nth=1');
  assert.equal(await p.locator('.fdrop').isHidden(),true,'ครบ 2 ไฟล์ ซ่อนปุ่มแนบ');
  await p.fill('textarea[id^=st_]','ส่งใบงานกับเสียงท่องกฎค่ะ');await p.screenshot({path:path.join(SHOTS,'files-form.png'),fullPage:true});
  await p.locator('.sfl .flc .x').first().click();assert.equal(await p.locator('.sfl .flc').count(),1);assert.equal(await p.locator('.fdrop').isHidden(),false);
  await inp.setInputFiles(mk('ใบงานของชบา.pdf',40*1024));await p.waitForSelector('.sfl .flc >> nth=1');
  await p.locator('button[id^=sb_]').click();await p.waitForSelector('.mysub .fls');
  assert.equal(await p.locator('.mysub .fbt').count(),2);await p.screenshot({path:path.join(SHOTS,'files-sent.png'),fullPage:true});
  await p.locator('.mysub .fbt',{hasText:'เสียงท่องกฎ'}).click();await p.waitForSelector('.zm audio');await p.screenshot({path:path.join(SHOTS,'files-audio.png')});await p.click('.zm .zmb button');
  log('นักเรียน: แนบ PDF + เสียง (ไฟล์ใหญ่เกินถูกเตือน) · ครบจำนวนแล้วซ่อนปุ่มแนบ · เอาออก/เพิ่มใหม่ · ส่งงานแล้วแตะฟังเสียงได้');

  // ครูตรวจงาน: เห็นไฟล์ ดาวน์โหลดได้
  const t=await ctx(null,0);await t.goto(U);await t.evaluate(()=>{sessionStorage.setItem('pw','admin');sessionStorage.setItem('md','admin')});await t.goto(U);await t.waitForSelector('#nav button');
  await t.evaluate(()=>go('tw',1));await t.waitForTimeout(1500);await t.screenshot({path:path.join(SHOTS,'files-teacher.png'),fullPage:true});await t.waitForSelector('.rvc .fls');assert.equal(await t.locator('.rvc .fbt').count(),4);
  await t.screenshot({path:path.join(SHOTS,'files-teacher.png'),fullPage:true});
  const[dl]=await Promise.all([t.waitForEvent('download'),t.locator('.rvc .fbt',{hasText:'รายงาน.docx'}).click()]);assert.equal(dl.suggestedFilename(),'รายงาน.docx');
  const[pop]=await Promise.all([t.waitForEvent('popup'),t.locator('.rvc .fbt',{hasText:'ใบงานเงื่อน.pdf'}).click()]);await pop.waitForURL(/^blob:/,{timeout:8000});
  log('ครู: เห็นไฟล์แนบในหน้าตรวจงาน · Word ดาวน์โหลดได้ชื่อเดิม · PDF เปิดแท็บใหม่');

  // ผู้ดูแล: หน้าตั้งค่า
  const a=await ctx(null,0);await a.goto(U);await a.evaluate(()=>{sessionStorage.setItem('pw','admin');sessionStorage.setItem('md','admin')});await a.goto(U);await a.waitForSelector('#nav button');
  await a.evaluate(()=>go('set',1));await a.waitForSelector('#at1');assert.equal(await a.inputValue('#at1'),'2');await a.selectOption('#at1','3');await a.selectOption('#at2','100');await a.click('text=บันทึกการตั้งค่า');await a.waitForTimeout(500);
  assert.deepEqual((await api('st/missions',{h:SH(tok)})).j.att,{n:3,kb:100});
  log('ผู้ดูแล: ตั้งจำนวน/ขนาดไฟล์ในหน้าตั้งค่า → นักเรียนได้ค่าใหม่');
  assert.deepEqual(errors,[]);console.log(`\nผ่านทั้งหมด ${step} ข้อ`)}
catch(e){console.error('\n✗ ไม่ผ่าน:',e.message,errors.length?'\n'+errors.join('\n'):'');process.exitCode=1}
finally{if(br)await br.close();if(srv)await srv.close()}})();
