// สร้างไฟล์ PDF ขนาด A4 จากเอกสารที่เลือก + หน้าตัวอย่างให้ดูบนมือถือก่อนดาวน์โหลด
// ขอบกระดาษตามงานสารบรรณ: บน 15 / ล่าง 20 / ซ้าย 30 / ขวา 20 มม. (ตรงกับตอนพิมพ์)
const PDFL=['https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js','https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'];
const loadJs=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>no(new Error('โหลดตัวสร้าง PDF ไม่ได้ ตรวจสอบอินเทอร์เน็ตแล้วลองใหม่'));document.head.appendChild(s)});
function pdfClose(){const e=document.getElementById('pv');if(e){e.remove();if(e.dataset.u)URL.revokeObjectURL(e.dataset.u)}}
async function pdfLibs(){if(!window.html2canvas)await loadJs(PDFL[0]);if(!window.jspdf)await loadJs(PDFL[1]);
  if(document.fonts){try{await Promise.all([document.fonts.load('16pt "TH Sarabun New"'),document.fonts.load('bold 16pt "TH Sarabun New"')])}catch(e){}await document.fonts.ready}}
function pdfShow(doc,imgs,w){const blob=doc.output('blob'),url=URL.createObjectURL(blob),name=(($('#rt')&&$('#rt').selectedOptions[0].text)||D.cfg.school)+'_'+today()+'.pdf';
  pdfClose();const v=document.createElement('div');v.id='pv';v.dataset.u=url;
  v.style.cssText='position:fixed;inset:0;z-index:100;background:rgba(15,23,42,.9);display:flex;flex-direction:column';
  v.innerHTML=`<div style="display:flex;gap:8px;align-items:center;justify-content:space-between;padding:10px 12px;background:#0f172a;color:#fff"><b>ตัวอย่าง PDF · ${imgs.length} หน้า</b><span><a class="btn gold" id="pvd" href="${url}" download="${esc(name)}" style="text-decoration:none;display:inline-block">${ic('dl','sm')} ดาวน์โหลด PDF</a> <button class="btn ghost" onclick="pdfClose()">ปิด</button></span></div><div style="overflow:auto;flex:1;padding:12px;-webkit-overflow-scrolling:touch">${imgs.map((u,i)=>`<img src="${u}" alt="หน้า ${i+1}" style="display:block;width:100%;max-width:${w||794}px;margin:0 auto 12px;background:#fff;box-shadow:0 4px 18px rgba(0,0,0,.4)">`).join('')}</div>`;
  document.body.appendChild(v);toast('สร้าง PDF เรียบร้อย')}
// เกียรติบัตร: 1 หน้า/คน A4 แนวนอน
async function certPdf(){const L=$$('#pp .cert');if(!L.length)return toast('ยังไม่มีเกียรติบัตรให้สร้าง');
  const bt=$$('button').filter(b=>b.textContent.includes('PDF'));bt.forEach(b=>b.disabled=true);toast(`กำลังสร้าง PDF เกียรติบัตร ${L.length} ใบ…`);
  try{await pdfLibs();await Promise.all($$('#pp img').map(i=>i.complete?1:new Promise(r=>{i.onload=i.onerror=r})));
    const doc=new window.jspdf.jsPDF({unit:'mm',format:'a4',orientation:'l'}),imgs=[];
    const host=document.createElement('div');host.style.cssText='position:absolute;left:0;top:0;z-index:-1;width:297mm';document.body.appendChild(host);
    try{for(let i=0;i<L.length;i++){host.innerHTML=L[i].outerHTML;const c=host.firstChild;c.style.margin='0';c.style.boxShadow='none';await Promise.all([...host.querySelectorAll('img')].map(g=>g.complete?1:new Promise(r=>{g.onload=g.onerror=r})));const cv=await html2canvas(c,{scale:L.length>40?1.4:2,backgroundColor:'#fff',useCORS:true,windowWidth:1400});const u=cv.toDataURL('image/jpeg',.9);imgs.push(u);if(i)doc.addPage('a4','l');doc.addImage(u,'JPEG',0,0,297,210)}}finally{host.remove()}
    pdfShow(doc,imgs,1123)}
  catch(e){toast('สร้าง PDF ไม่สำเร็จ: '+(e&&e.message||e))}
  finally{bt.forEach(b=>b.disabled=false)}}
async function pdf(){
  if($('#rt')&&$('#rt').value=='cert')return certPdf();
  const tds=[...document.querySelectorAll('#pp .frame > tbody > tr > td')];if(!tds.length||!tds.some(t=>t.textContent.trim()))return toast('ยังไม่มีเอกสารให้สร้าง');
  const bt=[...document.querySelectorAll('button')].filter(b=>b.textContent.includes('PDF'));bt.forEach(b=>b.disabled=true);toast('กำลังสร้าง PDF…');
  let host;
  try{
    await pdfLibs();
    host=document.createElement('div');host.className='paper';
    host.style.cssText='position:absolute;left:0;top:0;z-index:-1;width:160mm;min-height:0;padding:0;margin:0;box-shadow:none;background:#fff';
    host.innerHTML=tds.length==1?tds[0].innerHTML:tds.map(t=>{const c=t.parentElement.classList;return `<div class="${c.contains('fl')?'frl':'frw'}${c.contains('pgbr')?' frb':''}">${t.innerHTML}</div>`}).join('');document.body.appendChild(host);
    await Promise.all([...host.querySelectorAll('img')].map(i=>i.complete?1:new Promise(r=>{i.onload=i.onerror=r})));
    const hr=host.getBoundingClientRect(),W=hr.width,H=host.scrollHeight,top=hr.top;
    // หาตำแหน่งตัดหน้า: ตัดตรงขอบล่างของบล็อก ไม่ตัดกลางบรรทัด/กลางกล่องลายเซ็น
    const ys=[...host.querySelectorAll('p,tr,h1,h2,.sg,.box,.sgn,.mh,.mr,.ph,.lt,.hr,.phc,.frw')].map(e=>e.getBoundingClientRect().bottom-top).sort((a,b)=>a-b);
    const box=s=>[...host.querySelectorAll(s)].map(e=>{const r=e.getBoundingClientRect();return[r.top-top,r.bottom-top]}),av0=box('.box,.sg,.sgn,.phc'),av=[...av0,...box('.frw'),...box('.ptall>tbody'),...[...host.querySelectorAll('table.pt')].map(t=>{const h=t.tHead,r=t.tBodies[0]&&t.tBodies[0].rows[0];if(!h||!r)return null;return[h.getBoundingClientRect().top-top,r.getBoundingClientRect().bottom-top]}).filter(Boolean)],   // หัวตารางต้องอยู่หน้าเดียวกับแถวแรก
    brk=box('.frb').map(x=>x[0]);
    // ตารางที่มีหัวตาราง: ถ้าหน้าใหม่เริ่มกลางตาราง ให้ใส่หัวตารางซ้ำด้านบน
    const TH=[...host.querySelectorAll('table.pt')].map(t=>{const r=t.getBoundingClientRect(),h=t.tHead&&t.tHead.getBoundingClientRect();return h&&h.height?{t1:r.bottom-top,h0:h.top-top,h1:h.bottom-top}:null}).filter(Boolean);
    const okY=y=>!av.some(([a,b])=>a<y-1&&b>y+1),okY0=y=>!av0.some(([a,b])=>a<y-1&&b>y+1),PH=W*(262/160),cut=[];let st=0;
    while(st<H-1){const rp=TH.find(x=>st>x.h1+1&&st<x.t1-1),hh=rp?rp.h1-rp.h0:0,hd=rp?[rp.h0,rp.h1]:null,lim=st+PH-hh,f=brk.find(y=>y>st+4&&y<=Math.min(lim,H));if(f){cut.push([st,f,hd]);st=f;continue}if(lim>=H){cut.push([st,H,hd]);break}
      // ตัดที่ขอบก้อน (ทั้งหมู่) ก่อน · ถ้าก้อนเดียวยาวเกินหน้า จึงตัดที่ขอบแถวตาราง
      const c=ys.filter(y=>y>st+4&&y<=lim&&okY(y)),c0=ys.filter(y=>y>st+4&&y<=lim&&okY0(y)),en=c.length?c[c.length-1]:c0.length?c0[c0.length-1]:lim;cut.push([st,en,hd]);st=en}
    window.__pdfCuts=cut.map(([a,b,h])=>[a,b,h]);window.__pdfTH=TH;   // ใช้ตรวจในชุดทดสอบ
    const cv=await html2canvas(host,{scale:2,backgroundColor:'#fff',useCORS:true,windowWidth:1100}),k=cv.width/160,sc2=cv.height/H;
    const imgs=cut.map(([a,b,hd])=>{const pc=document.createElement('canvas');pc.width=Math.round(210*k);pc.height=Math.round(297*k);const x=pc.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,pc.width,pc.height);
      let y0=Math.round(15*k);if(hd){const hs=Math.round((hd[1]-hd[0])*sc2);x.drawImage(cv,0,Math.round(hd[0]*sc2),cv.width,hs,Math.round(30*k),y0,cv.width,hs);y0+=hs}
      const sh=Math.min(cv.height-Math.round(a*sc2),Math.round((b-a)*sc2));x.drawImage(cv,0,Math.round(a*sc2),cv.width,sh,Math.round(30*k),y0,cv.width,sh);return pc.toDataURL('image/jpeg',.92)});
    const doc=new window.jspdf.jsPDF({unit:'mm',format:'a4',orientation:'p'});imgs.forEach((u,i)=>{if(i)doc.addPage();doc.addImage(u,'JPEG',0,0,210,297)});
    pdfShow(doc,imgs);
  }catch(e){toast('สร้าง PDF ไม่สำเร็จ: '+(e&&e.message||e))}
  finally{if(host)host.remove();bt.forEach(b=>b.disabled=false)}}
