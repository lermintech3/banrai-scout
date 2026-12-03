// งานนักเรียน (ฝั่งครู): ตรวจงาน · ภารกิจ · แบบทดสอบ · ใบสมัครกิจกรรม · กระดานดาว — ข้อมูลจาก /api/tw/*
let TW=null,TWT='rv',TWK='',TWU='',TWV='',TWN=24,TWQ='',ME=null,QE=null,TWO={};   // TWV: ''=รอตรวจ · 'done'=ตรวจแล้ว (ดูรูป/ข้อความที่นักเรียนส่งย้อนหลัง)
const TWTAB=[['rv','inbox','ตรวจงาน'],['nw','kid','ลงทะเบียนใหม่'],['ms','flag','ภารกิจ'],['au','clock','ภารกิจอัตโนมัติ'],['qz','quiz','แบบทดสอบ'],['rg','ac','ใบสมัคร'],['bd','leader','บอร์ดยศ / ดาว'],['cn','fire','ค่ายหมู่']];
const PCL=['#4D7CFE','#FF6B8B','#22C3A6','#FF8A3D','#8B5CF6','#2FBF6A','#FFB020','#0EA5E9'];
const SST={wait:['รอตรวจ','wn'],pass:['ผ่าน','ok'],back:['ส่งกลับแก้ไข','bad']};
const stPill=s=>{const x=SST[s]||['-','mu'];return `<span class="bd ${x[1]}">${x[0]}</span>`};
const gStars=()=>D.cfg.goodStars==null||D.cfg.goodStars===''?1:+D.cfg.goodStars;
// ส่งแจ้งเตือนที่ค้างในคิวให้หมด (ทำเบื้องหลัง ทีละ 10 เครื่องต่อคำขอ)
let PDR=0;async function pushDrain(){if(PDR||MODE!='api')return;PDR=1;try{for(let i=0;i<40;i++){const r=await fetch('/api/tw/flush',{method:'POST',headers:HD()});if(!r.ok)break;if(!(await r.json()).left)break}}catch(e){}PDR=0}
async function twq(m,p,b){let r;try{r=await fetch('/api/tw/'+p,{method:m,headers:HD(),body:b?JSON.stringify(b):undefined})}catch(e){throw new Error('เชื่อมต่อไม่ได้')}
  let j={};try{j=await r.json()}catch(e){}if(!r.ok)throw new Error(j.error||'ทำรายการไม่สำเร็จ');if(m!='GET')setTimeout(pushDrain,50);return j}
async function tw(t){if(t)TWT=t;ME=QE=AUE=null;
  if(MODE!='api')return M(head('งานนักเรียน','')+`<div class="card empty">${art('stw',PC.tw,'ห้องลูกเสือ')}<p class="sub">ห้องลูกเสือใช้ได้เมื่อเชื่อมฐานข้อมูล Cloudflare D1 แล้ว (โหมดทดลองไม่รองรับ)</p></div>`);
  M(head('งานนักเรียน','ตรวจงานจากห้องลูกเสือ · สร้างภารกิจและแบบทดสอบ · ยืนยันใบสมัครกิจกรรม<span id="pcnt"></span>')+'<div id="twb"><div class="card"><p class="sub" style="margin:0">กำลังโหลด…</p></div></div>');
  try{TW=await twq('GET','all')}catch(e){return $('#twb').innerHTML=`<div class="card"><p class="err">${esc(e.message)}</p><button class="btn" onclick="tw()">ลองใหม่</button></div>`}
  twSync();twR();$('#pcnt').innerHTML=` · ${ic('bell','sm')} นักเรียนเปิดแจ้งเตือนบนมือถือ ${TW.push||0} คน`}
// ตัวเลขรอตรวจบนเมนู
const nwTodo=()=>(TW.nw||[]).map(x=>D.mb.find(m=>m.id==x.mid)).filter(m=>m&&(!m.patrol||!uOf(m.unit)));
function twSync(){D.pend={s:TW.sb.filter(x=>x.st=='wait').length,g:TW.gd.filter(x=>x.st=='wait').length,r:TW.rg.filter(x=>x.st=='wait').length,n:nwTodo().length};D.stars=Object.fromEntries(TW.st.map(x=>[x.mid,x.t]));navR()}
function twR(){const c={rv:D.pend.s+D.pend.g,rg:D.pend.r,nw:D.pend.n};
  $('#twb').innerHTML=`<div class="tabs" role="tablist">${TWTAB.map(([k,i,t])=>`<button role="tab" class="${k==TWT?'on':''}" onclick="TWT='${k}';ME=QE=AUE=null;twR()">${ic(i,'sm')}<span>${t}</span>${c[k]?`<em class="nb">${c[k]}</em>`:''}</button>`).join('')}</div><div id="twc"></div>`;
  ({rv:twRv,nw:twNw,ms:twMs,au:twAu,qz:twQz,rg:twRg,bd:twBd,cn:twCn})[TWT]();imgs()}
const msOf=id=>TW.ms.find(x=>x.id==id);
const who1=m=>{const u=uOf(m.unit);return `<b>${esc(m.name)}</b> ${rkIcon((D.stars||{})[m.id]||0,rkMul(D.cfg),'rks')} <small class="mu-t">${esc(u?u.name:'ไม่มีกอง')}${m.patrol?' · '+esc(m.patrol):''}</small>`};
const unitTxt=L=>!L||!L.length?'ทุกกอง':L.map(id=>(uOf(id)||{}).name||'(ลบแล้ว)').join(', ');

// ---------- ตรวจงาน ----------
function twItems(){return[...TW.sb.map(x=>({k:'sub',x,m:mOf(x.mid),ms:msOf(x.mission)})),...TW.gd.map(x=>({k:'good',x,m:mOf(x.mid)}))]}
function twRv(){const A=twItems(),W=A.filter(o=>o.x.st=='wait'),R=A.filter(o=>o.x.st!='wait'),src=TWV?R:W,q=TWQ.trim().toLowerCase();
  const F=src.filter(o=>(!TWK||o.k==TWK)&&(!TWU||o.m.unit==TWU)&&(!q||String(o.m.name).toLowerCase().includes(q)||String(o.m.code||'').includes(q)||(o.ms&&String(o.ms.title).toLowerCase().includes(q))));
  const L=TWV?F.sort((a,b)=>String(b.x.rat||b.x.at).localeCompare(String(a.x.rat||a.x.at))):F.sort((a,b)=>String(a.x.at).localeCompare(String(b.x.at)));
  $('#twc').innerHTML=`<div class="card fbar"><div class="seg rvseg" role="tablist"><button role="tab" class="${TWV?'':'on'}" onclick="TWV='';TWN=24;twR()">${ic('inbox','sm')} รอตรวจ (${W.length})</button><button role="tab" class="${TWV?'on':''}" onclick="TWV='done';TWN=24;twR()">${ic('ok','sm')} ตรวจแล้ว (${R.length})</button></div>
   <div class="uchips" style="margin:0">${[['','ทั้งหมด'],['sub','ภารกิจ'],['good','บันทึกความดี']].map(([k,t])=>`<button class="btn sm ${TWK==k?'':'ghost'}" onclick="TWK='${k}';TWN=24;twR()">${t} (${src.filter(o=>!k||o.k==k).length})</button>`).join('')}</div>
   <select class="mini" onchange="TWU=this.value;TWN=24;twR()"><option value="">ทุกกอง</option>${opts(units().map(u=>[u.id,u.name]),TWU)}</select>
   ${TWV?`<input class="mini rvq" type="search" placeholder="ค้นชื่อ รหัส หรือภารกิจ" value="${esc(TWQ)}" oninput="TWQ=this.value;TWN=24;clearTimeout(window._rvq);window._rvq=setTimeout(()=>{twR();const e=$('.rvq');if(e){e.focus();e.setSelectionRange(e.value.length,e.value.length)}},350)">`:''}</div>
  ${!TWV?(L.length?L.map(rvCard).join(''):`<div class="card empty">${art('stw',PC.tw,'ตรวจครบแล้ว!')}<p class="sub">ไม่มีงานรอตรวจ${TWK||TWU?'ในตัวกรองนี้':''}</p>${R.length?`<button class="btn ghost" onclick="TWV='done';twR()">${ic('ok','sm')} ดูงานที่ตรวจแล้ว (${R.length})</button>`:''}</div>`)
   :(L.length?`<p class="sub rvdh">งานที่ตรวจแล้ว เรียงจากตรวจล่าสุด · แตะรูปเพื่อดูภาพใหญ่${TW.gd.length?' · บันทึกความดีแสดงย้อนหลัง 120 วัน':''}</p><div class="rvd">${L.slice(0,TWN).map(rvDone).join('')}</div>${L.length>TWN?`<div style="text-align:center"><button class="btn ghost" onclick="TWN+=24;twR()">ดูเพิ่ม (เหลืออีก ${L.length-TWN})</button></div>`:''}`
     :`<div class="card empty"><p class="sub">ยังไม่มีงานที่ตรวจแล้ว${TWK||TWU||TWQ?'ในตัวกรองนี้':''}</p></div>`)}`}
// การ์ดงานที่ตรวจแล้ว: รูป · ข้อความ · ไฟล์แนบ · ความเห็นครู · ผู้ตรวจ — ยังเปลี่ยนผลหรือลบได้
function rvDone(o){const{k,x,m}=o;
  return `<div class="card rvdc"><div class="rvh"><span class="rvk ${k}">${ic(k=='sub'?'flag':'heart','sm')} ${k=='sub'?'ภารกิจ':'ความดี'}</span>${stPill(x.st)}</div>
   <h3>${k=='sub'?esc(o.ms?o.ms.title:'(ภารกิจถูกลบ)'):'ความดีวันที่ '+fmtL(x.d)}</h3><div class="rvw">${who1(m)}</div>
   ${x.photo?`<div class="rvp sm"><img data-fid="${esc(x.photo)}" alt="รูปงานของ ${esc(m.name)}" onclick="zoom(this)"></div>`:''}
   ${x.txt?`<p class="rvt">${esc(x.txt)}</p>`:''}${flChips(x.files)}${!x.photo&&!x.txt&&!flsOf(x.files).length?'<p class="mu-t">(ไม่มีรูปหรือข้อความ)</p>':''}
   ${x.cmt?`<p class="note rvcm">${ic('edit','sm')} ครู: ${esc(x.cmt)}</p>`:''}
   <small class="mu-t">ส่ง ${esc(x.at)}${x.rat?` · ตรวจ ${esc(String(x.rat).slice(0,16))}`:''}${x.rv?` โดย ${esc(x.rv)}`:''}</small>
   <div class="acx rvda">${x.st=='pass'?`<button class="btn sm ghost" data-k="${k}" data-id="${esc(x.id)}" onclick="rvBack(this)" title="ยกเลิกผ่าน (ดาวจะถูกหักคืน)">↩ ส่งกลับแก้ไข</button>`:`<button class="btn sm ghost" data-k="${k}" data-id="${esc(x.id)}" onclick="rvPass(this)">${ic('ok','sm')} ให้ผ่าน</button>`}<button class="btn sm ghost red" data-k="${k}" data-id="${esc(x.id)}" onclick="rvDel(this)">${ic('del','sm')} ลบ</button></div></div>`}
function rvCard(o){const{k,x,m}=o,n=k=='sub'?(o.ms?+o.ms.stars||0:0):gStars();
  return `<div class="card rvc" data-k="${k}" data-id="${esc(x.id)}"><div class="rvh"><span class="rvk ${k}">${ic(k=='sub'?'flag':'heart','sm')} ${k=='sub'?'ภารกิจ':'บันทึกความดี'}</span><small class="mu-t">ส่งเมื่อ ${esc(x.at)}</small></div>
   <h3>${k=='sub'?esc(o.ms?o.ms.title:'(ภารกิจถูกลบ)'):'ความดีวันที่ '+fmtL(x.d)}</h3><div class="rvw">${ic(uOf(m.unit)&&uOf(m.unit).ty=='c'?'cub':'scout')}<div>${who1(m)}</div></div>
   ${x.photo?`<div class="rvp"><img data-fid="${esc(x.photo)}" alt="รูปงานของ ${esc(m.name)}" onclick="zoom(this)"></div>`:''}
   ${x.txt?`<p class="rvt">${esc(x.txt)}</p>`:''}${flChips(x.files)}${x.cmt?`<p class="note">ความเห็นครั้งก่อน: ${esc(x.cmt)}</p>`:''}
   <textarea class="rvm" rows="2" placeholder="ความเห็นถึงนักเรียน (ต้องใส่เมื่อส่งกลับแก้ไข)"></textarea>
   <div class="rva"><button class="btn big okb" onclick="rvDo(this,1)">${ic('ok','sm')} ผ่าน${n?` +${n} ดาว`:''}</button><button class="btn big ghost red" onclick="rvDo(this,0)">↩ ส่งกลับแก้ไข</button></div></div>`}
function twFind(k,id){return(k=='good'?TW.gd:TW.sb).find(x=>x.id==id)}
async function rvDo(b,ok){const c=b.closest('.rvc'),k=c.dataset.k,id=c.dataset.id,t=c.querySelector('.rvm'),cmt=t.value.trim();
  if(!ok&&!cmt){toast('เขียนความเห็นบอกนักเรียนว่าต้องแก้อะไร');t.focus();return}
  c.querySelectorAll('button').forEach(x=>x.disabled=true);
  try{const j=await twq('POST','review',{kind:k,id,ok:!!ok,cmt});const x=twFind(k,id);if(x){x.st=ok?'pass':'back';x.cmt=cmt;x.rv=j.rv||x.rv;x.rat=today()+' '+new Date().toTimeString().slice(0,5)}
    if(ok&&j.stars){const s=TW.st.find(z=>z.mid==x.mid);s?s.t+=j.stars:TW.st.push({mid:x.mid,t:j.stars})}
    toast(`${ok?`ผ่านแล้ว${j.stars?` · ให้ ${j.stars} ดาว`:''}`:'ส่งกลับให้นักเรียนแก้ไขแล้ว'} · ดูย้อนหลังได้ที่ “ตรวจแล้ว”`);c.classList.add('gone');setTimeout(()=>{twSync();twR()},260)}
  catch(e){toast(e.message);c.querySelectorAll('button').forEach(x=>x.disabled=false)}}
async function rvBack(b){const k=b.dataset.k,id=b.dataset.id,cmt=prompt('ส่งกลับให้แก้ไข (ดาวที่ให้ไปจะถูกหักคืน)\nความเห็นถึงนักเรียน:');if(!cmt||!cmt.trim())return;
  try{await twq('POST','review',{kind:k,id,ok:false,cmt:cmt.trim()});toast('ส่งกลับแล้ว');tw()}catch(e){toast(e.message)}}
async function rvPass(b){const k=b.dataset.k,id=b.dataset.id;if(!confirm('ให้งานนี้ผ่าน? นักเรียนจะได้ดาวตามที่กำหนด'))return;
  try{const j=await twq('POST','review',{kind:k,id,ok:true,cmt:''});toast(`ผ่านแล้ว${j.stars?` · ให้ ${j.stars} ดาว`:''}`);tw()}catch(e){toast(e.message)}}
async function rvDel(b){const k=b.dataset.k,id=b.dataset.id;if(!confirm('ลบงานนี้? รูปใน Google Drive และดาวที่ได้จากงานนี้จะถูกลบด้วย'))return;
  try{await twq('DELETE',k+'/'+encodeURIComponent(id));toast('ลบแล้ว');tw()}catch(e){toast(e.message)}}

// ---------- ภารกิจ ----------
function twMs(){const e=ME||{title:'',body:'',units:[],stars:1,due:'',photo:1,active:1},U=new Set(e.units||[]);
  $('#twc').innerHTML=`<div class="card" id="msf"><h3>${ic(ME?'edit':'plus')} ${ME&&ME.id?'แก้ไขภารกิจ':'สร้างภารกิจใหม่'}</h3><div class="fm">
   <label class="w">ชื่อภารกิจ<input id="q1" value="${esc(e.title)}" placeholder="เช่น ผูกเงื่อนพิรอดแล้วถ่ายรูปส่งครู"></label>
   <label class="w">รายละเอียด / สิ่งที่ต้องทำ<textarea id="q2" rows="3" placeholder="อธิบายให้นักเรียนเข้าใจว่าต้องทำอะไร ส่งอะไร">${esc(e.body)}</textarea></label>
   <label>จำนวนดาวเมื่อผ่าน<input id="q3" type="number" min="0" max="50" value="${esc(e.stars)}"></label><label>วันส่ง (ไม่บังคับ)<input id="q4" type="date" value="${esc(e.due)}"></label>
   <label>รูปภาพ<select id="q5">${opts([['1','ต้องแนบรูป'],['0','ไม่บังคับแนบรูป']],e.photo?'1':'0')}</select></label><label>สถานะ<select id="q6">${opts([['1','เปิดให้ทำ'],['0','ปิด (นักเรียนไม่เห็น)']],e.active?'1':'0')}</select></label></div>
   <div class="row1">กองที่ทำได้ <small>(ไม่เลือกเลย = ทุกกอง)</small></div><div class="uchips">${units().map(u=>`<label class="chip"><input type="checkbox" class="qU" value="${u.id}" ${U.has(u.id)?'checked':''}><span>${TYI[u.ty]||''} ${esc(u.name)}</span></label>`).join('')}</div>
   <p><button class="btn" onclick="msSave()">${ic('save','sm')} บันทึกภารกิจ</button>${ME?` <button class="btn ghost" onclick="ME=null;twR()">ยกเลิก</button>`:''}</p></div>
  ${TW.ms.length?TW.ms.filter(z=>z.active).map(msCard).join('')+(TW.ms.some(z=>!z.active)?`<details class="card msoff"><summary>${ic('list','sm')} ภารกิจที่ปิดแล้ว (${TW.ms.filter(z=>!z.active).length})</summary>${TW.ms.filter(z=>!z.active).map(msCard).join('')}</details>`:''):`<div class="card empty">${art('smis',PC.mis,'ภารกิจแรก!')}<p class="sub">ยังไม่มีภารกิจ — สร้างจากฟอร์มด้านบน</p></div>`}`}
function msCard(z){const S=TW.sb.filter(s=>s.mission==z.id),n=st=>S.filter(s=>s.st==st).length,od=z.due&&today()>z.due;
  return `<div class="card msc ${z.active?'':'off'}"><div class="ab"><div><h3 style="margin:0">${ic('flag')} ${esc(z.title)}</h3><small class="mu-t">${z.auto?`<span class="bd au">${z.auto[0]=='y'?'📅 วันสำคัญ':'🔁 อัตโนมัติ'}</span> `:''}${esc(unitTxt(z.units))}</small></div><span>${z.active?'<span class="bd ok">เปิดอยู่</span>':'<span class="bd mu">ปิด</span>'}</span></div>
   ${z.body?`<p class="smb">${esc(z.body)}</p>`:''}<div class="smi"><span>${ic('star','sm')} ${z.stars} ดาว</span>${z.due?`<span class="${od?'od':''}">${ic('cal','sm')} ส่งภายใน ${fmt(z.due)}</span>`:''}${z.photo?`<span>${ic('cam','sm')} ต้องแนบรูป</span>`:''}<span>ส่งแล้ว ${S.length} · รอตรวจ ${n('wait')} · ผ่าน ${n('pass')}${n('back')?` · แก้ไข ${n('back')}`:''}</span></div>
   <div class="acx" style="padding:8px 0 0"><button class="btn sm ghost" onclick="msEdit('${z.id}')">${ic('edit','sm')} แก้ไข</button><button class="btn sm ghost" onclick="msOn('${z.id}')">${z.active?'ปิดภารกิจ':'เปิดภารกิจ'}</button>${S.length?`<button class="btn sm ghost" onclick="TWO['${z.id}']=!TWO['${z.id}'];twR()">${ic('list','sm')} งานที่ส่ง (${S.length})</button>`:''}<button class="btn sm ghost red" onclick="msDel('${z.id}')">${ic('del','sm')} ลบ</button></div>
   ${TWO[z.id]&&S.length?`<div class="sbl">${S.sort((a,b)=>String(b.at).localeCompare(String(a.at))).map(s=>`<div class="sbi">${s.photo?`<img data-fid="${esc(s.photo)}" alt="" onclick="zoom(this)">`:`<span class="nop">${ic('list')}</span>`}<div>${who1(mOf(s.mid))} ${stPill(s.st)}<p>${esc(s.txt)||'<span class="mu-t">(ไม่มีข้อความ)</span>'}</p>${flChips(s.files)}<small class="mu-t">ส่ง ${esc(s.at)}${s.cmt?' · ครู: '+esc(s.cmt):''}</small></div></div>`).join('')}</div>`:''}</div>`}
function msEdit(id){ME={...msOf(id)};twR();scrollTo(0,0)}
async function msSave(){const t=$('#q1').value.trim();if(!t)return toast('กรุณาใส่ชื่อภารกิจ');
  const z={...(ME||{}),title:t,body:$('#q2').value.trim(),stars:+$('#q3').value||0,due:$('#q4').value,photo:$('#q5').value=='1'?1:0,active:$('#q6').value=='1'?1:0,units:$$('.qU:checked').map(i=>i.value)};
  try{await twq('POST','mission',z);toast('บันทึกภารกิจแล้ว');tw('ms')}catch(e){toast(e.message)}}
async function msOn(id){const z=msOf(id);try{await twq('POST','mission',{...z,active:z.active?0:1});z.active=z.active?0:1;twR()}catch(e){toast(e.message)}}
async function msDel(id){const z=msOf(id),n=TW.sb.filter(s=>s.mission==id).length;if(!confirm(`ลบภารกิจ "${z.title}"?${n?`\nงานที่นักเรียนส่ง ${n} ชิ้นและรูปใน Google Drive จะถูกลบด้วย (ดาวที่ได้ไปแล้วยังอยู่)`:''}`))return;
  try{await twq('DELETE','mission/'+encodeURIComponent(id));toast('ลบภารกิจแล้ว');tw('ms')}catch(e){toast(e.message)}}

// ---------- แบบทดสอบ ----------
const QTY={'':'ทุกประเภท',c:'ลูกเสือสำรอง',s:'ลูกเสือสามัญ'};
function twQz(){if(QE)return qeR();
  $('#twc').innerHTML=`<div class="card ab"><div><h3 style="margin:0">${ic('quiz')} ชุดข้อสอบ ${TW.qz.length} ชุด</h3><small class="mu-t">ปรนัย 4 ตัวเลือก · นักเรียนทำได้หลายครั้ง เก็บคะแนนสูงสุด ได้ดาวครั้งแรกที่ผ่าน</small></div><button class="btn" onclick="qeOpen()">${ic('plus','sm')} สร้างชุดข้อสอบ</button></div>
  ${TW.qz.map(z=>{const T=TW.qt.filter(t=>t.quiz==z.id),ps=T.filter(t=>t.passed).length;return `<div class="card msc ${z.active?'':'off'}">
   ${z.sample?`<p class="note warn smp">${ic('warn','sm')} ตัวอย่าง ครูควรตรวจเนื้อหาก่อนใช้ — กดแก้ไขเพื่อตรวจ/ปรับข้อสอบ แล้วจึงเปิดให้นักเรียนทำ</p>`:''}
   <div class="ab"><div><h3 style="margin:0">${esc(z.title)}</h3><small class="mu-t">${QTY[z.ty]||'ทุกประเภท'} · ${z.qs.length} ข้อ · ผ่านเมื่อได้ ${z.pass}% ขึ้นไป · ${ic('star','sm')} ${z.stars} ดาว</small></div>
   <label class="tg"><input type="checkbox" ${z.active?'checked':''} onchange="qzOn('${z.id}',this.checked)"><span></span>${z.active?'เปิดให้ทำ':'ปิดอยู่'}</label></div>
   <div class="smi"><span>${ic('users','sm')} ทำแล้ว ${T.length} คน</span><span>${ic('ok','sm')} ผ่าน ${ps} คน</span></div>
   <div class="acx" style="padding:8px 0 0"><button class="btn sm ghost" onclick="qeOpen('${z.id}')">${ic('edit','sm')} แก้ไข/ตรวจข้อสอบ</button>${T.length?`<button class="btn sm ghost" onclick="TWO['q${z.id}']=!TWO['q${z.id}'];twR()">${ic('list','sm')} ผลสอบ</button>`:''}<button class="btn sm ghost red" onclick="qzDel('${z.id}')">${ic('del','sm')} ลบ</button></div>
   ${TWO['q'+z.id]&&T.length?`<div class="wrap"><table class="tb"><thead><tr><th>ชื่อ</th><th class="c">คะแนนสูงสุด</th><th class="c">ทำ (ครั้ง)</th><th>ผล</th></tr></thead><tbody>${T.map(t=>({t,m:mOf(t.mid)})).sort((a,b)=>byTh(a.m.unit,b.m.unit)||byTh(a.m.name,b.m.name)).map(({t,m})=>`<tr><td>${who1(m)}</td><td class="c">${t.best}/${t.total}</td><td class="c">${t.tries}</td><td>${t.passed?'<span class="bd ok">ผ่าน</span>':'<span class="bd mu">ยังไม่ผ่าน</span>'}</td></tr>`).join('')}</tbody></table></div>`:''}</div>`}).join('')}`}
function qeOpen(id){const z=id&&TW.qz.find(x=>x.id==id);QE=z?JSON.parse(JSON.stringify(z)):{title:'',ty:'',pass:60,stars:1,active:0,qs:[{q:'',c:['','','',''],a:0}]};twR();scrollTo(0,0)}
function qeSync(){if(!$('#qe'))return;QE.title=$('#e1').value;QE.ty=$('#e2').value;QE.pass=+$('#e3').value||60;QE.stars=+$('#e4').value||0;QE.active=$('#e5').checked?1:0;
  QE.qs=$$('#qe .qb').map((b,i)=>({q:b.querySelector('.qq').value,c:[...b.querySelectorAll('.qc')].map(x=>x.value),a:+((b.querySelector('input[type=radio]:checked')||{}).value||0)}))}
function qeR(){$('#twc').innerHTML=`<div class="card" id="qe"><div class="ab"><h3 style="margin:0">${ic('quiz')} ${QE.id?'แก้ไขชุดข้อสอบ':'สร้างชุดข้อสอบ'}</h3><button class="btn sm ghost" onclick="QE=null;twR()">${ic('back','sm')} กลับ</button></div>
  ${QE.sample?`<p class="note warn">${ic('warn','sm')} ตัวอย่าง ครูควรตรวจเนื้อหาก่อนใช้ — ตรวจคำถาม ตัวเลือก และเฉลยทุกข้อ เมื่อบันทึกแล้วป้ายตัวอย่างจะหายไป</p>`:''}
  <div class="fm"><label class="w">ชื่อชุดข้อสอบ<input id="e1" value="${esc(QE.title)}" placeholder="เช่น กฎและคำปฏิญาณลูกเสือ"></label><label>สำหรับ<select id="e2">${opts(Object.entries(QTY),QE.ty||'')}</select></label>
  <label>เกณฑ์ผ่าน (ร้อยละ)<input id="e3" type="number" min="1" max="100" value="${esc(QE.pass)}"></label><label>ดาวเมื่อผ่านครั้งแรก<input id="e4" type="number" min="0" max="50" value="${esc(QE.stars)}"></label>
  <label><span><input type="checkbox" id="e5" style="width:auto" ${QE.active?'checked':''}> เปิดให้นักเรียนทำ</span></label></div>
  ${QE.qs.map((q,i)=>`<div class="qb"><div class="ab"><b>ข้อ ${i+1}</b>${QE.qs.length>1?`<button class="btn sm ghost red" onclick="qeSync();QE.qs.splice(${i},1);qeR()">${ic('del','sm')} ลบข้อ</button>`:''}</div>
   <textarea class="qq" rows="2" placeholder="คำถาม">${esc(q.q)}</textarea><div class="qcs">${[0,1,2,3].map(k=>`<label class="qcr ${+q.a==k?'on':''}"><input type="radio" name="qa${i}" value="${k}" ${+q.a==k?'checked':''} onchange="this.closest('.qcs').querySelectorAll('.qcr').forEach(l=>l.classList.toggle('on',l.contains(this)))" title="ข้อนี้ถูก"><span>${'กขคง'[k]}</span><input class="qc" value="${esc(q.c[k]||'')}" placeholder="ตัวเลือก ${'กขคง'[k]}"></label>`).join('')}</div><small class="mu-t">กดวงกลมหน้าตัวเลือกที่ถูกต้อง</small></div>`).join('')}
  <p><button class="btn ghost" onclick="qeSync();QE.qs.push({q:'',c:['','','',''],a:0});qeR()">${ic('plus','sm')} เพิ่มข้อ</button></p>
  <div class="savebar"><button class="btn big" onclick="qeSave()">${ic('save','sm')} บันทึกชุดข้อสอบ</button></div></div>`}
async function qeSave(){qeSync();if(!QE.title.trim())return toast('กรุณาใส่ชื่อชุดข้อสอบ');const bad=QE.qs.findIndex(q=>!q.q.trim()||q.c.some(c=>!c.trim()));if(bad>=0)return toast(`ข้อ ${bad+1} ยังกรอกไม่ครบ (คำถาม + 4 ตัวเลือก)`);
  try{await twq('POST','quiz',QE);toast('บันทึกชุดข้อสอบแล้ว');QE=null;tw('qz')}catch(e){toast(e.message)}}
async function qzOn(id,on){try{await twq('POST','quizon',{id,active:on?1:0});TW.qz.find(z=>z.id==id).active=on?1:0;toast(on?'เปิดให้นักเรียนทำแล้ว':'ปิดแบบทดสอบแล้ว');twR()}catch(e){toast(e.message)}}
async function qzDel(id){const z=TW.qz.find(x=>x.id==id);if(!confirm(`ลบชุดข้อสอบ "${z.title}"? คะแนนสอบของนักเรียนจะถูกลบด้วย (ดาวที่ได้ไปแล้วยังอยู่)`))return;try{await twq('DELETE','quiz/'+encodeURIComponent(id));tw('qz')}catch(e){toast(e.message)}}

// ---------- ใบสมัครกิจกรรม ----------
function twRg(){const A=D.ac.filter(a=>(ainfo(a).reg||{}).on||TW.rg.some(r=>r.act==a.id)).sort((a,b)=>String(b.d1).localeCompare(String(a.d1)));
  $('#twc').innerHTML=(A.length?A.map(a=>{const R=ainfo(a).reg||{},L=TW.rg.filter(r=>r.act==a.id).map(r=>({r,m:mOf(r.mid)})).sort((p,q)=>(p.r.st=='wait'?0:1)-(q.r.st=='wait'?0:1)||byTh(p.m.unit,q.m.unit)||byTh(p.m.name,q.m.name)),w=L.filter(o=>o.r.st=='wait');
    return `<div class="card"><div class="ab"><div><h3 style="margin:0">${ic('ac')} ${esc(a.title)}</h3><small class="mu-t">${fmt(a.d1)}${a.place?' · '+esc(a.place):''} · ${R.on?(R.close?`ปิดรับ ${fmt(R.close)}`:'เปิดรับสมัคร'):'ปิดรับสมัครแล้ว'} · รับ ${+R.max?R.max+' คน':'ไม่จำกัด'} · ${esc(unitTxt(R.units))}</small></div>
     <span>${w.length>1?`<button class="btn sm" onclick="rgDo(${JSON.stringify(w.map(o=>o.r.id)).replace(/"/g,'&quot;')},1)">${ic('ok','sm')} ยืนยันทั้งหมด (${w.length})</button> `:''}<button class="btn sm ghost" onclick="go('ac',0,'${a.id}')">${ic('edit','sm')} ตั้งค่า</button></span></div>
     <p class="sub" style="margin:4px 0 8px">สมัคร ${L.length} คน · ยืนยันแล้ว ${L.length-w.length} · รอยืนยัน ${w.length}</p>
     ${L.length?`<div class="wrap"><table class="tb"><tbody>${L.map(({r,m})=>`<tr><td>${who1(m)}<br><small class="mu-t">สมัคร ${esc(r.at)}</small></td><td>${r.st=='ok'?'<span class="bd ok">ยืนยันแล้ว</span>':'<span class="bd wn">รอยืนยัน</span>'}</td><td style="white-space:nowrap;text-align:right">${r.st=='ok'?`<button class="btn sm ghost red" data-id="${esc(r.id)}" onclick="rgDo([this.dataset.id],0,1)">ยกเลิก</button>`:`<button class="btn sm" data-id="${esc(r.id)}" onclick="rgDo([this.dataset.id],1)">${ic('ok','sm')} ยืนยัน</button> <button class="btn sm ghost red" data-id="${esc(r.id)}" onclick="rgDo([this.dataset.id],0)">ไม่รับ</button>`}</td></tr>`).join('')}</tbody></table></div>`:'<p class="sub">ยังไม่มีผู้สมัคร</p>'}</div>`}).join('')
   :`<div class="card empty">${art('sreg',PC.reg,'เปิดรับสมัคร')}<p class="sub">ยังไม่มีกิจกรรมที่เปิดรับสมัคร — เปิดได้ที่เมนู กิจกรรม/ค่าย → หัวข้อ “เปิดรับสมัคร”</p><button class="btn" onclick="go('ac')">ไปที่ กิจกรรม/ค่าย</button></div>`)}
async function rgDo(ids,ok,was){if(!ok&&!confirm(was?'ยกเลิกการเข้าร่วมของนักเรียนคนนี้? ชื่อจะถูกเอาออกจากรายชื่อผู้เข้าร่วมกิจกรรม':'ไม่รับใบสมัครนี้?'))return;
  try{const j=await twq('POST','reg',{ids,ok:!!ok});Object.entries(j.mids||{}).forEach(([a,L])=>{const x=D.ac.find(z=>z.id==a);if(x)x.mids=L});
    ids.forEach(id=>{const r=TW.rg.find(x=>x.id==id);if(!r)return;if(ok)r.st='ok';else TW.rg=TW.rg.filter(x=>x.id!=id)});toast(ok?`ยืนยันแล้ว ${ids.length} คน · ชื่อเข้ารายชื่อผู้เข้าร่วมแล้ว`:'เรียบร้อย');twSync();twR()}catch(e){toast(e.message)}}

// ---------- กระดานดาว (ยอดรวมรายหมู่) ----------
let TBV='rk';
function twBd(){const S=Object.fromEntries(TW.st.map(x=>[x.mid,+x.t||0])),mu=rkMul(D.cfg);D.stars={...(D.stars||{}),...S};
  const seg=`<div class="seg sbseg">${[['rk','บอร์ดระดับยศ'],['pt','ดาวรายหมู่']].map(([k,t])=>`<button class="${TBV==k?'on':''}" onclick="TBV='${k}';twBd()">${t}</button>`).join('')}</div>`;
  if(TBV=='rk')return $('#twc').innerHTML=seg+`<p class="note" style="margin:0 0 14px">ยศมาจากดาวสะสมทั้งหมดของนักเรียน (ยศไม่มีวันลด) · นักเรียนเห็นบอร์ดของกองตัวเอง แต่ไม่เห็นจำนวนดาวของเพื่อน · ปรับความเร็วการเลื่อนยศได้ที่ ตั้งค่า</p>
    ${units().map(u=>`<div class="card"><div class="ab"><h3 style="margin:0">${TYI[u.ty]||''} ${esc(u.name)}</h3><span class="bd gd">${mbOf(u.id).length} คน</span></div>${rkBoard(mbOf(u.id).map(m=>({id:m.id,name:m.name,sex:m.sex,p:m.patrol||'',t:S[m.id]||0,av:''})),mu,{stars:1})}</div>`).join('')||noUnit()}${rkLegend(mu)}`;
  $('#twc').innerHTML=seg+`<p class="note" style="margin:0 0 14px">กระดานดาวแสดงยอดรวมของแต่ละหมู่ · ดาวรายคนดูได้ที่ ทะเบียนลูกเสือ</p><div class="g2">${units().map(u=>{const g={};mbOf(u.id).forEach(m=>{const k=m.patrol||'ยังไม่มีหมู่';g[k]=g[k]||{n:0,t:0};g[k].n++;g[k].t+=S[m.id]||0});
    return `<div class="card">${pBoard(u.name,Object.entries(g).map(([p,v])=>({p,...v})))}</div>`}).join('')||noUnit()}</div>`}
// แถบดาวรายหมู่ (ใช้ร่วมกับฝั่งนักเรียน)
function pBoard(title,L,mine){L=[...L].sort((a,b)=>b.t-a.t||byTh(a.p,b.p));const mx=Math.max(1,...L.map(x=>x.t)),tot=L.reduce((a,x)=>a+x.t,0);
  return `<div class="ab"><h3 style="margin:0">${ic('star')} ${esc(title)}</h3><span class="bd gd">รวม ${tot} ดาว</span></div>${L.length?L.map((x,i)=>`<div class="pb ${mine!=null&&x.p==(mine||'ยังไม่มีหมู่')?'me':''}"><span class="pf" style="--c:${PCL[i%PCL.length]}"></span><div class="pbn"><b>${esc(x.p||'ยังไม่มีหมู่')}</b><small>${x.n} คน${mine!=null&&x.p==(mine||'ยังไม่มีหมู่')?' · หมู่ของเรา':''}</small></div><div class="pbb"><i style="width:${Math.round(x.t/mx*100)}%;background:${PCL[i%PCL.length]}"></i></div><b class="pbt">${ic('star','sm')} ${x.t}</b></div>`).join(''):'<p class="sub">ยังไม่มีลูกเสือในกอง</p>'}`}

// ---------- นักเรียนที่ลงทะเบียนเอง: ครูจัดกอง/หมู่ ----------
function twNw(){const L=(TW.nw||[]).map(x=>({x,m:D.mb.find(m=>m.id==x.mid)})).filter(o=>o.m),todo=L.filter(o=>!o.m.patrol||!uOf(o.m.unit));
  $('#twc').innerHTML=`<p class="note" style="margin:0 0 14px">นักเรียนที่ลงทะเบียนเองในห้องลูกเสือ เข้าใช้งานได้ทันที · ครูจัดกองและหมู่ให้ตรงนี้ (เลือกแล้วบันทึกทันที) · แก้ชื่อ/รหัสได้ที่ ทะเบียนลูกเสือ${ADM()?'':' · ลบรายชื่อได้เฉพาะผู้ดูแล'}</p>
  ${dupBar()}${units().length?'':`<p class="note warn">${ic('warn','sm')} ยังไม่มีกองลูกเสือ — ผู้ดูแลสร้างกองได้ที่เมนู กองและผู้กำกับ (ปุ่ม “สร้างกองตามชั้น ป.1–ป.6”) แล้วนักเรียนจะถูกจัดเข้ากองตามชั้นให้อัตโนมัติ</p>`}
  ${L.length?`<div class="card"><div class="ab"><h3 style="margin:0">${ic('kid')} ลงทะเบียนเอง ${L.length} คน</h3>${todo.length?`<span class="bd wn">ยังไม่ได้จัดหมู่ ${todo.length} คน</span>`:'<span class="bd ok">จัดครบแล้ว</span>'}</div>
   <div class="wrap"><table class="tb nwt"><thead><tr><th>ชื่อ-สกุล</th><th>รหัส</th><th>ชั้น</th><th>กอง</th><th>หมู่</th><th></th></tr></thead><tbody>${L.map(o=>({...o,q:!o.m.patrol||!uOf(o.m.unit)?0:1})).sort((a,b)=>a.q-b.q||String(b.x.updated).localeCompare(String(a.x.updated))).map(({x,m})=>{const u=uOf(m.unit),ty=u?u.ty:(+String(m.cls).replace(/\D/g,'').slice(0,1)<=3?'c':'s'),au=u?m.unit:autoU(m.cls);
    return `<tr class="${!m.patrol||!u?'nwq':''}"><td data-l=""><b>${esc(m.name)}</b><br><small class="mu-t">ลงทะเบียน ${esc(x.updated)}</small>${(d=>d.length?`<br><button class="btn sm dupb" onclick="dupOpen('${m.id}')">${ic('users','sm')} อาจซ้ำกับ ${esc(d[0][0].id==m.id?d[0][1].name:d[0][0].name)} · รวม</button>`:'')(dupPairs(m.id))}</td><td data-l="รหัส">${esc(m.code)}</td><td data-l="ชั้น">${esc(m.cls)}</td>
     <td data-l="กอง"><select class="mini" onchange="nwSet('${m.id}','unit',this.value)"><option value="">— เลือกกอง —</option>${opts(units().map(z=>[z.id,z.name]),u?m.unit:au)}</select></td>
     <td data-l="หมู่">${patSel(u||uOf(autoU(m.cls))||{ty},m.patrol,`(v=>v!=null&&nwSet('${m.id}','patrol',v))(patAsk(this))`)}</td>
     <td style="white-space:nowrap">${ADM()?`<button class="btn sm ghost red" onclick="nwDel('${m.id}')">${ic('del','sm')} ลบ</button>`:''}</td></tr>`}).join('')}</tbody></table></div></div>`
   :`<div class="card empty">${art('smb',PC.mb,'ยังไม่มีใครลงทะเบียน')}<p class="sub">ให้นักเรียนเปิดเว็บ → “ฉันเป็นนักเรียน” → “ลงทะเบียนครั้งแรก”</p></div>`}`}
async function nwSet(id,k,v){const m={...D.mb.find(x=>x.id==id)};m[k]=v;if(k=='unit'&&!v)return;
  if(k=='patrol'&&!uOf(m.unit)){const au=autoU(m.cls);if(au)m.unit=au}
  if(await put('mb',m)){toast(k=='unit'?'จัดเข้ากองแล้ว':'จัดหมู่แล้ว');twSync();twR()}}
async function nwDel(id){const m=mOf(id);if(!confirm(`ลบ ${m.name} ออกจากทะเบียน?\nงานที่ส่ง ดาว และรูปของคนนี้จะถูกลบด้วย`))return;if(await del('mb',id)){TW.nw=TW.nw.filter(x=>x.mid!=id);toast('ลบแล้ว');twSync();twR()}}

// ---------- ภารกิจอัตโนมัติ: กิจวัตรรายสัปดาห์ / วาระวันสำคัญรายปี (ระบบสร้างภารกิจ + แจ้งเตือนให้เองตามรอบ) ----------
const WDN=['อาทิตย์','จันทร์','อังคาร','พุธ','พฤหัสบดี','ศุกร์','เสาร์'],WDS=['อา.','จ.','อ.','พ.','พฤ.','ศ.','ส.'];
// แม่แบบให้เลือก (ครูแก้ข้อความได้ก่อนบันทึก)
const AUP=[
 {kind:'week',title:'ทำความดีที่บ้านวันหยุด',body:'วันเสาร์–อาทิตย์นี้ทำความดีที่บ้านอย่างน้อย 1 อย่าง เช่น ช่วยพ่อแม่ทำอาหาร ดูแลน้อง ไหว้ขอบคุณผู้ใหญ่ แล้วเล่าว่าทำอะไร ใครได้ประโยชน์ พร้อมรูปถ่าย',stars:2,photo:1,wd:6,span:2},
 {kind:'week',title:'ช่วยงานบ้านวันหยุด',body:'ช่วยงานบ้านอย่างน้อย 1 อย่าง เช่น กวาดบ้าน ล้างจาน พับผ้า ตากผ้า ถ่ายรูปตอนทำส่งครู',stars:2,photo:1,wd:6,span:2},
 {kind:'week',title:'ดูแลต้นไม้และสัตว์เลี้ยง',body:'ลูกเสือมีความเมตตากรุณาต่อสัตว์ — วันหยุดนี้รดน้ำต้นไม้ หรือให้อาหาร/อาบน้ำสัตว์เลี้ยง ถ่ายรูปส่งครู',stars:1,photo:1,wd:6,span:2},
 {kind:'week',title:'ลูกเสือรักษ์บ้าน: เก็บและคัดแยกขยะ',body:'เก็บขยะรอบบ้านและคัดแยก (ขวด กระป๋อง เศษอาหาร) ถ่ายรูปก่อนและหลังทำส่งครู',stars:2,photo:1,wd:0,span:1},
 {kind:'week',title:'ออมเงินประจำสัปดาห์',body:'ลูกเสือเป็นผู้มัธยัสถ์ — สัปดาห์นี้เก็บออมได้เท่าไร และใช้เงินกับอะไรบ้าง เขียนเล่าสั้น ๆ',stars:1,photo:0,wd:5,span:3},
 {kind:'year',title:'วันสงกรานต์: รดน้ำขอพรผู้ใหญ่',body:'รดน้ำขอพรพ่อแม่ ปู่ย่าตายาย หรือผู้ใหญ่ที่เคารพ ถ่ายรูปส่งครู',stars:3,photo:1,md:'04-13',pre:0,span:3},
 {kind:'year',title:'วันสิ่งแวดล้อมโลก: ปลูกต้นไม้หรือเก็บขยะ',body:'ปลูกต้นไม้ 1 ต้น หรือเก็บขยะในชุมชน ถ่ายรูปส่งครู',stars:2,photo:1,md:'06-05',pre:0,span:3},
 {kind:'year',title:'วันสถาปนาลูกเสือแห่งชาติ',body:'ทำความดีเพื่อผู้อื่น 1 อย่างในวันลูกเสือ หรือเขียนเล่าว่าเราภูมิใจอะไรที่ได้เป็นลูกเสือ',stars:2,photo:0,md:'07-01',pre:0,span:3},
 {kind:'year',title:'วันแม่แห่งชาติ: ทำการ์ดหรือช่วยงานแม่',body:'ทำการ์ดให้แม่ (หรือผู้ที่ดูแลเรา) หรือช่วยงานบ้านแทนแม่ 1 วัน ถ่ายรูปส่งครู',stars:3,photo:1,md:'08-12',pre:1,span:3},
 {kind:'year',title:'วันพระมหาธีรราชเจ้า: ระลึกถึงผู้ก่อตั้งลูกเสือไทย',body:'เขียนเล่าหรือวาดภาพสิ่งที่รู้เกี่ยวกับรัชกาลที่ 6 ผู้ทรงตั้งกองลูกเสือไทย',stars:2,photo:0,md:'11-25',pre:0,span:3},
 {kind:'year',title:'วันพ่อแห่งชาติ: ทำการ์ดหรือช่วยงานพ่อ',body:'ทำการ์ดให้พ่อ (หรือผู้ที่ดูแลเรา) หรือช่วยงานพ่อ 1 อย่าง ถ่ายรูปส่งครู',stars:3,photo:1,md:'12-05',pre:1,span:3}];
let AUE=null;
const auD=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10),auW=d=>new Date(d+'T00:00:00Z').getUTCDay();
const auMd=md=>{const[m,d]=String(md||'').split('-').map(Number);return m?`${d} ${MON[m-1]}`:'-'};
const auRange=(a,b)=>a==b?`${WDS[auW(a)]} ${fmt(a)}`:`${WDS[auW(a)]} ${fmt(a)} – ${WDS[auW(b)]} ${fmt(b)}`;
// รอบที่เปิดอยู่ตอนนี้ + รอบถัดไป (คำนวณแบบเดียวกับ autoOcc ฝั่งเซิร์ฟเวอร์)
function auOcc(a,td){const sp=Math.max(1,+a.span||1);let O=null;
  if(a.kind=='year'){const y=+td.slice(0,4);for(const Y of[y-1,y,y+1]){const o=auD(Y+'-'+a.md,-(+a.pre||0));if(o<=td&&td<=auD(o,sp-1))O=o}}
  else for(let k=0;k<Math.min(sp,7);k++){const o=auD(td,-k);if(auW(o)==+a.wd){O=o;break}}
  return !O||(a.d1&&O<a.d1)||(a.d2&&O>a.d2)?null:{open:O,due:auD(O,sp-1)}}
function auNext(a,now){const td=now.slice(0,10),hr=+now.slice(11,13);
  for(let k=0;k<400;k++){const d=auD(td,k),o=auOcc(a,d);if(o&&o.open==d&&!(k==0&&hr>=(+a.hr||0))){if(a.d2&&d>a.d2)return null;return o}}return null}
const auSched=a=>a.kind=='year'?`📅 ทุกปี วันที่ ${auMd(a.md)}${+a.pre?` (เปิดก่อน ${a.pre} วัน)`:''} · ส่งได้ ${a.span} วัน`:`🔁 ทุกวัน${WDN[+a.wd]} · ส่งได้ ${a.span} วัน${+a.span>1?` (ถึงวัน${WDN[(+a.wd+ +a.span-1)%7]})`:''}`;
const auHr=h=>String(+h||0).padStart(2,'0')+':00 น.';
function twAu(){const now=TW.now||today()+' 00:00',e=AUE;
  $('#twc').innerHTML=`<div class="card aui"><div class="sph1">${ic('clock')}<div><b>ภารกิจอัตโนมัติ</b><small>ตั้งครั้งเดียว ระบบสร้างภารกิจให้นักเรียนเองตามรอบ พร้อมแจ้งเตือนบนมือถือ · <b>ทุกสัปดาห์</b> เช่น ทำความดีที่บ้านวันเสาร์–อาทิตย์ · <b>ทุกปี</b> ตามวันสำคัญ เช่น วันแม่ วันพ่อ</small></div></div>
   ${e?'':`<p style="margin:12px 0 0"><button class="btn" onclick="auOpen()">${ic('plus','sm')} ตั้งภารกิจอัตโนมัติ</button></p>`}</div>
  ${e?auForm(e,now):''}
  ${TW.au.length?TW.au.map(a=>auCard(a,now)).join(''):e?'':`<div class="card empty">${art('smis',PC.mis,'ตั้งครั้งเดียว ใช้ได้ทั้งปี')}<p class="sub">ยังไม่มีภารกิจอัตโนมัติ — กด “ตั้งภารกิจอัตโนมัติ” แล้วเลือกแม่แบบ เช่น “ทำความดีที่บ้านวันหยุด”</p></div>`}`;
  if(e)auPrev()}
function auCard(a,now){const nx=a.active&&auNext(a,now),L=TW.ms.filter(z=>String(z.auto||'').slice(2)==a.id),cur=L.find(z=>z.active);
  return `<div class="card msc ${a.active?'':'off'}"><div class="ab"><div><h3 style="margin:0">${ic(a.kind=='year'?'cal':'clock')} ${esc(a.title)}</h3><small class="mu-t">${esc(unitTxt(a.units))}</small></div>${a.active?'<span class="bd ok">ใช้งานอยู่</span>':'<span class="bd mu">หยุดไว้</span>'}</div>
   <div class="smi"><span class="bd au">${auSched(a)}</span><span>${ic('bell','sm')} เปิด+แจ้งเตือน ${auHr(a.hr)}</span><span>${ic('star','sm')} ${a.stars} ดาว</span>${a.photo?`<span>${ic('cam','sm')} ต้องแนบรูป</span>`:''}${a.d1||a.d2?`<span>${ic('cal','sm')} ใช้ช่วง ${a.d1?fmt(a.d1):'…'} – ${a.d2?fmt(a.d2):'…'}</span>`:''}</div>
   <p class="aunx">${cur?`${ic('flag','sm')} รอบนี้: <b>${esc(cur.title)}</b> · ส่งแล้ว ${TW.sb.filter(s=>s.mission==cur.id).length} คน`:''}${nx?`${cur?'<br>':''}${ic('clock','sm')} รอบถัดไป: <b>${auRange(nx.open,nx.due)}</b> เวลา ${auHr(a.hr)}`:a.active&&!cur?'ไม่มีรอบถัดไปในช่วงที่กำหนด':''}${L.length?` <small class="mu-t">· สร้างแล้ว ${L.length} ครั้ง</small>`:''}</p>
   <div class="acx" style="padding:8px 0 0"><button class="btn sm ghost" onclick="auOpen('${a.id}')">${ic('edit','sm')} แก้ไข</button><button class="btn sm ghost" onclick="auOn('${a.id}')">${a.active?'หยุดชั่วคราว':'เปิดใช้งาน'}</button>${L.length?`<button class="btn sm ghost" onclick="TWT='ms';twR()">${ic('list','sm')} ดูภารกิจที่สร้าง</button>`:''}<button class="btn sm ghost red" onclick="auDel('${a.id}')">${ic('del','sm')} ลบ</button></div></div>`}
function auOpen(id){const a=id&&TW.au.find(x=>x.id==id);AUE=a?JSON.parse(JSON.stringify(a)):{...AUP[0],units:[],hr:7,d1:'',d2:'',active:1,pre:0,md:'12-05'};twR();scrollTo(0,0)}
function auPick(i){const p=AUP[i];Object.assign(AUE,{pre:0,md:AUE.md||'12-05',wd:AUE.wd??6},p);twR()}
function auForm(e,now){const U=new Set(e.units||[]),yr=e.kind=='year',[mm,dd]=String(e.md||'12-05').split('-').map(Number),post=Math.max(0,(+e.span||1)-(+e.pre||0)-1);
  const num=(id,a,b,v,f)=>`<select id="${id}" onchange="auSync()">${Array.from({length:b-a+1},(_,i)=>a+i).map(n=>`<option value="${n}"${n==v?' selected':''}>${f?f(n):n}</option>`).join('')}</select>`;
  return `<div class="card" id="auf"><h3>${ic(e.id?'edit':'plus')} ${e.id?'แก้ไขภารกิจอัตโนมัติ':'ตั้งภารกิจอัตโนมัติ'}</h3>
   ${e.id?'':`<div class="row1">เลือกแม่แบบ <small>(แก้ข้อความต่อได้)</small></div><div class="aupk"><span class="mu-t">กิจวัตรวันหยุด</span>${AUP.map((p,i)=>p.kind=='week'?`<button class="chip2 ${e.title==p.title?'on':''}" onclick="auPick(${i})">${esc(p.title)}</button>`:'').join('')}</div>
    <div class="aupk"><span class="mu-t">วันสำคัญ</span>${AUP.map((p,i)=>p.kind=='year'?`<button class="chip2 ${e.title==p.title?'on':''}" onclick="auPick(${i})">${esc(p.title.split(':')[0])} · ${auMd(p.md)}</button>`:'').join('')}</div>`}
   <div class="fm"><label class="w">ชื่อภารกิจ<input id="a1" value="${esc(e.title)}" oninput="auSync(1)" placeholder="เช่น ทำความดีที่บ้านวันหยุด"></label>
    <label class="w">รายละเอียด / สิ่งที่ต้องทำ<textarea id="a2" rows="3" oninput="auSync(1)">${esc(e.body)}</textarea></label>
    <label>รอบ<select id="a3" onchange="auSync()">${opts([['week','ทุกสัปดาห์ (กิจวัตร)'],['year','ทุกปี (วันสำคัญ)']],e.kind)}</select></label>
    ${yr?`<label>วันสำคัญ<span class="aud">${num('a4d',1,31,dd)}${`<select id="a4m" onchange="auSync()">${MON.map((m,i)=>`<option value="${i+1}"${i+1==mm?' selected':''}>${m}</option>`).join('')}</select>`}</span></label>
      <label>เปิดก่อนวันสำคัญ${num('a5',0,14,+e.pre||0,n=>n?n+' วัน':'ไม่ต้อง (เปิดวันนั้นเลย)')}</label><label>ส่งได้ถึงหลังวันสำคัญ${num('a6',0,14,post,n=>n?n+' วัน':'วันนั้นวันเดียว')}</label>`
     :`<label>เปิดทุกวัน${num('a4',0,6,+e.wd,n=>WDN[n])}</label><label>ส่งได้กี่วัน${num('a5',1,7,+e.span||1,n=>n+' วัน'+(n>1?` (ถึงวัน${WDN[(+e.wd+n-1)%7]})`:' (วันเดียว)'))}</label>`}
    <label>เวลาเปิด + แจ้งเตือน${num('a7',5,20,+e.hr||7,auHr)}</label>
    <label>จำนวนดาวเมื่อผ่าน<input id="a8" type="number" min="0" max="50" value="${esc(e.stars)}" oninput="auSync(1)"></label>
    <label>รูปภาพ<select id="a9" onchange="auSync()">${opts([['1','ต้องแนบรูป'],['0','ไม่บังคับแนบรูป']],e.photo?'1':'0')}</select></label>
    <label>เริ่มใช้ (ไม่บังคับ)<input id="a10" type="date" value="${esc(e.d1||'')}" onchange="auSync()"></label><label>ใช้ถึง (ไม่บังคับ เช่น วันปิดภาคเรียน)<input id="a11" type="date" value="${esc(e.d2||'')}" onchange="auSync()"></label></div>
   <div class="row1">กองที่ทำได้ <small>(ไม่เลือกเลย = ทุกกอง)</small></div><div class="uchips">${units().map(u=>`<label class="chip"><input type="checkbox" class="aU" value="${u.id}" ${U.has(u.id)?'checked':''} onchange="auSync(1)"><span>${TYI[u.ty]||''} ${esc(u.name)}</span></label>`).join('')}</div>
   <div class="aupv" id="aupv"></div>
   <p><button class="btn" onclick="auSave()">${ic('save','sm')} บันทึก</button> <button class="btn ghost" onclick="AUE=null;twR()">ยกเลิก</button></p></div>`}
// อ่านค่าจากฟอร์ม (soft = ไม่ต้องวาดฟอร์มใหม่ แค่อัปเดตตัวอย่าง)
function auSync(soft){const e=AUE,v=id=>{const x=$('#'+id);return x?x.value:''};e.title=v('a1');e.body=v('a2');e.stars=+v('a8')||0;e.photo=v('a9')=='1'?1:0;e.hr=+v('a7');e.d1=v('a10');e.d2=v('a11');e.units=$$('.aU:checked').map(i=>i.value);
  const k=v('a3');if(k!=e.kind){e.kind=k;if(k=='year'){e.md=e.md||'12-05';e.pre=0;e.span=3}else{e.wd=e.wd??6;e.span=2}return twR()}
  if(k=='year'){const m=+v('a4m'),d=Math.min(+v('a4d'),new Date(Date.UTC(2026,m,0)).getUTCDate());e.md=String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0');e.pre=+v('a5');e.span=e.pre+ +v('a6')+1}
  else{e.wd=+v('a4');e.span=+v('a5')}
  if(soft)return auPrev();twR()}
function auPrev(){const e=AUE,now=TW.now||today()+' 00:00',td=now.slice(0,10),o=auOcc(e,td),hr=+now.slice(11,13),N=[];let d=td;
  for(let i=0;i<3;i++){const x=auNext(e,(i?auD(d,1):d)+(i?' 00':now.slice(10,13))+':00');if(!x)break;N.push(x);d=x.open}
  const nowOpen=o&&(o.open<td||hr>=(+e.hr||0))&&!(e.id&&e.last&&e.last>=o.open);
  $('#aupv').innerHTML=`<b>${ic('cal','sm')} ตัวอย่างรอบ</b> ${auSched(e)} · เปิด ${auHr(e.hr)}
   ${nowOpen?`<p class="okt" style="margin:6px 0 0">${ic('ok','sm')} ตอนนี้อยู่ในช่วงเปิด — บันทึกแล้วจะสร้างภารกิจรอบนี้ (${auRange(o.open,o.due)}) และแจ้งเตือนนักเรียนทันที</p>`:''}
   <ul>${N.map(x=>`<li>${auRange(x.open,x.due)}</li>`).join('')||'<li>ไม่มีรอบในช่วงวันที่กำหนด</li>'}</ul>
   ${(x=>`<small class="mu-t">นักเรียนจะเห็นชื่อ: “${esc(e.title||'…')} (${x?fmtS(x.open)+(x.due!=x.open?'–'+fmtS(x.due):''):'…'})”</small>`)(nowOpen?o:N[0])}`}
async function auSave(){auSync(1);const e=AUE;if(!e.title.trim())return toast('กรุณาใส่ชื่อภารกิจ');
  try{const j=await twq('POST','auto',e);AUE=null;toast(j.made?'บันทึกแล้ว · สร้างภารกิจรอบนี้และแจ้งเตือนนักเรียนแล้ว':'บันทึกแล้ว · ระบบจะสร้างภารกิจให้เองตามรอบ');tw('au')}catch(x){toast(x.message)}}
async function auOn(id){const a=TW.au.find(x=>x.id==id);try{const j=await twq('POST','auto',{...a,active:a.active?0:1});toast(a.active?'หยุดไว้ชั่วคราว':j.made?'เปิดใช้งาน · สร้างภารกิจรอบนี้แล้ว':'เปิดใช้งานแล้ว');tw('au')}catch(x){toast(x.message)}}
async function auDel(id){const a=TW.au.find(x=>x.id==id);if(!confirm(`ลบภารกิจอัตโนมัติ "${a.title}"?\nภารกิจที่สร้างไปแล้วและงานที่นักเรียนส่งยังอยู่ (ลบเองได้ที่แท็บ ภารกิจ)`))return;
  try{await twq('DELETE','auto/'+encodeURIComponent(id));toast('ลบแล้ว');tw('au')}catch(x){toast(x.message)}}
