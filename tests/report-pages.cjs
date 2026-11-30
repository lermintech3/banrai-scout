// ทดสอบ: รายงาน “รายชื่อแยกตามหมู่” ไม่ตัดหมู่ข้ามหน้า — ทั้งพิมพ์ (Chrome print → PDF จริง) และปุ่ม PDF (ตำแหน่งตัดหน้า)
// รัน: node tests/report-pages.cjs   (ต้องมี pdftotext)
const path=require('path'),fs=require('fs'),assert=require('assert'),{execFileSync}=require('child_process');
const{chromium}=require('playwright');
(async()=>{const{start}=await import('./dev-server.mjs');const srv=await start({port:8796});const U=srv.url,T={'content-type':'application/json','x-mode':'teacher','x-app-password':'123456'};let step=0;const log=t=>console.log(`  ✓ ${++step}. ${t}`);
  // 6 หมู่ หมู่ละ 9–12 คน (ยาวพอให้ขึ้นหลายหน้า)
  const M=[];['ลูกเสือ หมู่ที่ 1','ลูกเสือ หมู่ที่ 2','ลูกเสือ หมู่ที่ 3','เนตรนารี หมู่ที่ 1','เนตรนารี หมู่ที่ 2','เนตรนารี หมู่ที่ 3'].forEach((p,k)=>{for(let i=0;i<9+k%4;i++)M.push({id:`m${k}_${i}`,code:'',name:`${k<3?'ด.ช.':'ด.ญ.'}ทดสอบ${'กขคงจฉ'[k]}${i+1} นามสกุล${k}`,cls:'ป.'+(4+i%3),sex:k<3?'ช':'ญ',unit:'',patrol:p,role:i?'ลูกหมู่':'นายหมู่',ord:i+1})});
  await fetch(U+'/api/mb',{method:'POST',headers:T,body:JSON.stringify(M)});
  const br=await chromium.launch({executablePath:process.env.CHROME_PATH});const p=await br.newPage({viewport:{width:1280,height:900}});const err=[];p.on('pageerror',e=>err.push(e.message));
  await p.route(/cdnjs\.cloudflare\.com\/.*html2canvas/,r=>r.fulfill({contentType:'text/javascript',body:'window.html2canvas=async el=>{const c=document.createElement("canvas");c.width=el.offsetWidth*2;c.height=el.scrollHeight*2;return c}'}));
  await p.route(/cdnjs\.cloudflare\.com\/.*jspdf/,r=>r.fulfill({contentType:'text/javascript',body:'window.jspdf={jsPDF:class{addPage(){}addImage(){}output(){return new Blob(["x"])}}}'}));
  await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
  await p.goto(U+'/');await p.click('.tbox summary');await p.fill('#pw','123456');await p.click('text=เข้าใช้งาน (ครู)');await p.waitForSelector('.hero2');
  const printPages=async()=>{await p.emulateMedia({media:'print'});const f=path.join(__dirname,'shots','_pat.pdf');await p.pdf({path:f,format:'A4',preferCSSPageSize:true,printBackground:true});await p.emulateMedia({media:'screen'});
    const pages=execFileSync('pdftotext',['-layout',f,'-']).toString().split('\f').filter(x=>x.trim()).map(t=>t.replace(/\s/g,''));fs.unlinkSync(f);return pages};
  const sheets=()=>p.$$eval('#pp .sheet',S=>S.map(x=>({t:x.querySelector('.pbody').innerText.replace(/\s/g,''),over:x.querySelector('.pbody').scrollHeight>x.clientHeight-(45*96/25.4)+2})));
  const pats=[...new Set(M.map(m=>m.patrol))],nm=pt=>M.filter(m=>m.patrol==pt&&m.role!='นายหมู่').map(m=>m.name.split(' ')[0].replace(/^ด\.[ชญ]\./,''));
  const open=async(t,opt)=>{await p.evaluate(t=>go('rep',0,{t,u:D.un.find(u=>u.ty=='s').id}),t);await p.waitForSelector('#pp .sheet');await p.uncheck('#th');if(opt!=null){if(opt)await p.check('#rpg');else await p.uncheck('#rpg')}await p.waitForTimeout(400);await p.waitForSelector('#pp .sheet')};
  // ตัวอย่าง = พิมพ์ = PDF: จำนวนหน้าเท่ากัน และรายชื่อแต่ละหน้าตรงกัน
  const same=async lbl=>{const S=await sheets(),P=await printPages();assert.equal(P.length,S.length,`${lbl}: พิมพ์ ${P.length} หน้า แต่ตัวอย่าง ${S.length} หน้า`);assert(!S.some(x=>x.over),`${lbl}: มีหน้าที่ล้น`);
    M.forEach(m=>{const n=m.name.split(' ')[0].replace(/^ด\.[ชญ]\./,'');const a=S.findIndex(x=>x.t.includes(n)),b=P.findIndex(x=>x.includes(n));if(a>=0)assert.equal(b,a,`${lbl}: ${n} อยู่หน้า ${a+1} ในตัวอย่าง แต่พิมพ์ออกหน้า ${b+1}`)});
    await p.click('button:has-text("PDF")');await p.waitForSelector('#pv');const n=await p.evaluate(()=>window.__pdfPages);await p.evaluate(()=>pdfClose());assert.equal(n,S.length,`${lbl}: PDF ${n} หน้า`);return{S,P}};
  // แบบรวม: ไม่ตัดหมู่ข้ามหน้า · หัวตารางทุกหน้า
  await open('pat',0);let{S}=await same('รวม');
  for(const pt of pats){const on=S.map((x,i)=>nm(pt).some(n=>x.t.includes(n))?i:-1).filter(i=>i>=0);assert.equal(on.length,1,`รวม: ${pt} ถูกตัดข้ามหน้า`)}
  S.forEach((x,i)=>{if(pats.some(pt=>nm(pt).some(n=>x.t.includes(n))))assert(x.t.includes('ชื่อ-สกุล'),`รวม: หน้า ${i+1} ไม่มีหัวตาราง`)});
  log(`แบบรวม: ตัวอย่าง ${S.length} หน้า = พิมพ์ = PDF · หมู่ไม่ถูกตัดข้ามหน้า · ทุกหน้ามีหัวตาราง`);
  // แยกหน้า
  await open('pat',1);({S}=await same('แยกหน้า'));assert.equal(S.length,1+pats.length);
  pats.forEach(pt=>{const t=S.find(x=>x.t.includes('รายชื่อสมาชิก'+pt.replace(/\s/g,''))).t;assert(nm(pt).every(n=>t.includes(n)));assert(!pats.filter(x=>x!=pt).some(x=>nm(x).some(n=>t.includes(n))),`${pt} มีหมู่อื่นปน`);assert(t.includes('จำนวนสมาชิก')&&t.includes('ลงชื่อ'))});
  await p.screenshot({path:path.join(__dirname,'shots','p01_patrol_page.png')});
  log(`แยกหน้า: สรุป + หมู่ละ 1 หน้า (${S.length} หน้า) ตรงกันทั้งตัวอย่าง พิมพ์ PDF`);
  // รายงานอื่นที่ยาวหลายหน้า: ทะเบียนกอง (ตารางยาว แบ่งแถว + หัวตารางซ้ำ) · แบบเช็กชื่อ · ระเบียนรายบุคคล
  for(const[t,lb]of[['roll','ทะเบียนกอง'],['blank','แบบเช็กชื่อ'],['ev','สรุปผลประเมิน'],['card','ระเบียนรายบุคคล']]){await open(t);const r=await same(lb);
    if(r.S.length>1)r.S.slice(1).forEach((x,i)=>{if(x.t.includes('ทดสอบ'))assert(x.t.includes('ชื่อ-สกุล'),`${lb}: หน้า ${i+2} ไม่มีหัวตาราง`)});
    log(`${lb}: ${r.S.length} หน้า ตัวอย่าง = พิมพ์ = PDF${r.S.length>1?' · หัวตารางซ้ำทุกหน้า':''}`)}
  // รูปแบบเอกสารทั้ง 3 แบบ: แยกหน้ายังได้หมู่ละ 1 หน้าพอดี · ตัวอย่าง = พิมพ์ = PDF
  for(const[th,lb]of[['g','พรีเมียม'],['a','วิชาการ'],['o','ทางการ']]){await p.evaluate(v=>LS('rpTheme',v),th);await open('pat',1);
    assert.equal(await p.evaluate(v=>[...document.querySelectorAll('#pp .sheet')].every(x=>x.classList.contains('thm-'+v)),th),true,lb+': ไม่ได้ใส่รูปแบบ');
    const r=await same(lb);assert.equal(r.S.length,1+pats.length,`${lb}: ${r.S.length} หน้า`);await p.screenshot({path:path.join(__dirname,'shots',`p02_theme_${th}.png`)})}
  log('รูปแบบเอกสาร 3 แบบ (พรีเมียม · วิชาการ · ทางการ): หมู่ละ 1 หน้าพอดี ตัวอย่าง = พิมพ์ = PDF');
  await br.close();await srv.close();if(err.length)throw new Error(err.join('\n'));console.log(`\nผ่านทั้งหมด ${step} ข้อ`)})().catch(e=>{console.error('\n✗ ไม่ผ่าน:',e.message);process.exit(1)});
