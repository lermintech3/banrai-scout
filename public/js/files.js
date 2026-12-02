// ---------- ไฟล์แนบงาน (นอกจากรูป): ภารกิจ + บันทึกความดี  (ไฟล์นี้ files.js · att.js คือเช็กชื่อ) ----------
// เอกสาร PDF/Word · ตาราง Excel/CSV · งานนำเสนอ PowerPoint · ข้อความ · เสียง (mp3 m4a ogg wav …) · รูป (ย่อให้อัตโนมัติ)
// ขนาดและจำนวนตามที่ผู้ดูแลตั้ง (ค่าเริ่มต้น 2 ไฟล์ × 200 KB) · เก็บใน Google Drive ที่เดียวกับรูป
const FL_EXT={pdf:['📕','PDF'],doc:['📘','Word'],docx:['📘','Word'],xls:['📗','Excel'],xlsx:['📗','Excel'],csv:['📗','ตาราง'],ppt:['📙','PowerPoint'],pptx:['📙','PowerPoint'],txt:['📄','ข้อความ'],
  mp3:['🎵','เสียง'],m4a:['🎵','เสียง'],aac:['🎵','เสียง'],ogg:['🎵','เสียง'],opus:['🎵','เสียง'],wav:['🎵','เสียง'],weba:['🎵','เสียง'],amr:['🎵','เสียง'],jpg:['🖼️','รูป'],jpeg:['🖼️','รูป'],png:['🖼️','รูป'],gif:['🖼️','รูป'],webp:['🖼️','รูป']};
const FL_ACC=Object.keys(FL_EXT).map(e=>'.'+e).join(',')+',image/*';
const flExt=n=>((/\.([a-z0-9]{2,5})$/i.exec(n||'')||[])[1]||'').toLowerCase();
const flKB=s=>s<1024?'1 KB':Math.round(s/1024)+' KB';
const flsOf=v=>{try{const a=typeof v=='string'?JSON.parse(v||'[]'):v;return Array.isArray(a)?a.filter(f=>f&&f.id):[]}catch(e){return[]}};
const SFL={};   // ไฟล์ในฟอร์มที่กำลังกรอก: key → [{keep,n,s} | {n,s,d}]
// ช่องแนบไฟล์ในฟอร์มส่งงาน (att = {n, kb} จากผู้ดูแล)
function flBox(key,old,att){att=att||{n:2,kb:200};SFL[key]=flsOf(old).map(f=>({keep:f.id,n:f.n,s:f.s}));if(!att.n&&!SFL[key].length)return '';
  return `<div class="sfl" id="fl_${key}" data-n="${att.n}" data-kb="${att.kb}">${flList(key)}</div>${att.n?`<label class="drop sm fdrop" id="fd_${key}" ${SFL[key].length>=att.n?'style="display:none"':''}><span class="fdi">📎</span><span><b>แนบไฟล์งาน</b><small>ไม่บังคับ · ได้ ${att.n} ไฟล์ ไฟล์ละไม่เกิน ${att.kb} KB · PDF Word Excel PowerPoint ไฟล์เสียง รูป</small></span><input type="file" multiple accept="${FL_ACC}" onchange="flPick(this,'${key}')" hidden></label>`:''}`}
const flList=key=>(SFL[key]||[]).map((f,i)=>{const t=FL_EXT[flExt(f.n)]||['📎','ไฟล์'];return `<div class="flc"><span class="fli">${t[0]}</span><span class="fln"><b>${esc(f.n)}</b><small>${t[1]} · ${flKB(f.s)}${f.keep?' · ไฟล์เดิม':''}</small></span><button type="button" class="x" onclick="flDel('${key}',${i})" aria-label="เอาไฟล์ ${esc(f.n)} ออก">✕</button></div>`}).join('');
function flRe(key){const b=$('#fl_'+key);if(!b)return;b.innerHTML=flList(key);const d=$('#fd_'+key);if(d)d.style.display=SFL[key].length>=+b.dataset.n?'none':''}
function flDel(key,i){SFL[key].splice(i,1);flRe(key)}
const flRead=f=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result));r.onerror=()=>no(new Error('อ่านไฟล์ไม่ได้'));r.readAsDataURL(f)});
async function flPick(inp,key){const F=[...inp.files],b=$('#fl_'+key),max=+b.dataset.n,kb=+b.dataset.kb;inp.value='';
  for(const f of F){if(SFL[key].length>=max){toast(`แนบได้ไม่เกิน ${max} ไฟล์`);break}
    let n=f.name||'file',e=flExt(n);if(!e&&/^image\//.test(f.type)){e='jpg';n+='.jpg'}
    if(!FL_EXT[e]){toast(`ไฟล์ “${n}” ไม่รองรับ — ใช้ PDF Word Excel PowerPoint ไฟล์เสียง หรือรูป`);continue}
    try{let d;if(/^(jpe?g|png|webp|gif)$/.test(e)||/^image\/(jpeg|png|webp|heic|heif)/.test(f.type)){b.insertAdjacentHTML('beforeend','<p class="sub flw">กำลังย่อรูป…</p>');
        d=await toJpeg(f,Math.min(100,kb)*1024);n=n.replace(/\.[^.]+$/,'')+'.jpg';$$('#fl_'+key+' .flw').forEach(x=>x.remove())}
      else{if(f.size>kb*1024){toast(`ไฟล์ “${n}” ใหญ่ ${flKB(f.size)} เกิน ${kb} KB — ลองบันทึกเป็นไฟล์เล็กลง หรือถ่ายรูปงานแทน`);continue}d=await flRead(f)}
      SFL[key].push({n,d,s:Math.floor((d.length-d.indexOf(',')-1)*3/4)})}
    catch(err){$$('#fl_'+key+' .flw').forEach(x=>x.remove());toast(err.message)}}
  flRe(key)}
// รายการที่ส่งขึ้นเซิร์ฟเวอร์
const flOut=key=>(SFL[key]||[]).map(f=>f.keep?{keep:f.keep}:{name:f.n,data:f.d});
// แสดงไฟล์ที่แนบแล้ว (ครูและนักเรียน) → แตะเพื่อเปิด/ฟัง/ดาวน์โหลด
const flChips=v=>{const L=flsOf(v);return L.length?`<div class="fls">${L.map(f=>{const t=FL_EXT[flExt(f.n)]||['📎','ไฟล์'];return `<button type="button" class="flc fbt" data-fid="${esc(f.id)}" data-n="${esc(f.n)}" data-m="${esc(f.m||'')}" onclick="flOpen(this)"><span class="fli">${t[0]}</span><span class="fln"><b>${esc(f.n)}</b><small>${t[1]} · ${flKB(+f.s||0)}</small></span><span class="flgo">${/^audio/.test(f.m)?'▶ ฟัง':/^image/.test(f.m)?'ดู':/pdf$/.test(f.m)?'เปิด':'⬇'}</span></button>`}).join('')}</div>`:''};
const FLC={};
async function flOpen(b){const id=b.dataset.fid,n=b.dataset.n,m=b.dataset.m,w=/pdf$/.test(m)?window.open('','_blank'):null;b.classList.add('ld');
  try{if(!FLC[id])FLC[id]=fetch('/api/img/'+encodeURIComponent(id),{headers:MD=='student'?STH():HD()}).then(r=>{if(!r.ok)throw new Error('เปิดไฟล์ไม่ได้');return r.blob()}).then(x=>URL.createObjectURL(x));
    const u=await FLC[id];
    if(w){w.location.href=u}
    else if(/^(image|audio)\//.test(m)){const v=document.createElement('div');v.className='zm';v.innerHTML=(/^image/.test(m)?`<img src="${u}" alt="${esc(n)}">`:`<div class="zau"><b>🎵 ${esc(n)}</b><audio controls autoplay src="${u}"></audio></div>`)+`<div class="zmb"><a class="btn ghost" href="${u}" download="${esc(n)}">⬇ ดาวน์โหลด</a><button class="btn ghost">${ic('close','sm')} ปิด</button></div>`;
      v.onclick=e=>{if(e.target==v||e.target.closest('button'))v.remove()};document.body.appendChild(v)}
    else{const a=document.createElement('a');a.href=u;a.download=n;document.body.appendChild(a);a.click();a.remove();toast('ดาวน์โหลด “'+n+'” แล้ว')}}
  catch(e){delete FLC[id];if(w)w.close();toast(e.message||'เปิดไฟล์ไม่ได้')}finally{b.classList.remove('ld')}}
