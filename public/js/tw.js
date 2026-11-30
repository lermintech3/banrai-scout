// งานนักเรียน (ฝั่งครู): ตรวจงาน · ภารกิจ · แบบทดสอบ · ใบสมัครกิจกรรม · กระดานดาว — ข้อมูลจาก /api/tw/*
let TW=null,TWT='rv',TWK='',TWU='',ME=null,QE=null,TWO={};
const TWTAB=[['rv','inbox','ตรวจงาน'],['nw','kid','ลงทะเบียนใหม่'],['ms','flag','ภารกิจ'],['qz','quiz','แบบทดสอบ'],['rg','ac','ใบสมัคร'],['bd','star','กระดานดาว']];
const PCL=['#4D7CFE','#FF6B8B','#22C3A6','#FF8A3D','#8B5CF6','#2FBF6A','#FFB020','#0EA5E9'];
const SST={wait:['รอตรวจ','wn'],pass:['ผ่าน','ok'],back:['ส่งกลับแก้ไข','bad']};
const stPill=s=>{const x=SST[s]||['-','mu'];return `<span class="bd ${x[1]}">${x[0]}</span>`};
const gStars=()=>D.cfg.goodStars==null||D.cfg.goodStars===''?1:+D.cfg.goodStars;
// ส่งแจ้งเตือนที่ค้างในคิวให้หมด (ทำเบื้องหลัง ทีละ 10 เครื่องต่อคำขอ)
let PDR=0;async function pushDrain(){if(PDR||MODE!='api')return;PDR=1;try{for(let i=0;i<40;i++){const r=await fetch('/api/tw/flush',{method:'POST',headers:HD()});if(!r.ok)break;if(!(await r.json()).left)break}}catch(e){}PDR=0}
async function twq(m,p,b){let r;try{r=await fetch('/api/tw/'+p,{method:m,headers:HD(),body:b?JSON.stringify(b):undefined})}catch(e){throw new Error('เชื่อมต่อไม่ได้')}
  let j={};try{j=await r.json()}catch(e){}if(!r.ok)throw new Error(j.error||'ทำรายการไม่สำเร็จ');if(m!='GET')setTimeout(pushDrain,50);return j}
async function tw(t){if(t)TWT=t;ME=QE=null;
  if(MODE!='api')return M(head('งานนักเรียน','')+`<div class="card empty">${art('stw',PC.tw,'ห้องลูกเสือ')}<p class="sub">ห้องลูกเสือใช้ได้เมื่อเชื่อมฐานข้อมูล Cloudflare D1 แล้ว (โหมดทดลองไม่รองรับ)</p></div>`);
  M(head('งานนักเรียน','ตรวจงานจากห้องลูกเสือ · สร้างภารกิจและแบบทดสอบ · ยืนยันใบสมัครกิจกรรม<span id="pcnt"></span>')+'<div id="twb"><div class="card"><p class="sub" style="margin:0">กำลังโหลด…</p></div></div>');
  try{TW=await twq('GET','all')}catch(e){return $('#twb').innerHTML=`<div class="card"><p class="err">${esc(e.message)}</p><button class="btn" onclick="tw()">ลองใหม่</button></div>`}
  twSync();twR();$('#pcnt').innerHTML=` · ${ic('bell','sm')} นักเรียนเปิดแจ้งเตือนบนมือถือ ${TW.push||0} คน`}
// ตัวเลขรอตรวจบนเมนู
const nwTodo=()=>(TW.nw||[]).map(x=>D.mb.find(m=>m.id==x.mid)).filter(m=>m&&(!m.patrol||!uOf(m.unit)));
function twSync(){D.pend={s:TW.sb.filter(x=>x.st=='wait').length,g:TW.gd.filter(x=>x.st=='wait').length,r:TW.rg.filter(x=>x.st=='wait').length,n:nwTodo().length};D.stars=Object.fromEntries(TW.st.map(x=>[x.mid,x.t]));navR()}
function twR(){const c={rv:D.pend.s+D.pend.g,rg:D.pend.r,nw:D.pend.n};
  $('#twb').innerHTML=`<div class="tabs" role="tablist">${TWTAB.map(([k,i,t])=>`<button role="tab" class="${k==TWT?'on':''}" onclick="TWT='${k}';ME=QE=null;twR()">${ic(i,'sm')}<span>${t}</span>${c[k]?`<em class="nb">${c[k]}</em>`:''}</button>`).join('')}</div><div id="twc"></div>`;
  ({rv:twRv,nw:twNw,ms:twMs,qz:twQz,rg:twRg,bd:twBd})[TWT]();imgs()}
const msOf=id=>TW.ms.find(x=>x.id==id);
const who1=m=>{const u=uOf(m.unit);return `<b>${esc(m.name)}</b> <small class="mu-t">${esc(u?u.name:'ไม่มีกอง')}${m.patrol?' · '+esc(m.patrol):''}</small>`};
const unitTxt=L=>!L||!L.length?'ทุกกอง':L.map(id=>(uOf(id)||{}).name||'(ลบแล้ว)').join(', ');

// ---------- ตรวจงาน ----------
function twItems(){return[...TW.sb.map(x=>({k:'sub',x,m:mOf(x.mid),ms:msOf(x.mission)})),...TW.gd.map(x=>({k:'good',x,m:mOf(x.mid)}))]}
function twRv(){const A=twItems(),W=A.filter(o=>o.x.st=='wait'),L=W.filter(o=>(!TWK||o.k==TWK)&&(!TWU||o.m.unit==TWU)).sort((a,b)=>String(a.x.at).localeCompare(String(b.x.at)));
  const done=A.filter(o=>o.x.st!='wait'&&o.x.rat).sort((a,b)=>String(b.x.rat).localeCompare(String(a.x.rat))).slice(0,30);
  $('#twc').innerHTML=`<div class="card fbar"><div class="uchips" style="margin:0">${[['','ทั้งหมด',W.length],['sub','ภารกิจ',W.filter(o=>o.k=='sub').length],['good','บันทึกความดี',W.filter(o=>o.k=='good').length]].map(([k,t,n])=>`<button class="btn sm ${TWK==k?'':'ghost'}" onclick="TWK='${k}';twR()">${t} (${n})</button>`).join('')}</div>
   <select class="mini" onchange="TWU=this.value;twR()"><option value="">ทุกกอง</option>${opts(units().map(u=>[u.id,u.name]),TWU)}</select></div>
  ${L.length?L.map(rvCard).join(''):`<div class="card empty">${art('stw',PC.tw,'ตรวจครบแล้ว!')}<p class="sub">ไม่มีงานรอตรวจ${TWK||TWU?'ในตัวกรองนี้':''}</p></div>`}
  ${done.length?`<div class="card"><h3>${ic('hist')} ตรวจแล้วล่าสุด</h3><div class="wrap"><table class="tb"><tbody>${done.map(o=>`<tr><td><small class="mu-t">${esc(o.x.rat)}</small></td><td>${who1(o.m)}<br><small>${o.k=='sub'?ic('flag','sm')+' '+esc(o.ms?o.ms.title:'(ภารกิจถูกลบ)'):ic('heart','sm')+' ความดี '+fmt(o.x.d)}</small>${o.x.cmt?`<br><small class="mu-t">“${esc(o.x.cmt)}”</small>`:''}</td><td>${stPill(o.x.st)}</td><td style="white-space:nowrap">${o.x.st=='pass'?`<button class="btn sm ghost" data-k="${o.k}" data-id="${esc(o.x.id)}" onclick="rvBack(this)" title="ยกเลิกผ่าน (ดาวจะถูกหักคืน)">↩ ส่งกลับ</button> `:''}<button class="btn sm ghost red" data-k="${o.k}" data-id="${esc(o.x.id)}" onclick="rvDel(this)">${ic('del','sm')}</button></td></tr>`).join('')}</tbody></table></div></div>`:''}`}
function rvCard(o){const{k,x,m}=o,n=k=='sub'?(o.ms?+o.ms.stars||0:0):gStars();
  return `<div class="card rvc" data-k="${k}" data-id="${esc(x.id)}"><div class="rvh"><span class="rvk ${k}">${ic(k=='sub'?'flag':'heart','sm')} ${k=='sub'?'ภารกิจ':'บันทึกความดี'}</span><small class="mu-t">ส่งเมื่อ ${esc(x.at)}</small></div>
   <h3>${k=='sub'?esc(o.ms?o.ms.title:'(ภารกิจถูกลบ)'):'ความดีวันที่ '+fmtL(x.d)}</h3><div class="rvw">${ic(uOf(m.unit)&&uOf(m.unit).ty=='c'?'cub':'scout')}<div>${who1(m)}</div></div>
   ${x.photo?`<div class="rvp"><img data-fid="${esc(x.photo)}" alt="รูปงานของ ${esc(m.name)}" onclick="zoom(this)"></div>`:''}
   ${x.txt?`<p class="rvt">${esc(x.txt)}</p>`:''}${x.cmt?`<p class="note">ความเห็นครั้งก่อน: ${esc(x.cmt)}</p>`:''}
   <textarea class="rvm" rows="2" placeholder="ความเห็นถึงนักเรียน (ต้องใส่เมื่อส่งกลับแก้ไข)"></textarea>
   <div class="rva"><button class="btn big okb" onclick="rvDo(this,1)">${ic('ok','sm')} ผ่าน${n?` +${n} ดาว`:''}</button><button class="btn big ghost red" onclick="rvDo(this,0)">↩ ส่งกลับแก้ไข</button></div></div>`}
function twFind(k,id){return(k=='good'?TW.gd:TW.sb).find(x=>x.id==id)}
async function rvDo(b,ok){const c=b.closest('.rvc'),k=c.dataset.k,id=c.dataset.id,t=c.querySelector('.rvm'),cmt=t.value.trim();
  if(!ok&&!cmt){toast('เขียนความเห็นบอกนักเรียนว่าต้องแก้อะไร');t.focus();return}
  c.querySelectorAll('button').forEach(x=>x.disabled=true);
  try{const j=await twq('POST','review',{kind:k,id,ok:!!ok,cmt});const x=twFind(k,id);if(x){x.st=ok?'pass':'back';x.cmt=cmt;x.rat=today()+' '+new Date().toTimeString().slice(0,5)}
    if(ok&&j.stars){const s=TW.st.find(z=>z.mid==x.mid);s?s.t+=j.stars:TW.st.push({mid:x.mid,t:j.stars})}
    toast(ok?`ผ่านแล้ว${j.stars?` · ให้ ${j.stars} ดาว`:''}`:'ส่งกลับให้นักเรียนแก้ไขแล้ว');c.classList.add('gone');setTimeout(()=>{twSync();twR()},260)}
  catch(e){toast(e.message);c.querySelectorAll('button').forEach(x=>x.disabled=false)}}
async function rvBack(b){const k=b.dataset.k,id=b.dataset.id,cmt=prompt('ส่งกลับให้แก้ไข (ดาวที่ให้ไปจะถูกหักคืน)\nความเห็นถึงนักเรียน:');if(!cmt||!cmt.trim())return;
  try{await twq('POST','review',{kind:k,id,ok:false,cmt:cmt.trim()});toast('ส่งกลับแล้ว');tw()}catch(e){toast(e.message)}}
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
  ${TW.ms.length?TW.ms.map(msCard).join(''):`<div class="card empty">${art('smis',PC.mis,'ภารกิจแรก!')}<p class="sub">ยังไม่มีภารกิจ — สร้างจากฟอร์มด้านบน</p></div>`}`}
function msCard(z){const S=TW.sb.filter(s=>s.mission==z.id),n=st=>S.filter(s=>s.st==st).length,od=z.due&&today()>z.due;
  return `<div class="card msc ${z.active?'':'off'}"><div class="ab"><div><h3 style="margin:0">${ic('flag')} ${esc(z.title)}</h3><small class="mu-t">${esc(unitTxt(z.units))}</small></div><span>${z.active?'<span class="bd ok">เปิดอยู่</span>':'<span class="bd mu">ปิด</span>'}</span></div>
   ${z.body?`<p class="smb">${esc(z.body)}</p>`:''}<div class="smi"><span>${ic('star','sm')} ${z.stars} ดาว</span>${z.due?`<span class="${od?'od':''}">${ic('cal','sm')} ส่งภายใน ${fmt(z.due)}</span>`:''}${z.photo?`<span>${ic('cam','sm')} ต้องแนบรูป</span>`:''}<span>ส่งแล้ว ${S.length} · รอตรวจ ${n('wait')} · ผ่าน ${n('pass')}${n('back')?` · แก้ไข ${n('back')}`:''}</span></div>
   <div class="acx" style="padding:8px 0 0"><button class="btn sm ghost" onclick="msEdit('${z.id}')">${ic('edit','sm')} แก้ไข</button><button class="btn sm ghost" onclick="msOn('${z.id}')">${z.active?'ปิดภารกิจ':'เปิดภารกิจ'}</button>${S.length?`<button class="btn sm ghost" onclick="TWO['${z.id}']=!TWO['${z.id}'];twR()">${ic('list','sm')} งานที่ส่ง (${S.length})</button>`:''}<button class="btn sm ghost red" onclick="msDel('${z.id}')">${ic('del','sm')} ลบ</button></div>
   ${TWO[z.id]&&S.length?`<div class="sbl">${S.sort((a,b)=>String(b.at).localeCompare(String(a.at))).map(s=>`<div class="sbi">${s.photo?`<img data-fid="${esc(s.photo)}" alt="" onclick="zoom(this)">`:`<span class="nop">${ic('list')}</span>`}<div>${who1(mOf(s.mid))} ${stPill(s.st)}<p>${esc(s.txt)||'<span class="mu-t">(ไม่มีข้อความ)</span>'}</p><small class="mu-t">ส่ง ${esc(s.at)}${s.cmt?' · ครู: '+esc(s.cmt):''}</small></div></div>`).join('')}</div>`:''}</div>`}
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
function twBd(){const S=Object.fromEntries(TW.st.map(x=>[x.mid,+x.t||0]));
  $('#twc').innerHTML=`<p class="note" style="margin:0 0 14px">กระดานดาวแสดงยอดรวมของแต่ละหมู่ (นักเรียนเห็นเฉพาะกองของตัวเอง ไม่จัดอันดับรายคน) · ดาวรายคนดูได้ที่ ทะเบียนลูกเสือ</p><div class="g2">${units().map(u=>{const g={};mbOf(u.id).forEach(m=>{const k=m.patrol||'ยังไม่มีหมู่';g[k]=g[k]||{n:0,t:0};g[k].n++;g[k].t+=S[m.id]||0});
    return `<div class="card">${pBoard(u.name,Object.entries(g).map(([p,v])=>({p,...v})))}</div>`}).join('')||noUnit()}</div>`}
// แถบดาวรายหมู่ (ใช้ร่วมกับฝั่งนักเรียน)
function pBoard(title,L,mine){L=[...L].sort((a,b)=>b.t-a.t||byTh(a.p,b.p));const mx=Math.max(1,...L.map(x=>x.t)),tot=L.reduce((a,x)=>a+x.t,0);
  return `<div class="ab"><h3 style="margin:0">${ic('star')} ${esc(title)}</h3><span class="bd gd">รวม ${tot} ดาว</span></div>${L.length?L.map((x,i)=>`<div class="pb ${mine!=null&&x.p==(mine||'ยังไม่มีหมู่')?'me':''}"><span class="pf" style="--c:${PCL[i%PCL.length]}"></span><div class="pbn"><b>${esc(x.p||'ยังไม่มีหมู่')}</b><small>${x.n} คน${mine!=null&&x.p==(mine||'ยังไม่มีหมู่')?' · หมู่ของเรา':''}</small></div><div class="pbb"><i style="width:${Math.round(x.t/mx*100)}%;background:${PCL[i%PCL.length]}"></i></div><b class="pbt">${ic('star','sm')} ${x.t}</b></div>`).join(''):'<p class="sub">ยังไม่มีลูกเสือในกอง</p>'}`}

// ---------- นักเรียนที่ลงทะเบียนเอง: ครูจัดกอง/หมู่ ----------
function twNw(){const L=(TW.nw||[]).map(x=>({x,m:D.mb.find(m=>m.id==x.mid)})).filter(o=>o.m),todo=L.filter(o=>!o.m.patrol||!uOf(o.m.unit));
  $('#twc').innerHTML=`<p class="note" style="margin:0 0 14px">นักเรียนที่ลงทะเบียนเองในห้องลูกเสือ เข้าใช้งานได้ทันที · ครูจัดกองและหมู่ให้ตรงนี้ (เลือกแล้วบันทึกทันที) · แก้ชื่อ/รหัสได้ที่ ทะเบียนลูกเสือ${ADM()?'':' · ลบรายชื่อได้เฉพาะผู้ดูแล'}</p>
  ${units().length?'':`<p class="note warn">${ic('warn','sm')} ยังไม่มีกองลูกเสือ — ผู้ดูแลสร้างกองได้ที่เมนู กองและผู้กำกับ (ปุ่ม “สร้างกองตามชั้น ป.1–ป.6”) แล้วนักเรียนจะถูกจัดเข้ากองตามชั้นให้อัตโนมัติ</p>`}
  ${L.length?`<div class="card"><div class="ab"><h3 style="margin:0">${ic('kid')} ลงทะเบียนเอง ${L.length} คน</h3>${todo.length?`<span class="bd wn">ยังไม่ได้จัดหมู่ ${todo.length} คน</span>`:'<span class="bd ok">จัดครบแล้ว</span>'}</div>
   <div class="wrap"><table class="tb nwt"><thead><tr><th>ชื่อ-สกุล</th><th>รหัส</th><th>ชั้น</th><th>กอง</th><th>หมู่</th><th></th></tr></thead><tbody>${L.map(o=>({...o,q:!o.m.patrol||!uOf(o.m.unit)?0:1})).sort((a,b)=>a.q-b.q||String(b.x.updated).localeCompare(String(a.x.updated))).map(({x,m})=>{const u=uOf(m.unit),ty=u?u.ty:(+String(m.cls).replace(/\D/g,'').slice(0,1)<=3?'c':'s'),au=u?m.unit:autoU(m.cls);
    return `<tr class="${!m.patrol||!u?'nwq':''}"><td data-l=""><b>${esc(m.name)}</b><br><small class="mu-t">ลงทะเบียน ${esc(x.updated)}</small></td><td data-l="รหัส">${esc(m.code)}</td><td data-l="ชั้น">${esc(m.cls)}</td>
     <td data-l="กอง"><select class="mini" onchange="nwSet('${m.id}','unit',this.value)"><option value="">— เลือกกอง —</option>${opts(units().map(z=>[z.id,z.name]),u?m.unit:au)}</select></td>
     <td data-l="หมู่"><select class="mini" onchange="nwSet('${m.id}','patrol',this.value)"><option value="">— เลือกหมู่ —</option>${opts([...new Set([...(PATROLS[ty]||[]),...(m.patrol?[m.patrol]:[])])],m.patrol)}</select></td>
     <td style="white-space:nowrap">${ADM()?`<button class="btn sm ghost red" onclick="nwDel('${m.id}')">${ic('del','sm')} ลบ</button>`:''}</td></tr>`}).join('')}</tbody></table></div></div>`
   :`<div class="card empty">${art('smb',PC.mb,'ยังไม่มีใครลงทะเบียน')}<p class="sub">ให้นักเรียนเปิดเว็บ → “ฉันเป็นนักเรียน” → “ลงทะเบียนครั้งแรก”</p></div>`}`}
async function nwSet(id,k,v){const m={...D.mb.find(x=>x.id==id)};m[k]=v;if(k=='unit'&&!v)return;
  if(k=='patrol'&&!uOf(m.unit)){const au=autoU(m.cls);if(au)m.unit=au}
  if(await put('mb',m)){toast(k=='unit'?'จัดเข้ากองแล้ว':'จัดหมู่แล้ว');twSync();twR()}}
async function nwDel(id){const m=mOf(id);if(!confirm(`ลบ ${m.name} ออกจากทะเบียน?\nงานที่ส่ง ดาว และรูปของคนนี้จะถูกลบด้วย`))return;if(await del('mb',id)){TW.nw=TW.nw.filter(x=>x.mid!=id);toast('ลบแล้ว');twSync();twR()}}
