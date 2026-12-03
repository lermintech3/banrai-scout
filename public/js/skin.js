// ---------- ปรับแต่งหน้าตา (ทุกคน): ธีมสี 9 แบบ สีเด่น ขนาดตัวอักษร ลายพื้นหลัง ภาพเคลื่อนไหว พลุ เสียง สั่น ----------
// โหลดใน <head> เพื่อใส่ธีมก่อนหน้าเว็บแสดง (ไม่กระพริบ) · ค่าเก็บในเครื่อง localStorage 'brskin'
// นักเรียน: ค่าของตัวเองเก็บบนเซิร์ฟเวอร์ด้วย (st_fun.prefs) เข้าเครื่องไหนก็ได้ธีมเดิม + กรอบรูปโปรไฟล์ + ฉายา
// ผู้ดูแลตั้ง “ธีมเริ่มต้นของโรงเรียน” ได้ที่ ตั้งค่า (cfg.skin) — ใช้เมื่อผู้ใช้ยังไม่ได้เลือกธีมเอง
const SKINS=[ // id ชื่อ อีโมจิ มืด [ปุ่ม] [พื้น] [การ์ด]
  ['candy','พาสเทลสดใส','🍬',0,['#8A5CF6','#4F7BFA'],['#FFE9D6','#DDF0FF'],['#DCEFFF','#D9F6E6','#FFDFEC']],
  ['forest','ป่าลูกเสือ','🌲',0,['#2F9E5B','#0E8C7E'],['#EAF6DF','#E4F2EC'],['#DDF0EC','#DFF5DA','#F6E6CF']],
  ['khaki','กากีลูกเสือ','🎖️',0,['#A8743A','#6E7F3A'],['#F7EEDC','#E4EBD5'],['#E9E4D2','#F7EBC6','#F5DFD6']],
  ['ocean','ทะเลคราม','🌊',0,['#1E9BD7','#2563EB'],['#DDF4FF','#DDF7F6'],['#DCEFFF','#D6F5F2','#FFEBD9']],
  ['sunset','ตะวันรอน','🌅',0,['#FF7A45','#F43F7A'],['#FFE7D1','#FFE0E6'],['#FFE7E0','#FFF1BF','#FFE0EC']],
  ['sakura','ซากุระ','🌸',0,['#EC5C9A','#A855F7'],['#FFE6F1','#F3E8FF'],['#FCE4F3','#EAF7EE','#FFE8DF']],
  ['lemon','มะนาวโซดา','🍋',0,['#F0A30A','#22B07D'],['#FFF6CC','#DDF7EA'],['#FFF1BF','#D9F6E6','#FFE2D1']],
  ['night','ราตรี','🌙',1,['#7C6CF6','#3F8CFF'],['#141A33','#0F1E33'],['#1A2A45','#15332A','#371D2C']],
  ['galaxy','กาแล็กซี','🪐',1,['#C04CF0','#5B6CFF'],['#1B1030','#151A3E'],['#1C2348','#2A1A4A','#3A1838']]];
const SK_FS=[['s','เล็ก'],['m','ปกติ'],['l','ใหญ่'],['xl','ใหญ่มาก']];
const SK_BG=[['none','เรียบ ๆ'],['dots','ลายจุด'],['grid','ตารางสมุด'],['stars','ดาวระยิบ'],['camp','ป่าและเต็นท์'],['knot','เส้นเชือก']];
const SK_ACC=['#5B5FEF','#E5484D','#FF7A45','#F0A30A','#1F9D57','#0E9F9A','#1D74D1','#8B5CF6','#D63F84','#6B4E26'];
const SKJ=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}};
let SKP=SKJ('brskin',{});
const skDef=()=>localStorage.getItem('brskin_def')||'candy';
const skOf=id=>SKINS.find(s=>s[0]==id)||SKINS[0];
const skOn=k=>SKP[k]!==0;   // ค่าเปิด/ปิด (ค่าเริ่มต้น = เปิด)
function skApply(){const d=document.documentElement,s=skOf(SKP.skin||skDef()),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  d.dataset.skin=s[0];d.toggleAttribute('data-dark',!!s[3]);d.dataset.fs=SKP.fs||'m';d.dataset.bgp=SKP.bgp||'none';d.toggleAttribute('data-still',SKP.anim===0||(SKP.anim==null&&reduce));
  ['--g1','--g2','--acc'].forEach(v=>d.style.removeProperty(v));
  if(/^#[0-9a-f]{6}$/i.test(SKP.acc||'')){d.style.setProperty('--acc',SKP.acc);d.style.setProperty('--g1',SKP.acc);d.style.setProperty('--g2',`color-mix(in srgb,${SKP.acc} 62%,${s[3]?'#3F8CFF':'#4F7BFA'})`)}
  const m=document.querySelector('meta[name=theme-color]');if(m)m.content=s[3]?s[5][0]:(SKP.acc||s[4][0])}
skApply();
// เก็บค่า: ในเครื่องทุกครั้ง · นักเรียนส่งขึ้นเซิร์ฟเวอร์ (รวบหลายครั้งเป็นครั้งเดียว)
function skSave(){try{localStorage.setItem('brskin',JSON.stringify(SKP))}catch(e){}
  if(typeof MD!='undefined'&&MD=='student'&&typeof sq=='function'){clearTimeout(skSave.t);skSave.t=setTimeout(()=>sq('POST','fun',{prefs:SKP}).then(j=>{if(SME&&SME.fun)SME.fun.prefs=SKP}).catch(()=>{}),700)}}
function skSet(k,v,keep){if(v==null)delete SKP[k];else SKP[k]=v;skApply();skSave();if(k=='skin'||k=='fr'||k=='tit')typeof funTouch=="function"&&funTouch();if(!keep)skRe()}
// ตั้งธีมเริ่มต้นของโรงเรียน (จาก cfg) — ใช้เมื่อยังไม่เลือกเอง
function skSchool(id){const v=SKINS.some(s=>s[0]==id)?id:'candy';if(localStorage.getItem('brskin_def')!==v){try{localStorage.setItem('brskin_def',v)}catch(e){}skApply()}}
// นักเรียนเข้าระบบ: ใช้ค่าของบัญชีนั้น (ถ้ามี) แทนค่าในเครื่อง
function skAdopt(p){if(p&&typeof p=='object'){SKP=p;try{localStorage.setItem('brskin',JSON.stringify(SKP))}catch(e){}skApply()}}

// ---------- เสียง (สังเคราะห์ในเครื่อง ไม่ต้องโหลดไฟล์) · พลุฉลอง · สั่น ----------
let SKA=null;
function snd(k){if(!skOn('snd'))return;try{SKA=SKA||new(window.AudioContext||window.webkitAudioContext)();if(SKA.state=='suspended')SKA.resume();
  const P={ok:[[660,.09],[990,.14]],win:[[523,.1],[659,.1],[784,.1],[1047,.24]],star:[[784,.08],[1175,.08],[1568,.2]],bad:[[260,.12,'square'],[180,.2,'square']],pop:[[880,.06]],tick:[[1400,.03]],flip:[[520,.05,'triangle']],fire:[[392,.08],[523,.08],[659,.08],[784,.08],[1047,.3]],stamp:[[150,.07,'triangle'],[95,.16,'triangle']]}[k]||[[660,.1]];
  let t=SKA.currentTime;P.forEach(([f,d,w])=>{const o=SKA.createOscillator(),g=SKA.createGain();o.type=w||'sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(w=='square'?.05:.16,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(SKA.destination);o.start(t);o.stop(t+d+.02);t+=d*.85})}catch(e){}}
const buzz=p=>{if(skOn('vib')&&navigator.vibrate)try{navigator.vibrate(p)}catch(e){}};
function yay(big,sound){snd(sound||'win');buzz([30,40,60]);if(!skOn('cf')||document.documentElement.hasAttribute('data-still'))return;
  const w=document.createElement('div'),C=['#FF6B8B','#FFC93C','#22C3A6','#4D7CFE','#8B5CF6','#FF8A3D','#2FBF6A'];w.className='cfx';w.setAttribute('aria-hidden','true');
  w.innerHTML=Array.from({length:big?110:60},(_,i)=>`<i style="left:${Math.random()*100}%;background:${C[i%C.length]};--x:${(Math.random()*160-80).toFixed(0)}px;--r:${(Math.random()*900-450).toFixed(0)}deg;--d:${(1.6+Math.random()*1.6).toFixed(2)}s;animation-delay:${(Math.random()*.4).toFixed(2)}s;${i%3?'':'border-radius:50%;'}${i%4?'':'width:7px;height:7px;'}"></i>`).join('')+(big?'<span class="bigst">⭐</span>':'');
  document.body.appendChild(w);setTimeout(()=>w.remove(),3800)}

// ---------- หน้าปรับแต่ง (ใช้ร่วมทั้งครูและนักเรียน) ----------
let SKRE=null;const skRe=()=>{if(SKRE){const y=scrollY;SKRE();scrollTo(0,y)}};
const skSw=(k,em,t,s)=>`<label class="swr"><span class="swi">${em}</span><span class="swt"><b>${t}</b><small>${s}</small></span><span class="sw"><input type="checkbox" ${skOn(k)&&!(k=='anim'&&SKP.anim==null&&matchMedia('(prefers-reduced-motion: reduce)').matches)?'checked':''} onchange="skSet('${k}',this.checked?1:0,1)${k=='snd'?";if(this.checked)snd('ok')":k=='cf'?";if(this.checked)yay()":k=='vib'?";if(this.checked)buzz(60)":''}"><i></i></span></label>`;
function skinBody(stu){const cur=SKP.skin||skDef(),s=skOf(cur);
  const card=([id,nm,em,dk,b,g,c])=>`<button class="sko ${id==cur?'on':''}" onclick="skSet('skin','${id}')" aria-pressed="${id==cur}"><span class="skp" style="background:linear-gradient(135deg,${g[0]},${g[1]})"><b style="background:linear-gradient(90deg,${b[0]},${b[1]})"></b><s></s>${c.map((x,i)=>`<i style="left:${10+i*26}px;background:${x}"></i>`).join('')}</span><span class="skn">${em} ${nm}${dk?'<small>โทนมืด</small>':''}${id==skDef()&&!SKP.skin?'<small>ของโรงเรียน</small>':''}</span><span class="skok">✓</span></button>`;
  return `<div class="card"><h3>${ic('palette')} ธีมสี</h3><p class="sub">แตะเพื่อลองได้ทันที · เปลี่ยนสีพื้นหลัง เมนู ปุ่ม และการ์ดทั้งหมด</p><div class="skg">${SKINS.map(card).join('')}</div>
    ${SKP.skin?`<p style="margin:12px 0 0"><button class="btn sm ghost" onclick="skSet('skin',null)">ใช้ธีมของโรงเรียน (${skOf(skDef())[1]})</button></p>`:''}</div>
   <div class="card"><h3>${ic('target')} สีเด่นของฉัน</h3><p class="sub">สีของปุ่ม แถบเมนูที่เลือก และหัวโปรไฟล์ — ไม่เลือก = ใช้สีตามธีม “${s[1]}”</p>
    <div class="acr"><button style="background:linear-gradient(135deg,${s[4][0]},${s[4][1]})" class="${SKP.acc?'':'on'}" onclick="skSet('acc',null)" title="ตามธีม" aria-label="ใช้สีตามธีม"></button>
     ${SK_ACC.map(c=>`<button style="background:${c}" class="${(SKP.acc||'').toLowerCase()==c.toLowerCase()?'on':''}" onclick="skSet('acc','${c}')" aria-label="สี ${c}"></button>`).join('')}
     <label class="acp"><input type="color" value="${SKP.acc||s[4][0]}" onchange="skSet('acc',this.value)"> เลือกสีเอง</label></div></div>
   <div class="g2"><div class="card"><h3>${ic('book')} ขนาดตัวอักษร</h3><p class="sub">ขยายทั้งหน้า อ่านง่ายขึ้นบนมือถือ</p><div class="seg">${SK_FS.map(([k,t])=>`<button class="${(SKP.fs||'m')==k?'on':''}" onclick="skSet('fs','${k}')" style="font-size:${{s:13,m:15,l:17,xl:19}[k]}px">${t}</button>`).join('')}</div></div>
    <div class="card"><h3>${ic('photo')} ลายพื้นหลัง</h3><div class="bgo">${SK_BG.map(([k,t])=>`<button class="${(SKP.bgp||'none')==k?'on':''}" data-bgp="${k}" onclick="skSet('bgp','${k}')"><span>${t}</span></button>`).join('')}</div></div></div>
   <div class="card"><h3>${ic('party')} เอฟเฟกต์</h3><div class="swl">
    ${skSw('anim','🎞️','ภาพเคลื่อนไหว','ปุ่มเด้ง การ์ดพลิก ไฟลุก — ปิดถ้าเครื่องช้าหรือเวียนหัว')}
    ${skSw('cf','🎉','พลุฉลอง','โปรยกระดาษสีเมื่อส่งงาน ผ่านแบบทดสอบ ได้ดาว ทำสถิติใหม่')}
    ${skSw('snd','🔔','เสียงประกอบ','เสียงสั้น ๆ ตอนกดเช็กอิน ตอบถูก/ผิด ในเกม')}
    ${skSw('vib','📳','สั่นเบา ๆ','มือถือสั่นตอนฉลอง (Android)')}</div>
    <div class="skprev"><button class="btn sm ghost" onclick="yay(1)">🎉 ลองดูพลุ</button><button class="btn sm ghost" onclick="snd('star')">🔔 ลองฟังเสียง</button></div></div>
   ${stu&&typeof funDeco=='function'?funDeco():''}
   <p><button class="btn ghost" onclick="if(confirm('กลับเป็นค่าเริ่มต้นทั้งหมด?')){SKP={};skApply();skSave();typeof funTouch=="function"&&funTouch();skRe()}">↺ กลับเป็นค่าเริ่มต้น</button></p>`}
// หน้า “ปรับแต่งหน้าตา” ของครู (เมนูซ้าย)
function skin(){SKRE=skin;M(head('ปรับแต่งหน้าตา','ธีมสี ขนาดตัวอักษร ลายพื้นหลัง — ตั้งเฉพาะเครื่องนี้ ไม่กระทบคนอื่น')+skinBody(0)+(ADM()?`<p class="note">ผู้ดูแลตั้ง <b>ธีมเริ่มต้นของโรงเรียน</b> และเปิด/ปิดลูกเล่นของห้องลูกเสือได้ที่ <a href="#" onclick="go('set',1);return false">ตั้งค่า</a></p>`:''))}
