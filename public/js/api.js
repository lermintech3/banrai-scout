// การเชื่อมต่อข้อมูล: ใช้ /api (Cloudflare D1) · เปิดไฟล์ในเครื่อง (file://) หรือต่อท้าย ?demo จะเป็นโหมดทดลอง (เก็บในเบราว์เซอร์)
// สิทธิ์: ผู้ดูแล (รหัสผู้ดูแล จำเฉพาะแท็บนี้) · ครู (รหัสครู จำไว้ในเครื่องจนกดออกจากระบบ) · นักเรียน (ห้องลูกเสือ ดู room.js)
let D=null,MODE='api',ROLE='admin',PW='',MD='',WHO='';
const LS=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k)||'';if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){}return ''};
try{PW=sessionStorage.getItem('pw')||'';MD=sessionStorage.getItem('md')||'';WHO=localStorage.getItem('who')||'';if(MD!='admin'){MD='';PW=''}}catch(e){}
const KS=['un','mb','ss','ev','aw','ac'];
const EMPTY=()=>({cfg:DEFCFG(),un:[],mb:[],ss:[],ev:[],aw:[],ac:[],cp:[],kn:[]});
const DEMO=location.protocol=='file:'||/[?&]demo\b/.test(location.search);
const HD=()=>({'Content-Type':'application/json','x-app-password':PW,'x-mode':MD,'x-who':encodeURIComponent(WHO)});
function fix(x){const c=DEFCFG(),g=x.cfg||{};D={...x,cfg:{...c,...g,rank:{...c.rank,...(g.rank||{})},badge:{...c.badge,...(g.badge||{})}}};KS.forEach(k=>D[k]=D[k]||[]);
  D.ss.forEach(s=>s.marks=s.marks||{});D.ac.forEach(a=>{a.mids=a.mids||[];a.info=a.info&&typeof a.info=='object'?a.info:{}});D.ph=Array.isArray(x.ph)?x.ph:[];
  D.pend=x.pend||{s:0,g:0,r:0,n:0};D.pins=Array.isArray(x.pins)?x.pins:[];D.stars=x.stars&&typeof x.stars=='object'?x.stars:{};skSchool(D.cfg.skin)}
async function load(){
  if(MODE=='local'){let x=null;try{x=JSON.parse(localStorage.getItem('brscout'))}catch(e){}fix(x||demoData());ROLE='admin';return true}
  let r;try{r=await fetch('/api/all',{headers:HD()})}catch(e){r=null}
  if(r&&r.status==401)return false;
  if(!r||!r.ok||!(r.headers.get('content-type')||'').includes('json')){
    if(DEMO){MODE='local';return load()}
    let why='เชื่อมต่อฐานข้อมูลไม่ได้';try{const j=await r.json();if(j.error)why=j.error}catch(e){}throw new Error(why)}
  MODE='api';const j=await r.json();ROLE=j.role;fix(j);return true}
const saveLocal=()=>{try{localStorage.setItem('brscout',JSON.stringify(D))}catch(e){}};
// ส่งการเปลี่ยนแปลงทีละรายการ (ไม่ทับข้อมูลที่ครูคนอื่นบันทึก)
async function call(m,p,b){
  if(MODE=='local'){saveLocal();return true}
  try{const r=await fetch('/api/'+p,{method:m,headers:HD(),body:b?JSON.stringify(b):undefined});if(!r.ok)throw 0;return true}
  catch(e){toast('บันทึกไม่สำเร็จ หรือไม่มีสิทธิ์ทำรายการนี้');return false}}
// เพิ่ม/แก้ในข้อมูลที่โหลดไว้ แล้วส่งขึ้นเซิร์ฟเวอร์
async function put(k,L){L=Array.isArray(L)?L:[L];L.forEach(x=>{if(k!='un'&&k!='mb'&&!x.who)x.who=WHO||(ROLE=='admin'?'ผู้ดูแล':'');const i=D[k].findIndex(y=>y.id==x.id);i<0?D[k].push(x):D[k][i]=x});return call('POST',k,L)}
async function del(k,id){D[k]=D[k].filter(x=>x.id!=id);if(k=='mb'){D.ev=D.ev.filter(x=>x.mid!=id);D.aw=D.aw.filter(x=>x.mid!=id)}if(k=='un')D.mb.forEach(x=>{if(x.unit==id)x.unit=''});return call('DELETE',k+'/'+encodeURIComponent(id))}
// หน้าเข้าระบบ: เน้นนักเรียน (เข้าห้อง / ลงทะเบียนครั้งแรก) · ส่วนครูย่อไว้ด้านล่าง กดแล้วจึงแสดงช่องรหัส
function loginUI(msg,adm){document.body.classList.add('lg');document.body.classList.remove('stu');const sch=esc(D?D.cfg.school:'โรงเรียนบ้านไร่');
  if(adm)return M(`<div class="card login">${art('sdash',PC.dash,'ผู้ดูแลระบบ')}<h1>เข้าสู่ระบบผู้ดูแล</h1><p class="sub">${sch}</p><input type="password" id="pw" placeholder="รหัสผ่านผู้ดูแล" onkeydown="if(event.key=='Enter')doLogin('admin')"><p class="err">${msg||''}</p><button class="btn" style="width:100%" onclick="doLogin('admin')">${ic('key','sm')} เข้าสู่ระบบผู้ดูแล</button><p><button class="btn ghost" style="width:100%" onclick="asTeacher()">${ic('back','sm')} ย้อนกลับ</button></p></div>`),setTimeout(()=>{const e=$('#pw');e&&e.focus()},50);
  const open=!!msg||DEMO||LS('tused');
  M(`<div class="card login lg2"><div class="lgh"><img class="lgi" src="assets/scout-logo.webp" alt="โลโก้กิจการลูกเสือ โรงเรียนบ้านไร่"><div><h1>ห้องลูกเสือ</h1><p class="sub">${sch}</p></div></div>
${DEMO?'':`<p class="lgq">${ic('kid','sm')} <b>นักเรียน</b> เลือก 1 ปุ่ม</p>
<button class="stbtn" onclick="stLogin()"><span class="sti">${ic('key')}</span><span><b>เข้าห้องลูกเสือ</b><small>เคยลงทะเบียนแล้ว · ใช้รหัสนักเรียน + PIN</small></span><span class="sta">›</span></button>
<button class="stbtn new" onclick="stReg('')"><span class="sti">${ic('plus')}</span><span><b>ลงทะเบียนครั้งแรก</b><small>ยังไม่เคยเข้า · กรอกชื่อ ตั้ง PIN</small></span><span class="sta">›</span></button><div data-inst></div>`}
<details class="tbox" ${open?'open':''}><summary>${ic('leader','sm')} สำหรับครูผู้กำกับ <span>กดที่นี่</span></summary>
<input type="password" id="pw" placeholder="รหัสครู" autocomplete="current-password" onkeydown="if(event.key=='Enter')doLogin('teacher')"><p class="err">${msg||''}</p><button class="btn" style="width:100%;margin-bottom:8px" onclick="doLogin('teacher')">${ic('leader','sm')} เข้าใช้งาน (ครู)</button><button class="btn ghost sm" style="width:100%" onclick="loginUI('',1)">${ic('key','sm')} เข้าสู่ระบบผู้ดูแล</button></details></div>`)}
function errUI(m){document.body.classList.add('lg');M(`<div class="card login">${art('sset',PC.set,'ขอโทษนะ')}<h1>เชื่อมต่อฐานข้อมูลไม่ได้</h1><p class="err">${esc(m)}</p><p class="sub">ตรวจสอบอินเทอร์เน็ต หรือการผูกฐานข้อมูล D1 (ตัวแปร DB) ใน Cloudflare Pages แล้วลองใหม่</p><button class="btn" onclick="boot()">ลองใหม่</button></div>`)}
async function doLogin(mode){MD=mode;PW=$('#pw').value||'';if(!PW)return loginUI(mode=='admin'?'กรุณาใส่รหัสผ่าน':'กรุณาใส่รหัสครู',mode=='admin');
  let ok;try{ok=await load()}catch(e){return errUI(e.message)}
  if(ok){try{if(mode=='admin'){sessionStorage.setItem('pw',PW);sessionStorage.setItem('md',MD)}else{LS('tpw',PW);LS('tused','1')}}catch(e){}if(mode=='admin')toast('เข้าสู่ระบบผู้ดูแลแล้ว');go('dash',1)}else loginUI('รหัสผ่านไม่ถูกต้อง',mode=='admin')}
// เข้าโหมดครูด้วยรหัสครูที่จำไว้ในเครื่อง (ถ้าไม่มี/ไม่ถูก จะแสดงหน้าเข้าสู่ระบบ)
async function asTeacher(){MD='teacher';PW=LS('tpw');try{sessionStorage.removeItem('pw');sessionStorage.removeItem('md')}catch(e){}
  if(!PW&&!DEMO)return loginUI();let ok;try{ok=await load()}catch(e){return errUI(e.message)}
  if(ok)return go('dash',1);LS('tpw',null);PW='';loginUI()}
function logout(){const adm=ROLE=='admin';try{sessionStorage.removeItem('pw');sessionStorage.removeItem('md')}catch(e){}
  if(adm){ROLE='teacher';toast('ออกจากโหมดผู้ดูแลแล้ว');return asTeacher()}LS('tpw',null);PW='';MD='';loginUI()}
function setWho(){const n=prompt('ชื่อผู้บันทึก (แสดงในประวัติการเช็กชื่อ/กิจกรรม)',WHO);if(n==null)return;WHO=n.trim();try{localStorage.setItem('who',WHO)}catch(e){}go(V,1)}
async function boot(){
  if(DEMO){let ok=false;try{ok=await load()}catch(e){}if(MODE=='local'||ok)return go('dash',1)}
  if(MD!='admin'&&LS('sttok'))return stBoot();
  if(MD=='admin'){let ok;try{ok=await load()}catch(e){return errUI(e.message)}return ok?go('dash',1):asTeacher()}
  asTeacher()}
// ข้อมูลตัวอย่างสำหรับโหมดทดลอง
function demoData(){const x=EMPTY(),fn=['ด.ช.ภูมิ','ด.ญ.ใบเตย','ด.ช.ธนกร','ด.ญ.ปุณณดา','ด.ช.กันต์','ด.ญ.มินตรา','ด.ช.ณัฐวุฒิ','ด.ญ.พิมพ์ชนก','ด.ช.อาทิตย์','ด.ญ.ขวัญข้าว'],ln=['ใจดี','สุขสวัสดิ์','แก้วมณี','ทองคำ','ศรีสุข','บุญมา'];
  ['ป.1','ป.2','ป.3','ป.4','ป.5','ป.6'].forEach((c,i)=>{const ty=i<3?'c':'s',u={id:'u'+(i+1),name:`กองลูกเสือ${TY[ty].replace('ลูกเสือ','')}ที่ ${i<3?i+1:i-2} (${c})`,ty,cls:c,leader:'',ord:i+1};x.un.push(u);
    for(let k=0;k<8;k++){const m={id:'m'+(i+1)+k,code:String(1000+i*20+k),name:fn[(k+i)%10]+' '+ln[(k*3+i)%6],cls:c,sex:fn[(k+i)%10].startsWith('ด.ญ')?'ญ':'ช',unit:u.id,patrol:PATROLS[ty][k%2],role:k%4==0?'นายหมู่':k%4==1?'รองนายหมู่':'ลูกหมู่'};x.mb.push(m)}
    for(let w=0;w<6;w++){const d=new Date(2026,10,6+w*7-21),mk={};x.mb.filter(m=>m.unit==u.id).forEach((m,k)=>mk[m.id]=(k+w)%11==0?'a':(k+w)%13==0?'e':(k*w)%17==3?'l':'p');
      x.ss.push({id:'s'+u.id+w,unit:u.id,term:x.cfg.term,d:d.toISOString().slice(0,10),topic:['คำปฏิญาณและกฎ','การทำความเคารพ','เงื่อนเชือก','ระเบียบแถว','การปฐมพยาบาล','การเดินทางไกล'][w],hrs:1,marks:mk,who:'ครูตัวอย่าง'})}});
  x.ac.push({id:'a1',title:'เข้าค่ายพักแรมลูกเสือสามัญ',kind:'เข้าค่ายพักแรม',d1:'2026-11-20',d2:'2026-11-21',place:'โรงเรียนบ้านไร่',mids:x.mb.filter(m=>m.cls=='ป.6').map(m=>m.id),note:'',link:'',who:'ครูตัวอย่าง'});
  return x}
// ---------- ภาพกิจกรรม (ข้อมูลภาพโหลดแยก ไม่รวมใน /api/all) ----------
const PHL=()=>{try{return JSON.parse(localStorage.getItem('brscout_ph'))||{}}catch(e){return{}}};
async function phApi(m,q,b){const r=await fetch('/api/photos'+q,{method:m,headers:HD(),body:b?JSON.stringify(b):undefined});if(!r.ok){let e='';try{e=(await r.json()).error}catch(x){}throw new Error(e||'บันทึกภาพไม่สำเร็จ')}return r.json()}
async function phList(act,full){const M=D.ph.filter(p=>p.act==act).sort((a,b)=>a.ord-b.ord);
  if(MODE=='local'){const S=PHL();return M.map(p=>({...p,th:(S[p.id]||{}).th||'',data:full?(S[p.id]||{}).data||'':undefined}))}
  return phApi('GET','?act='+encodeURIComponent(act)+(full?'&full=1':''))}
async function phCovers(){if(MODE=='local'){const S=PHL(),o={};[...D.ph].sort((a,b)=>b.ord-a.ord).forEach(p=>{if(S[p.id])o[p.act]=S[p.id].th});return o}
  const o={};(await phApi('GET','?covers=1')).forEach(x=>o[x.act]=x.th);return o}
async function phAdd(p){if(MODE=='local'){const S=PHL();S[p.id]={data:p.data,th:p.th};try{localStorage.setItem('brscout_ph',JSON.stringify(S))}catch(e){throw new Error('พื้นที่ในเบราว์เซอร์เต็ม (โหมดทดลอง)')}}
  else await phApi('POST','',p);D.ph=D.ph.filter(x=>x.id!=p.id);D.ph.push({id:p.id,act:p.act,cap:p.cap,ord:p.ord});saveLocal()}
async function phUpd(id,cap,ord){const x=D.ph.find(p=>p.id==id);if(x){x.cap=cap;x.ord=ord}if(MODE!='local')await phApi('PUT','/'+encodeURIComponent(id),{cap,ord});saveLocal()}
async function phDel(id){if(MODE=='local'){const S=PHL();delete S[id];try{localStorage.setItem('brscout_ph',JSON.stringify(S))}catch(e){}}else await phApi('DELETE','/'+encodeURIComponent(id));D.ph=D.ph.filter(x=>x.id!=id);saveLocal()}
// ย่อภาพในเครื่องก่อนส่ง: ภาพหลัก ≤1280px · ภาพย่อ 320px
function shrink(file){return new Promise((ok,no)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{URL.revokeObjectURL(u);const out=(mx,q)=>{const k=Math.min(1,mx/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);return c.toDataURL('image/jpeg',q)};
  let d=out(1280,.72);if(d.length>650000)d=out(1024,.62);ok({data:d,th:out(320,.6)})};im.onerror=()=>{URL.revokeObjectURL(u);no(new Error('ไฟล์ภาพไม่ถูกต้อง'))};im.src=u})}
