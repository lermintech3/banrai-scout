// ---------- ค่ายหมู่ (สร้างด้วยกัน) · ค่ายกลางคืน (นัดเจอกันรอบกองไฟ) · หน้าครู “ค่ายหมู่” ----------
// ฝั่งเซิร์ฟเวอร์: lib/adv.js · ตัวละครเพื่อนแสดงเฉพาะตัวละครสร้างเอง (ไม่แสดงรูปถ่าย) · ไม่มีช่องพิมพ์แชท มีแต่ข้อความที่ตั้งไว้
const BLD={tent1:['เต็นท์หลังแรก',{w:2,r:1,t:2}],fire:['กองไฟ',{w:4,r:0,t:0}],pole:['เสาธงหมู่',{w:3,r:2,t:0}],kitchen:['ครัวสนาม',{w:5,r:2,t:1}],tent2:['เต็นท์หลังที่สอง',{w:3,r:2,t:3}],line:['ราวตากผ้า',{w:2,r:3,t:0}],gate:['ประตูค่าย',{w:6,r:3,t:0}],tower:['หอดูดาว',{w:8,r:4,t:2}]};
const BORD=Object.keys(BLD);
const CHEER=['สู้ ๆ นะ!','เก่งมาก','ไปผจญภัยกัน','ขอบคุณนะ','ค่ายเราสวยที่สุด','จงเตรียมพร้อม!'];
const CHC=[['#FFE4EB','#A3284A'],['#FFF1C9','#8A5A12'],['#DFF7EE','#0E6B57'],['#E7ECFF','#2F48B8'],['#F1E7FF','#6B3FC4'],['#FFE8D6','#9A4A10']];
let CAMP=null,NT=null,NIGHT=null;
const ntStop=()=>{clearInterval(NT);NT=null};

// ฉากค่าย: สิ่งก่อสร้างที่สร้างแล้ว + ช่องว่างของชิ้นถัดไป + สมาชิกในหมู่
function campSVG(built,mem,opt={}){const has=k=>BORD.indexOf(k)<built,nx=BORD[built];
  const ph=(x,y,w,h,k)=>nx==k&&!opt.ro?`<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="#fff" opacity=".55" stroke="#5B5FEF" stroke-width="2.5" stroke-dasharray="7 6"/><circle cx="${x+w/2}" cy="${y+h/2-6}" r="12" fill="#5B5FEF"/><path d="M${x+w/2} ${y+h/2-12}v12M${x+w/2-6} ${y+h/2-6}h12" stroke="#fff" stroke-width="3" stroke-linecap="round"/><text x="${x+w/2}" y="${y+h-8}" text-anchor="middle" font-family="Mali,sans-serif" font-size="12" font-weight="700" fill="#3F43C9">${BLD[k][0]}</text></g>`:'';
  const tent=(x,g,w,h,c)=>`<path d="M${x} ${g}L${x+w/2} ${g-h}L${x+w} ${g}Z" fill="${c}"/><path d="M${x+w/2} ${g-h}L${x+w} ${g}H${x+w/2}Z" fill="#000" opacity=".13"/><path d="M${x+w/2} ${g-h*.62}L${x+w*.64} ${g}H${x+w*.36}Z" fill="#000" opacity=".45"/><rect x="${x+w/2-1}" y="${g-h-9}" width="2" height="10" fill="#9B6A4C"/><path d="M${x+w/2+1} ${g-h-9}h9l-2.6 2.6 2.6 2.6h-9z" fill="#FF6B8B"/>`;
  let s=`<rect width="390" height="300" fill="${opt.night?'#2A2F55':'#DDF3FF'}"/>${opt.night?'':'<circle cx="224" cy="30" r="15" fill="#FFC93C"/><path d="M140 36a9 9 0 0 1 16-4 7 7 0 0 1 9 7h-33a6 6 0 0 1 8-3z" fill="#fff"/>'}
   <path d="M0 92L60 62 120 88 190 54 260 86 320 60 390 80V120H0Z" fill="#A8E6B8"/><rect y="104" width="390" height="196" fill="#9BE0AE"/><ellipse cx="195" cy="214" rx="176" ry="72" fill="#B9EDC6"/>
   ${aPine(20,120,1)}${aPine(44,112,.8)}${aPine(368,118,1.05)}${aTree(100,104,13)}${aTree(250,98,11)}`;
  if(has('tower'))s+=`<g><rect x="328" y="62" width="6" height="104" fill="#9B6A4C"/><rect x="358" y="62" width="6" height="104" fill="#9B6A4C"/><path d="M331 160L361 120M361 160L331 120M331 118L361 82M361 118L331 82" stroke="#B9845A" stroke-width="3"/><rect x="322" y="52" width="48" height="12" rx="3" fill="#C98A55"/><path d="M320 52L346 32 372 52Z" fill="#FF8A3D"/><circle cx="352" cy="44" r="2.4" fill="#FFC93C"/></g>`;else s+=ph(314,40,64,120,'tower');
  if(has('gate'))s+=`<g><rect x="168" y="96" width="7" height="62" fill="#9B6A4C"/><rect x="215" y="96" width="7" height="62" fill="#9B6A4C"/><rect x="160" y="92" width="70" height="10" rx="3" fill="#C98A55"/><rect x="176" y="104" width="38" height="14" rx="3" fill="#FFF1C9"/><path d="M186 111h18" stroke="#B07800" stroke-width="2.4" stroke-linecap="round"/></g>`;else s+=ph(160,80,70,76,'gate');
  if(has('line'))s+=`<g><rect x="252" y="118" width="4" height="46" fill="#9B6A4C"/><rect x="306" y="118" width="4" height="46" fill="#9B6A4C"/><path d="M254 124Q281 132 308 124" stroke="#E2B56B" stroke-width="2" fill="none"/><path d="M262 127h10v14h-10zM280 130h12l-2 12h-8zM296 127h8v12h-8z" fill="#FF6B8B"/><path d="M280 130h12l-2 12h-8z" fill="#4D7CFE"/><path d="M296 127h8v12h-8z" fill="#FFC93C"/></g>`;else s+=ph(246,100,70,66,'line');
  if(has('tent1'))s+=tent(10,184,90,62,'#FF8A3D');else s+=ph(14,112,86,74,'tent1');
  if(has('tent2'))s+=tent(232,176,78,54,'#2FBF6A');else if(has('line'))s+='';else s+=ph(232,112,78,64,'tent2');
  if(has('pole'))s+=`<g><rect x="118" y="96" width="3.6" height="72" rx="1.8" fill="#9B6A4C"/><circle cx="120" cy="96" r="3.4" fill="#FFC93C"/><path d="M122 100h36q-6 9 0 18h-36z" fill="#FF6B8B"/><path d="M140 103c3 4 3 8 0 11c-3-3-3-7 0-11z" fill="#fff"/></g>`;else s+=ph(104,96,60,70,'pole');
  if(has('kitchen'))s+=`<g transform="translate(26 254)"><rect x="0" y="-22" width="58" height="6" rx="2" fill="#F2C48D"/><rect x="4" y="-16" width="5" height="22" fill="#E2A86B"/><rect x="49" y="-16" width="5" height="22" fill="#E2A86B"/><path d="M14 -22h22v-10q0-6-6-6h-10q-6 0-6 6z" fill="#4A4F6E"/><rect x="11" y="-38" width="28" height="4" rx="2" fill="#2B2F4A"/><path d="M20 -44q4 -6 0 -12M30 -44q4 -6 0 -12" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".85"/></g>`;else s+=ph(18,196,70,66,'kitchen');
  if(has('fire'))s+=`<g transform="translate(195 238)"><rect x="-16" y="-4" width="32" height="6" rx="3" fill="#8C5A3A" transform="rotate(14)"/><rect x="-16" y="-4" width="32" height="6" rx="3" fill="#9B6A4C" transform="rotate(-14)"/><path d="M0 -38C12 -24 13 -12 0 -4C-13 -12 -12 -24 0 -38Z" fill="#FF8A3D" class="aflame"/><path d="M0 -24C7 -17 7 -10 0 -5C-7 -10 -7 -17 0 -24Z" fill="#FFC93C"/>${opt.night?'<circle cx="0" cy="-16" r="56" fill="#FFC93C" opacity=".14"/>':''}</g><rect x="150" y="262" width="34" height="8" rx="4" fill="#B9845A"/><rect x="206" y="262" width="34" height="8" rx="4" fill="#B9845A"/>`;else s+=ph(160,196,70,66,'fire');
  const P=[[132,272],[262,272],[100,238],[318,240],[146,212],[246,214],[358,274],[42,274],[290,256],[204,182]];   // เว้นที่ของครัว กองไฟ เต็นท์ เสาธง
  (mem||[]).slice(0,P.length).forEach((m,i)=>{const[x,y]=P[i],o=chParse(chOf(m.av,m.sex)),nm=m.n+(m.me?' (ฉัน)':''),w=nm.length*8.2+14;
    s+=`<g transform="translate(${x} ${y}) scale(1.05)${x>195?' scale(-1 1)':''}">${chBody(o,m.me?1:0)}</g><rect x="${x-w/2}" y="${y+3}" width="${w}" height="19" rx="9.5" fill="${m.me?'#5B5FEF':'#fff'}"/><text x="${x}" y="${y+16.5}" text-anchor="middle" font-family="Mali,sans-serif" font-size="11.5" font-weight="700" fill="${m.me?'#fff':'#2B2F4A'}">${esc(nm)}</text>`});
  return `<svg viewBox="0 0 390 300" class="pcs" role="img" aria-label="ค่ายของหมู่ สร้างแล้ว ${built} จาก ${BORD.length} อย่าง สมาชิก ${(mem||[]).length} คน">${s}</svg>`}
const bars=(pool,cost)=>['w','r','t'].filter(k=>cost[k]).map(k=>`<div class="pbar">${ITM[k][2](22)}<span>${ITM[k][0]}</span><div class="tbar"><i style="width:${Math.min(100,Math.round(pool[k]/cost[k]*100))}%"></i></div><b class="${pool[k]>=cost[k]?'okt':''}">${Math.min(pool[k],cost[k])}/${cost[k]}</b></div>`).join('');
const feedTxt=f=>{if(f.k=='give'){let g={};try{g=JSON.parse(f.x)}catch(e){}return `เอา ${['w','r','t'].filter(k=>g[k]).map(k=>`${ITM[k][0]} ${g[k]}`).join(' ')} มารวมที่ค่าย`}
  if(f.k=='build')return `สร้าง${(BLD[f.x]||['สิ่งก่อสร้าง'])[0]}สำเร็จ! 🎉`;if(f.k=='cheer')return `ส่ง “${CHEER[+f.x]||''}” ให้ทุกคน`;return ''};

async function sCamp(){if(!advOn())return advLock();const[c]=await Promise.all([sq('GET','camp'),ADV?Promise.resolve(ADV):advLoad()]);CAMP=c;campR()}
function campR(){const c=CAMP,inv=ADV.inv,has=inv.w||inv.r||inv.t;
  if(c.nopatrol)return M(sHead('ค่ายของหมู่','ช่วยกันสร้างค่ายกับเพื่อนในหมู่','sac','camp','ค่ายเรา!')+`<div class="card empty">${art('sreg',PC.reg,'รอจัดหมู่')}<p>ครูยังไม่ได้จัดหมู่ให้เรา พอจัดหมู่แล้วจะสร้างค่ายกับเพื่อนในหมู่ได้</p><p class="sub">ระหว่างนี้ไปผจญภัยเก็บของไว้ก่อนได้เลย</p>${resHTML(inv,'c')}<p><button class="btn" onclick="sgo('adv')">${ic('map','sm')} ไปผจญภัย</button></p></div>`);
  const nx=BORD[c.built],lv=c.built;
  M(`<div class="card ahd"><span class="pflag">${ic('flag')}</span><div style="flex:1;min-width:0"><h1>ค่ายหมู่${esc(c.patrol.replace(/^หมู่\s*/,''))}</h1><small class="sub">${esc(c.unit)} · สมาชิก ${c.members.length} คน</small></div><span class="plv">ค่าย<br>ระดับ ${lv}</span></div>
   <div id="cnight"></div>
   <div class="card pcw">${campSVG(c.built,c.members)}${c.others.length?`<button class="btn sm pvis" onclick="campVisits()">เยี่ยมค่ายหมู่อื่น ›</button>`:''}</div>
   <div class="card"><div class="ab"><h3 style="margin:0">ของของฉัน</h3>${resHTML(inv)}</div>
    <p class="sub" style="margin:6px 0 10px">${has?'เอาของไปรวมที่ค่าย ครบแล้วสร้างให้อัตโนมัติ':'ยังไม่มีของ ไปผจญภัยผ่านฐานเพื่อเก็บไม้ เชือก ผ้าใบ'}</p>
    ${has?`<button class="btn big w100" id="pgive" onclick="campGive(this)">เอาของของฉันไปช่วยสร้าง</button>`:`<button class="btn big w100 ghost" onclick="sgo('adv')">${ic('map','sm')} ไปผจญภัยเก็บของ</button>`}</div>
   <div class="card">${nx?`<div class="ab"><h3 style="margin:0">สร้างต่อ: ${BLD[nx][0]}</h3><small class="sub">ชิ้นที่ ${lv+1} จาก ${BORD.length}</small></div><p class="sub" style="margin:4px 0 10px">ของในกองกลางของหมู่ — ทุกคนช่วยกันเก็บ</p>${bars(c.pool,BLD[nx][1])}`
     :`<h3 style="margin:0">🏆 สร้างค่ายครบทุกอย่างแล้ว!</h3><p class="sub">ค่ายของหมู่เราเต็มที่แล้ว เก่งมาก ๆ</p>`}</div>
   <div class="card"><div class="ab"><h3 style="margin:0">ส่งกำลังใจให้เพื่อน</h3><small class="sub">วันนี้ส่งได้อีก ${c.cheersLeft} ครั้ง</small></div>
    <div class="pchs">${CHEER.map((t,i)=>`<button style="background:${CHC[i][0]};color:${CHC[i][1]}" onclick="campCheer(${i},this)" ${c.cheersLeft?'':'disabled'}>${t}</button>`).join('')}</div></div>
   <div class="card"><h3>ล่าสุดในค่าย</h3>${c.feed.length?`<ul class="pfeed">${c.feed.map(f=>`<li><span class="pfi">${f.k=='build'?'🏕️':f.k=='cheer'?'💬':'🪵'}</span><span><b>${esc(f.n)}${f.me?' (ฉัน)':''}</b> ${esc(feedTxt(f))}<small>${ago(f.at)}</small></span></li>`).join('')}</ul>`:'<p class="sub">ยังไม่มีความเคลื่อนไหว เป็นคนแรกที่เอาของมาสร้างค่ายสิ!</p>'}</div>`);
  nightBanner('#cnight')}
async function campGive(b){b.disabled=true;let r;try{r=await sq('POST','camp/give')}catch(e){b.disabled=false;return toast(e.message)}
  ADV.inv=r.inv;CAMP=r;campR();if(r.made&&r.made.length){yay(1,'fire');toast(`สร้าง${r.made.map(k=>BLD[k][0]).join(' และ ')}สำเร็จ! ค่ายระดับ ${r.built} แล้ว`)}else{snd('star');toast('เอาของไปรวมที่ค่ายแล้ว ขอบคุณที่ช่วยหมู่นะ!')}}
async function campCheer(k,b){b.disabled=true;try{CAMP=await sq('POST','camp/cheer',{k});campR();snd('pop');toast('ส่งกำลังใจให้เพื่อนในหมู่แล้ว!')}catch(e){b.disabled=false;toast(e.message)}}
function campVisits(){const v=document.createElement('div');v.id='pvm';v.className='mdl';v.onclick=e=>{if(e.target==v)v.remove()};
  v.innerHTML=`<div class="card mdc" style="max-width:560px"><div class="ab"><h2 style="margin:0">เยี่ยมค่ายหมู่อื่น</h2><button class="btn sm ghost" onclick="$('#pvm').remove()">${ic('close','sm')} ปิด</button></div><p class="sub">ค่ายของหมู่อื่นในกองเดียวกัน (ดูได้อย่างเดียว)</p>
   <div class="pvl">${CAMP.others.map((o,i)=>`<button class="pvo" onclick="campVisit(${i})"><b>${esc(o.p)}</b><small>${o.n} คน · ค่ายระดับ ${o.built}</small></button>`).join('')}</div><div id="pvv"></div></div>`;document.body.appendChild(v)}
async function campVisit(i){const o=CAMP.others[i],w=$('#pvv');w.innerHTML='<p class="sub">กำลังโหลด…</p>';
  try{const r=await sq('POST','camp/visit',{p:o.p});w.innerHTML=`<h3 style="margin:12px 0 6px">ค่าย${esc(r.patrol)} · ระดับ ${r.built}</h3><div class="pcw">${campSVG(r.built,r.members,{ro:1})}</div>`}catch(e){w.innerHTML=`<p class="err">${esc(e.message)}</p>`}}

// ---------- ค่ายกลางคืน ----------
const EMO=[['👋','สวัสดี'],['👏','ปรบมือ'],['🎵','ร้องเพลง'],['⭐','เยี่ยม'],['😆','ฮาสุด ๆ'],['🔥','สู้ ๆ']];
const thDate=d=>{const[y,m,da]=String(d).split('-');return `${+da} ${MONS[+m-1]} ${String(+y+543).slice(2)}`};
async function nightBanner(sel){try{const n=await sq('GET','night'),w=$(sel);if(!w)return;
  if(n.now)w.innerHTML=`<button class="card nban live" onclick="sgo('night')"><span class="nbi">🔥</span><span><b>ค่ายกลางคืนเปิดแล้ว!</b><small>${esc(n.now.title)} · ถึง ${n.now.t2} น. · มาเจอเพื่อนรอบกองไฟ</small></span><span class="fsgo">เข้าร่วม ›</span></button>`;
  else if(n.next)w.innerHTML=`<div class="card nban"><span class="nbi">🌙</span><span><b>นัดค่ายกลางคืน</b><small>${esc(n.next.title)} · ${thDate(n.next.d)} เวลา ${n.next.t1}–${n.next.t2} น.</small></span></div>`}catch(e){}}
async function sNight(){if(!advOn())return advLock();ntStop();NIGHT=await sq('POST','night');nightR();
  if(NIGHT.now)NT=setInterval(async()=>{if(SV!='night')return ntStop();if(document.hidden)return;try{NIGHT=await sq('POST','night');nightScene()}catch(e){}},6000)}
function nightR(){const n=NIGHT;
  if(!n.now)return M(sHead('ค่ายกลางคืน','นัดเจอเพื่อนรอบกองไฟตามเวลาที่ครูนัด','sac','night','รอบกองไฟ')+`<div class="card empty"><div class="nmoon">🌙</div>
   ${n.next?`<p style="font-size:18px;font-weight:700;margin:6px 0">นัดครั้งต่อไป</p><p>${esc(n.next.title)}<br><b>${thDate(n.next.d)} เวลา ${n.next.t1}–${n.next.t2} น.</b></p><p class="sub">ถึงเวลาแล้วเปิดหน้านี้ จะเห็นเพื่อนที่เข้ามารอบกองไฟ</p>`:'<p>ตอนนี้ยังไม่มีนัดค่ายกลางคืน รอครูนัดนะ</p>'}
   <p><button class="btn" onclick="sgo('camp')">${ic('tent','sm')} ไปค่ายหมู่</button></p></div>`);
  M(`<div class="card nhd"><div><small>ค่ายกลางคืน · ถึง ${n.now.t2} น.</small><h1>${esc(n.now.title)}</h1></div><span class="nct" id="nct"></span></div>
   <div id="nmsg"></div><div class="nscn" id="nscn"></div>
   <div class="card"><h3 style="margin:0 0 8px">ทำท่าทาง</h3><div class="nemo">${EMO.map(([e,t],i)=>`<button onclick="nightEmo(${i},this)"><span>${e}</span><small>${t}</small></button>`).join('')}</div>
   <p class="sub" style="margin:10px 0 0">เพื่อนที่เปิดหน้านี้อยู่จะเห็นท่าทางของเรา · ไม่มีช่องพิมพ์แชท</p></div>`);nightScene()}
function nightScene(){const n=NIGHT;if(!n||!n.now)return;const H=n.here||[],w=$('#nscn');if(!w)return;
  $('#nct').textContent=`อยู่รอบกองไฟ ${H.length} คน`;$('#nmsg').innerHTML=n.now.msg?`<div class="card nmsg"><b>📣 ผู้กำกับ:</b> ${esc(n.now.msg)}</div>`:'';
  // นั่งล้อมกองไฟ: วงในไม่เกิน 10 คน วงนอกอีก 14 คน
  const pos=i=>{const ring=i<10?0:1,k=ring?i-10:i,cnt=ring?Math.min(14,H.length-10):Math.min(10,H.length),a=-Math.PI/2+Math.PI*2*(k+.5)/Math.max(cnt,1);
    return[195+Math.cos(a)*(ring?168:112),232+Math.sin(a)*(ring?66:46)]};
  let s=`<rect width="390" height="320" fill="#1E2346"/>${[[30,30],[80,60],[140,24],[220,50],[300,22],[350,70],[260,96],[60,110],[180,90],[330,130]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i%3?1.4:2.2}" fill="#fff" opacity="${.5+i%3*.2}"/>`).join('')}<path d="M320 40a18 18 0 1 0 20 26a15 15 0 0 1-20-26z" fill="#FFE9A8"/>
   <path d="M0 150L60 120 130 146 200 112 270 144 330 118 390 140V170H0Z" fill="#2E5E4E"/><rect y="164" width="390" height="156" fill="#3F7A5A"/><ellipse cx="195" cy="250" rx="190" ry="70" fill="#4C8C67"/><circle cx="195" cy="236" r="120" fill="#FFC93C" opacity=".1"/>
   <g transform="translate(195 250) scale(1.3)"><rect x="-16" y="-4" width="32" height="6" rx="3" fill="#8C5A3A" transform="rotate(14)"/><rect x="-16" y="-4" width="32" height="6" rx="3" fill="#9B6A4C" transform="rotate(-14)"/><path d="M0 -38C12 -24 13 -12 0 -4C-13 -12 -12 -24 0 -38Z" fill="#FF8A3D" class="aflame"/><path d="M0 -24C7 -17 7 -10 0 -5C-7 -10 -7 -17 0 -24Z" fill="#FFC93C"/></g>`;
  const P=H.slice(0,24).map((h,i)=>({h,p:pos(i)})).sort((a,b)=>a.p[1]-b.p[1]);
  P.forEach(({h,p:[x,y]})=>{const me=h.id==n.meId,o=chParse(chOf(h.av,h.sex)),w=(h.n.length+(me?4:0))*7.6+12;
    s+=`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(1.15)${x>195?' scale(-1 1)':''}">${chBody(o,h.emo==0||h.emo==3?1:0)}</g><rect x="${(x-w/2).toFixed(1)}" y="${(y+3).toFixed(1)}" width="${w.toFixed(1)}" height="17" rx="8.5" fill="${me?'#5B5FEF':'#fff'}" opacity=".95"/><text x="${x.toFixed(1)}" y="${(y+15).toFixed(1)}" text-anchor="middle" font-family="Mali,sans-serif" font-size="10.5" font-weight="700" fill="${me?'#fff':'#2B2F4A'}">${esc(h.n)}${me?' (ฉัน)':''}</text>
     ${h.emo>=0?`<g class="nbub" transform="translate(${x.toFixed(1)} ${(y-82).toFixed(1)})"><circle r="15" fill="#fff"/><path d="M-4 13l4 7 4-7z" fill="#fff"/><text y="6" text-anchor="middle" font-size="17">${EMO[h.emo][0]}</text></g>`:''}`});
  if(H.length>24)s+=`<text x="195" y="312" text-anchor="middle" font-family="Mali,sans-serif" font-size="12" fill="#fff">และเพื่อนอีก ${H.length-24} คน</text>`;
  w.innerHTML=`<svg viewBox="0 0 390 320" role="img" aria-label="เพื่อน ${H.length} คนอยู่รอบกองไฟ">${s}</svg>`}
async function nightEmo(i,b){b.disabled=true;try{NIGHT=await sq('POST','night',{emo:i});nightScene();snd('pop')}catch(e){toast(e.message)}setTimeout(()=>{b.disabled=false},2500)}

// ---------- ฝั่งครู: งานนักเรียน → ค่ายหมู่ (นัดค่ายกลางคืน · ภาพรวมค่ายของแต่ละหมู่) ----------
let TCN=null,TNE=null;
async function twCn(){const c0=$('#twc');if(!c0)return;c0.innerHTML='<div id="tcn"></div>';const box=$('#tcn');
  box.innerHTML='<div class="card"><p class="sub" style="margin:0">กำลังโหลด…</p></div>';
  try{const[n,c]=await Promise.all([twq('GET','nights'),twq('GET','pcamps')]);TCN={n,c};tcnR()}catch(e){box.innerHTML=`<div class="card"><p class="err">${esc(e.message)}</p></div>`}}
function tcnR(){const{n,c}=TCN,box=$('#tcn');if(!box)return;const e=TNE||{title:'ค่ายกลางคืนรอบกองไฟ',d:n.today,t1:'19:00',t2:'20:00',units:[]},U=new Set(e.units||[]);
  const UN=units().filter(u=>u.ty=='s'),uName=id=>(D.un.find(u=>u.id==id)||{}).name||'';
  box.innerHTML=`<div class="card"><h3>${ic('fire')} ${e.id?'แก้ไขนัด':'นัด'}ค่ายกลางคืน</h3><p class="sub">นักเรียนสามัญที่เปิดหน้า “ค่ายกลางคืน” ในช่วงเวลานี้จะเห็นตัวละครของกันและกันรอบกองไฟ และกดท่าทางได้ (ไม่มีช่องพิมพ์แชท) · นัดใหม่จะแจ้งเตือนบนมือถือของนักเรียนที่เปิดแจ้งเตือนไว้</p>
    <div class="fm"><label>ชื่อนัด<input id="cn1" value="${esc(e.title)}"></label><label>วันที่<input id="cn2" type="date" value="${esc(e.d)}"></label><label>เริ่ม<input id="cn3" type="time" value="${esc(e.t1)}"></label><label>เลิก<input id="cn4" type="time" value="${esc(e.t2)}"></label></div>
    <p class="row1" style="margin:10px 0 6px">กองที่เข้าร่วม (ไม่เลือก = ทุกกองสามัญ)</p><div class="uchips">${UN.map(u=>`<label class="chip"><input type="checkbox" class="cnu" value="${u.id}" ${U.has(u.id)?'checked':''}><span>${esc(u.name)}</span></label>`).join('')||'<span class="sub">ยังไม่มีกองสามัญ</span>'}</div>
    <div class="rva"><button class="btn" onclick="cnSave(this)">${ic('save','sm')} ${e.id?'บันทึก':'นัดเลย'}</button>${e.id?`<button class="btn ghost" onclick="TNE=null;tcnR()">ยกเลิกแก้ไข</button>`:''}</div></div>
   <div class="card"><h3>${ic('cal')} นัดที่มี</h3>${n.list.length?n.list.map(x=>`<div class="cnr ${x.live?'live':''}"><div><b>${esc(x.title)}</b> ${x.live?'<span class="bd ok">กำลังเปิดอยู่</span>':x.d<n.today||(x.d==n.today&&x.t2<=n.now)?'<span class="bd mu">จบแล้ว</span>':'<span class="bd wn">รอเวลา</span>'}<br>
     <small class="mu-t">${fmtL(x.d)} · ${esc(x.t1)}–${esc(x.t2)} น. · ${x.units.length?x.units.map(uName).map(esc).join(', '):'ทุกกองสามัญ'}</small>
     ${x.live?`<p style="margin:8px 0 4px"><b>อยู่รอบกองไฟ ${x.here.length} คน:</b> ${x.here.map(h=>esc(h.n)+(h.p?` <small class="mu-t">(${esc(h.p)})</small>`:'')).join(', ')||'-'}</p>
       <div class="cnmsg"><input id="cnm_${x.id}" maxlength="140" placeholder="ข้อความจากผู้กำกับ เช่น อีก 5 นาทีร้องเพลงรอบกองไฟกัน" value="${esc(x.msg||'')}"><button class="btn sm" onclick="cnMsg('${x.id}')">ส่งขึ้นจอ</button></div>`:''}</div>
     <div class="acx"><button class="btn sm ghost" onclick="cnEdit('${x.id}')">${ic('edit','sm')} แก้ไข</button><button class="btn sm ghost red" onclick="cnDel('${x.id}')">${ic('del','sm')} ลบ</button>${x.live?`<button class="btn sm ghost" onclick="twCn()">↻ รีเฟรช</button>`:''}</div></div>`).join(''):'<p class="sub">ยังไม่มีนัด</p>'}</div>
   <div class="card"><h3>${ic('flag')} ค่ายของแต่ละหมู่</h3><p class="sub">นักเรียนผ่านฐานในแผนที่ผจญภัยได้ไม้ เชือก ผ้าใบ แล้วเอามารวมกันสร้างค่ายหมู่ ${c.builds.length} อย่าง (ไม่เกี่ยวกับดาว)</p>
    ${c.list.length?`<div class="wrap"><table class="tb"><thead><tr><th>กอง / หมู่</th><th class="c">ระดับค่าย</th><th>ของในกองกลาง</th><th class="c">ครั้งที่เอาของมารวม</th><th>ล่าสุด</th></tr></thead><tbody>${c.list.sort((a,b)=>b.built-a.built||String(b.last).localeCompare(String(a.last))).map(x=>`<tr><td>${esc(uName(x.unit))}<br><b>${esc(x.patrol)}</b></td><td class="c"><b>${x.built}</b>/${c.builds.length}<br><small class="mu-t">${x.built<c.builds.length?'กำลังสร้าง'+BLD[BORD[x.built]][0]:'ครบแล้ว'}</small></td><td>ไม้ ${x.pool.w} · เชือก ${x.pool.r} · ผ้าใบ ${x.pool.t}</td><td class="c">${x.gives}</td><td><small>${esc(x.last||'-')}</small></td></tr>`).join('')}</tbody></table></div>`:'<p class="sub">ยังไม่มีหมู่ไหนเริ่มสร้างค่าย</p>'}</div>`}
async function cnSave(b){const x={...(TNE||{}),title:$('#cn1').value.trim(),d:$('#cn2').value,t1:$('#cn3').value,t2:$('#cn4').value,units:$$('.cnu:checked').map(i=>i.value)};b.disabled=true;
  try{await twq('POST','night',x);toast(TNE?'บันทึกแล้ว':'นัดค่ายกลางคืนแล้ว');TNE=null;await twCn()}catch(e){toast(e.message);b.disabled=false}}
function cnEdit(id){TNE={...TCN.n.list.find(x=>x.id==id)};tcnR();scrollTo({top:0,behavior:'smooth'})}
async function cnDel(id){if(!confirm('ลบนัดค่ายกลางคืนนี้?'))return;try{await twq('DELETE','night/'+encodeURIComponent(id));await twCn()}catch(e){toast(e.message)}}
async function cnMsg(id){try{await twq('POST','night/msg',{id,msg:$('#cnm_'+id).value});toast('ส่งข้อความขึ้นจอนักเรียนแล้ว')}catch(e){toast(e.message)}}
