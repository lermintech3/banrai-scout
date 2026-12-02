// ห้องลูกเสือ (นักเรียน): เข้าระบบด้วยรหัสนักเรียน + PIN · หน้าของฉัน ภารกิจ บันทึกความดี แบบทดสอบ สมัครกิจกรรม กระดานดาว
let RKME=null,SNEWS={items:[],count:{},total:0},STK=LS('sttok'),SME=null,SV='me',SLK=null,SBUSY=0,SQZ=null,SQA=[],SPH={},SDATA={};
const STH=()=>({'Content-Type':'application/json','x-st-token':STK});
const SNAV=[['me','kid','ฉัน','หน้าของฉัน'],['mis','flag','ภารกิจ','ภารกิจลูกเสือ'],['good','heart','ความดี','บันทึกความดี'],['quiz','quiz','ทดสอบ','แบบทดสอบ'],['reg','ac','กิจกรรม','สมัครกิจกรรม'],['board','star','ดาว','กระดานดาว'],['play','game','เล่น','ลานเล่นลูกเสือ'],['know','book','ความรู้','ความรู้ลูกเสือ'],['skin','palette','แต่งห้อง','แต่งห้องของฉัน',1],['adv','map','ผจญภัย','ผจญภัยลูกเสือ',1],['camp','tent','ค่ายหมู่','ค่ายของหมู่',1],['night','fire','ค่ายกลางคืน','ค่ายกลางคืน',2]];   // ตัวที่ 5 = 1 ไม่แสดงในแถบล่าง (มือถือ)
async function sq(m,p,b){let r;try{r=await fetch('/api/st/'+p,{method:m,headers:STH(),body:b?JSON.stringify(b):undefined})}catch(e){throw new Error('เชื่อมต่ออินเทอร์เน็ตไม่ได้ ลองใหม่อีกครั้ง')}
  let j={};try{j=await r.json()}catch(e){}
  if(r.status==401&&j.relogin){stOut(1);throw new Error('กรุณาเข้าระบบใหม่')}
  if(!r.ok)throw Object.assign(new Error(j.error||'ทำรายการไม่สำเร็จ'),{j});return j}

// ---------- รูปภาพ (ใช้ทั้งครูและนักเรียน): โหลดผ่าน /api/img/<fileId> พร้อมสิทธิ์ ----------
const IMGC={};
function imgs(root){(root||document).querySelectorAll('img[data-fid]:not([src])').forEach(async el=>{const f=el.dataset.fid;
  try{if(!IMGC[f])IMGC[f]=fetch('/api/img/'+encodeURIComponent(f),{headers:MD=='student'?STH():HD()}).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>URL.createObjectURL(b));el.src=await IMGC[f]}
  catch(e){delete IMGC[f];el.classList.add('imgerr');el.alt='โหลดรูปไม่ได้';el.src='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 3"><rect width="4" height="3" fill="#EEF0FF"/></svg>')}})}
function zoom(el){if(!el.src||el.classList.contains('imgerr'))return;const v=document.createElement('div');v.className='zm';v.innerHTML=`<img src="${el.src}" alt="${esc(el.alt||'')}"><button class="btn ghost">${ic('close','sm')} ปิด</button>`;v.onclick=()=>v.remove();document.body.appendChild(v)}
// ย่อรูปในเบราว์เซอร์: JPEG ด้านยาวไม่เกิน 1024px ลดคุณภาพทีละขั้นจนไม่เกิน 100 KB
const jpgBytes=d=>{const n=d.length-d.indexOf(',')-1;return Math.floor(n*3/4)-(d.endsWith('==')?2:d.endsWith('=')?1:0)};
function toJpeg(file,max=100*1024){return new Promise((ok,no)=>{if(file.type&&!/^image\//.test(file.type))return no(new Error('เลือกไฟล์รูปภาพนะ'));
  const u=URL.createObjectURL(file),im=new Image();
  im.onload=()=>{URL.revokeObjectURL(u);let mx=1024,q=.9,d='';
    for(let i=0;i<24;i++){const k=Math.min(1,mx/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));
      const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);d=c.toDataURL('image/jpeg',q);
      if(jpgBytes(d)<=max)return ok(d);if(q>.36)q=Math.round((q-.08)*100)/100;else{mx=Math.round(mx*.8);q=.7}}
    no(new Error('ย่อรูปไม่สำเร็จ ลองเลือกรูปอื่น'))};
  im.onerror=()=>{URL.revokeObjectURL(u);no(new Error('เปิดไฟล์รูปนี้ไม่ได้ ลองเลือกรูปอื่น'))};im.src=u})}
// ช่องเลือกรูป + ตัวอย่าง (key = ฟอร์มไหน)
const phBox=(key,old,need)=>`<div class="sph" id="ph_${key}">${old?`<div class="pvw"><img data-fid="${esc(old)}" alt="รูปเดิม" onclick="zoom(this)"><small>รูปเดิม</small></div>`:''}</div>
  <label class="drop sm">${ic('cam','lg')}<span><b>${old?'เปลี่ยนรูป':'ถ่ายรูป / เลือกรูป'}</b><small>${need?'ต้องแนบรูป':'ไม่บังคับ'} · ระบบย่อรูปให้อัตโนมัติ</small></span><input type="file" accept="image/*" onchange="sPick(this,'${key}')" hidden></label>`;
async function sPick(inp,key){const f=inp.files[0];inp.value='';if(!f)return;const b=$('#ph_'+key);b.innerHTML='<p class="sub">กำลังย่อรูป…</p>';
  try{const d=await toJpeg(f);SPH[key]=d;b.innerHTML=`<div class="pvw"><img src="${d}" alt="รูปที่เลือก" onclick="zoom(this)"><small>${Math.max(1,Math.round(jpgBytes(d)/1024))} KB</small><button type="button" class="x" onclick="delete SPH['${key}'];this.closest('.pvw').remove()" aria-label="เอารูปออก">✕</button></div>`}
  catch(e){b.innerHTML='';toast(e.message)}}

// ---------- เข้าระบบนักเรียน ----------
function stCard(h){document.body.classList.add('lg');document.body.classList.remove('stu');M(`<div class="card login slog">${art('sme',PC.me,'ห้องลูกเสือ','สำหรับนักเรียน')}${h}</div>`)}
function stErr(t){const e=$('.slog .err');if(e)e.textContent=t||''}
function stLogin(msg,code){SLK=null;stCard(`<h1>ห้องลูกเสือ</h1><p class="sub">พิมพ์รหัสนักเรียนของเรา</p>
  <input id="sc" class="bigin" inputmode="numeric" autocomplete="username" placeholder="รหัสนักเรียน" value="${esc(code||'')}" onkeydown="if(event.key=='Enter')stFind()">
  <p class="err">${esc(msg||'')}</p><button class="btn big w100" onclick="stFind()">ถัดไป ›</button>
  <div class="lgor"><span>ยังไม่เคยเข้าห้องลูกเสือ และไม่มีชื่อในระบบ?</span></div>
  <button class="btn gold w100" onclick="stReg($('#sc').value.trim())">${ic('plus','sm')} ลงทะเบียนครั้งแรก</button>
  <p><button class="btn ghost w100" onclick="loginUI()">${ic('back','sm')} กลับ</button></p>`)}
async function stFind(){const code=$('#sc').value.trim();if(!code)return stErr('พิมพ์รหัสนักเรียนก่อนนะ');if(SBUSY)return;SBUSY=1;
  try{const j=await sq('POST','lookup',{code});SLK={code,...j};j.hasPin?stPin():stConfirm()}
  catch(e){if(/ไม่พบรหัส/.test(e.message))return stLogin('ยังไม่มีรหัสนี้ในระบบ ถ้าเป็นครั้งแรก กด “ลงทะเบียนครั้งแรก” ด้านล่างได้เลย',code);stErr(e.message)}finally{SBUSY=0}}
// ลงทะเบียนเอง: รหัส ชื่อ-สกุล ชั้น + ตั้ง PIN → เข้าใช้ได้ทันที (ครูจัดกอง/หมู่ให้ภายหลัง)
function stReg(code,msg,v){v=v||{};stCard(`<h1>ลงทะเบียนครั้งแรก</h1><p class="sub">กรอกชื่อ-นามสกุลให้ตรงกับที่ครูมี ถ้ามีชื่อเราอยู่แล้ว ระบบจะหาให้และเข้าหมู่เดิมทันที</p><div class="sreg">
  <label>รหัสนักเรียน<input id="r1" class="bigin" inputmode="numeric" autocomplete="off" value="${esc(code||v.code||'')}" placeholder="รหัสนักเรียน"></label>
  <div class="seg3">${['ด.ช.','ด.ญ.'].map(p=>`<label><input type="radio" name="r2" value="${p}" ${v.pre==p?'checked':''}><span>${avSex(p=='ด.ช.'?'ช':'ญ','rgav')} ${p=='ด.ช.'?'เด็กชาย':'เด็กหญิง'}</span></label>`).join('')}</div>
  <label>ชื่อ<input id="r3" autocomplete="off" value="${esc(v.first||'')}" placeholder="ชื่อ (ไม่ต้องใส่ ด.ช./ด.ญ.)"></label><label>นามสกุล<input id="r4" autocomplete="off" value="${esc(v.last||'')}" placeholder="นามสกุล"></label>
  <label>ชั้น<select id="r5"><option value="">— เลือกชั้น —</option>${opts([1,2,3,4,5,6].map(n=>['ป.'+n,'ประถมศึกษาปีที่ '+n]),v.cls||'')}</select></label>
  ${pinIn('p1','ตั้ง PIN 4 หลัก',"$('#p2').focus()")}${pinIn('p2','พิมพ์ PIN อีกครั้ง','')}</div>
  <p class="sub" style="margin:0 0 4px">PIN ใช้ทุกครั้งที่เข้าห้องลูกเสือ <b>ห้ามบอกเพื่อน</b></p><p class="err">${esc(msg||'')}</p>
  <button class="btn big w100" onclick="stRegGo()">${ic('save','sm')} ลงทะเบียนและเข้าห้อง</button><p><button class="btn ghost w100" onclick="loginUI()">${ic('back','sm')} กลับ</button></p>`)}
async function stRegGo(){const v={code:$('#r1').value.trim(),pre:($$('input[name=r2]').find(i=>i.checked)||{}).value||'',first:$('#r3').value.trim().replace(/^(ด\.ช\.|ด\.ญ\.|เด็กชาย|เด็กหญิง)\s*/,''),last:$('#r4').value.trim(),cls:$('#r5').value},a=$('#p1').value,b=$('#p2').value;
  if(!v.code)return stErr('กรอกรหัสนักเรียน');if(!v.pre)return stErr('เลือก เด็กชาย หรือ เด็กหญิง');if(!v.first||!v.last)return stErr('กรอกชื่อและนามสกุล');if(!v.cls)return stErr('เลือกชั้นเรียน');
  if(!/^\d{4}$/.test(a))return stErr('PIN ต้องเป็นตัวเลข 4 หลัก');if(a!==b){$('#p2').value='';return stErr('PIN 2 ช่องไม่ตรงกัน ลองพิมพ์ช่องที่ 2 ใหม่')}
  if(SBUSY)return;SBUSY=1;stRegSend({...v,pin:a}).finally(()=>SBUSY=0)}
let SRV=null;
// ส่งลงทะเบียน · ถ้าเจอชื่อใกล้เคียงในทะเบียน ให้นักเรียนยืนยันก่อนว่าใช่ตัวเองไหม (ไม่เพิ่มคนซ้ำ)
async function stRegSend(v){SRV=v;const{pin,...vv}=v;try{const j=await sq('POST','register',v);stSave(j.token);toast(j.claimed?`พบชื่อของเราในทะเบียนแล้ว${j.patrol?' · อยู่'+j.patrol:''} ยินดีต้อนรับ!`:'ลงทะเบียนแล้ว ยินดีต้อนรับสู่ห้องลูกเสือ!');stBoot()}
  catch(e){if(e.j&&e.j.maybe)return stMaybe(e.j.maybe);if(e.j&&e.j.exists)return stLogin(e.message,v.code);stReg('',e.message,vv)}}
function stMaybe(L){stCard(`<h1>ใช่เราไหม?</h1><p class="sub">ในทะเบียนมีชื่อที่คล้ายกับที่พิมพ์ ถ้าเป็นเรา กดชื่อนั้นได้เลย (ครูจัดหมู่ไว้ให้แล้ว)</p>
  <div class="mby">${L.map(m=>`<button class="stbtn" onclick="stRegSend({...SRV,claim:'${m.id}'})"><span class="sti">${avSex(m.sex)}</span><span><b>${esc(m.name)}</b><small>${esc(m.cls)}${m.patrol?' · '+esc(m.patrol):''}</small></span><span class="sta">›</span></button>`).join('')}</div>
  <p><button class="btn ghost w100" onclick="stRegSend({...SRV,nomatch:1})">ไม่ใช่ชื่อเรา · ลงทะเบียนเป็นคนใหม่</button></p><p><button class="btn ghost w100" onclick="const{pin,...v}=SRV;stReg('','',v)">${ic('back','sm')} กลับไปแก้ชื่อ</button></p>`)}
const whoCard=()=>`<div class="who"><span class="av">${ic(SLK.ty=='c'?'cub':'scout')}</span><div><b>${esc(SLK.name)}</b><small>${esc([SLK.cls,SLK.unit,SLK.patrol].filter(Boolean).join(' · '))}</small></div></div>`;
const pinIn=(id,ph,f)=>`<input id="${id}" class="pin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" placeholder="${ph}" oninput="this.value=this.value.replace(/\\D/g,'').slice(0,4)${f?`;if(this.value.length==4)${f}`:''}" onkeydown="if(event.key=='Enter')${f||'0'}">`;
function stPin(msg){stCard(`<h1>ใส่ PIN</h1>${whoCard()}${pinIn('sp','PIN 4 หลัก','stIn()')}<p class="err">${esc(msg||(SLK.lock?`ใส่ PIN ผิดหลายครั้ง ลองใหม่ในอีก ${SLK.lock} นาที`:''))}</p>
  <button class="btn big w100" onclick="stIn()">${ic('key','sm')} เข้าห้องลูกเสือ</button><p class="sub" style="margin:12px 0 6px">ลืม PIN? บอกครูผู้กำกับให้กด “รีเซ็ต PIN” แล้วตั้งใหม่</p>
  <p><button class="btn ghost w100" onclick="stLogin('','')">ไม่ใช่ฉัน / เปลี่ยนรหัส</button></p>`);setTimeout(()=>{const e=$('#sp');e&&e.focus()},60)}
function stConfirm(){stCard(`<h1>ใช่เราไหม?</h1><p class="sub">เข้าห้องลูกเสือครั้งแรก ตรวจชื่อให้ถูกก่อนนะ</p>${whoCard()}
  <button class="btn big w100" onclick="stNew()">${ic('ok','sm')} ใช่ ฉันเอง</button><p><button class="btn ghost w100" onclick="stLogin('ถ้าชื่อไม่ถูก ลองพิมพ์รหัสอีกครั้ง หรือแจ้งครูผู้กำกับ',SLK.code)">ไม่ใช่</button></p>`)}
function stNew(msg){stCard(`<h1>ตั้ง PIN ของเรา</h1>${whoCard()}<p class="sub">ตั้งตัวเลข 4 หลักที่จำได้ <b>ห้ามบอกเพื่อน</b> ใช้ทุกครั้งที่เข้าห้องลูกเสือ</p>
  ${pinIn('p1','ตั้ง PIN 4 หลัก',"$('#p2').focus()")}${pinIn('p2','พิมพ์ PIN อีกครั้ง','stSet()')}<p class="err">${esc(msg||'')}</p>
  <button class="btn big w100" onclick="stSet()">${ic('save','sm')} บันทึก PIN และเข้าห้อง</button><p><button class="btn ghost w100" onclick="stLogin('',SLK.code)">ยกเลิก</button></p>`);setTimeout(()=>{const e=$('#p1');e&&e.focus()},60)}
async function stSet(){const a=$('#p1').value,b=$('#p2').value;if(!/^\d{4}$/.test(a))return stErr('PIN ต้องเป็นตัวเลข 4 หลัก');if(a!==b){$('#p2').value='';return stErr('PIN 2 ช่องไม่ตรงกัน ลองพิมพ์ช่องที่ 2 ใหม่')}
  if(SBUSY)return;SBUSY=1;try{const j=await sq('POST','setpin',{code:SLK.code,pin:a});stSave(j.token);toast('ตั้ง PIN แล้ว ยินดีต้อนรับสู่ห้องลูกเสือ!');stBoot()}
  catch(e){if(e.j&&e.j.hasPin){SLK.hasPin=true;return stPin(e.message)}stNew(e.message)}finally{SBUSY=0}}
async function stIn(){const p=$('#sp').value;if(!/^\d{4}$/.test(p))return stErr('PIN ต้องเป็นตัวเลข 4 หลัก');if(SBUSY)return;SBUSY=1;
  try{const j=await sq('POST','login',{code:SLK.code,pin:p});stSave(j.token);stBoot()}
  catch(e){if(e.j&&e.j.setup){SLK.hasPin=false;return stConfirm()}SLK.lock=e.j&&e.j.lock||0;stPin(e.message)}finally{SBUSY=0}}
function stSave(t){STK=t;LS('sttok',t)}
async function stOut(silent){if(!silent){if(!confirm('ออกจากห้องลูกเสือ?'))return;await pushOff();try{await fetch('/api/st/logout',{method:'POST',headers:STH()})}catch(e){}}
  STK='';LS('sttok',null);MD='';SME=null;$('#bnav').innerHTML='';document.body.classList.remove('stu');if(!silent)loginUI()}
async function stBoot(){MD='student';try{SME=await sq('GET','me')}catch(e){if(!STK)return stLogin(e.message);return errUI(e.message)}
  skSchool(SME.cfg.skin);if(SME.fun&&SME.fun.prefs)skAdopt(SME.fun.prefs);
  await sNews();const g=new URLSearchParams(location.search).get('go');if(g)history.replaceState(null,'',location.pathname);
  if(g&&(NIC[g]||['adv','camp','night'].includes(g)))sgo(g);else{sgo('me',0,1);if(SNEWS.total)setTimeout(()=>toast(`มีเรื่องใหม่ ${SNEWS.total} รายการ ดูได้ที่ “มีอะไรใหม่” หน้าแรก`),600)}pushSync()}
// ---------- แจ้งเตือนบนมือถือ (Web Push) ----------
let SWR=null;
const IOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1),INAPP=/Line\/|FBAN|FBAV|Instagram/i.test(navigator.userAgent);
const STANDALONE=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
async function swReg(){if(!('serviceWorker' in navigator))return null;try{SWR=SWR||await navigator.serviceWorker.register('/sw.js');await navigator.serviceWorker.ready;return SWR}catch(e){return null}}
async function pushState(){if(INAPP)return 'inapp';if(!('serviceWorker' in navigator)||!('PushManager' in window)||!('Notification' in window))return IOS&&!STANDALONE()?'ios':'no';
  if(Notification.permission=='denied')return 'denied';if(Notification.permission!='granted')return 'off';const r=await swReg();if(!r)return 'no';return await r.pushManager.getSubscription()?'on':'off'}
const b64ab=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');s+='='.repeat((4-s.length%4)%4);return Uint8Array.from(atob(s),c=>c.charCodeAt(0))};
async function pushOn(b){if(b){b.disabled=true;b.textContent='กำลังเปิด…'}
  try{const p=await Notification.requestPermission();if(p!='granted'){toast(p=='denied'?'ไม่ได้อนุญาตการแจ้งเตือน':'ยังไม่ได้อนุญาต');return pushCardR()}
    const r=await swReg();if(!r)throw new Error('เครื่องนี้เปิดแจ้งเตือนไม่ได้');const{key}=await sq('GET','vapid');
    let s=await r.pushManager.getSubscription();if(s&&s.options&&s.options.applicationServerKey&&b64(s.options.applicationServerKey)!=key){await s.unsubscribe();s=null}
    if(!s)s=await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64ab(key)});
    await sq('POST','push',s.toJSON());toast('เปิดแจ้งเตือนแล้ว! มีภารกิจหรือกิจกรรมใหม่จะเด้งบนมือถือ')}
  catch(e){toast(e.message||'เปิดแจ้งเตือนไม่สำเร็จ')}pushCardR()}
const b64=ab=>btoa(String.fromCharCode(...new Uint8Array(ab))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
async function pushOff(){try{const r=await swReg(),s=r&&await r.pushManager.getSubscription();if(s){try{await sq('POST','unpush',{endpoint:s.endpoint})}catch(e){}await s.unsubscribe()}}catch(e){}}
async function pushSync(){try{if(await pushState()=='on'){const r=await swReg(),s=await r.pushManager.getSubscription();await sq('POST','push',s.toJSON())}}catch(e){}}
// การ์ดชวนเปิดแจ้งเตือน (หน้าแรก)
async function pushCardR(){const w=$('#spush');if(!w)return;const st=await pushState(),later=+LS('pushlater')>Date.now()||(st=='ios'||st=='inapp')&&!!$('[data-inst="1"]');/* การ์ดติดตั้งด้านบนบอกขั้นตอนแล้ว */
  const steps=L=>`<ol class="psteps">${L.map(x=>`<li>${x}</li>`).join('')}</ol>`;
  w.innerHTML=st=='on'?`<p class="pon">${ic('bell','sm')} แจ้งเตือนบนเครื่องนี้: <b>เปิดอยู่</b> · <a href="#" onclick="pushOff().then(pushCardR);return false">ปิดแจ้งเตือน</a></p>`
   :st=='no'||later?''
   :`<div class="card spush"><div class="sph1">${ic('bell')}<div><b>รับแจ้งเตือนบนมือถือ</b><small>มีภารกิจใหม่ กิจกรรมเปิดรับสมัคร หรือครูตรวจงานแล้ว จะเด้งเตือนทันที</small></div></div>
    ${st=='off'?`<div class="rva"><button class="btn big" onclick="pushOn(this)">${ic('bell','sm')} เปิดแจ้งเตือน</button><button class="btn big ghost" onclick="LS('pushlater',Date.now()+7*864e5);pushCardR()">ไว้ทีหลัง</button></div>`
    :st=='ios'?`<p class="sub" style="margin:8px 0 4px"><b>iPhone / iPad</b> ต้องเพิ่มห้องลูกเสือลงหน้าจอโฮมก่อน (iOS 16.4 ขึ้นไป)</p>${steps(['เปิดเว็บนี้ด้วย <b>Safari</b>','กดปุ่ม <b>แชร์</b> (สี่เหลี่ยมมีลูกศรชี้ขึ้น)','เลือก <b>เพิ่มไปยังหน้าจอโฮม</b> แล้วกด <b>เพิ่ม</b>','เปิด <b>ห้องลูกเสือ</b> จากไอคอนบนหน้าจอ แล้วกด “เปิดแจ้งเตือน”'])}`
    :st=='inapp'?`<p class="sub" style="margin:8px 0 4px">ตอนนี้เปิดผ่านแอป LINE/Facebook ซึ่งแจ้งเตือนไม่ได้</p>${steps(['กดเมนู <b>⋯</b> มุมขวา','เลือก <b>เปิดในเบราว์เซอร์</b> (Chrome หรือ Safari)','เข้าห้องลูกเสืออีกครั้ง แล้วกด “เปิดแจ้งเตือน”'])}`
    :`<p class="sub" style="margin:8px 0 4px">เครื่องนี้ปิดการแจ้งเตือนของเว็บไว้ เปิดได้ดังนี้</p>${steps(IOS?['เปิด <b>การตั้งค่า</b> ของ iPhone → <b>การแจ้งเตือน</b>','เลือก <b>ห้องลูกเสือ</b> → เปิด <b>อนุญาตการแจ้งเตือน</b>']:['กดรูป <b>แม่กุญแจ/ปรับแต่ง</b> หน้าชื่อเว็บด้านบน','เลือก <b>สิทธิ์ → การแจ้งเตือน → อนุญาต</b>','รีเฟรชหน้านี้ แล้วกด “เปิดแจ้งเตือน”'])}`}${st!='off'?`<p class="c" style="margin:8px 0 0"><a href="#" onclick="LS('pushlater',Date.now()+7*864e5);pushCardR();return false">ไว้ทีหลัง</a></p>`:''}</div>`}
// ---------- แจ้งเตือน: ตัวเลขบนเมนู + รายการ “มีอะไรใหม่” ----------
async function sNews(){try{SNEWS=await sq('GET','news')}catch(e){}sNav()}
async function sSeen(sec){if(!(SNEWS.count||{})[sec]&&sec!='all')return;try{await sq('POST','seen',{sec})}catch(e){}await sNews()}
function sNav(){const c=SNEWS.count||{},nb=k=>c[k]?`<em class="nb">${c[k]>9?'9+':c[k]}</em>`:'';
  $('#nav').innerHTML=SNAV.filter(n=>n[4]!==2&&(!['adv','camp'].includes(n[0])||advOn())).map(([k,i,s,t])=>`<button class="${k==SV?'on':''}" onclick="sgo('${k}')"><span>${ic(i)}</span>${t}${nb(k)}</button>`).join('');
  const icn=(k,i)=>k=='me'&&SME?avHTML(SME.av,SME.me.sex,'ic'):ic(i);
  $('#bnav').innerHTML=SNAV.filter(n=>!n[4]).map(([k,i,s])=>`<button class="${k==SV?'on':''}" onclick="sgo('${k}')" aria-label="${s}${c[k]?' มีของใหม่ '+c[k]:''}">${icn(k,i)}<small>${s}</small>${nb(k)}</button>`).join('');
  const w=$('#snews');if(w)w.outerHTML=newsCard()}
const NIC={mis:'flag',quiz:'quiz',reg:'ac',good:'heart'};
const ago=t=>{const d=(Date.now()+7*36e5-Date.parse(String(t).replace(' ','T')+'Z'))/6e4;return d<60?Math.max(1,Math.round(d))+' นาทีที่แล้ว':d<1440?Math.round(d/60)+' ชั่วโมงที่แล้ว':fmt(String(t).slice(0,10))};
function newsCard(){const L=SNEWS.items||[];if(!L.length)return '<div id="snews"></div>';
  return `<div class="card snews" id="snews"><div class="ab"><h3 style="margin:0">${ic('bulb')} มีอะไรใหม่ <em class="nb">${SNEWS.total}</em></h3><button class="btn sm ghost" onclick="sSeen('all')">อ่านแล้วทั้งหมด</button></div>
  ${L.map(i=>`<button class="sni ${i.ok>0?'ok':i.ok<0?'bad':''}" onclick="sgo('${i.sec}')"><span class="snic">${ic(i.ok>0?'ok':i.ok<0?'warn':NIC[i.sec])}</span><span class="snt"><b>${esc(i.t)}${i.n?` <span class="stg">+${i.n} ${ic('star','sm')}</span>`:''}</b><small>${esc(i.x)}${i.d?' · ปิดรับ '+fmt(i.d):''}</small></span><small class="sna">${ago(i.at)}</small></button>`).join('')}</div>`}

// ---------- โครงหน้านักเรียน ----------
function sgo(v,arg,have){SV=v;gStop();ntStop();AG=null;SKRE=null;document.body.classList.remove('lg');document.body.classList.add('stu');menu(0);pfClose();
  sNav();
  const me=SME.me;$('#tt').textContent=SNAV.find(n=>n[0]==v)[3];$('#bs').textContent=SME.cfg.school||DEFCFG().school;
  $('#fm').innerHTML=`<span class="fmav">${avHTML(SME.av,me.sex)}<span><b>${esc(me.name)}</b> ${rkIcon(rkOf(SME.stars,rkMul(SME.cfg)),0,'rks')}<br>${esc(me.unit||'')}${me.patrol?' · '+esc(me.patrol):''}</span></span>`;footBtns([[`${ic('out','sm')} ออกจากระบบ`,()=>stOut()]]);
  M('<div class="card"><p class="sub" style="margin:0">กำลังโหลด…</p></div>');scrollTo(0,0);
  ({me:sMe,mis:sMis,good:sGood,quiz:sQuiz,reg:sReg,board:sBoard,know:sKnow,play:sPlay,skin:sSkin,adv:sAdv,camp:sCamp,night:sNight})[v](arg,have).then(()=>{imgs();if(v=='me'&&!have)sNews();else if(NIC[v])setTimeout(()=>sSeen(v),1500)}).catch(e=>M(`<div class="card empty">${art('sset',PC.set,'อุ๊ย!')}<p class="err">${esc(e.message)}</p><button class="btn" onclick="sgo('${v}')">ลองใหม่</button></div>`))}
const sHead=(t,s,sc,k,lb)=>`<div class="phead"><div><h1>${t}</h1><p class="sub">${s||''}</p></div>${art(sc,PC[k],lb)}</div>`;
const fname=n=>String(n||'').replace(/^(ด\.ช\.|ด\.ญ\.|เด็กชาย|เด็กหญิง|นาย|นางสาว|นาง)\s*/,'').split(/\s+/)[0];

// ---------- หน้าของฉัน ----------
const ring=(p,ok)=>`<svg class="ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42" fill="none" stroke="#EEF0FF" stroke-width="12"/>${p?`<circle cx="50" cy="50" r="42" fill="none" stroke="${ok?'#22C3A6':'#FF6B8B'}" stroke-width="12" stroke-linecap="round" stroke-dasharray="${(p*2.639).toFixed(1)} 264" transform="rotate(-90 50 50)"/>`:''}<text x="50" y="58" text-anchor="middle" font-size="22" font-weight="700" font-family="Mali,Sarabun,sans-serif" fill="#2B2F4A">${p==null?'-':p+'%'}</text></svg>`;
const greet=()=>{const h=new Date().getHours();return h<11?'☀️ สวัสดีตอนเช้า':h<16?'🌤️ สวัสดีตอนบ่าย':h<19?'🌇 สวัสดีตอนเย็น':'🌙 ราตรีสวัสดิ์'};
const SHDECO=`<svg class="shdeco" viewBox="0 0 400 160" preserveAspectRatio="xMaxYMax slice" aria-hidden="true"><circle cx="352" cy="26" r="16" fill="#FFD866" opacity=".9"/><path d="M300 52h46a12 12 0 0 0-12-14 16 16 0 0 0-29 4 10 10 0 0 0-5 10z" fill="#fff" opacity=".35"/>
 <path d="M240 160Q300 104 400 118V160Z" fill="#fff" opacity=".12"/><path d="M300 160L336 96 372 160Z" fill="#fff" opacity=".18"/><path d="M336 96L348 160H324Z" fill="#fff" opacity=".12"/>
 <rect x="378" y="70" width="3" height="60" fill="#fff" opacity=".35"/><path d="M381 72h18l-6 8 6 8h-18z" fill="#FF8A3D" opacity=".85"/><path d="M392 40l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#fff" opacity=".7"/></svg>`;
async function sMe(a,have){const j=have&&SME?SME:SME=await sq('GET','me'),me=j.me,t=j.att,c=j.cfg,ty=me.ty=='c'?'c':'s',df=DEFCFG(),pp=c.passPct||80;RKME=rkOf(j.stars,rkMul(c));
  const rk=[...new Set(lines(c.rank??df.rank[ty]).map(l=>{const i=l.indexOf('=');return(i<0?l:l.slice(i+1)).trim()}))],bg=lines(c.badge??df.badge[ty]);
  const got=k=>Object.fromEntries(j.aw.filter(x=>x.kind==k).map(x=>[x.item,x.d])),gr=got('r'),gb=got('b'),nGot=rk.filter(x=>x in gr).length+bg.filter(x=>x in gb).length;
  const bi=(n,k,i,G)=>`<div class="bi ${n in G?'got':'lockd'}"><div class="bw">${BADGE(n,k,i)}${n in G?'':`<span class="bl">${ic('lock')}</span>`}</div><b>${esc(n)}</b><small>${n in G?(G[n]?'ได้เมื่อ '+fmt(G[n]):'ได้แล้ว'):'ยังไม่ได้'}</small></div>`;
  const td=j.todo||{},uS=String(me.unit||'').replace(/^กองลูกเสือ(สำรอง|สามัญ)?ที่\s*/,'กอง ');
  const tile=(k,ico,n,lb,sub,done)=>`<button class="tdo t-${k}${done?' done':''}" onclick="sgo('${k}')"><span class="tdi">${ic(done?'ok':ico)}</span><b>${done?'':n}</b><span class="tdl">${lb}</span><small>${sub}</small></button>`;
  const GS={none:['ยังไม่บันทึก','วันละ 1 ความดี',0],wait:['บันทึกแล้ว','รอครูรับรอง',1],pass:['ครูรับรองแล้ว',`ได้ +${c.goodStars||1} ดาว`,1],back:['ครูขอให้แก้','กดเพื่อแก้ไข',0]}[td.good||'none'];
  M(`<h1 class="sr">หน้าของฉัน</h1><div class="shero">${SHDECO}
   <button class="shav ${funFrame()}" onclick="avOpen()" aria-label="เปลี่ยนรูปโปรไฟล์">${avHTML(j.av,me.sex)}<span class="shcam">${ic('cam')}</span></button>
   <div class="shtx"><small>${greet()}</small><h2>สวัสดี ${esc(fname(me.name))}! ${rkIcon(RKME,0,'rkh')}</h2>${funTitle()?`<span class="shtit">${esc(funTitle())}</span>`:''}<p>${esc(me.name)} · รหัส ${esc(me.code)} · ${esc(me.cls)}</p>
    <div class="shch"><span>${ic(ty=='c'?'cub':'scout','sm')} ${esc(uS)||'ยังไม่มีกอง'}</span><span>${ic('flag','sm')} ${esc(me.patrol)||'รอครูจัดหมู่'}</span><span>${ic('leader','sm')} ${esc(me.role)}</span><button class="shchb" onclick="sgo('skin')">${ic('palette','sm')} แต่งห้อง</button></div>${(me.pleads||[]).length?`<p class="shpl">ผู้กำกับประจำหมู่: ${me.pleads.map(esc).join(', ')}</p>`:''}</div>
   <button class="shst" onclick="sgo('board')" aria-label="ดาวสะสม ${j.stars} ดวง">${ic('star')}<b>${j.stars}</b><small>ดาวสะสม</small></button></div>
  ${rkCard(RKME,1)}
  <h3 class="sth">${ic('target','sm')} วันนี้ทำอะไรดี?</h3><div class="todo">
   ${tile('mis','flag',td.mis||0,td.back?'ภารกิจ (ครูขอให้แก้ '+td.back+')':'ภารกิจรอส่ง',td.mis?(td.soon?'ส่งภายใน '+fmt(td.soon):'ทำแล้วได้ดาว'):'ส่งครบแล้ว เยี่ยม!',!td.mis)}
   ${tile('good','heart','',GS[0],GS[1],GS[2])}
   ${tile('quiz','quiz',td.quiz||0,'แบบทดสอบที่ยังไม่ผ่าน',td.quiz?'ผ่านแล้วได้ดาว':'ผ่านครบทุกชุด',!td.quiz)}
   ${tile('reg','ac',td.reg||0,'กิจกรรมเปิดรับสมัคร',td.reg?'กดดูแล้วสมัครได้เลย':'ยังไม่มีกิจกรรมใหม่',!td.reg)}</div>
  ${funStrip()}${advStrip()}${newsCard()}<div data-inst></div><div id="spush"></div>
  <div class="g2"><div class="card"><h3>${ic('clock')} เวลาเรียน ภาคเรียน ${esc(c.term)}</h3><div class="attw">${ring(t.pct,t.pct!=null&&t.pct>=pp)}<div>
    ${t.n?`<p><b>มาเรียน ${t.p+t.l}</b> จาก ${t.n} คาบ</p><p class="mu-t">สาย ${t.l} · ลา ${t.e} · ขาด ${t.a}</p><p class="${t.pct>=pp?'okt':'badt'}">${t.pct>=pp?`${ic('ok','sm')} ผ่านเกณฑ์ ${pp}% แล้ว`:`${ic('warn','sm')} ยังต่ำกว่าเกณฑ์ ${pp}% มาเรียนให้ครบนะ`}</p>`:'<p class="mu-t">ยังไม่มีการเช็กชื่อในภาคเรียนนี้</p>'}</div></div></div>
   <div class="card"><h3>${ic('star')} ดาวที่ได้ล่าสุด</h3>${j.log.length?`<div class="slog2">${j.log.map(x=>`<div><span class="bd gd">+${x.n} ${ic('star','sm')}</span><span>${esc(x.note)}<small>${fmt(x.d)}</small></span></div>`).join('')}</div>`:`<p class="sub">ยังไม่มีดาว — ลองทำ<a href="#" onclick="sgo('mis');return false">ภารกิจ</a> หรือ<a href="#" onclick="sgo('good');return false">บันทึกความดี</a>ดูนะ</p>`}</div></div>
  <div class="card"><div class="ab"><h3 style="margin:0">${ic('book')} สมุดสะสมเครื่องหมาย</h3><span class="bd gd">ได้แล้ว ${nGot}/${rk.length+bg.length}</span></div>
   <h4 class="bh">เครื่องหมายชั้น · ${TYP(ty,me.sex)}</h4><div class="bbook">${rk.map((n,i)=>bi(n,'r',i,gr)).join('')||'<p class="sub">-</p>'}</div>
   <h4 class="bh">เครื่องหมายวิชาพิเศษ</h4><div class="bbook">${bg.map((n,i)=>bi(n,'b',i,gb)).join('')||'<p class="sub">-</p>'}</div></div>
  <p class="c"><button class="btn ghost" onclick="stOut()">${ic('out','sm')} ออกจากห้องลูกเสือ</button></p>`);pushCardR();rkCheckUp();skSchool(c.skin);funTouch()}

// ---------- รูปโปรไฟล์: เลือกตัวการ์ตูน หรือถ่าย/เลือกรูปของตัวเอง ----------
let AVN=null;
function avOpen(){$('#avm')&&$('#avm').remove();const me=SME.me;AVN=SME.av||'';const v=document.createElement('div');v.id='avm';v.className='mdl';v.onclick=e=>{if(e.target==v)v.remove()};
  v.innerHTML=`<div class="card mdc avsh"><div class="ab"><h2 style="margin:0">รูปโปรไฟล์ของฉัน</h2><button class="btn sm ghost" onclick="$('#avm').remove()">${ic('close','sm')} ปิด</button></div>
   <div class="avpv" id="avpv"></div>
   <button class="chgo" onclick="chOpen()"><span class="avi">${chSVG(chOK(SME.av)?SME.av:chKey(chDef(me.sex)))}</span><span><b>สร้างตัวละครของฉันเอง</b><small>เลือกชุด สีผิว ทรงผม สีผ้าผูกคอ — ใช้เป็นตัวเราในเกมผจญภัย</small></span><span class="chgo-a">›</span></button>
   <label class="drop sm">${ic('cam','lg')}<span><b>ถ่ายรูป / เลือกรูปของฉัน</b><small>ระบบตัดเป็นรูปสี่เหลี่ยมและย่อให้เล็กอัตโนมัติ</small></span><input type="file" accept="image/*" onchange="avPick(this)" hidden></label>
   <p class="row1" style="margin:14px 0 8px">หรือเลือกตัวการ์ตูนลูกเสือ</p>
   <div class="avgrid">${AVORD.map((i,n)=>`<button class="avop" data-k="p${i}" onclick="avSel('p${i}')" aria-label="${i==12?'อีโมจิลูกเสือ':i==13?'อีโมจิเนตรนารี':'ตัวการ์ตูนแบบที่ '+(n+1)}">${avSVG(i)}</button>`).join('')}</div>
   <p class="sub" style="margin:10px 0 0">${ic('warn','sm')} ใช้รูปที่สุภาพ ครูผู้กำกับเห็นรูปนี้และลบได้</p>
   <div class="rva"><button class="btn big" id="avsv" onclick="avSave()">${ic('save','sm')} บันทึกรูปโปรไฟล์</button>${SME.av?`<button class="btn big ghost" onclick="avSel('')">ใช้รูปเริ่มต้น</button>`:''}</div></div>`;
  document.body.appendChild(v);avSel(AVN)}
function avSel(k){AVN=k;const me=SME.me;$('#avpv').innerHTML=avHTML(k,me.sex);$$('.avop').forEach(b=>b.classList.toggle('on',b.dataset.k==(k||'p'+avIdx('',me.sex))&&!avPhoto(k)))}
async function avPick(inp){const f=inp.files[0];inp.value='';if(!f)return;$('#avpv').innerHTML='<p class="sub">กำลังย่อรูป…</p>';try{avSel(await toAvatar(f))}catch(e){toast(e.message);avSel(SME.av||'')}}
async function avSave(){const b=$('#avsv');b.disabled=true;b.textContent='กำลังบันทึก…';
  try{const j=await sq('POST','avatar',{av:AVN});SME.av=j.av;$('#avm').remove();toast('เปลี่ยนรูปโปรไฟล์แล้ว!');sgo('me',0,1)}catch(e){toast(e.message);b.disabled=false;b.innerHTML=`${ic('save','sm')} บันทึกรูปโปรไฟล์`}}

// ---------- สร้างตัวละครเอง (เก็บเป็นรหัส c…… ในรูปโปรไฟล์ · วาดด้วย chBody() ใน av.js) ----------
let CHN=null;
function chOpen(){const me=SME.me;CHN=chOK(SME.av)?chParse(SME.av):chDef(me.sex);$('#avm')&&$('#avm').remove();
  const v=document.createElement('div');v.id='avm';v.className='mdl';v.onclick=e=>{if(e.target==v)v.remove()};
  v.innerHTML=`<div class="card mdc chsh"><div class="ab"><button class="btn sm ghost" onclick="avOpen()">‹ กลับ</button><h2 style="margin:0;flex:1">สร้างตัวละครของฉัน</h2><button class="btn sm ghost" onclick="$('#avm').remove()" aria-label="ปิด">${ic('close','sm')}</button></div>
   <div class="chst" id="chst"></div><div id="chop"></div>
   <p class="sub c" style="margin:12px 0 0">เพื่อนในกองจะเห็นตัวการ์ตูนนี้แทนรูปถ่ายจริงของเรา</p>
   <div class="rva"><button class="btn big" id="avsv" onclick="chSave()">${ic('save','sm')} บันทึกตัวละคร</button><button class="btn big ghost" onclick="chRand()">🎲 สุ่มแบบ</button></div></div>`;
  document.body.appendChild(v);chDraw()}
function chDraw(){const o=CHN,k=chKey(o),me=SME.me,nick=String(me.name||'').replace(/^(ด\.ช\.|ด\.ญ\.|เด็กชาย|เด็กหญิง)\s*/,'').split(/\s+/)[0];
  $('#chst').innerHTML=`<div class="chst-b" style="--chbg:${CH.bg[o.bg][0]}"><span class="chst-f">${chSVG(k,1)}</span><span class="chst-n">${esc(nick)} · ${CH.g[o.g]}</span><span class="chst-p"><span class="avi">${chSVG(k)}</span><small>รูปโปรไฟล์</small></span></div>`;
  const sw=(key,lab)=>`<div class="chrow"><p>${lab}</p><div class="chsws">${CH[key].map(([c,n],i)=>`<button class="chsw ${o[key]==i?'on':''}" style="background:${c}" onclick="chSet('${key}',${i})" aria-label="${n}" aria-pressed="${o[key]==i}"></button>`).join('')}</div></div>`;
  const pl=(key,lab)=>`<div class="chrow"><p>${lab}</p><div class="chpls">${CH[key].map((n,i)=>`<button class="chpl ${o[key]==i?'on':''}" onclick="chSet('${key}',${i})" aria-pressed="${o[key]==i}">${n}</button>`).join('')}</div></div>`;
  $('#chop').innerHTML=pl('g','ชุด')+sw('sk','สีผิว')+pl('hs','ทรงผม')+sw('hc','สีผม')+sw('sc','สีผ้าผูกคอ')+sw('bg','สีพื้นหลังรูปโปรไฟล์')}
function chSet(k,i){if(k=='g'){if(i==1&&CHN.hs==0)CHN.hs=1;if(i==0&&CHN.hs==1)CHN.hs=0}CHN[k]=i;chDraw()}
function chRand(){const r=n=>Math.floor(Math.random()*n);CHK.forEach(k=>CHN[k]=r(CH[k].length));chDraw()}
async function chSave(){AVN=chKey(CHN);await avSave()}

// ---------- ภารกิจ ----------
const MST={none:['ยังไม่ส่ง','mu'],wait:['รอครูตรวจ','wn'],pass:['ผ่านแล้ว','ok'],back:['ส่งกลับแก้ไข','bad']};
const dLeft=(d,td)=>{const n=Math.round((new Date(d)-new Date(td))/864e5);return n<0?'เลยกำหนด':n==0?'วันนี้วันสุดท้าย':`อีก ${n} วัน`};
async function sMis(){const j=SDATA.mis=await sq('GET','missions'),td=j.today,ord={back:0,none:1,wait:2,pass:3};
  const L=j.list.map(z=>({...z,s:z.sub?z.sub.st:'none'})).sort((a,b)=>ord[a.s]-ord[b.s]||String(a.due||'9').localeCompare(String(b.due||'9'))||String(b.created).localeCompare(String(a.created)));
  M(sHead('ภารกิจลูกเสือ','ทำภารกิจแล้วส่งให้ครูตรวจ ผ่านแล้วได้ดาว','smis','mis','ไปลุยกัน!')+(L.length?L.map(z=>{const st=MST[z.s],od=z.due&&td>z.due,can=z.s=='back'||(z.s=='none'||z.s=='wait')&&!od;
    return `<div class="card smc s-${z.s}" id="sm_${z.id}"><div class="ab"><h3 style="margin:0">${ic('flag')} ${esc(z.title)}</h3><span class="bd ${st[1]}">${st[0]}</span></div>
     ${z.body?`<p class="smb">${esc(z.body)}</p>`:''}<div class="smi">${z.auto?`<span class="bd au">${z.auto=='y'?'📅 วันสำคัญ':'🔁 ประจำสัปดาห์'}</span>`:''}<span class="stg">${ic('star','sm')} ${z.stars} ดาว</span>${z.due?`<span class="${od&&z.s!='pass'?'od':''}">${ic('cal','sm')} ส่ง ${fmt(z.due)}${z.s=='pass'?'':' · '+dLeft(z.due,td)}</span>`:''}${z.photo?`<span>${ic('cam','sm')} แนบรูป</span>`:''}</div>
     ${z.sub&&z.sub.cmt&&z.s!='wait'?`<p class="note ${z.s=='back'?'warn':''}">${ic('leader','sm')} ครู: ${esc(z.sub.cmt)}</p>`:''}
     ${z.sub?`<div class="mysub">${z.sub.photo?`<img data-fid="${esc(z.sub.photo)}" alt="รูปที่ส่ง" onclick="zoom(this)">`:''}<div><small class="mu-t">งานที่ส่ง · ${esc(z.sub.at)}</small><p>${esc(z.sub.txt)||'<span class="mu-t">(ไม่มีข้อความ)</span>'}</p>${flChips(z.sub.files)}</div></div>`:''}
     ${can?`<div id="sf_${z.id}"><button class="btn w100" onclick="sForm('${z.id}')">${ic('send','sm')} ${z.sub?'แก้ไขแล้วส่งใหม่':'ส่งงาน'}</button></div>`:z.s=='none'&&od?'<p class="sub" style="margin:8px 0 0">หมดเวลาส่งแล้ว</p>':''}</div>`}).join('')
   :`<div class="card empty">${art('smis',PC.mis,'ยังไม่มีภารกิจ')}<p class="sub">ตอนนี้ยังไม่มีภารกิจ รอครูผู้กำกับมอบหมายนะ</p></div>`))}
function sForm(id){const z=SDATA.mis.list.find(x=>x.id==id),s=z.sub;delete SPH[id];
  $('#sf_'+id).innerHTML=`<div class="sform"><label class="row1">เล่าสิ่งที่ทำ${z.photo?'':' (หรือแนบรูป/ไฟล์)'}<textarea id="st_${id}" rows="3" placeholder="เช่น วันนี้ฉันผูกเงื่อนพิรอดได้แล้ว">${esc(s?s.txt:'')}</textarea></label>${phBox(id,s&&s.photo,z.photo)}${flBox(id,s&&s.files,SDATA.mis.att)}
   <div class="rva"><button class="btn big" id="sb_${id}" onclick="sSend('${id}')">${ic('send','sm')} ส่งงาน</button><button class="btn big ghost" onclick="sMis()">ยกเลิก</button></div></div>`;imgs($('#sf_'+id))}
async function sSend(id){const z=SDATA.mis.list.find(x=>x.id==id),s=z.sub,txt=$('#st_'+id).value.trim(),ph=SPH[id],keep=!!(s&&s.photo&&!ph&&$('#ph_'+id+' img[data-fid]'));
  const fl=flOut(id);if(z.photo&&!ph&&!keep)return toast('ภารกิจนี้ต้องแนบรูปด้วยนะ');if(!txt&&!ph&&!keep&&!fl.length)return toast('เขียนเล่า แนบรูป หรือแนบไฟล์ก่อนส่งนะ');
  const b=$('#sb_'+id);b.disabled=true;b.textContent=fl.some(f=>f.data)?'กำลังส่งไฟล์…':'กำลังส่ง…';
  try{await sq('POST','sub',{mission:id,txt,photo:ph||'',keep:keep?1:0,files:fl});delete SPH[id];yay(0,'ok');toast('ส่งงานแล้ว! รอครูตรวจนะ');sgo('mis')}catch(e){toast(e.message);b.disabled=false;b.innerHTML=`${ic('send','sm')} ส่งงาน`}}

// ---------- บันทึกความดี (วันละ 1 ครั้ง) ----------
async function sGood(){const j=SDATA.good=await sq('GET','goods'),td=j.list.find(g=>g.d==j.today),pass=j.list.filter(g=>g.st=='pass').length;
  M(sHead('บันทึกความดี','วันละ 1 ความดี ครูรับรองแล้วได้ดาว','sgood','good','วันนี้ทำดีอะไร?')+
  `<div class="card"><div class="ab"><h3 style="margin:0">${ic('heart')} ความดีวันนี้ · ${fmtL(j.today)}</h3><span class="bd gd">${ic('star','sm')} ครูรับรอง +${j.stars} ดาว</span></div>
   ${td&&td.st=='pass'?`<p class="okt">${ic('ok','sm')} ครูรับรองความดีวันนี้แล้ว เก่งมาก! พรุ่งนี้มาบันทึกใหม่นะ</p>${gItem(td)}`
   :td&&!SDATA.gedit?`${gItem(td)}<button class="btn ghost w100" onclick="SDATA.gedit=1;sgo('good')">${ic('edit','sm')} แก้ไขบันทึกวันนี้</button>`
   :gForm(j.today,td)}</div>
  ${j.list.filter(g=>g.st=='back'&&g.d!=j.today).map(g=>`<div class="card">${gItem(g)}<div id="gf_${g.d}"><button class="btn w100" onclick="$('#gf_${g.d}').innerHTML=gForm('${g.d}',SDATA.good.list.find(x=>x.d=='${g.d}'));imgs()">${ic('edit','sm')} แก้ไขแล้วส่งใหม่</button></div></div>`).join('')}
  <div class="card"><div class="ab"><h3 style="margin:0">${ic('hist')} ความดีที่ผ่านมา</h3><span class="bd ok">ครูรับรองแล้ว ${pass} ครั้ง</span></div>${j.list.filter(g=>g.d!=j.today).length?`<div class="glist">${j.list.filter(g=>g.d!=j.today).map(g=>gItem(g,1)).join('')}</div>`:'<p class="sub">ยังไม่มี — เริ่มบันทึกวันนี้เลย!</p>'}</div>`);SDATA.gedit=0}
const gItem=(g,sm)=>`<div class="gi ${sm?'sm':''}">${g.photo?`<img data-fid="${esc(g.photo)}" alt="" onclick="zoom(this)">`:`<span class="nop">${ic('heart')}</span>`}<div><div class="ab" style="margin:0"><b>${fmtL(g.d)}</b><span class="bd ${MST[g.st]?MST[g.st][1]:'mu'}">${g.st=='pass'?'ครูรับรองแล้ว':g.st=='back'?'ครูขอให้แก้ไข':'รอครูรับรอง'}</span></div><p>${esc(g.txt)}</p>${flChips(g.files)}${g.cmt&&g.st!='wait'?`<p class="note ${g.st=='back'?'warn':''}">${ic('leader','sm')} ครู: ${esc(g.cmt)}</p>`:''}</div></div>`;
function gForm(d,g){const k='g'+d.replace(/\D/g,'');delete SPH[k];return `<div class="sform"><label class="row1">วันนี้ฉันทำความดีอะไร<textarea id="gt_${k}" rows="3" placeholder="เช่น ช่วยแม่ล้างจาน · เก็บขยะในห้องเรียน · แบ่งขนมให้น้อง">${esc(g?g.txt:'')}</textarea></label>${phBox(k,g&&g.photo,0)}${flBox(k,g&&g.files,SDATA.good.att)}
  <button class="btn big w100" id="gb_${k}" onclick="gSend('${d}')">${ic('heart','sm')} บันทึกความดี</button></div>`}
async function gSend(d){const k='g'+d.replace(/\D/g,''),g=SDATA.good.list.find(x=>x.d==d),txt=$('#gt_'+k).value.trim(),ph=SPH[k],keep=!!(g&&g.photo&&!ph&&$('#ph_'+k+' img[data-fid]'));
  if(txt.length<3)return toast('เล่าความดีที่ทำสักหน่อยนะ');const b=$('#gb_'+k);b.disabled=true;b.textContent='กำลังบันทึก…';
  try{await sq('POST','good',{d,txt,photo:ph||'',keep:keep?1:0,files:flOut(k)});delete SPH[k];yay(0,'ok');toast('บันทึกความดีแล้ว รอครูรับรองนะ');sgo('good')}catch(e){toast(e.message);b.disabled=false;b.innerHTML=`${ic('heart','sm')} บันทึกความดี`}}

// ---------- แบบทดสอบ ----------
async function sQuiz(){const j=await sq('GET','quizzes');
  M(sHead('แบบทดสอบความรู้','ทำได้หลายครั้ง ระบบเก็บคะแนนสูงสุด ผ่านครั้งแรกได้ดาว','squiz','quiz','ลองดูไหม?')+(j.list.length?`<div class="qgrid">${j.list.map(z=>{const m=z.my;
    return `<div class="card qz ${m&&m.passed?'done':''}"><h3>${ic('quiz')} ${esc(z.title)}</h3><div class="smi"><span>${z.n} ข้อ</span><span>ผ่าน ${z.pass}%</span><span class="stg">${ic('star','sm')} ${z.stars} ดาว</span></div>
     ${m?`<p class="qbest">คะแนนสูงสุด <b>${m.best}/${m.total}</b> · ทำแล้ว ${m.tries} ครั้ง ${m.passed?`<span class="bd ok">${ic('ok','sm')} ผ่านแล้ว</span>`:'<span class="bd wn">ยังไม่ผ่าน</span>'}</p>`:'<p class="qbest mu-t">ยังไม่เคยทำ</p>'}
     <button class="btn w100 ${m?'ghost':''}" onclick="sTake('${z.id}')">${m?'ทำอีกครั้ง':'เริ่มทำ ›'}</button></div>`}).join('')}</div>`
   :`<div class="card empty">${art('squiz',PC.quiz,'ยังไม่มีแบบทดสอบ')}<p class="sub">ตอนนี้ยังไม่มีแบบทดสอบ รอครูเปิดให้ทำนะ</p></div>`))}
async function sTake(id){let q;try{q=SQZ=await sq('GET','quiz/'+encodeURIComponent(id))}catch(e){return toast(e.message)}SQA=q.qs.map(()=>null);
  M(`<div class="card qhead"><div class="ab"><h2 style="margin:0">${ic('quiz')} ${esc(q.title)}</h2><button class="btn sm ghost" onclick="sgo('quiz')">${ic('close','sm')} ออก</button></div><p class="sub" style="margin:0">ตอบให้ครบ ${q.qs.length} ข้อ · ผ่านเมื่อได้ ${q.pass}% ขึ้นไป</p><div class="qprog"><i id="qpi"></i></div></div>
  ${q.qs.map((x,i)=>`<div class="card sqq" id="qq${i}"><p class="qt"><span class="qn">${i+1}</span>${esc(x.q)}</p><div class="qc">${x.c.map((t,k)=>`<button class="qo" onclick="sAns(${i},${k},this)"><span>${'กขคง'[k]}</span>${esc(t)}</button>`).join('')}</div></div>`).join('')}
  <div class="savebar"><button class="btn big gold" id="qsb" onclick="sSubmitQ()" disabled>${ic('send','sm')} ส่งคำตอบ (<span id="qn">0</span>/${q.qs.length})</button></div>`);scrollTo(0,0)}
function sAns(i,k,b){SQA[i]=k;b.parentNode.querySelectorAll('.qo').forEach(x=>x.classList.toggle('on',x==b));const n=SQA.filter(x=>x!=null).length;$('#qn').textContent=n;$('#qsb').disabled=n<SQA.length;$('#qpi').style.width=Math.round(n/SQA.length*100)+'%';
  const nx=$('#qq'+(i+1));if(nx&&SQA[i+1]==null&&innerWidth<900)setTimeout(()=>nx.scrollIntoView({behavior:'smooth',block:'center'}),180)}
async function sSubmitQ(){if(SQA.some(x=>x==null))return toast('ตอบให้ครบทุกข้อก่อนนะ');const b=$('#qsb');b.disabled=true;let r;try{r=await sq('POST','quiz/'+encodeURIComponent(SQZ.id),{ans:SQA})}catch(e){b.disabled=false;return toast(e.message)}
  M(`<div class="card qres ${r.pass?'pass':''}">${art(r.pass?'saw':'squiz',r.pass?PC.aw:PC.quiz,r.pass?'เก่งมาก!':'สู้ ๆ นะ!')}<h2>${esc(SQZ.title)}</h2><div class="qsc"><b>${r.score}</b>/${r.total}<small>${r.pct}%</small></div>
   <p class="${r.pass?'okt':'badt'}">${r.pass?`${ic('ok','sm')} ผ่านเกณฑ์ ${SQZ.pass}%`:`ยังไม่ถึงเกณฑ์ ${SQZ.pass}% ลองอีกครั้งนะ`}</p>${r.got?`<p class="gotst">${ic('star')} ได้รับ ${r.got} ดาว!</p>`:''}
   <p class="mu-t">คะแนนสูงสุดของเรา ${r.best}/${r.total}</p>${r.wrong.length?`<p>ข้อที่ยังตอบไม่ถูก: <b>${r.wrong.map(i=>i+1).join(', ')}</b></p>`:`<p class="okt">ถูกทุกข้อ!</p>`}
   <div class="rva" style="justify-content:center"><button class="btn big" onclick="sTake('${SQZ.id}')">ทำอีกครั้ง</button><button class="btn big ghost" onclick="sgo('quiz')">กลับ</button></div></div>`);scrollTo(0,0);if(r.pass)yay(!!r.got,r.got?'star':'win');else snd('pop')}

// ---------- สมัครกิจกรรม/ค่าย ----------
// เตรียมตัวไปค่าย: รายการที่ครูให้ดู · นักเรียนติ๊กของตัวเองได้ (จำในเครื่อง) · สถานะที่ครูบันทึก (ใบขออนุญาต ค่าใช้จ่าย)
function sCamps(L,td){return L.map(c=>{const k='cpk_'+c.id,me=new Set(LS(k).split(',').filter(Boolean)),I=c.lists.flatMap(l=>l.items),ok=I.filter(i=>me.has(i.id)).length,n=Math.round((new Date(c.d1)-new Date(td))/864e5);
  return `<div class="card scp" data-c="${c.id}"><div class="ab"><h3 style="margin:0">${ic('fire')} เตรียมตัวไปค่าย</h3><span class="bd gd">${!c.d1?'':n>1?'อีก '+n+' วัน':n==1?'พรุ่งนี้':n==0?'วันนี้':'กำลังเข้าค่าย'}</span></div>
   <p class="smb" style="margin:6px 0"><b>${esc(c.title)}</b><br><small class="mu-t">${c.d1?fmtL(c.d1)+(c.d2&&c.d2!=c.d1?' – '+fmtL(c.d2):''):''}${c.place?' · '+esc(c.place):''}</small>${c.note?`<br><small>${esc(c.note)}</small>`:''}</p>
   ${c.cols.length?`<div class="scpc">${c.cols.map(x=>`<span class="bd ${x.ok?'ok':'wn'}">${x.ok?'✓':'•'} ${esc(x.t)}${x.ok?'':' (ยังไม่ครบ)'}</span>`).join('')}</div>`:''}
   ${c.lists.map(l=>`<h4 class="bh">${esc(l.t)}</h4><div class="scpl">${l.items.map(i=>`<label class="scpi${me.has(i.id)?' on':''}"><input type="checkbox" ${me.has(i.id)?'checked':''} onchange="sCk('${c.id}','${i.id}',this)"><span>${esc(i.t)}</span></label>`).join('')}</div>`).join('')}
   ${I.length?`<p class="sub" style="margin:8px 0 0">เตรียมแล้ว <b class="scpn">${ok}</b>/${I.length} รายการ (ติ๊กไว้ดูเองในเครื่องนี้)</p>`:''}</div>`}).join('')}
function sCk(cid,iid,el){const k='cpk_'+cid,S=new Set(LS(k).split(',').filter(Boolean));el.checked?S.add(iid):S.delete(iid);LS(k,[...S].join(','));el.closest('.scpi').classList.toggle('on',el.checked);
  const w=el.closest('.scp');w.querySelector('.scpn').textContent=w.querySelectorAll('.scpi input:checked').length}
async function sReg(){const[j,cps]=await Promise.all([sq('GET','acts'),sq('GET','camps').catch(()=>({list:[]}))]);
  M(sHead('สมัครกิจกรรม/ค่าย','กดสมัคร แล้วรอครูยืนยันรายชื่อ','sreg','reg','ไปค่ายกัน!')+sCamps(cps.list||[],cps.today||today())+(j.list.length?`<div class="acg">${j.list.map(a=>{const m=a.my,full=a.max&&a.count>=a.max;
    return `<div class="card sra"><div class="acd2"><b>${(pd(a.d1)||{}).d||''}</b>${pd(a.d1)?MONS[pd(a.d1).m]:''}</div><div class="acb" style="padding:0"><b>${esc(a.title)}</b><small>${esc(a.kind)} · ${fmt(a.d1)}${a.d2&&a.d2!=a.d1?' – '+fmt(a.d2):''}</small>${a.place?`<small>${ic('pin','sm')} ${esc(a.place)}</small>`:''}
     <small>${ic('users','sm')} สมัครแล้ว ${a.count}${a.max?'/'+a.max:''} คน${a.close?` · ปิดรับ ${fmt(a.close)}`:''}</small></div>
     <div class="srx">${m?(m.st=='ok'?`<span class="bd ok big">${ic('party','sm')} ครูยืนยันแล้ว</span>`:`<span class="bd wn big">รอครูยืนยัน</span><button class="btn sm ghost red" onclick="sCancel('${a.id}')">ยกเลิกการสมัคร</button>`)
       :a.open&&!full?`<button class="btn w100" onclick="sApply(this,'${a.id}')">${ic('plus','sm')} สมัครเข้าร่วม</button>`:`<span class="bd mu big">${full?'ที่นั่งเต็มแล้ว':'ปิดรับสมัครแล้ว'}</span>`}</div></div>`}).join('')}</div>`
   :`<div class="card empty">${art('sreg',PC.reg,'ยังไม่เปิดรับ')}<p class="sub">ตอนนี้ยังไม่มีกิจกรรมที่เปิดรับสมัคร</p></div>`))}
async function sApply(b,id){b.disabled=true;try{await sq('POST','reg',{act:id});yay(0,'ok');toast('สมัครแล้ว! รอครูยืนยันนะ');sgo('reg')}catch(e){toast(e.message);b.disabled=false}}
async function sCancel(id){if(!confirm('ยกเลิกการสมัครกิจกรรมนี้?'))return;try{await sq('DELETE','reg/'+encodeURIComponent(id));toast('ยกเลิกการสมัครแล้ว');sgo('reg')}catch(e){toast(e.message)}}

// ---------- กระดานดาว ----------
let SBV='rk';
async function sBoard(){const j=await sq('GET','board'),m=rkMul({rankSpeed:j.rankSpeed}),r=rkOf(j.mine,m);
  M(sHead('กระดานดาว','ยศของเพื่อนในกอง และดาวรวมของแต่ละหมู่','sboard','board','ใครยศสูงสุด?')+rkCard(r)+
  `<div class="seg sbseg">${[['rk','บอร์ดระดับยศ'],['pt','ดาวรายหมู่']].map(([k,t])=>`<button class="${SBV==k?'on':''}" onclick="SBV='${k}';sBoard()">${t}</button>`).join('')}</div>
  ${!j.unit?'<div class="card"><p class="sub">ยังไม่ได้อยู่ในกองลูกเสือ แจ้งครูผู้กำกับนะ</p></div>':SBV=='rk'?`<div class="card"><div class="ab"><h3 style="margin:0">${ic('leader')} บอร์ดระดับยศ · ${esc(j.unit)}</h3><span class="bd gd">${j.ranks.length} คน</span></div>${rkBoard(j.ranks,m)}${rkLegend(m)}</div>`
   :`<div class="card">${pBoard(j.unit,j.list.map(x=>({p:x.p||'ยังไม่มีหมู่',n:x.n,t:x.t})),j.patrol)}<p class="sub" style="margin:12px 0 0">ยอดรวมของแต่ละหมู่ ได้ดาวจาก ภารกิจ · บันทึกความดี · แบบทดสอบ</p></div>`}`)}
