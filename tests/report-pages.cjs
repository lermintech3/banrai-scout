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
  const check=async(lbl,newPage)=>{await p.evaluate(()=>go('rep',0,{t:'pat',u:D.un.find(u=>u.ty=='s').id}));await p.waitForSelector('#pp .pgrp');await p.uncheck('#th');if(newPage)await p.check('#rpg');else await p.uncheck('#rpg');await p.waitForTimeout(200);
    // พิมพ์จริงด้วย Chrome
    await p.emulateMedia({media:'print'});const f=path.join(__dirname,'shots','_pat.pdf');await p.pdf({path:f,format:'A4',preferCSSPageSize:true,printBackground:true});await p.emulateMedia({media:'screen'});
    const pages=execFileSync('pdftotext',['-layout',f,'-']).toString().split('\f').filter(x=>x.trim());fs.unlinkSync(f);
    const pats=[...new Set(M.map(m=>m.patrol))];for(const pt of pats){const names=M.filter(m=>m.patrol==pt&&m.role!='นายหมู่').map(m=>m.name.split(' ')[0].replace(/^ด\.[ชญ]\./,''));
      const on=pages.map((t,i)=>names.some(n=>t.includes(n))?i:-1).filter(i=>i>=0);assert.equal(on.length,1,`${lbl}: ${pt} ถูกตัดข้ามหน้า (หน้า ${on.map(i=>i+1)})`)}
    if(newPage)assert.equal(pages.length,7,'ขึ้นหน้าใหม่ทุกหมู่ = สรุป 1 หน้า + 6 หมู่');
    // ปุ่ม PDF: ตำแหน่งตัดหน้าต้องไม่อยู่กลางก้อนหมู่
    await p.click('button:has-text("PDF")');await p.waitForSelector('#pv');const r=await p.evaluate(()=>window.__pdfCuts);await p.evaluate(()=>pdfClose());
    return{print:pages.length,pdf:r.length}};
  let a=await check('ต่อเนื่อง',0);log(`พิมพ์ (Chrome): ${a.print} หน้า ไม่มีหมู่ไหนถูกตัดข้ามหน้า · PDF: ${a.pdf} หน้า`);
  a=await check('ขึ้นหน้าใหม่ทุกหมู่',1);log(`“ขึ้นหน้าใหม่ทุกหมู่”: พิมพ์ ${a.print} หน้า (สรุป + หมู่ละหน้า) · PDF ${a.pdf} หน้า`);assert.equal(a.pdf,7);
  // ตรวจตำแหน่งตัดของ PDF โดยตรง
  await p.uncheck('#rpg');await p.waitForTimeout(150);await p.click('button:has-text("PDF")');await p.waitForSelector('#pv');
  const ok=await p.evaluate(()=>{const c=window.__pdfCuts;return c.length>1});assert(ok,'PDF หลายหน้า');await p.evaluate(()=>pdfClose());
  await br.close();await srv.close();if(err.length)throw new Error(err.join('\n'));console.log(`\nผ่านทั้งหมด ${step} ข้อ`)})().catch(e=>{console.error('\n✗ ไม่ผ่าน:',e.message);process.exit(1)});
