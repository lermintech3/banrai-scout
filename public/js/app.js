// หน้าจอหลัก: เมนู ภาพรวม กองลูกเสือ ทะเบียนลูกเสือ
const NAV=[['dash','dash','ภาพรวม'],['tw','inbox','งานนักเรียน'],['att','att','เช็กชื่อ'],['ev','ev','ประเมินผล'],['aw','aw','เครื่องหมาย'],['ac','ac','กิจกรรม/ค่าย'],['cp','fire','เตรียมเข้าค่าย'],['kn','book','ความรู้ลูกเสือ'],['mb','mb','ทะเบียนลูกเสือ'],['un','un','กองและผู้กำกับ'],['imp','imp','นำเข้าข้อมูล'],['rep','rep','รายงาน'],['skin','palette','ปรับแต่งหน้าตา'],['set','set','ตั้งค่า']];
const SCN={dash:['sdash','จงเตรียมพร้อม'],att:['satt','มาครบไหม?'],ev:['sev','ผ่านเกณฑ์!'],aw:['saw','เก่งมาก!'],ac:['sac','ไปค่ายกัน!'],cp:['sac','เตรียมให้พร้อม'],kn:['squiz','รู้ไว้ใช้จริง'],mb:['smb','สมาชิกกอง'],un:['sun','กองของเรา'],imp:['simp','นำเข้าง่าย ๆ'],rep:['srep','พร้อมพิมพ์'],set:['sset','ตั้งค่าระบบ'],skin:['sset','แต่งให้สวย!'],tw:['stw','ห้องลูกเสือ']};
let V='dash';const ADM=()=>ROLE=='admin';
const M=h=>$('#m').innerHTML=h,head=(t,s)=>{const c=SCN[V]||SCN.dash;return `<div class="phead noprint"><div><h1>${t}</h1><p class="sub">${s||''}</p></div>${art(c[0],PC[V]||PC.dash,c[1])}</div>`};
function menu(o){$('#side').classList.toggle('open',!!o)}
async function go(v,nl,arg){
  if(!nl){try{if(!await load())return loginUI('',MD=='admin')}catch(e){return toast('โหลดข้อมูลไม่สำเร็จ: '+e.message)}}
  document.body.classList.remove('lg');pfClose();V=v;menu(0);
  $('#fm').innerHTML=(MODE=='api'?'ข้อมูลเก็บบน Cloudflare D1':'โหมดทดลอง: เก็บในเบราว์เซอร์')+'<br>'+(ADM()?'สิทธิ์ผู้ดูแล':`ผู้บันทึก: <a href="#" onclick="setWho();return false">${esc(WHO)||'ตั้งชื่อ'}</a>`)+` · ภาคเรียน ${esc(D.cfg.term)}`;
  footBtns(MODE!='api'?[]:ADM()?[[`${ic('out','sm')} ออกจากโหมดผู้ดูแล`,logout]]:[[`${ic('key','sm')} เข้าสู่ระบบผู้ดูแล`,()=>{menu(0);loginUI('',1)}],[`${ic('out','sm')} ออกจากระบบ`,()=>{if(confirm('ออกจากระบบครูในเครื่องนี้?'))logout()}]]);
  navR();$('#tt').textContent=NAV.find(n=>n[0]==v)[2];$('#bs').textContent=D.cfg.school;
  SKRE=null;({dash,tw,att,ev,aw,ac,cp,kn,mb,un,imp,rep,skin,set})[v](arg);scrollTo(0,0)}
// ปุ่มท้ายแถบเมนู
function footBtns(L){$$('.fbtn').forEach(b=>b.remove());let at=$('#fm');L.forEach(([h,f])=>{const b=document.createElement('button');b.className='btn ghost fbtn';b.innerHTML=h;b.onclick=f;at.after(b);at=b})}
// เมนู + ตัวเลขงานนักเรียนที่รอตรวจ
const pendN=()=>{const p=D.pend||{};return(+p.s||0)+(+p.g||0)+(+p.r||0)+(+p.n||0)};
function navR(){const n=pendN();$('#nav').innerHTML=NAV.filter(x=>ADM()||x[0]!='set').map(x=>`<button class="${x[0]==V?'on':''}" onclick="go('${x[0]}')"><span>${ic(x[1])}</span>${x[2]}${x[0]=='tw'&&n?`<em class="nb" title="รอตรวจ/รอยืนยัน">${n}</em>`:''}</button>`).join('');
  const t=$('.top button');if(t)t.classList.toggle('dot',n>0)}
// ---------- ตัวช่วยข้อมูล ----------
const units=()=>[...D.un].sort((a,b)=>(a.ord-b.ord)||byTh(a.name,b.name));
const uOf=id=>D.un.find(u=>u.id==id);
const mOf=id=>D.mb.find(m=>m.id==id)||{name:'(ลบแล้ว)',code:'',cls:'',patrol:'',role:''};
const RO={'นายหมู่':0,'รองนายหมู่':1};
// ชื่อหมู่ของกอง: ครูตั้งเองได้ที่ กองและผู้กำกับ (ถ้ายังไม่ตั้ง ใช้ชื่อมาตรฐานตามประเภทกอง)
// ถ้ายังไม่ได้ตั้ง: ใช้ชื่อหมู่ที่มีอยู่ในกองแล้ว (เช่น จากไฟล์นำเข้า) · ถ้ากองยังไม่มีหมู่เลย จึงใช้ชื่อมาตรฐาน
const patOf=u=>{if(u&&Array.isArray(u.patrols)&&u.patrols.length)return u.patrols;const L=u?[...new Set(D.mb.filter(m=>m.unit==u.id&&m.patrol).map(m=>m.patrol))].sort(byTh):[];return L.length?L:PATROLS[(u&&u.ty)=='c'?'c':'s']};
const pOrd=(u,p)=>{const i=patOf(u).indexOf(p);return i<0?99:i};
// ลำดับในหมู่: ตามที่จัดไว้ (ord จากหน้าจัดหมู่) → นายหมู่ → รองนายหมู่ → รหัส → ชื่อ
const inP=(a,b)=>((+a.ord||9999)-(+b.ord||9999))||((RO[a.role]??2)-(RO[b.role]??2))||byTh(a.code,b.code)||byTh(a.name,b.name);
const mbOf=uid=>{const u=uOf(uid)||{};return D.mb.filter(m=>m.unit==uid).sort((a,b)=>pOrd(u,a.patrol)-pOrd(u,b.patrol)||byTh(a.patrol,b.patrol)||inP(a,b))};
const ssOf=(uid,term)=>D.ss.filter(s=>s.unit==uid&&s.term==(term||D.cfg.term)).sort((a,b)=>a.d.localeCompare(b.d));
const evId=(mid,term)=>mid+'|'+(term||D.cfg.term);
// ศิษย์เก่า: ชั้นขึ้นต้นด้วย "จบ" (ตั้งให้อัตโนมัติตอนเลื่อนชั้น ป.6)
const isG=m=>/^จบ/.test(String(m.cls||''));
const actv=()=>D.mb.filter(m=>!isG(m));
const tKey=x=>{const[a,b]=String(x).split('/');return (b||'0')+(a||'0')};
const clsL=c=>String(c||'').replace(/^ป\.?\s*(\d)/,'ประถมศึกษาปีที่ $1');
// ประวัติรายภาคของลูกเสือ 1 คน (เรียงจากภาคแรก)
function mHist(m){const T=[...new Set([...D.ss.filter(s=>s.marks[m.id]).map(s=>s.term),...D.ev.filter(e=>e.mid==m.id).map(e=>e.term)])].filter(Boolean).sort((a,b)=>tKey(a).localeCompare(tKey(b)));
  return T.map(t=>{const S=D.ss.filter(s=>s.term==t&&s.marks[m.id]),c={};S.forEach(s=>c[s.unit]=(c[s.unit]||0)+1);const uk=Object.keys(c).sort((a,b)=>c[b]-c[a])[0];return{t,u:uOf(uk)||null,...res1(m,t)}})}
const mAw=m=>D.aw.filter(a=>a.mid==m.id).sort((a,b)=>a.kind.localeCompare(b.kind)||String(a.d).localeCompare(String(b.d)));
const mAc=m=>D.ac.filter(a=>a.mids.includes(m.id)).sort((a,b)=>String(a.d1).localeCompare(String(b.d1)));
// สรุปเวลาเรียนของลูกเสือ 1 คนในภาคเรียน (นับเฉพาะคาบที่มีการเช็กชื่อคนนี้) · สายนับเป็นมาเรียน
function att1(m,term){const o={n:0,p:0,l:0,e:0,a:0,h:0,hn:0},T=term||D.cfg.term;D.ss.filter(s=>s.term==T&&s.marks[m.id]).forEach(s=>{const k=s.marks[m.id];o.n++;o[k]++;const h=+s.hrs||1;o.hn+=h;if(k=='p'||k=='l')o.h+=h});o.pct=o.hn?Math.round(o.h/o.hn*100):null;return o}
function res1(m,term){const a=att1(m,term),e=D.ev.find(x=>x.id==evId(m.id,term))||{},ok=a.pct!=null&&a.pct>=(+D.cfg.passPct||80);
  const r=!e.perf?(a.pct!=null&&!ok?'ไม่ผ่าน':'รอประเมิน'):(e.perf=='p'&&ok?'ผ่าน':'ไม่ผ่าน');return{...a,perf:e.perf||'',note:e.note||'',r}}
const rPill=r=>`<span class="bd ${r=='ผ่าน'?'ok':r=='ไม่ผ่าน'?'bad':'mu'}">${r}</span>`;
const pctB=p=>p==null?'<span class="mu-t">-</span>':`<span class="pc ${p>=(+D.cfg.passPct||80)?'':'low'}"><b>${p}%</b><i><em style="width:${p}%"></em></i></span>`;
let CU='';try{CU=localStorage.getItem('cu')||''}catch(e){}
const curU=()=>{if(!uOf(CU))CU=(units()[0]||{}).id||'';return CU};
const setU=(v,f)=>{CU=v;try{localStorage.setItem('cu',v)}catch(e){}(f||window[V])()};
const uSel=(f,all)=>`<label>กองลูกเสือ<select id="us" onchange="setU(this.value,${f})">${all?`<option value="">ทุกกอง</option>`:''}${opts(units().map(u=>[u.id,u.name]),all?'':curU())}</select></label>`;
const noUnit=()=>`<div class="card empty">${art('sun',PC.un,'เริ่มกันเลย!')}<h3 style="justify-content:center">ยังไม่มีกองลูกเสือ</h3><p class="sub">เริ่มจากสร้างกองลูกเสือ แล้วนำเข้ารายชื่อนักเรียน</p>${ADM()?`<button class="btn" onclick="go('un')">ไปที่เมนู กองลูกเสือ</button>`:'<p class="sub">ติดต่อผู้ดูแลระบบเพื่อสร้างกอง</p>'}</div>`;
// ---------- ภาพรวม ----------
function dash(){const U=units(),T=D.cfg.term,pp=+D.cfg.passPct||80,R=D.mb.filter(m=>m.unit).map(m=>({m,...res1(m,T)})),has=R.filter(x=>x.pct!=null);
  const avg=has.length?Math.round(has.reduce((a,x)=>a+x.pct,0)/has.length):0,low=has.filter(x=>x.pct<pp).sort((a,b)=>a.pct-b.pct),sN=D.ss.filter(s=>s.term==T).length;
  const nTy=t=>D.mb.filter(m=>(uOf(m.unit)||{}).ty==t).length,last=D.ss.filter(s=>s.term==T).sort((a,b)=>b.d.localeCompare(a.d)).slice(0,5);
  M(`<h1 class="sr">ภาพรวม</h1><div class="hero2">${art('sdash',PC.dash,'จงเตรียมพร้อม',esc(D.cfg.school)+' · ภาคเรียนที่ '+esc(T))}<div class="card hstat"><small class="mu-t">ลูกเสือทั้งหมด</small><div class="big">${actv().length}<span> คน</span></div><div class="tys"><span>${TYI.c} สำรอง ${nTy('c')}</span><span>${TYI.s} สามัญ ${nTy('s')}</span><span>${ic('un','sm')} ${U.length} กอง</span><span>${ic('leader','sm')} ${(D.cfg.leaders||[]).length} ผู้กำกับ</span></div><div class="hb"><button class="btn" onclick="go('att')">${ic('att','sm')} เช็กชื่อวันนี้</button><button class="btn ghost" onclick="go('rep')">${ic('print','sm')} รายงาน</button></div></div></div>
  <div data-inst></div>${U.length?'':noUnit()}
  <div class="grid"><div class="kpi k1">${ic('cal')}<small>คาบที่เช็กชื่อภาคนี้</small><b>${sN}</b>คาบ</div><div class="kpi k2">${ic('clock')}<small>เวลาเรียนเฉลี่ย</small><b>${has.length?avg+'%':'-'}</b>เกณฑ์ ${pp}%</div><div class="kpi k3">${ic('warn')}<small>ต่ำกว่าเกณฑ์ ${pp}%</small><b style="color:var(--bad)">${low.length}</b>คน</div><div class="kpi k4">${ic('aw')}<small>ผ่านการประเมินภาคนี้</small><b style="color:var(--ok)">${R.filter(x=>x.r=='ผ่าน').length}</b>จาก ${R.length} คน</div></div>
  ${U.length?`<div class="card"><h3>กองลูกเสือ</h3><div class="wrap"><table class="tb ut"><thead><tr><th>กอง</th><th>ผู้กำกับ</th><th class="c">ลูกเสือ</th><th class="c">คาบ</th><th>เวลาเรียนเฉลี่ย</th><th class="c">ต่ำกว่าเกณฑ์</th><th>เช็กชื่อล่าสุด</th><th></th></tr></thead><tbody>${U.map(u=>{const g=R.filter(x=>x.m.unit==u.id&&x.pct!=null),a=g.length?Math.round(g.reduce((t,x)=>t+x.pct,0)/g.length):null,ss=ssOf(u.id);
    return `<tr><td><b>${TYI[u.ty]||''} ${esc(u.name)}</b><br><small class="mu-t">${TY[u.ty]||''} · ${esc(u.cls)}</small></td><td data-l="ผู้กำกับ">${esc(ldN(u))||'<span class="mu-t">-</span>'}</td><td class="c" data-l="ลูกเสือ">${D.mb.filter(m=>m.unit==u.id).length}</td><td class="c" data-l="คาบ">${ss.length}</td><td data-l="เวลาเรียน">${pctB(a)}</td><td class="c" data-l="ต่ำกว่าเกณฑ์">${g.filter(x=>x.pct<pp).length||'-'}</td><td data-l="ล่าสุด">${ss.length?fmt(ss[ss.length-1].d):'<span class="mu-t">ยังไม่เช็ก</span>'}</td><td><button class="btn sm" onclick="setU('${u.id}',()=>go('att'))">เช็กชื่อ</button></td></tr>`}).join('')}</tbody></table></div></div>`:''}
  <div class="g2"><div class="card"><h3>${ic('warn')} เวลาเรียนต่ำกว่าเกณฑ์</h3>${low.length?`<div class="wrap"><table class="tb">${low.slice(0,12).map(x=>`<tr><td>${esc(x.m.name)}<br><small class="mu-t">${esc((uOf(x.m.unit)||{}).name)} · ขาด ${x.a} ลา ${x.e}</small></td><td style="width:130px">${pctB(x.pct)}</td></tr>`).join('')}</table></div>${low.length>12?`<p class="sub">และอีก ${low.length-12} คน — ดูได้ที่เมนู ประเมินผล</p>`:''}`:`<p class="sub">ไม่มี ${ic('party','sm')}</p>`}</div>
  <div class="card"><h3>${ic('hist')} บันทึกล่าสุด</h3>${last.length?`<table class="tb">${last.map(s=>{const v=Object.values(s.marks);return `<tr><td>${fmt(s.d)}</td><td>${esc((uOf(s.unit)||{}).name)}<br><small class="mu-t">${esc(s.topic)||'-'}</small></td><td><small>มา ${v.filter(k=>k=='p'||k=='l').length}/${v.length}</small></td></tr>`}).join('')}</table>`:'<p class="sub">ยังไม่มีการเช็กชื่อในภาคเรียนนี้</p>'}</div></div>`)}
// ---------- กองลูกเสือ ----------
function un(){const U=units();M(head('กองลูกเสือและผู้กำกับ','จัดกอง กำหนดชั้นเรียน และทำเนียบผู้กำกับลูกเสือของโรงเรียน')+
  (ADM()?`<div class="card"><h3 id="uh">เพิ่มกองลูกเสือ</h3><div class="fm"><label>ชื่อกอง<input id="u1" placeholder="เช่น กองลูกเสือสำรองที่ 1"></label><label>ประเภท<select id="u2">${opts(Object.entries(TY))}</select></label><label>ชั้นเรียนในกอง<input id="u3" placeholder="เช่น ป.1 หรือ ป.4,ป.5"></label><label>ผู้กำกับลูกเสือ (ถ้าไม่ได้กำหนดในทำเนียบ)<input id="u4" list="ldl" placeholder="ชื่อครูผู้กำกับ"><datalist id="ldl">${opts(LDS().map(l=>l.name))}</datalist></label><label>ลำดับ<input id="u5" type="number" value="${U.length+1}"></label>
   <label class="w">ชื่อหมู่ในกองนี้ <small>(คั่นด้วยเครื่องหมาย , · เว้นว่าง = ใช้ชื่อมาตรฐาน)</small><input id="u6" placeholder="${esc(PATROLS.c.join(', '))}"></label></div>
   <div class="pchips" id="u6s"></div><input type="hidden" id="u0"><p><button class="btn" onclick="usv()">บันทึกกอง</button> <button class="btn ghost" onclick="un()">ล้างฟอร์ม</button></p></div>
   <div class="card uqk"><h3>${ic('un')} จัดกองแบบเร็ว</h3><p class="sub" style="margin-top:0">${U.length?'สร้างกองเพิ่มตามแบบที่เลือก (กองเดิมยังอยู่ แก้ไข/ลบเองได้) แล้วกด “จัดนักเรียนเข้ากองตามชั้น”':'เลือกแบบที่ตรงกับโรงเรียน ระบบสร้างกองและกำหนดชั้นให้'}</p>
    <div class="uqo"><button onclick="uauto(2)">${ic('cub')}${ic('scout')}<b>2 กอง</b><small>กองลูกเสือสำรอง ป.1–3<br>กองลูกเสือสามัญ ป.4–6</small></button><button onclick="uauto(6)">${ic('un')}<b>6 กอง แยกชั้น</b><small>สำรอง ป.1 · ป.2 · ป.3<br>สามัญ ป.4 · ป.5 · ป.6</small></button></div>
    ${U.length?`<p style="margin:12px 0 0"><button class="btn ghost" onclick="ureasg()">${ic('users','sm')} จัดนักเรียนเข้ากองตามชั้น</button> <small class="mu-t">ใช้หลังแก้ “ชั้นเรียนในกอง”</small></p>`:''}</div>`:'')+
  (ADM()&&U.length?`<div class="card promo"><div class="ab"><div><h3 style="margin:0">${ic('grad')} เลื่อนชั้นขึ้นปีการศึกษาใหม่</h3><small class="mu-t">ใช้ครั้งเดียวตอนเปิดปีการศึกษาใหม่: ป.1→ป.2 … ป.5→ป.6 ย้ายเข้ากองของชั้นใหม่ให้อัตโนมัติ · ป.6 เป็นศิษย์เก่า${D.cfg.promoted?` · <b>เลื่อนชั้นล่าสุด: ปีการศึกษา ${esc(D.cfg.promoted)}</b>`:''}</small></div><button class="btn gold" onclick="promo()">เริ่มเลื่อนชั้น</button></div></div>`:'')+
  (U.length?`<div class="ucards">${U.map(u=>{const n=D.mb.filter(m=>m.unit==u.id),ps=[...new Set(n.map(m=>m.patrol).filter(Boolean))];return `<div class="card uc t-${u.ty}"><div class="uci">${ic(u.ty=='c'?'cub':u.ty=='s'?'scout':'un')}</div><b>${esc(u.name)}</b><small>${TY[u.ty]||''} · ชั้น ${esc(u.cls)||'-'}</small><p>ผู้กำกับ: ${esc(ldN(u))||'-'}<br>ลูกเสือ ${n.length} คน · ${ps.length} หมู่</p><div class="pfb ucp">${patOf(u).map(p=>`<span class="bd mu">${esc(p)}</span>`).join('')}</div><div><button class="btn sm ghost" onclick="setU('${u.id}',()=>go('mb'))">รายชื่อ</button>${ADM()?` <button class="btn sm ghost" onclick="ued('${u.id}')">แก้ไข</button> <button class="btn sm red" onclick="udel('${u.id}')">ลบ</button>`:''}</div></div>`}).join('')}</div>`:noUnit())+ldCard());u6s();const t2=$('#u2');if(t2)t2.onchange=u6s}
function ued(id){const u=uOf(id);$('#u0').value=id;$('#u1').value=u.name;$('#u2').value=u.ty;$('#u3').value=u.cls;$('#u4').value=u.leader;$('#u5').value=u.ord;$('#u6').value=(u.patrols||[]).join(', ');$('#uh').textContent='แก้ไขกอง: '+u.name;u6s();scrollTo(0,0)}
// ชื่อหมู่แนะนำ (กดเพื่อเพิ่ม)
const PSUG={c:['หมู่แดง','หมู่เหลือง','หมู่เขียว','หมู่ฟ้า','หมู่ขาว','หมู่ดำ','หมู่ส้ม','หมู่ม่วง','หมู่ชมพู','หมู่น้ำตาล'],s:['หมู่ช้าง','หมู่เสือ','หมู่สิงห์','หมู่กระทิง','หมู่เหยี่ยว','หมู่นกอินทรี','หมู่หมี','หมู่ม้า','หมู่กวาง','หมู่จระเข้','หมู่งูเห่า','หมู่นกยูง']};
const u6L=()=>$('#u6').value.split(/[,،\n]+/).map(x=>x.trim()).filter(Boolean);
function u6s(){const w=$('#u6s');if(!w)return;const ty=$('#u2').value=='c'?'c':'s',L=u6L();$('#u6').placeholder=PATROLS[ty].join(', ');
  w.innerHTML=`<small class="mu-t">กดเพื่อเพิ่ม/เอาออก:</small> `+PSUG[ty].map(p=>`<button type="button" class="chip2 ${L.includes(p)?'on':''}" onclick="u6t('${p}')">${p}</button>`).join('')}
function u6t(p){const L=u6L(),i=L.indexOf(p);i<0?L.push(p):L.splice(i,1);$('#u6').value=L.join(', ');u6s()}
async function usv(){const n=$('#u1').value.trim();if(!n)return toast('กรุณาใส่ชื่อกอง');const u={id:$('#u0').value||uid(),name:n,ty:$('#u2').value,cls:$('#u3').value.replace(/\s*,\s*/g,',').trim(),leader:$('#u4').value.trim(),ord:+$('#u5').value||0,patrols:[...new Set(u6L())]};
  if(await put('un',u)){toast('บันทึกกองแล้ว');un()}}
async function uauto(n){const o=D.un.length;
  const L=n==2?[{id:uid()+'c',name:'กองลูกเสือสำรอง',ty:'c',cls:'ป.1,ป.2,ป.3',leader:'',ord:o+1,patrols:[]},{id:uid()+'s',name:'กองลูกเสือสามัญ',ty:'s',cls:'ป.4,ป.5,ป.6',leader:'',ord:o+2,patrols:[]}]
   :['ป.1','ป.2','ป.3','ป.4','ป.5','ป.6'].map((c,i)=>{const ty=i<3?'c':'s';return{id:uid()+i,name:`กอง${TY[ty]}ที่ ${i<3?i+1:i-2} (${c})`,ty,cls:c,leader:'',ord:o+i+1,patrols:[]}});
  if(o&&!confirm(`สร้างเพิ่มอีก ${L.length} กอง?\nตอนนี้มีอยู่แล้ว ${o} กอง — ถ้าชั้นซ้ำกับกองเดิม ให้แก้หรือลบกองเดิมก่อน แล้วกด “จัดนักเรียนเข้ากองตามชั้น”`))return;
  if(await put('un',L)){toast(`สร้าง ${L.length} กองแล้ว · เพิ่มผู้กำกับได้ที่ทำเนียบด้านล่าง`);if(D.mb.some(m=>!isG(m)&&autoU(m.cls)&&autoU(m.cls)!=m.unit))await ureasg(1);un()}}
// ย้ายนักเรียนเข้ากองตามชั้นเรียน (หลังสร้าง/แก้ชั้นของกอง)
async function ureasg(q){const L=D.mb.filter(m=>!isG(m)&&autoU(m.cls)&&autoU(m.cls)!=m.unit);if(!L.length)return q||toast('นักเรียนทุกคนอยู่ในกองตามชั้นแล้ว');
  if(!confirm(`ย้ายนักเรียน ${L.length} คน เข้ากองตามชั้นเรียน?\n(ข้อมูลเช็กชื่อและเครื่องหมายเดิมยังอยู่)`))return;
  if(await put('mb',L.map(m=>({...m,unit:autoU(m.cls)})))){toast(`ย้าย ${L.length} คนแล้ว`);un()}}
async function udel(id){const u=uOf(id);if(!confirm(`ลบ "${u.name}"?\nรายชื่อลูกเสือในกองจะยังอยู่ แต่จะไม่มีกอง`))return;if(await del('un',id)){toast('ลบกองแล้ว');un()}}
// ---------- ทะเบียนลูกเสือ ----------
let MQ='';
let MBV='';
function mb(a){if(a&&a.board)MBV='board';if(MBV=='board'&&D.un.length)return pb();if(!D.un.length&&!D.mb.length)return M(head('ทะเบียนลูกเสือ','')+noUnit());const noU=D.mb.filter(m=>!uOf(m.unit)&&!isG(m)),gr=D.mb.filter(isG).sort((a,b)=>byTh(b.cls,a.cls)||byTh(a.name,b.name));if(!(CU=='-'&&noU.length)&&!(CU=='@g'&&gr.length))curU();const u=uOf(CU);const L=CU=='-'?noU:CU=='@g'?gr:mbOf(CU);const ty=(u||{}).ty||'s';
  M(head('ทะเบียนลูกเสือ','รายชื่อลูกเสือแยกตามกองและหมู่ · เปลี่ยนหมู่/ตำแหน่งได้ทันที · กดชื่อเพื่อดูระเบียนรายบุคคล')+dupBar()+`<div class="card noprint"><div class="row"><label>กองลูกเสือ<select id="us" onchange="setU(this.value)">${opts(units().map(u=>[u.id,`${u.name} (${D.mb.filter(m=>m.unit==u.id).length})`]),CU)}${noU.length?`<option value="-"${CU=='-'?' selected':''}>— ยังไม่มีกอง (${noU.length})</option>`:''}${gr.length?`<option value="@g"${CU=='@g'?' selected':''}>— จบการศึกษาแล้ว (${gr.length})</option>`:''}</select></label><label>ค้นหา<input id="mq" value="${esc(MQ)}" placeholder="ชื่อ/รหัส" oninput="MQ=this.value;mft()"></label></div></div>
  <datalist id="pl">${opts(patOf(u||{ty}))}</datalist>
  <div class="card"><div class="ab"><h3 style="margin:0">${u?esc(u.name):CU=='@g'?ic('grad')+' ลูกเสือที่จบการศึกษาแล้ว':'ลูกเสือที่ยังไม่มีกอง'} · ${L.length} คน</h3>${u?`<span class="noprint"><button class="btn sm" onclick="MBV='board';pb()">${ic('users','sm')} จัดหมู่แบบลากวาง</button> <button class="btn sm ghost" onclick="go('rep',0,{t:'pat',u:'${u.id}'})">${ic('print','sm')} พิมพ์รายชื่อแยกตามหมู่</button></span>`:''}</div><div class="wrap"><table class="tb" id="mt"><thead><tr><th class="c">ที่</th><th>รหัส</th><th>ชื่อ-สกุล</th><th>ชั้น</th><th>หมู่</th><th>ตำแหน่ง</th><th>เครื่องหมาย</th><th></th></tr></thead><tbody>${L.map((m,i)=>`<tr data-q="${esc(m.name+' '+m.code)}"><td class="c">${i+1}</td><td>${esc(m.code)}</td><td><a href="#" class="nmk" onclick="pf('${m.id}');return false" title="ดูระเบียนรายบุคคล"><b>${esc(m.name)}</b></a> ${rkIcon(D.stars[m.id]||0,rkMul(D.cfg),'rks')}${D.stars[m.id]?` <span class="stn" title="ดาวสะสม">${ic('star','sm')}${D.stars[m.id]}</span>`:''}</td><td>${esc(m.cls)}</td><td>${patSel(u||uOf(m.unit),m.patrol,`mupP(this,'${m.id}')`)}</td><td><select class="mini" onchange="mup('${m.id}','role',this.value)">${opts(ROLES,m.role||'ลูกหมู่')}</select></td><td>${D.aw.filter(a=>a.mid==m.id).map(a=>`<span class="bd ${a.kind=='r'?'gd':'mu'}">${esc(a.item)}</span>`).join(' ')||'<span class="mu-t">-</span>'}</td><td style="white-space:nowrap"><button class="btn sm ghost" onclick="pf('${m.id}')">${ic('card','sm')} ระเบียน</button> <button class="btn sm ghost" onclick="med('${m.id}')">แก้ไข</button>${D.pins.includes(m.id)?` <button class="btn sm ghost" onclick="pinReset('${m.id}')" title="นักเรียนลืม PIN ห้องลูกเสือ">${ic('key','sm')} รีเซ็ต PIN</button>`:''}${ADM()?` <button class="btn sm red" onclick="mdel('${m.id}')">ลบ</button>`:''}</td></tr>`).join('')||'<tr><td colspan="8" class="c mu-t">ยังไม่มีรายชื่อ — นำเข้าได้ด้านล่าง</td></tr>'}</tbody></table></div></div>
  <div class="g2"><div class="card" id="mfc"><h3 id="mh">เพิ่มลูกเสือทีละคน</h3><div class="fm"><label>รหัสนักเรียน<input id="m1"></label><label>ชื่อ-สกุล<input id="m2" placeholder="ด.ช./ด.ญ. ..."></label><label>ชั้น<input id="m3" placeholder="ป.4"></label><label>เพศ<select id="m4">${opts([['ช','ชาย'],['ญ','หญิง']])}</select></label><label>กอง<select id="m5">${opts(units().map(u=>[u.id,u.name]),CU)}</select></label><label>หมู่<input id="m6" list="pl"></label></div><input type="hidden" id="m0"><p><button class="btn" onclick="msv()">บันทึก</button> <button class="btn ghost" onclick="mb()">ล้าง</button></p></div>
  <div class="card"><h3>${ic('imp')} วางรายชื่อจาก Excel</h3><p class="sub">มีไฟล์ Excel/CSV? ใช้เมนู <a href="#" onclick="go('imp');return false">นำเข้าข้อมูล</a> อัปโหลดทั้งไฟล์ได้เลย</p><p class="sub">คัดลอกคอลัมน์จาก Excel มาวาง: <b>รหัส · ชื่อ-สกุล · ชั้น</b> (เพศ · หมู่ ใส่หรือไม่ก็ได้) บรรทัดละ 1 คน · ถ้ารหัสซ้ำจะอัปเดตข้อมูลเดิม</p><textarea id="mi" rows="6" placeholder="12345	ด.ช.ภูมิ ใจดี	ป.4	ช	หมู่เสือ"></textarea><div class="row" style="margin-top:10px"><label>จัดเข้ากอง<select id="mu"><option value="auto">อัตโนมัติตามชั้นของกอง</option>${opts(units().map(u=>[u.id,u.name]))}</select></label></div><p><button class="btn" onclick="mimp()">นำเข้า</button> <button class="btn ghost" onclick="mcsv()">${ic('dl','sm')} ส่งออก CSV</button></p></div></div>`)}
function mft(){const q=MQ.trim().toLowerCase();$$('#mt tbody tr[data-q]').forEach(r=>r.style.display=!q||r.dataset.q.toLowerCase().includes(q)?'':'none')}
// ช่องเลือกหมู่: เลือกจากรายชื่อหมู่ของกอง หรือ “+ หมู่อื่น…” พิมพ์เอง
const patSel=(u,v,on,cls)=>{const L=[...new Set([...patOf(u),...(v?[v]:[])])];return `<select class="${cls||'mini'}" onchange="${on}"><option value="">— เลือกหมู่ —</option>${opts(L,v)}<option value="+">+ หมู่อื่น…</option></select>`};
function patAsk(sel){if(sel.value!='+')return sel.value;const n=(prompt('ชื่อหมู่ (เช่น หมู่เสือ)\nเพิ่มชื่อหมู่ให้เลือกถาวรได้ที่ กองและผู้กำกับ → แก้ไขกอง')||'').trim();if(!n){sel.value='';return null}
  if(![...sel.options].some(o=>o.value==n))sel.add(new Option(n,n),sel.options.length-1);sel.value=n;return n}
function mupP(sel,id){const v=patAsk(sel);if(v!=null)mup(id,'patrol',v)}
async function mup(id,k,v){const m={...D.mb.find(x=>x.id==id)};m[k]=v.trim();if(await put('mb',m))toast('บันทึกแล้ว')}
function med(id){const m=D.mb.find(x=>x.id==id);$('#m0').value=id;$('#m1').value=m.code;$('#m2').value=m.name;$('#m3').value=m.cls;$('#m4').value=m.sex||'ช';$('#m5').value=m.unit;$('#m6').value=m.patrol;$('#mh').textContent='แก้ไข: '+m.name;$('#mfc').scrollIntoView({behavior:'smooth'})}
async function msv(){const n=$('#m2').value.trim();if(!n)return toast('กรุณาใส่ชื่อ');const id=$('#m0').value,o=id?D.mb.find(x=>x.id==id):{role:'ลูกหมู่'};
  const m={...o,id:id||uid(),code:$('#m1').value.trim(),name:n,cls:$('#m3').value.trim(),sex:$('#m4').value,unit:$('#m5').value,patrol:$('#m6').value.trim()};if(await put('mb',m)){toast('บันทึกแล้ว');mb()}}
async function mdel(id){const m=mOf(id);if(!confirm(`ลบ ${m.name}?\nประวัติการประเมินและเครื่องหมายของคนนี้จะถูกลบด้วย`))return;if(await del('mb',id)){toast('ลบแล้ว');mb()}}
const autoU=cls=>{const c=String(cls).replace(/\s/g,''),f=x=>units().find(u=>String(u.cls).split(',').map(y=>y.replace(/\s/g,'')).includes(x)),u=f(c)||f(c.split('/')[0]);return u?u.id:''};
async function mimp(){const sel=$('#mu').value,out=[];let miss=0;
  $('#mi').value.split('\n').map(l=>l.split(/\t|,/).map(x=>x.trim())).filter(r=>r.length>=2&&r[1]).forEach(r=>{let[code,name,cls,sex,patrol]=r;
    const ex=code&&D.mb.find(m=>m.code==code),unit=sel=='auto'?autoU(cls):sel;if(!unit)miss++;
    sex=sex?(/ญ|หญิง|f/i.test(sex)?'ญ':'ช'):(/^(ด\.ญ|เด็กหญิง|นางสาว)/.test(name)?'ญ':'ช');
    out.push({...(ex||{role:'ลูกหมู่'}),id:ex?ex.id:uid(),code:code||'',name,cls:cls||'',sex,unit:unit||(ex&&ex.unit)||'',patrol:patrol||(ex&&ex.patrol)||''})});
  if(!out.length)return toast('ไม่พบข้อมูล ตรวจรูปแบบ: รหัส ชื่อ ชั้น');if(await put('mb',out)){toast(`นำเข้า ${out.length} คน`+(miss?` · ${miss} คนยังไม่มีกอง (ไม่พบกองของชั้นนั้น)`:''));mb()}}
function mcsv(){const r=[['รหัส','ชื่อ-สกุล','ชั้น','เพศ','กอง','หมู่','ตำแหน่ง']].concat(D.mb.map(m=>[m.code,m.name,m.cls,m.sex,(uOf(m.unit)||{}).name||'',m.patrol,m.role]));dl('ทะเบียนลูกเสือ.csv','﻿'+r.map(x=>x.map(v=>`"${String(v||'').replace(/"/g,'""')}"`).join(',')).join('\n'),'text/csv')}

// ---------- ระเบียนรายบุคคล (หน้าต่างดูข้อมูล) ----------
function pfClose(){const e=$('#pfm');if(e)e.remove()}
function pf(id){const m=D.mb.find(x=>x.id==id);if(!m)return;pfClose();const u=uOf(m.unit),H=mHist(m),A=mAw(m),C=mAc(m);
  const inf=[['รหัส',m.code],['ชั้น',m.cls],['เพศ',m.sex=='ญ'?'หญิง':'ชาย'],['กอง',u?u.name:isG(m)?'จบการศึกษาแล้ว':'-'],['หมู่',m.patrol],['ตำแหน่ง',m.role||'ลูกหมู่'],['ดาวสะสม',String(D.stars[m.id]||0)],['PIN ห้องลูกเสือ',D.pins.includes(m.id)?'ตั้งแล้ว':'ยังไม่ตั้ง']];
  const v=document.createElement('div');v.id='pfm';v.className='mdl';v.onclick=e=>{if(e.target==v)pfClose()};
  v.innerHTML=`<div class="card mdc"><div class="ab"><div class="pfh"><span id="pfav">${typeof avHTML=='function'?avHTML('',m.sex):''}</span><div><h2 style="margin:0">${u?TYI[u.ty]+' ':''}${esc(m.name)} ${rkIcon(D.stars[m.id]||0,rkMul(D.cfg),'rkh')}</h2><small class="mu-t">${u?TYP(u.ty,m.sex):''}</small><div id="pfavx"></div></div></div><button class="btn sm ghost" onclick="pfClose()">${ic('close','sm')} ปิด</button></div>
  <div class="pfi">${inf.map(([k,x])=>`<div><small>${k}</small><b>${esc(x)||'-'}</b></div>`).join('')}</div>
  <h3>${ic('cal')} เวลาเรียนและผลการประเมินรายภาค</h3>${H.length?`<div class="wrap"><table class="tb"><thead><tr><th>ภาคเรียน</th><th>กอง</th><th>เวลาเรียน</th><th class="c">ขาด/ลา</th><th>ผล</th></tr></thead><tbody>${H.map(x=>`<tr><td>${esc(x.t)}</td><td><small>${esc(x.u?x.u.name:'-')}</small></td><td style="min-width:120px">${pctB(x.pct)}<small class="mu-t">${x.p+x.l}/${x.n} คาบ</small></td><td class="c">${x.a}/${x.e}</td><td>${rPill(x.r)}</td></tr>`).join('')}</tbody></table></div>`:'<p class="sub">ยังไม่มีข้อมูลการเช็กชื่อ</p>'}
  <h3>${ic('aw')} เครื่องหมายที่ได้รับ · ${A.length}</h3>${A.length?`<div class="pfb">${A.map(a=>`<span class="bd ${a.kind=='r'?'gd':'mu'}">${esc(a.item)} · ${fmt(a.d)}</span>`).join(' ')}</div>`:'<p class="sub">ยังไม่มี</p>'}
  <h3>${ic('ac')} กิจกรรม/ค่ายที่เข้าร่วม · ${C.length}</h3>${C.length?`<table class="tb">${C.map(a=>`<tr><td style="width:90px">${fmt(a.d1)}</td><td><b>${esc(a.title)}</b><br><small class="mu-t">${esc(a.kind)}${a.place?' · '+esc(a.place):''}</small></td></tr>`).join('')}</table>`:'<p class="sub">ยังไม่มี</p>'}
  <p style="margin-top:14px"><button class="btn gold" onclick="pfClose();go('rep',0,{t:'card',id:'${m.id}'})">${ic('print','sm')} พิมพ์ระเบียน A4</button>${D.pins.includes(m.id)?` <button class="btn ghost" onclick="pinReset('${m.id}')">${ic('key','sm')} รีเซ็ต PIN</button>`:''}</p></div>`;
  document.body.appendChild(v);pfAv(m.id)}
document.addEventListener('keydown',e=>{if(e.key=='Escape')pfClose()});

// ---------- เลื่อนชั้นขึ้นปีการศึกษาใหม่ (ผู้ดูแล) ----------
const nextT=t=>{const y=+String(t).split('/')[1];return y?'1/'+(y+1):''};
// ป.n → ป.n+1 (คงห้องไว้ เช่น ป.4/1 → ป.5/1) · ป.6 → จบการศึกษา · ชั้นอื่นไม่เปลี่ยน
const upCls=c=>{const x=String(c||'').replace(/\s/g,'').match(/^ป\.?(\d)(.*)$/);if(!x)return null;const n=+x[1];return n>=6?'@g':n<1?null:'ป.'+(n+1)+x[2]};
function pPlan(clr,yr){const out=[],g={};
  actv().forEach(m=>{const nc=upCls(m.cls),k=m.cls||'(ไม่ระบุชั้น)',r=g[k]=g[k]||{c:k,n:0,to:'',u:''};r.n++;
    if(!nc){r.to='—';r.u='ไม่เปลี่ยน (ไม่ใช่ชั้น ป.1–ป.6)';return}
    if(nc=='@g'){r.to='จบการศึกษา';r.u='ศิษย์เก่า';out.push({...m,cls:`จบ ${m.cls} (ปีการศึกษา ${yr})`,unit:'',patrol:'',role:''});return}
    const nu=autoU(nc),ou=uOf(m.unit),tu=uOf(nu),chg=clr||!ou||!tu||ou.ty!=tu.ty;r.to=nc;r.u=tu?tu.name:'ไม่พบกองของชั้นนี้ (จะอยู่ใน “ยังไม่มีกอง”)';r.miss=!tu;
    out.push({...m,cls:nc,unit:nu,patrol:chg?'':m.patrol,role:chg?'ลูกหมู่':m.role})});
  return{out,rows:Object.values(g).sort((a,b)=>byTh(a.c,b.c))}}
function promo(){if(!ADM())return;const nt=nextT(D.cfg.term)||'',yr=nt.split('/')[1]||'';
  M(head('เลื่อนชั้นขึ้นปีการศึกษาใหม่','ตรวจตารางด้านล่างก่อนกดยืนยัน · ประวัติเช็กชื่อ ผลประเมิน เครื่องหมาย และกิจกรรมของปีเก่ายังอยู่ครบ')+`<div class="card"><div class="row"><label>ภาคเรียนใหม่<input id="pnt" value="${esc(nt)}" placeholder="1/2570" oninput="ppv()"></label>
  <label style="flex:2"><span><input type="checkbox" id="pcl" style="width:auto" onchange="ppv()"> ล้างหมู่และตำแหน่งของทุกคน (จะจัดหมู่ใหม่)</span><small>ถ้าไม่ติ๊ก: คงหมู่/ตำแหน่งเดิมไว้ ยกเว้นคนที่ย้ายจากสำรองไปสามัญ (ป.3→ป.4) จะล้างให้</small></label>
  <label style="flex:1"><span><input type="checkbox" id="pbk" style="width:auto" checked> ดาวน์โหลดไฟล์สำรองก่อน</span></label></div>
  <div id="pwn"></div></div><div class="card"><h3>สรุปการเลื่อนชั้น</h3><div id="ppt"></div>
  <p class="note">หลังเลื่อนชั้น: นำเข้ารายชื่อนักเรียน ป.1 ใหม่ได้ที่เมนู ทะเบียนลูกเสือ · แก้ชื่อผู้กำกับของแต่ละกองได้ที่ปุ่ม แก้ไข · ศิษย์เก่าดูได้ที่ ทะเบียนลูกเสือ → “จบการศึกษาแล้ว”</p>
  <p><button class="btn gold big" onclick="prun()">${ic('grad','sm')} ยืนยันเลื่อนชั้น</button> <button class="btn ghost" onclick="un()">ยกเลิก</button></p></div>`);ppv()}
function ppv(){const nt=$('#pnt').value.trim(),yr=nt.split('/')[1]||'',P=pPlan($('#pcl').checked,yr),w=[];
  if(!/^[12]\/\d{4}$/.test(nt))w.push('รูปแบบภาคเรียนไม่ถูกต้อง ใช้แบบ 1/2570');
  if(yr&&D.cfg.promoted==yr)w.push(`ปีการศึกษา ${esc(yr)} เลื่อนชั้นไปแล้ว — ถ้ากดอีกครั้ง ทุกคนจะถูกเลื่อนขึ้นอีก 1 ชั้น`);
  if(P.rows.some(r=>r.miss))w.push('บางชั้นยังไม่มีกองรองรับ — สร้าง/แก้ชั้นของกองที่เมนู กองลูกเสือ ก่อน หรือจัดเข้ากองภายหลัง');
  $('#pwn').innerHTML=w.map(x=>`<p class="note warn">${ic('warn','sm')} ${x}</p>`).join('');
  $('#ppt').innerHTML=P.rows.length?`<div class="wrap"><table class="tb"><thead><tr><th>ชั้นเดิม</th><th class="c">จำนวน</th><th>ชั้นใหม่</th><th>เข้ากอง</th></tr></thead><tbody>${P.rows.map(r=>`<tr><td><b>${esc(r.c)}</b></td><td class="c">${r.n}</td><td>${esc(r.to)}</td><td>${r.miss?ic('warn','sm')+' ':''}${esc(r.u)}</td></tr>`).join('')}</tbody></table></div><p class="sub">รวมเลื่อนชั้น ${P.out.length} คน</p>`:'<p class="sub">ยังไม่มีลูกเสือในระบบ</p>'}
async function prun(){const nt=$('#pnt').value.trim(),yr=nt.split('/')[1]||'';if(!/^[12]\/\d{4}$/.test(nt))return toast('รูปแบบภาคเรียนไม่ถูกต้อง ใช้แบบ 1/2570');
  const P=pPlan($('#pcl').checked,yr);if(!P.out.length)return toast('ไม่มีลูกเสือที่ต้องเลื่อนชั้น');
  if(!confirm(`เลื่อนชั้นลูกเสือ ${P.out.length} คน และเปลี่ยนภาคเรียนปัจจุบันเป็น ${nt}?\nย้อนกลับเองไม่ได้ (กู้คืนได้จากไฟล์สำรอง)`))return;
  if($('#pbk').checked)bk();
  if(!await put('mb',P.out))return;
  const c={...D.cfg,term:nt,promoted:yr};D.cfg=c;if(await call('PUT','cfg',c)){toast(`เลื่อนชั้นแล้ว ${P.out.length} คน · ภาคเรียนปัจจุบัน ${nt}`);go('un',1)}}

// ---------- รีเซ็ต PIN ห้องลูกเสือ (ครู/ผู้ดูแล) ----------
// รูปโปรไฟล์ที่นักเรียนตั้งเอง (ครูลบได้ถ้าไม่เหมาะสม)
async function pfAv(id){if(MODE!='api'||!D.pins.includes(id))return;try{const r=await fetch('/api/tw/av/'+encodeURIComponent(id),{headers:HD()}),j=await r.json(),m=mOf(id),w=$('#pfav');if(!w||!r.ok)return;
  w.innerHTML=avHTML(j.av,m.sex);if(avPhoto(j.av))$('#pfavx').innerHTML=`<button class="btn sm ghost red" style="margin-top:4px" onclick="pfAvDel('${id}')">${ic('del','sm')} ลบรูปโปรไฟล์</button>`}catch(e){}}
async function pfAvDel(id){if(!confirm('ลบรูปโปรไฟล์ของนักเรียนคนนี้? (กลับเป็นตัวการ์ตูนเริ่มต้น นักเรียนตั้งใหม่ได้)'))return;
  try{const r=await fetch('/api/tw/av/'+encodeURIComponent(id),{method:'DELETE',headers:HD()});if(!r.ok)throw 0;$('#pfav').innerHTML=avHTML('',mOf(id).sex);$('#pfavx').innerHTML='';toast('ลบรูปโปรไฟล์แล้ว')}catch(e){toast('ลบไม่สำเร็จ')}}
async function pinReset(id){const m=mOf(id);if(!confirm(`รีเซ็ต PIN ห้องลูกเสือของ ${m.name}?\nนักเรียนจะตั้ง PIN ใหม่เองตอนเข้าห้องลูกเสือครั้งถัดไป`))return;
  if(await call('POST','tw/pin',{mid:id})){D.pins=D.pins.filter(x=>x!=id);toast('รีเซ็ต PIN แล้ว ให้นักเรียนเข้าด้วยรหัสนักเรียนแล้วตั้ง PIN ใหม่');if($('#pfm'))pf(id);else go(V,1)}}

// ---------- จัดหมู่แบบลากวาง: ช่องละหมู่ ลากชื่อไปวางได้อิสระ ทั้งข้ามหมู่และเลื่อนลำดับในหมู่ (เมาส์ลากทั้งการ์ด · มือถือลากที่ ⠿ หรือแตะชื่อ) ----------
let PBF='',PBX=[],PD=null;
const PB0='';   // ช่อง “ยังไม่ได้จัดหมู่”
const RBADGE={'นายหมู่':['★ นายหมู่','rn'],'รองนายหมู่':['☆ รองนายหมู่','rr']};
function pbCols(u){const L=D.mb.filter(m=>m.unit==u.id&&!isG(m)),base=Array.isArray(u.patrols)&&u.patrols.length?u.patrols:[...new Set(L.map(m=>m.patrol).filter(Boolean))].sort(byTh);
  const C=[...new Set([...(base.length?base:PATROLS[u.ty=='c'?'c':'s']),...L.map(m=>m.patrol).filter(Boolean),...PBX.filter(x=>x.u==u.id).map(x=>x.p)])];return{L,C}}
const pbG=(L,p)=>L.filter(m=>(m.patrol||PB0)==p).sort(inP);
function pb(){const u=uOf(CU)||units()[0];if(!u)return mb();CU=u.id;const{L,C}=pbCols(u);
  const show=m=>!PBF||(PBF=='g'?m.sex=='ญ':m.sex!='ญ'),G=p=>pbG(L,p);
  const card=m=>{const r=RBADGE[m.role];return `<div class="pbk ${m.sex=='ญ'?'g':'b'}${r?' '+r[1]:''}${show(m)?'':' hid'}" data-id="${m.id}"><span class="pbi">${avSex(m.sex)}${rkIcon(D.stars[m.id]||0,rkMul(D.cfg),'rkov')}</span>
    <span class="pbn"><b>${esc(m.name)} <span class="pcl">(${esc(m.cls||'-')})</span></b>${r?`<small class="pbrb">${r[0]}</small>`:''}</span>
    <button class="pbrole" onclick="event.stopPropagation();pbTap('${m.id}')" aria-label="ตั้งตำแหน่ง/ย้ายหมู่">${r?'เปลี่ยน':'ตั้งตำแหน่ง'}</button><span class="pbh" title="ลากเพื่อย้ายหรือเลื่อนลำดับ" aria-hidden="true">⠿</span></div>`};
  const col=(p,lb)=>{const M=G(p),nb=M.filter(m=>m.sex!='ญ').length,ng=M.length-nb,ld=M.find(m=>m.role=='นายหมู่'),rd=M.find(m=>m.role=='รองนายหมู่');
    return `<div class="pbcol${p===PB0?' none':''}" data-p="${esc(p)}"><div class="pbt"><b>${esc(lb||p)}</b><small>${M.length} คน${M.length?` · ลส ${nb} · นน ${ng}`:''}</small>${p!==PB0&&ADM()?`<span class="pbm"><button onclick="pbRen('${esc(p)}')" aria-label="เปลี่ยนชื่อหมู่">${ic('edit','sm')}</button>${M.length?'':`<button onclick="pbDel('${esc(p)}')" aria-label="ลบหมู่">${ic('del','sm')}</button>`}</span>`:''}</div>
     ${p!==PB0?pbPL(u,p):''}
     ${p!==PB0&&M.length?`<div class="pbld"><span class="${ld?'':'mu-t'}">นายหมู่: <b>${ld?esc(fname(ld.name)):'ยังไม่ได้ตั้ง'}</b></span><span class="${rd?'':'mu-t'}">รองนายหมู่: <b>${rd?esc(fname(rd.name)):'ยังไม่ได้ตั้ง'}</b></span></div>`:''}
     <div class="pbl">${M.map(card).join('')||'<p class="pbe">ลากชื่อมาวางที่นี่</p>'}</div></div>`};
  const none=G(PB0);
  M(head('จัดหมู่แบบลากวาง','ลากชื่อไปวางในหมู่อื่น หรือลากขึ้น-ลงเพื่อเรียงลำดับ (มือถือ: ลากที่ ⠿) · กด “ตั้งตำแหน่ง” เพื่อตั้งนายหมู่/รองนายหมู่')+`<div class="card noprint pbbar"><div class="row">
   <label>กองลูกเสือ<select onchange="setU(this.value)">${opts(units().map(x=>[x.id,`${x.name} (${D.mb.filter(m=>m.unit==x.id&&!isG(m)).length})`]),u.id)}</select></label>
   <div class="pbf">${[['','ทั้งหมด'],['b','ลูกเสือ'],['g','เนตรนารี']].map(([k,t])=>`<button class="chip2 ${PBF==k?'on':''}" onclick="PBF='${k}';pb()">${t}</button>`).join('')}</div></div>
   <p style="margin:10px 0 0"><button class="btn sm" onclick="pbAdd()">${ic('plus','sm')} เพิ่มหมู่</button> <button class="btn sm ghost" onclick="go('rep',0,{t:'pat',u:'${u.id}'})">${ic('print','sm')} พิมพ์รายชื่อแยกตามหมู่</button> <button class="btn sm ghost" onclick="MBV='';mb()">${ic('list','sm')} กลับไปตารางรายชื่อ</button></p></div>
   ${dupBar()}<div class="pbg" id="pbg">${none.length?col(PB0,'ยังไม่ได้จัดหมู่'):''}${C.map(p=>col(p)).join('')}</div>`);
  const g=$('#pbg');g.addEventListener('pointerdown',pbDown);g.addEventListener('click',e=>{const k=e.target.closest('.pbk');if(k&&!e.target.closest('.pbh,.pbrole'))pbTap(k.dataset.id)})}
function pbDown(e){const k=e.target.closest('.pbk');if(!k||e.button>0||e.target.closest('.pbrole'))return;if(e.pointerType!='mouse'&&!e.target.closest('.pbh'))return;
  PD={k,id:k.dataset.id,x0:e.clientX,y0:e.clientY,on:0};if(e.pointerType!='mouse')e.preventDefault();
  addEventListener('pointermove',pbMv,{passive:false});addEventListener('pointerup',pbUp);addEventListener('pointercancel',pbUp)}
function pbMv(e){const d=PD;if(!d)return;if(!d.on){if(Math.hypot(e.clientX-d.x0,e.clientY-d.y0)<6)return;const r=d.k.getBoundingClientRect();d.on=1;d.ox=d.x0-r.left;d.oy=d.y0-r.top;
    d.g=d.k.cloneNode(true);d.g.classList.add('pbgh');d.g.style.width=r.width+'px';document.body.appendChild(d.g);
    d.ph=document.createElement('div');d.ph.className='pbph';d.ph.style.height=r.height+'px';d.k.after(d.ph);d.k.classList.add('drg');document.body.classList.add('pbdrag')}
  e.preventDefault();d.g.style.transform=`translate(${e.clientX-d.ox}px,${e.clientY-d.oy}px) rotate(1.5deg)`;
  const el=document.elementFromPoint(e.clientX,e.clientY),c=el&&el.closest('.pbcol');if(c!==d.c){if(d.c)d.c.classList.remove('pbov');if(c)c.classList.add('pbov');d.c=c}
  // ตำแหน่งที่จะวาง: ก่อนการ์ดใบแรกที่กึ่งกลางอยู่ต่ำกว่านิ้ว/เมาส์
  if(c){const l=c.querySelector('.pbl'),K=[...l.querySelectorAll('.pbk:not(.drg):not(.hid)')],b=K.find(x=>{const r=x.getBoundingClientRect();return e.clientY<r.top+r.height/2});
    const em=l.querySelector('.pbe');if(em)em.style.display='none';if(b){if(d.ph.nextSibling!==b)l.insertBefore(d.ph,b)}else if(l.lastElementChild!==d.ph)l.appendChild(d.ph)}
  const H=innerHeight;if(e.clientY<70)scrollBy(0,-14);else if(e.clientY>H-70)scrollBy(0,14)}
function pbUp(){removeEventListener('pointermove',pbMv);removeEventListener('pointerup',pbUp);removeEventListener('pointercancel',pbUp);const d=PD;PD=null;if(!d||!d.on)return;
  d.g.remove();d.k.classList.remove('drg');document.body.classList.remove('pbdrag');
  const s=e=>{e.stopPropagation();e.preventDefault()};addEventListener('click',s,{capture:true,once:true});setTimeout(()=>removeEventListener('click',s,{capture:true}),50);
  const c=d.ph.closest('.pbcol');if(!c){d.ph.remove();return pb()}c.classList.remove('pbov');
  const ids=[...c.querySelectorAll('.pbl > .pbk, .pbl > .pbph')].filter(x=>x!==d.k).map(x=>x.classList.contains('pbph')?d.id:x.dataset.id);d.ph.remove();pbPlace(d.id,c.dataset.p,ids)}
// วางลงหมู่ p ตามลำดับ ids → บันทึกหมู่ + ลำดับ (ord) ของทุกคนในหมู่นั้น · ย้ายข้ามหมู่แล้วตำแหน่งชนกับคนเดิม → เป็นลูกหมู่
async function pbPlace(id,p,ids){const m0=mOf(id);if(!m0)return;const was=m0.patrol||PB0,same=was===p,old=pbG(D.mb.filter(x=>x.unit==m0.unit),p).map(x=>x.id);
  if(same&&old.join()==ids.join())return pb();
  const m={...m0,patrol:p};if(!same&&m.role&&m.role!='ลูกหมู่'&&(p===PB0||D.mb.some(x=>x.unit==m.unit&&x.id!=id&&(x.patrol||PB0)===p&&x.role==m.role)))m.role='ลูกหมู่';
  const out=ids.map((x,i)=>x==id?{...m,ord:i+1}:{...mOf(x),ord:i+1});
  if(await put('mb',out)){toast(same?'เรียงลำดับใหม่แล้ว':`ย้าย ${fname(m.name)} ไป ${p||'ยังไม่ได้จัดหมู่'} แล้ว`);pb()}}
// ตั้งตำแหน่ง: นายหมู่ขึ้นลำดับแรก รองนายหมู่ต่อจากนายหมู่ · คนเดิมในตำแหน่งนั้นเป็นลูกหมู่
async function pbRole(id,role){const m=mOf(id),p=m.patrol||PB0,L=pbG(D.mb.filter(x=>x.unit==m.unit),p).filter(x=>x.id!=id).map(x=>x.role==role&&role!='ลูกหมู่'?{...x,role:'ลูกหมู่'}:{...x});
  const me={...m,role},at=role=='นายหมู่'?0:role=='รองนายหมู่'?(L[0]&&L[0].role=='นายหมู่'?1:0):-1,O=[...L];
  if(at<0)O.splice(pbG(D.mb.filter(x=>x.unit==m.unit),p).findIndex(x=>x.id==id),0,me);else O.splice(at,0,me);
  if(await put('mb',O.map((x,i)=>({...x,ord:i+1})))){toast(`${fname(m.name)} เป็น${role}แล้ว`);pb()}}
async function pbStep(id,k){const m=mOf(id),p=m.patrol||PB0,L=pbG(D.mb.filter(x=>x.unit==m.unit),p),i=L.findIndex(x=>x.id==id),j=i+k;if(j<0||j>=L.length)return;
  [L[i],L[j]]=[L[j],L[i]];if(await put('mb',L.map((x,n)=>({...x,ord:n+1}))))pbTap(id,1)}
function pbTap(id,keep){const m=mOf(id),u=uOf(m.unit),{C}=pbCols(u),cur=m.patrol||PB0,L=pbG(D.mb.filter(x=>x.unit==m.unit),cur),i=L.findIndex(x=>x.id==id);pfClose();if(keep)pb();
  const v=document.createElement('div');v.id='pfm';v.className='mdl';v.onclick=e=>{if(e.target==v){pfClose();pb()}};
  v.innerHTML=`<div class="card mdc pbsh"><div class="ab"><div><h3 style="margin:0">${esc(m.name)} (${esc(m.cls)})</h3><small class="mu-t">${TYP(u.ty,m.sex)} · ${esc(m.patrol||'ยังไม่ได้จัดหมู่')} · ลำดับที่ ${i+1}/${L.length}</small></div><button class="btn sm ghost" onclick="pfClose();pb()">${ic('close','sm')} ปิด</button></div>
   <p class="row1">ตำแหน่งในหมู่</p><div class="pbf">${ROLES.map(r=>`<button class="chip2 ${(m.role||'ลูกหมู่')==r?'on':''}" ${cur===PB0&&r!='ลูกหมู่'?'disabled':''} onclick="pfClose();pbRole('${id}','${r}')">${RBADGE[r]?RBADGE[r][0]:r}</button>`).join('')}</div>
   ${cur===PB0?'<p class="sub" style="margin:6px 0 0">ย้ายเข้าหมู่ก่อน จึงตั้งนายหมู่/รองนายหมู่ได้</p>':''}
   <p class="row1">เลื่อนลำดับในหมู่</p><div class="pbf"><button class="chip2" ${i<1?'disabled':''} onclick="pbStep('${id}',-1)">▲ เลื่อนขึ้น</button><button class="chip2" ${i>=L.length-1?'disabled':''} onclick="pbStep('${id}',1)">▼ เลื่อนลง</button></div>
   <p class="row1">ย้ายไปหมู่</p><div class="pbf">${C.map(p=>`<button class="chip2 ${p===cur?'on':''}" onclick="pfClose();pbMoveTo('${id}','${esc(p)}')">${esc(p)}</button>`).join('')}<button class="chip2" onclick="pfClose();pbMoveTo('${id}','')">ยังไม่ได้จัดหมู่</button></div>
   <p style="margin-top:14px"><button class="btn sm ghost" onclick="pf('${id}')">${ic('list','sm')} ดูระเบียนรายบุคคล</button></p></div>`;document.body.appendChild(v)}
// ผู้กำกับประจำหมู่ (หมู่ละหลายคนได้) เก็บที่กอง: pleads = {ชื่อหมู่:[ชื่อครู]}
const plOf=(u,p)=>((u&&u.pleads)||{})[p]||[];
const pbPL=(u,p)=>{const L=plOf(u,p);return `<div class="pbpl">${ic('leader','sm')}<span>${L.length?L.map(esc).join(', '):'<span class="mu-t">ยังไม่มีผู้กำกับประจำหมู่</span>'}</span>${ADM()?`<button onclick="pbPLed('${esc(p)}')">${L.length?'แก้ไข':'+ เพิ่ม'}</button>`:''}</div>`};
function pbPLed(p){const u=uOf(CU),cur=new Set(plOf(u,p)),N=[...new Set([...LDS().map(l=>l.name),...cur])];pfClose();
  const v=document.createElement('div');v.id='pfm';v.className='mdl';v.onclick=e=>{if(e.target==v)pfClose()};
  v.innerHTML=`<div class="card mdc pbsh"><div class="ab"><h3 style="margin:0">ผู้กำกับประจำ${esc(p)}</h3><button class="btn sm ghost" onclick="pfClose()">${ic('close','sm')} ปิด</button></div>
   <p class="sub" style="margin:6px 0 10px">เลือกได้หลายคน (จากทำเนียบผู้กำกับ) หรือพิมพ์ชื่อเพิ่ม</p>
   <div class="pbf" id="plc">${N.map(n=>`<label class="chip2 ck2"><input type="checkbox" value="${esc(n)}" ${cur.has(n)?'checked':''}><span>${esc(n)}</span></label>`).join('')||'<span class="mu-t">ยังไม่มีชื่อในทำเนียบ — พิมพ์ชื่อด้านล่างได้</span>'}</div>
   <div class="row" style="margin-top:10px"><label>เพิ่มชื่อ<input id="pln" placeholder="เช่น นายสมชาย ใจดี" onkeydown="if(event.key=='Enter')plAdd()"></label><button class="btn sm ghost" style="align-self:flex-end" onclick="plAdd()">${ic('plus','sm')} เพิ่ม</button></div>
   <p style="margin-top:14px"><button class="btn" onclick="plSave('${esc(p)}')">${ic('save','sm')} บันทึก</button></p></div>`;document.body.appendChild(v)}
function plAdd(){const i=$('#pln'),n=i.value.trim();if(!n)return;const w=$('#plc');if(![...w.querySelectorAll('input')].some(x=>x.value==n)){const mu=w.querySelector('.mu-t');if(mu)mu.remove();w.insertAdjacentHTML('beforeend',`<label class="chip2 ck2"><input type="checkbox" value="${esc(n)}" checked><span>${esc(n)}</span></label>`)}i.value='';i.focus()}
async function plSave(p){const u=uOf(CU),L=$$('#plc input:checked').map(i=>i.value),pl={...(u.pleads||{})};if(L.length)pl[p]=L;else delete pl[p];
  if(await put('un',{...u,pleads:pl})){pfClose();toast('บันทึกผู้กำกับประจำหมู่แล้ว');pb()}}
// ย้ายจากหน้าต่าง: ไปต่อท้ายหมู่ปลายทาง
function pbMoveTo(id,p){const m=mOf(id);if((m.patrol||PB0)===p)return pb();pbPlace(id,p,[...pbG(D.mb.filter(x=>x.unit==m.unit),p).map(x=>x.id),id])}
async function pbSaveP(u,L){if(!ADM())return true;const pl={...(u.pleads||{})};Object.keys(pl).forEach(k=>{if(!L.includes(k))delete pl[k]});return put('un',{...u,patrols:L,pleads:pl})}
async function pbAdd(){const u=uOf(CU),n=(prompt('ชื่อหมู่ใหม่ (เช่น เนตรนารี หมู่ที่ 4)')||'').trim();if(!n)return;const{C}=pbCols(u);if(C.includes(n))return toast('มีหมู่นี้แล้ว');
  if(ADM()){if(await pbSaveP(u,[...C,n]))toast('เพิ่มหมู่แล้ว')}else{PBX.push({u:u.id,p:n});toast('เพิ่มช่องหมู่แล้ว ลากชื่อมาวางได้เลย')}pb()}
async function pbRen(p){const u=uOf(CU),n=(prompt('เปลี่ยนชื่อหมู่',p)||'').trim();if(!n||n==p)return;const{C}=pbCols(u);if(C.includes(n))return toast('มีชื่อหมู่นี้แล้ว');
  const L=D.mb.filter(m=>m.unit==u.id&&m.patrol==p).map(m=>({...m,patrol:n}));if(L.length&&!await put('mb',L))return;if(ADM()&&u.pleads&&u.pleads[p]){const pl={...u.pleads,[n]:u.pleads[p]};delete pl[p];u.pleads=pl}await pbSaveP(u,C.map(x=>x==p?n:x));toast('เปลี่ยนชื่อหมู่แล้ว');pb()}
async function pbDel(p){const u=uOf(CU),{C}=pbCols(u);if(!confirm(`ลบ “${p}” ออกจากรายชื่อหมู่ของกอง?`))return;PBX=PBX.filter(x=>!(x.u==u.id&&x.p==p));await pbSaveP(u,C.filter(x=>x!=p));pb()}

// ---------- รายชื่อซ้ำ: หาชื่อที่น่าจะเป็นคนเดียวกัน (ไม่สนคำนำหน้า/เว้นวรรค/สะกดต่างกัน ≤2 ตัว) แล้วรวมเป็นคนเดียว ----------
const nmN=s=>String(s||'').normalize('NFC').replace(/[​-‍﻿ ]/g,' ').trim().replace(/^(ด\.\s*ช\.|ด\.\s*ญ\.|เด็กชาย|เด็กหญิง|นางสาว|น\.ส\.|นาย|นาง)\s*/,'').replace(/ํา/g,'ำ').replace(/เเ/g,'แ').replace(/\s+/g,'');
function levN(a,b){if(Math.abs(a.length-b.length)>2)return 9;let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[b.length]}
const dupIgn=()=>new Set(LS('dupIgn').split(',').filter(Boolean));
// คู่ที่อาจซ้ำ: [หลัก (มีหมู่/ครูจัดไว้), อีกคน] — หลักเก็บหมู่ ตำแหน่ง ลำดับ · บัญชีเข้าใช้ย้ายมาจากอีกคน
const nmP=s=>{const t=String(s||'').normalize('NFC').replace(/[​-‍﻿ ]/g,' ').trim().replace(/^(ด\.\s*ช\.|ด\.\s*ญ\.|เด็กชาย|เด็กหญิง|นางสาว|น\.ส\.|นาย|นาง)\s*/,'').split(/\s+/).map(nmN);return{f:t[0]||'',l:t.slice(1).join('')}};
const nearN=(a,b)=>a.k===b.k||levN(a.k,b.k)<=2||(!!a.l&&a.l===b.l&&Math.min(a.f.length,b.f.length)>=3&&levN(a.f,b.f)<=Math.max(2,Math.floor(Math.min(a.f.length,b.f.length)/2)));
function dupPairs(only){const L=D.mb.filter(m=>!isG(m)).map(m=>({m,k:nmN(m.name),...nmP(m.name)})),ig=dupIgn(),P=[];
  const I=only?[L.findIndex(x=>x.m.id==only)].filter(i=>i>=0):L.map((_,i)=>i);
  for(const i of I)for(let j=only?0:i+1;j<L.length;j++){if(j==i)continue;const a=L[i],b=L[j];if(a.k.length<4||b.k.length<4||!nearN(a,b))continue;
    const key=[a.m.id,b.m.id].sort().join('~');if(ig.has(key))continue;
    const sc=m=>(m.patrol?4:0)+(m.role&&m.role!='ลูกหมู่'?2:0)+(D.pins.includes(m.id)?-1:0);P.push(sc(a.m)>=sc(b.m)?[a.m,b.m,key]:[b.m,a.m,key])}
  return P}
function dupOpen(only){const P=dupPairs(only);pfClose();const v=document.createElement('div');v.id='pfm';v.className='mdl';v.onclick=e=>{if(e.target==v)pfClose()};
  const side=(m,main)=>{const u=uOf(m.unit);return `<div class="dps ${main?'dkeep':''}"><small>${main?'★ เก็บไว้ (หมู่/ตำแหน่ง)':'รวมเข้าคนแรก'}</small><b>${esc(m.name)}</b><span>${esc(m.cls||'-')} · ${esc(u?u.name:'ไม่มีกอง')}</span><span>${esc(m.patrol||'ยังไม่จัดหมู่')}${m.role&&m.role!='ลูกหมู่'?' · '+esc(m.role):''}</span><span>${m.code?'รหัส '+esc(m.code):'ไม่มีรหัส'}${D.pins.includes(m.id)?' · <b class="ok-t">มีบัญชีเข้าใช้</b>':''}${D.stars[m.id]?' · ⭐'+D.stars[m.id]:''}</span></div>`};
  v.innerHTML=`<div class="card mdc"><div class="ab"><h3 style="margin:0">${ic('users')} รายชื่อที่อาจซ้ำกัน · ${P.length} คู่</h3><button class="btn sm ghost" onclick="pfClose()">${ic('close','sm')} ปิด</button></div>
   <p class="sub" style="margin:6px 0 12px">รวมแล้วเหลือคนเดียว: เก็บหมู่/ตำแหน่งของคนแรก · ย้ายรหัส PIN ดาว งานที่ส่ง คะแนน มาไว้ด้วยกัน (กด ⇄ ถ้าอยากสลับว่าเก็บคนไหน)</p>
   ${P.map(([a,b,k])=>`<div class="dpp" data-k="${k}">${side(a,1)}<button class="dpsw" onclick="dupSw(this)" title="สลับ">⇄</button>${side(b,0)}
     <div class="dpa"><button class="btn sm" onclick="dupGo('${a.id}','${b.id}',this)">${ic('ok','sm')} รวมเป็นคนเดียว</button><button class="btn sm ghost" onclick="dupNo('${k}',this)">ไม่ใช่คนเดียวกัน</button></div></div>`).join('')||'<p class="sub">ไม่พบรายชื่อซ้ำ</p>'}</div>`;document.body.appendChild(v)}
function dupSw(b){const p=b.closest('.dpp'),[x,y]=p.querySelectorAll('.dps');p.insertBefore(y,b);p.insertBefore(x,b.nextSibling);x.classList.remove('dkeep');y.classList.add('dkeep');
  x.querySelector('small').textContent='รวมเข้าคนแรก';y.querySelector('small').textContent='★ เก็บไว้ (หมู่/ตำแหน่ง)';const g=p.querySelector('.dpa .btn'),m=g.getAttribute('onclick').match(/'([^']+)','([^']+)'/);g.setAttribute('onclick',`dupGo('${m[2]}','${m[1]}',this)`)}
function dupNo(k,b){LS('dupIgn',[...dupIgn(),k].join(','));b.closest('.dpp').remove();toast('จำไว้แล้ว จะไม่ถามคู่นี้อีก')}
async function dupGo(into,from,b){const A=mOf(into),B=mOf(from);if(!confirm(`รวม “${B.name}” เข้ากับ “${A.name}”?\nจะเหลือคนเดียว (หมู่/ตำแหน่งของ ${A.name})`))return;b.disabled=true;
  try{const r=await fetch('/api/tw/merge',{method:'POST',headers:HD(),body:JSON.stringify({into,from})}),j=await r.json();if(!r.ok)throw new Error(j.error||'รวมไม่สำเร็จ');
    A.code=j.code;if(!A.unit)A.unit=B.unit;if(D.pins.includes(from)&&!D.pins.includes(into))D.pins.push(into);D.pins=D.pins.filter(x=>x!=from);D.stars[into]=(+D.stars[into]||0)+(+D.stars[from]||0);delete D.stars[from];
    D.mb=D.mb.filter(m=>m.id!=from);if(typeof TW!='undefined'&&TW&&TW.nw)TW.nw=TW.nw.map(x=>x.mid==from?{...x,mid:into}:x);
    b.closest('.dpp').remove();toast('รวมเป็นคนเดียวแล้ว');if(!$('#pfm .dpp'))pfClose();window[V]&&window[V]()}catch(e){toast(e.message);b.disabled=false}}
const dupBar=()=>{const n=dupPairs().length;return n?`<div class="note warn dupbar noprint">${ic('users','sm')} พบรายชื่อที่อาจซ้ำกัน ${n} คู่ (เช่น นักเรียนลงทะเบียนเองซ้ำกับชื่อที่ครูจัดหมู่ไว้) <button class="btn sm" onclick="dupOpen()">ตรวจและรวม</button></div>`:''};
