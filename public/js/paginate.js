// แบ่งหน้ารายงานเป็นกระดาษ A4 จริง — ใช้ชุดหน้าเดียวกันทั้ง “หน้าตัวอย่าง” พิมพ์ และ PDF (เห็นอย่างไร ได้อย่างนั้น)
// ขอบกระดาษตามระเบียบงานสารบรรณ: บน 2.5 ซม. ล่าง 2 ซม. ซ้าย 3 ซม. ขวา 2 ซม. · ฟอนต์ TH Sarabun New 16 พอยต์
// เลขหน้า “- ๒ -” กลางหัวกระดาษตั้งแต่หน้า 2 · ท้ายกระดาษ: ชื่อเอกสาร/โรงเรียน และวันที่พิมพ์
// กติกาแบ่งหน้า: ตารางยาวแบ่งได้ทีละแถว + หัวตารางซ้ำทุกหน้า · กลุ่มแถว (tbody) ไม่แยกถ้าย้ายไปหน้าใหม่แล้วพอดี
//   <div class="pgbrk pg1"> = ส่วนถัดไปต้องจบใน 1 หน้า (ถ้าเกินเล็กน้อย จะบีบระยะห่างแถวลงทีละขั้นให้พอดี)
//   หัวข้อไม่ค้างท้ายหน้า · กล่องลายมือชื่อ/ภาพ/ข้อมูลไม่ถูกตัด · <div class="pgbrk"> หรือ .pbrk = ขึ้นหน้าใหม่ · ความกว้างคอลัมน์เท่ากันทุกหน้า
const PGM={h:297,t:25,b:20,l:30,r:20},MM=96/25.4;
// รูปแบบเอกสาร: o ทางการ · g พรีเมียม เขียว-ทอง · a วิชาการ (จำค่าไว้ในเครื่อง)
const PGT=()=>['o','g','a'].includes(LS('rpTheme'))?LS('rpTheme'):'g';
const PG_HEAD='h1,h2,h3,h4,.pth,.ppl,p.s6:has(> b:first-child)';
let PGSEQ=0;
async function pgWait(root){try{if(document.fonts){await Promise.all([document.fonts.load('16pt "TH Sarabun New"'),document.fonts.load('bold 16pt "TH Sarabun New"')]);await document.fonts.ready}}catch(e){}
  await Promise.all([...root.querySelectorAll('img')].map(i=>i.complete?1:new Promise(r=>{i.onload=i.onerror=r})))}
// html → [html ของแต่ละหน้า]
async function paginate(html){
  const host=document.createElement('div');host.className='sheet pgm thm-'+PGT();host.innerHTML='<div class="paper pbody"></div>';document.body.appendChild(host);
  const src=document.createElement('div');src.className='paper pbody';src.innerHTML=html;host.appendChild(src);src.style.cssText='position:absolute;visibility:hidden;width:160mm';
  try{await pgWait(src);
    const LIM=(PGM.h-PGM.t-PGM.b)*MM-2,pages=[];let body=host.firstChild;
    const fits=()=>body.scrollHeight<=LIM,empty=()=>!body.children.length;
    let tc='';const flush=()=>{pages.push({h:body.innerHTML,c:tc});body.innerHTML=''};
    // ขึ้นหน้าใหม่: ถ้าท้ายหน้ามีหัวข้อค้าง ย้ายไปหน้าใหม่ด้วย
    const newPage=()=>{const mv=[];while(body.children.length>1&&body.lastElementChild.matches(PG_HEAD)){const x=body.lastElementChild;x.remove();mv.unshift(x)}flush();mv.forEach(x=>body.appendChild(x))};
    // แยกตารางภาพเป็นแถวละ 2 ภาพ
    const blocks=[];[...src.children].forEach(el=>{if(el.matches('.phr')&&el.children.length>2){const C=[...el.children];for(let i=0;i<C.length;i+=2){const r=el.cloneNode(false);C.slice(i,i+2).forEach(c=>r.appendChild(c));blocks.push(r)}}else blocks.push(el)});
    // แบ่งเป็นส่วนตาม .pgbrk · ส่วนที่ติด pg1 ถ้าล้นเป็น 2 หน้า ลองบีบระยะห่าง (pgt1, pgt2) แล้ววางใหม่
    const secs=[{one:0,b:[]}];blocks.forEach(el=>{if(el.matches('.pgbrk'))secs.push({one:el.matches('.pg1'),b:[]});else secs.at(-1).b.push(el)});
    for(const sc of secs){if(!sc.b.length)continue;if(!empty())newPage();
      if(!sc.one){lay(sc.b);continue}
      const keep=sc.b.map(x=>x.cloneNode(true)),n0=pages.length;
      for(const lv of ['','pgt1','pgt2']){host.classList.remove('pgt1','pgt2');if(lv)host.classList.add(lv);tc=lv;
        lay(keep.map(x=>x.cloneNode(true)));if(!empty())flush();if(pages.length-n0<=1||lv=='pgt2')break;pages.length=n0}
      host.classList.remove('pgt1','pgt2');tc=''}
    function lay(B){for(const el of B){
      if(el.matches('.pbrk')&&!empty())newPage();
      const tb=el.matches('table.pt')&&el.tHead&&el.tBodies.length?el:null;
      if(!tb){body.appendChild(el);if(!fits()&&body.children.length>1){el.remove();newPage();body.appendChild(el)}continue}
      // ตาราง: แบ่งทีละกลุ่ม/แถว · หัวตารางซ้ำทุกหน้า
      // ล็อกความกว้างคอลัมน์จากตารางต้นฉบับ (ทุกหน้ากว้างเท่ากัน)
      const R=[...tb.tBodies].flatMap(b=>[...b.rows]).find(r=>r.cells.length&&![...r.cells].some(c=>c.colSpan>1)),W=R?[...R.cells].map(c=>c.getBoundingClientRect().width):null,TW=W&&W.reduce((a,b)=>a+b,0);
      const shell=()=>{const t=tb.cloneNode(false);if(TW){const cg=document.createElement('colgroup');W.forEach(w=>{const c=document.createElement('col');c.style.width=(w/TW*100).toFixed(2)+'%';cg.appendChild(c)});t.appendChild(cg);t.style.tableLayout='fixed'}t.appendChild(tb.tHead.cloneNode(true));body.appendChild(t);return t};
      let t=shell(),rows=0;
      const multi=tb.tBodies.length>1;
      for(const g of [...tb.tBodies]){
        const gc=g.cloneNode(true);t.appendChild(gc);
        if(fits()){rows+=gc.rows.length;continue}
        gc.remove();
        // ตารางที่มีหลายกลุ่ม (เช่น หมู่): ย้ายทั้งกลุ่มไปหน้าใหม่ก่อน ถ้าหน้าใหม่พอดีจะไม่แยกกลุ่ม
        if(multi&&!(rows==0&&body.firstElementChild===t)){if(!rows)t.remove();newPage();t=shell();rows=0;t.appendChild(gc);if(fits()){rows+=gc.rows.length;continue}gc.remove()}
        // แบ่งทีละแถว (กลุ่มยาวเกินหน้า หรือเป็นตารางธรรมดา)
        let part=g.cloneNode(false);t.appendChild(part);const head=g.rows[0]&&g.rows[0].classList.contains('pgh')?g.rows[0]:null;
        for(const r of [...g.rows]){const rc=r.cloneNode(true);part.appendChild(rc);if(fits()){rows++;continue}
          rc.remove();if(!rows)t.remove();newPage();t=shell();rows=0;part=g.cloneNode(false);t.appendChild(part);
          if(head&&r!==head){const h=head.cloneNode(true);h.cells[0].insertAdjacentHTML('beforeend',' <i>(ต่อ)</i>');part.appendChild(h)}part.appendChild(rc);rows++}}
      if(tb.tBodies.length&&[...tb.tBodies].some(b=>b.rows.length)&&![...t.tBodies].some(b=>b.rows.length))t.remove()}}   // ตารางว่างทั้งตาราง: ยังแสดงหัวตาราง
    if(!empty()||!pages.length)flush();
    return pages}
  finally{host.remove()}}
// วาดหน้ากระดาษลงในกล่องแสดงผล (#pp)
async function pgRender(P,html,meta){const seq=++PGSEQ;P.className='pages';P.innerHTML='<p class="pgload">กำลังจัดหน้า…</p>';
  const L=await paginate(html);if(seq!==PGSEQ)return;const n=L.length,th=$('#th')&&$('#th').checked?thn:x=>x,dt=fmtL(today());
  const tc='thm-'+PGT();P.innerHTML=L.map(({h,c},i)=>`<div class="sheet ${tc} ${c}" data-p="${i+1}">${i?`<div class="spn">- ${th(String(i+1))} -</div>`:''}<div class="paper pbody">${h}</div>
    <div class="sft"><span>${esc(meta.title||'')} · ${esc(D.cfg.school||'')}</span><span>พิมพ์ ${th(dt)} · หน้า ${th(String(i+1))}/${th(String(n))}</span></div></div>`).join('');
  const c=$('#pgc');if(c)c.textContent=`${n} หน้า`;window.__pages=n;pgFit(P)}
// มือถือ: ย่อทั้งชุดหน้าด้วย transform (เส้นตารางคมเท่ากันทุกเส้น) แล้วตั้งความสูงกล่องให้พอดี
function pgFit(P){P=P||$('#pp');const W=P&&P.parentElement;if(!W)return;P.style.transform='';W.style.height='';W.classList.remove('pgfit');
  const k=Math.min(1,(W.clientWidth-4)/(210*MM+8));if(k<1){P.style.transformOrigin='top left';P.style.width=(210*MM+8)+'px';P.style.transform=`scale(${k})`;W.classList.add('pgfit');W.style.height=Math.ceil(P.scrollHeight*k)+'px'}else{P.style.width='';P.style.transformOrigin=''}}
addEventListener('resize',()=>{const P=$('#pp.pages');if(P)pgFit(P)});
