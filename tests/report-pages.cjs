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
  const pdfPages=async()=>{await p.emulateMedia({media:'print'});const f=path.join(__dirname,'shots','_pat.pdf');await p.pdf({path:f,format:'A4',preferCSSPageSize:true,printBackground:true});await p.emulateMedia({media:'screen'});
    const pages=execFileSync('pdftotext',['-layout',f,'-']).toString().split('\f').filter(x=>x.trim()).map(t=>t.replace(/\s/g,''));fs.unlinkSync(f);return pages};
  const pats=[...new Set(M.map(m=>m.patrol))],nm=pt=>M.filter(m=>m.patrol==pt&&m.role!='นายหมู่').map(m=>m.name.split(' ')[0].replace(/^ด\.[ชญ]\./,''));
  const open=async newPage=>{await p.evaluate(()=>go('rep',0,{t:'pat',u:D.un.find(u=>u.ty=='s').id}));await p.waitForSelector('#pp table');await p.uncheck('#th');if(newPage)await p.check('#rpg');else await p.uncheck('#rpg');await p.waitForTimeout(200)};
  // แบบรวม: ไม่ตัดหมู่ข้ามหน้า · หัวตารางทุกหน้า
  await open(0);let pages=await pdfPages();
  for(const pt of pats){const on=pages.map((t,i)=>nm(pt).some(n=>t.includes(n))?i:-1).filter(i=>i>=0);assert.equal(on.length,1,`รวม: ${pt} ถูกตัดข้ามหน้า (หน้า ${on.map(i=>i+1)})`)}
  pages.forEach((t,i)=>{if(pats.some(pt=>nm(pt).some(n=>t.includes(n))))assert(t.includes('ชื่อ-สกุล')&&t.includes('ตำแหน่ง'),`รวม: หน้า ${i+1} ไม่มีหัวตาราง`)});
  await p.click('button:has-text("PDF")');await p.waitForSelector('#pv');let cuts=await p.evaluate(()=>window.__pdfCuts);const TH=await p.evaluate(()=>window.__pdfTH);await p.evaluate(()=>pdfClose());
  const big=TH.reduce((a,b)=>b.t1-b.h0>a.t1-a.h0?b:a);assert(cuts.length>1,'หลายหน้า');
  cuts.forEach(([a,b,hd],i)=>{if(a>big.h1+1&&a<big.t1-1)assert(hd,`PDF หน้า ${i+1} เริ่มกลางตารางแต่ไม่มีหัวตาราง`);assert(!(b>big.h0+1&&b<big.h1+30&&b<big.t1),`PDF หน้า ${i+1} จบที่หัวตารางโดยไม่มีแถว`)});
  log(`แบบรวม: พิมพ์ ${pages.length} หน้า · ตารางเดียวต่อเนื่อง หมู่ไม่ถูกตัดข้ามหน้า · ทุกหน้ามีหัวตาราง · PDF ${cuts.length} หน้า ใส่หัวตารางซ้ำ`);
  // แยกหน้า: หน้าแรกสรุป แล้ว 1 หมู่ = 1 หน้า (มีเฉพาะหมู่นั้น + ข้อมูลหมู่ + ที่ลงชื่อ)
  await open(1);pages=await pdfPages();assert.equal(pages.length,1+pats.length,'สรุป 1 หน้า + หมู่ละหน้า');
  pats.forEach((pt,i)=>{const t=pages.find(x=>x.includes('รายชื่อสมาชิก'+pt.replace(/\s/g,'')));assert(t,`ไม่มีหน้าของ ${pt}`);assert(nm(pt).every(n=>t.includes(n)),`หน้า ${i+2} มีครบทุกคน`);
    assert(!pats.filter(x=>x!=pt).some(x=>nm(x).some(n=>t.includes(n))),`หน้า ${i+2} มีหมู่อื่นปน`);assert(t.includes('นายหมู่')&&t.includes('จำนวนสมาชิก')&&t.includes('ลงชื่อ')&&t.includes('ผู้กำกับลูกเสือ'),`หน้า ${i+2} ข้อมูลหมู่/ลงชื่อ`)});
  await p.click('button:has-text("PDF")');await p.waitForSelector('#pv');cuts=await p.evaluate(()=>window.__pdfCuts);await p.evaluate(()=>pdfClose());assert.equal(cuts.length,1+pats.length);
  await p.evaluate(()=>document.querySelector('#pp').scrollIntoView());await p.screenshot({path:path.join(__dirname,'shots','p01_patrol_page.png'),fullPage:true});
  log(`แยกหน้า: หน้าสรุป + หมู่ละ 1 หน้า (${pages.length} หน้า) · แต่ละหน้ามีหัวกระดาษ ข้อมูลหมู่ ตารางเฉพาะหมู่นั้น และที่ลงชื่อ · PDF ${cuts.length} หน้าเท่ากัน`);
  await br.close();await srv.close();if(err.length)throw new Error(err.join('\n'));console.log(`\nผ่านทั้งหมด ${step} ข้อ`)})().catch(e=>{console.error('\n✗ ไม่ผ่าน:',e.message);process.exit(1)});
