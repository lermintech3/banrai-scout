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
  const S=$$('#pp .sheet');if(!S.length)return toast('ยังไม่มีเอกสารให้สร้าง (รอจัดหน้าสักครู่)');
  const bt=[...document.querySelectorAll('button')].filter(b=>b.textContent.includes('PDF'));bt.forEach(b=>b.disabled=true);toast(`กำลังสร้าง PDF ${S.length} หน้า…`);
  try{await pdfLibs();await pgWait($('#pp'));
    // หน้ากระดาษที่จัดไว้แล้ว → PDF หน้าต่อหน้า (ตรงกับหน้าตัวอย่างและตอนพิมพ์)
    const doc=new window.jspdf.jsPDF({unit:'mm',format:'a4',orientation:'p'}),imgs=[];window.__pdfPages=S.length;
    for(let i=0;i<S.length;i++){const cv=await html2canvas(S[i],{scale:S.length>30?1.5:2,backgroundColor:'#fff',useCORS:true,windowWidth:1100});const u=cv.toDataURL('image/jpeg',.92);imgs.push(u);if(i)doc.addPage();doc.addImage(u,'JPEG',0,0,210,297)}
    pdfShow(doc,imgs)}
  catch(e){toast('สร้าง PDF ไม่สำเร็จ: '+(e&&e.message||e))}
  finally{bt.forEach(b=>b.disabled=false)}}
