// ---------- ผจญภัยลูกเสือ (ลูกเสือสามัญ ป.4–6): แผนที่ 6 ฐาน · เกมในฐาน · ของเข้าค่าย ----------
// ผ่านฐานได้ “ของเข้าค่าย” (ไม้ เชือก ผ้าใบ) ไปสร้างค่ายหมู่ (pcamp.js) — ไม่ได้ดาว · ฝั่งเซิร์ฟเวอร์อยู่ที่ lib/adv.js
// ตัวละคร: chBody()/chSVG() ใน av.js · เนื้อหาความรู้ (รอยทาง ปฐมพยาบาล การตั้งค่าย) ครูควรตรวจทานก่อนใช้จริง
Object.assign(PC,{adv:'#22C3A6',camp:'#FF8A3D',night:'#8B5CF6'});
const advOn=()=>!!(SME&&SME.me&&SME.me.ty=='s'&&funF().adv!==0);
let ADV=null,AG=null;
const myChar=()=>chOK(SME.av)?SME.av:chKey(chDef(SME.me.sex));
const chOf=(av,sex)=>chOK(av)?av:chKey(chDef(sex));
// ไอคอนของเข้าค่าย (ภาพแบน)
const ITM={w:['ไม้','ท่อน',s=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="12.5" width="18" height="6.5" rx="3.2" fill="#C98A55"/><circle cx="19" cy="15.75" r="2.7" fill="#F2C48D"/><rect x="5" y="5.5" width="16" height="6.5" rx="3.2" fill="#B9845A"/><circle cx="20" cy="8.75" r="2.7" fill="#F2C48D"/></svg>`],
  r:['เชือก','ขด',s=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="#E2B56B"/><circle cx="12" cy="12" r="6" fill="#F5D59A"/><circle cx="12" cy="12" r="3" fill="#E2B56B"/><path d="M19 17l3 4" stroke="#C99A5B" stroke-width="2.6" stroke-linecap="round"/></svg>`],
  t:['ผ้าใบ','ผืน',s=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 20L12 4L22 20Z" fill="#2FBF6A"/><path d="M12 4L22 20H12Z" fill="#26A45A"/><path d="M12 11L15 20H9Z" fill="#1E6E45"/></svg>`]};
const resHTML=(v,cls)=>`<div class="ares ${cls||''}">${['w','r','t'].map(k=>`<span aria-label="${ITM[k][0]} ${v[k]||0} ${ITM[k][1]}">${ITM[k][2](20)}<b>${v[k]||0}</b></span>`).join('')}</div>`;
const gotHTML=g=>['w','r','t'].filter(k=>g[k]).map(k=>`<span class="agot">${ITM[k][2](22)} ${ITM[k][0]} +${g[k]}</span>`).join('');

// ฐาน: [รหัส, ชื่อ, คำอธิบาย, รางวัลครั้งแรก, ตำแหน่งบนแผนที่ (viewBox 390×560), คำใบ้ผู้กำกับ]
const STN=[['trail','อ่านรอยทาง','อ่านเครื่องหมายเดินทางที่ทำจากก้อนหิน กิ่งไม้',{w:3,r:1,t:0},[110,480],'ดูว่าก้อนหินหรือกิ่งไม้วางเป็นรูปอะไรนะ'],
  ['code','ถอดรหัสลับ','ใช้ตารางรหัสถอดข้อความลับของหมู่',{w:2,r:2,t:0},[276,418],'จับคู่สัญลักษณ์กับคำในตารางทีละตัว'],
  ['camp','ตั้งค่ายพักแรม','เลือกที่กางเต็นท์ ก่อไฟ และเก็บของให้ปลอดภัย',{w:1,r:0,t:2},[132,350],'ดูให้รอบ ๆ ทั้งเหนือหัวและใต้เท้านะ'],
  ['aid','ภารกิจกู้ภัย','ช่วยเพื่อนด้วยการปฐมพยาบาลเบื้องต้น',{w:2,r:1,t:1},[270,282],'ใจเย็น ๆ ช่วยเท่าที่ทำได้ แล้วรีบบอกครูหรือผู้ใหญ่'],
  ['map','ล่าสมบัติ','เดินตามทิศบนแผนที่ให้ถึงจุดสมบัติ',{w:3,r:1,t:1},[112,210],'ด้านบนของแผนที่คือทิศเหนือเสมอ'],
  ['flag','ธงที่หายไป','ตอบคำถามจากผู้กำกับ เพื่อนำธงของหมู่กลับมา',{w:4,r:2,t:2},[244,140],'นึกถึงกฎและคำปฏิญาณของลูกเสือ']];
const stDone=k=>ADV&&ADV.done[k];
const stOpen=i=>i==0||!!stDone(STN[i-1][0]);
const stCur=()=>{const i=STN.findIndex(s=>!stDone(s[0]));return i<0?STN.length-1:i};
async function advLoad(){ADV=await sq('GET','adv');return ADV}
const advLock=()=>M(sHead('ผจญภัยลูกเสือ','เกมผจญภัยสำหรับลูกเสือสามัญ ป.4–6','sdash','adv','ผจญภัย!')+`<div class="card empty"><p>${SME&&SME.me.ty=='c'?'ผจญภัยลูกเสือเปิดให้พี่ ๆ ลูกเสือสามัญ (ป.4–6) ระหว่างนี้ไปเล่นมินิเกมที่ลานเล่นก่อนนะ':'ตอนนี้ผู้ดูแลปิดผจญภัยลูกเสือไว้'}</p><button class="btn" onclick="sgo('play')">${ic('game','sm')} ไปลานเล่น</button></div>`);

// ---------- แผนที่ผจญภัย ----------
const aTree=(x,y,r=16)=>`<rect x="${x-2.5}" y="${y}" width="5" height="${r*.9}" rx="2" fill="#9B6A4C"/><circle cx="${x}" cy="${y-r*.3}" r="${r}" fill="#4CC38A"/><circle cx="${x-r*.55}" cy="${y+r*.15}" r="${r*.68}" fill="#3FB07B"/>`;
const aPine=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-2.5" y="-4" width="5" height="10" rx="2" fill="#9B6A4C"/><path d="M0 -40L15 -14H-15Z" fill="#2FAE6E"/><path d="M0 -28L18 -2H-18Z" fill="#279C61"/></g>`;
const aBush=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><circle cx="-8" cy="0" r="8" fill="#5BCB8A"/><circle cx="4" cy="-4" r="10" fill="#4CC38A"/><circle cx="14" cy="1" r="7" fill="#5BCB8A"/></g>`;
const aSp=(x,y,s,c,o=1)=>`<path d="M${x} ${y-s}Q${x} ${y} ${x+s} ${y}Q${x} ${y} ${x} ${y+s}Q${x} ${y} ${x-s} ${y}Q${x} ${y} ${x} ${y-s}Z" fill="${c}" opacity="${o}"/>`;
function mapPath(){const P=[[160,560],...STN.map(s=>s[4])];let d=`M${P[0][0]} ${P[0][1]}`;
  for(let i=0;i<P.length-1;i++){const p0=P[i-1]||P[i],p1=P[i],p2=P[i+1],p3=P[i+2]||p2;
    d+=` C${(p1[0]+(p2[0]-p0[0])/6).toFixed(1)} ${(p1[1]+(p2[1]-p0[1])/6).toFixed(1)} ${(p2[0]-(p3[0]-p1[0])/6).toFixed(1)} ${(p2[1]-(p3[1]-p1[1])/6).toFixed(1)} ${p2[0]} ${p2[1]}`}return d}
function mapSVG(){const d=mapPath(),cur=stCur(),[cx,cy]=STN[cur][4],allDone=STN.every(s=>stDone(s[0]));
  const node=(s,i)=>{const[x,y]=s[4],dn=stDone(s[0]),op=stOpen(i),c=i==cur&&!allDone;
    if(i==5)return `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="6" rx="34" ry="9" fill="#8FDCA3"/><rect x="-2" y="-58" width="4" height="62" rx="2" fill="#9B6A4C"/><circle cx="0" cy="-58" r="4" fill="#FFC93C"/>${dn||!op?`<path d="M2 -54h30q-6 9 0 18h-30z" fill="${dn?'#FF6B8B':'#D7DCEB'}"/>`:''}<rect x="-30" y="-14" width="24" height="16" rx="3" fill="#C98A55"/><rect x="-30" y="-14" width="24" height="6" rx="3" fill="#B9845A"/><rect x="-20" y="-10" width="4" height="6" rx="1" fill="#FFC93C"/>${c?`<circle cx="0" cy="-20" r="34" fill="#FFC93C" opacity=".18"/>`:''}</g>`;
    if(dn){const st=+dn.st||1;return `<circle cx="${x}" cy="${y+4}" r="23" fill="#159C84" opacity=".35"/><circle cx="${x}" cy="${y}" r="23" fill="#22C3A6"/><path d="M${x-6} ${y}l4 4 8-8" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`
      +[-15,0,15].map((o,k)=>`<path transform="translate(${x+o} ${y+26-(k==1?3:0)}) scale(.62) translate(-12 -12)" d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z" fill="${k<st?'#FFC93C':'#fff'}" opacity="${k<st?1:.7}"/>`).join('')}
    if(c)return `<circle cx="${x}" cy="${y}" r="38" fill="#FFC93C" opacity=".22" class="apulse"/><circle cx="${x}" cy="${y+5}" r="28" fill="#E0A21A"/><circle cx="${x}" cy="${y}" r="28" fill="#FFC93C"/><text x="${x}" y="${y+9}" text-anchor="middle" font-family="Mali,sans-serif" font-size="26" font-weight="700" fill="#7A4E00">${i+1}</text>`;
    return `<circle cx="${x}" cy="${y+4}" r="21" fill="#8A93AE" opacity=".3"/><circle cx="${x}" cy="${y}" r="21" fill="#E6EAF3"/><path d="M${x-5} ${y-1}h10v8h-10z" fill="#8A93AE"/><path d="M${x-3} ${y-1}v-3a3 3 0 0 1 6 0v3" fill="none" stroke="#8A93AE" stroke-width="2"/>`};
  const me=chParse(myChar()),hx=allDone?STN[5][4][0]+40:cx+50,hy=allDone?STN[5][4][1]+6:cy+24;
  return `<svg viewBox="0 0 390 600" class="amap-svg" role="img" aria-label="แผนที่ป่า มีเส้นทางผ่าน 6 ฐาน ผ่านแล้ว ${STN.filter(s=>stDone(s[0])).length} ฐาน">
  <rect width="390" height="600" fill="#C9F2D3"/><path d="M0 0H390V90Q300 66 200 82T0 76Z" fill="#DDF7E3"/>
  <path d="M-10 96L60 40 120 88 190 30 260 84 330 44 400 90V140H-10Z" fill="#A8E6B8"/><path d="M190 30l-14 14h10l4-4 4 4h10z" fill="#fff" opacity=".8"/><path d="M330 44l-12 12h8l4-4 4 4h8z" fill="#fff" opacity=".8"/>
  <path d="M0 140Q120 112 230 136T390 126V600H0Z" fill="#B6EDC3"/>
  <path d="M-10 226Q70 202 160 228T330 220 400 192V228Q330 256 250 248T80 266-10 262Z" fill="#7FD3F5"/><path d="M30 240Q90 224 150 238M250 236Q300 230 340 218" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".7"/>
  <ellipse cx="320" cy="540" rx="46" ry="16" fill="#A8E6B8"/><ellipse cx="60" cy="290" rx="40" ry="14" fill="#A8E6B8"/>
  <path d="${d}" fill="none" stroke="#E8C98E" stroke-width="26" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#F7E2B5" stroke-width="20" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 12" opacity=".9"/>
  <rect x="162" y="228" width="56" height="12" rx="3" fill="#B9845A" transform="rotate(24 190 234)"/>
  ${aPine(30,186,1.1)}${aPine(58,206,.9)}${aPine(352,190,1.15)}${aPine(330,212,.85)}${aTree(28,370,18)}${aTree(362,340,17)}${aTree(352,500,15)}${aTree(214,500,12)}${aTree(34,540,15)}${aTree(214,350,11)}
  ${aBush(190,180,.8)}${aBush(340,440,.8)}${aBush(46,430,.8)}${aBush(320,166,.7)}
  ${[[80,240,'#FF6B8B'],[214,320,'#FFC93C'],[320,360,'#FF6B8B'],[70,560,'#FFC93C'],[300,580,'#4D7CFE'],[160,170,'#FFC93C']].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="2.6" fill="${c}"/><circle cx="${x}" cy="${y}" r="1" fill="#fff"/>`).join('')}
  ${aSp(296,100,6,'#FFC93C')}${aSp(200,92,4,'#fff')}
  ${STN.map(node).join('')}
  <g transform="translate(${hx} ${hy}) scale(1.2)">${chBody(me,1)}</g></svg>`}
function sAdv(){if(!advOn())return Promise.resolve(advLock());return advLoad().then(()=>{const n=STN.filter(s=>stDone(s[0])).length;AG=null;
  M(`<div class="card ahd"><div><small class="aeye">บทที่ 1</small><h1>ตามหาธงที่หายไป</h1></div><div class="ac"><small>ผ่านแล้ว</small><b>${n} / ${STN.length} ฐาน</b></div></div>
   <div class="arow">${resHTML(ADV.inv)}<button class="btn sm" onclick="sgo('camp')">${ic('tent','sm')} ค่ายหมู่ ›</button></div>
   <div class="amap"><div class="amap-in">${mapSVG()}${STN.map((s,i)=>`<button class="anode" style="left:${s[4][0]/3.9}%;top:${s[4][1]/6}%" onclick="aSel(${i})" aria-label="ฐานที่ ${i+1} ${s[1]}${stDone(s[0])?' (ผ่านแล้ว)':stOpen(i)?'':' (ยังล็อก)'}"></button>`).join('')}
   ${STN.map((s,i)=>`<span class="alab ${i%2?'l':'r'} ${stOpen(i)?'':'lk'}" style="left:${s[4][0]/3.9}%;top:${s[4][1]/6}%">${s[1]}</span>`).join('')}</div></div>
   <div id="asel"></div><div id="anight"></div>`);aSel(stCur());nightBanner('#anight')})}
function aSel(i){const s=STN[i],dn=stDone(s[0]),op=stOpen(i),rp=dn&&dn.last!=ADV.today;
  $('#asel').innerHTML=`<div class="card asheet"><div class="ash"><span class="anum ${dn?'ok':op?'cur':''}">${i+1}</span><div><small class="aeye">ฐานที่ ${i+1}${dn?` · ผ่านแล้ว ${'⭐'.repeat(+dn.st||1)}`:''}</small><h2>${s[1]}</h2><p class="sub" style="margin:2px 0 0">${s[2]}</p></div></div>
   <div class="arw"><span class="sub">${dn?'เล่นซ้ำ':'รางวัล'}</span>${dn?(rp?gotHTML({w:1}):'<span class="sub">วันนี้เก็บรางวัลเล่นซ้ำแล้ว (เล่นได้เรื่อย ๆ)</span>'):gotHTML(s[3])}
   ${op?`<button class="btn big" onclick="aPlay(${i})">${dn?'เล่นอีกครั้ง':'เริ่มเลย'}</button>`:`<span class="bd mu">${ic('lock','sm')} ผ่านฐานที่ ${i} ก่อน</span>`}</div></div>`}

// ---------- เกมในฐาน: โครงร่วม (ข้อละคำถาม · หัวใจ 3 ดวง · ผิดแล้วอธิบายเหตุผล) ----------
const AHEART=n=>`<span class="ahearts" aria-label="หัวใจเหลือ ${n} ดวง">${[0,1,2].map(i=>`<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8.5-5.3-8.5-11.2A4.8 4.8 0 0 1 12 6.6a4.8 4.8 0 0 1 8.5 3.2C20.5 15.7 12 21 12 21z" fill="${i<n?'#FF6B8B':'#E3E6F0'}"/></svg>`).join('')}</span>`;
const leaderFace=()=>`<svg viewBox="-13 -66 26 26" class="alf" aria-hidden="true">${chBody({g:0,sk:1,hs:0,hc:2,sc:1,bg:0})}<path d="M-6.6 -54L-5 -61.5Q0 -64.5 5 -61.5L6.6 -54Z" fill="#B8864E"/><ellipse cx="0" cy="-54" rx="13" ry="2.4" fill="#C99A5B"/><rect x="-6.6" y="-56.2" width="13.2" height="1.8" fill="#6B4A2A"/></svg>`;
function aPlay(i){gStop();const s=STN[i],R=AGEN[s[0]]();AG={i,s,R,k:0,life:3,miss:0,lock:0};scrollTo(0,0);
  M(`<div class="gwrap ag" id="gm-adv"><div class="aghd"><button class="btn sm ghost" onclick="aQuit()" aria-label="ออกจากฐาน กลับแผนที่">${ic('close','sm')}</button>
   <div class="agp"><small>ฐาน ${i+1} · ${s[1]} · ข้อ <b id="agk">1</b> จาก ${R.length}</small><div class="agbar"><i id="agbar" style="width:0%"></i></div></div><span id="aghe">${AHEART(3)}</span></div>
   <div class="agld">${leaderFace()}<div class="agbb"><b>ผู้กำกับ:</b> ${s[5]}</div></div><div id="agr"></div></div>`);aRound()}
function aQuit(){AG=null;sgo('adv')}
function aRound(){const z=AG,r=z.R[z.k];z.lock=0;$('#agk').textContent=z.k+1;$('#agbar').style.width=(z.k/z.R.length*100)+'%';
  $('#agr').innerHTML=`${r.art?`<div class="card agart">${r.art}</div>`:''}<h2 class="agq ${r.grid?'sm':''}">${r.q}</h2>
   ${r.grid?r.grid:`<div class="gopt ${r.one?'one':''} agopt">${r.o.map((o,j)=>`<button onclick="aAns(${j})" id="ao${j}">${r.L?`<span class="aL">${'ABCD'[j]}</span>`:''}${esc(o)}</button>`).join('')}</div>`}<div id="agf"></div>`;
  if(r.after)r.after()}
// j = ตัวเลือกที่กด (หรือช่องบนแผนที่สำหรับเกมล่าสมบัติ)
function aAns(j){const z=AG;if(!z||z.lock)return;z.lock=1;const r=z.R[z.k],ok=r.chk?r.chk(j):j===r.a;
  if(!r.grid){$$('.agopt button').forEach((b,k)=>{b.disabled=true;if(k===r.a)b.classList.add('ok');else if(k===j)b.classList.add('no')})}
  if(r.mark)r.mark(j,ok);
  if(ok){snd('ok')}else{z.life--;z.miss++;snd('bad');buzz(80);$('#aghe').innerHTML=AHEART(z.life)}
  const why=ok?r.why:(r.bad&&r.bad[j])||r.why,last=z.life<=0||z.k>=z.R.length-1;
  $('#agf').innerHTML=`<div class="agfb ${ok?'ok':'no'}"><span class="agfi">${ok?'✓':'!'}</span><div><b>${ok?['ถูกต้อง เก่งมาก!','เยี่ยมไปเลย!','ใช่แล้ว!'][z.k%3]:'เกือบแล้ว!'}</b><p>${why}</p></div></div>
   <p class="c" style="margin:12px 0 0"><button class="btn big" id="agnx" onclick="aNext()">${z.life<=0?'ดูผล':last?'ดูผล':'ข้อต่อไป ›'}</button></p>`;
  setTimeout(()=>{const b=$('#agnx');if(b)b.scrollIntoView({behavior:'smooth',block:'nearest'})},60)}
function aNext(){const z=AG;if(!z)return;if(z.life<=0)return aEnd(0);z.k++;if(z.k>=z.R.length)return aEnd(1);aRound();scrollTo({top:0,behavior:'smooth'})}
async function aEnd(win){const z=AG,s=z.s;$('#agbar').style.width='100%';
  if(!win){$('#agr').innerHTML=`<div class="card gend">${art('sac',PC.camp,'ลองใหม่นะ!')}<p style="font-size:17px;font-weight:700">หัวใจหมดแล้ว</p><p class="sub">ไม่เป็นไร ทุกคนเรียนรู้จากการลองผิดลองถูก อ่านคำอธิบายแล้วลองอีกครั้งนะ</p>
    <div class="gbtn"><button class="btn big" onclick="aPlay(${z.i})">↻ ลองอีกครั้ง</button><button class="btn big ghost" onclick="aQuit()">กลับแผนที่</button></div></div>`;return}
  const stars=Math.max(1,3-z.miss);let r=null;try{r=await sq('POST','adv/clear',{st:s[0],stars})}catch(e){toast(e.message)}
  if(r)ADV={...ADV,...r};const g=r&&r.got||{},any=g.w||g.r||g.t,fin=s[0]=='flag'&&r&&r.first,nx=STN[z.i+1];
  $('#agr').innerHTML=`<div class="card gend aend">${fin?`<div class="awin">${winSVG()}</div>`:art('saw',PC.aw,'ผ่านฐานแล้ว!')}
   <p class="astars">${[0,1,2].map(k=>`<span class="${k<stars?'on':''}">★</span>`).join('')}</p>
   <h2 style="margin:4px 0">${fin?'นำธงของหมู่กลับมาได้แล้ว!':`ผ่านฐาน “${s[1]}”`}</h2>
   ${any?`<p class="sub" style="margin:6px 0">ได้ของเข้าค่าย</p><div class="agots">${gotHTML(g)}</div>`:`<p class="sub">วันนี้เก็บรางวัลเล่นซ้ำของฐานนี้แล้ว พรุ่งนี้เล่นใหม่ได้ไม้อีก 1 ท่อน</p>`}
   ${fin?'<p>จบบทที่ 1 แล้ว! เอาของทั้งหมดไปช่วยหมู่สร้างค่ายกันเถอะ</p>':''}
   <div class="gbtn">${nx&&!fin?`<button class="btn big" onclick="aPlay(${z.i+1})">ไปฐานต่อไป ›</button>`:''}<button class="btn big ${nx&&!fin?'ghost':''}" onclick="sgo('camp')">${ic('tent','sm')} เอาของไปสร้างค่าย</button><button class="btn big ghost" onclick="aQuit()">กลับแผนที่</button></div></div>`;
  yay(stars==3||fin,'fire');AG=null}
const winSVG=()=>`<svg viewBox="0 0 200 120" aria-hidden="true"><rect width="200" height="120" rx="16" fill="#FFF1C9"/><path d="M0 96Q100 78 200 96V120H0Z" fill="#A8E6B8"/><rect x="98" y="22" width="4" height="78" rx="2" fill="#9B6A4C"/><circle cx="100" cy="22" r="4" fill="#FFC93C"/><path d="M102 26h44q-8 12 0 24h-44z" fill="#FF6B8B"/>
  <g transform="translate(70 102) scale(1.05)">${chBody(chParse(myChar()),1)}</g><g transform="translate(150 102) scale(.95) scale(-1 1)">${chBody({g:1,sk:1,hs:2,hc:1,sc:1,bg:0},1)}</g>${aSp(40,30,6,'#FFC93C')}${aSp(170,64,4,'#FF6B8B')}${aSp(30,70,3,'#4D7CFE')}</svg>`;
const aShuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
// ตัวเลือก: คำตอบที่ถูก + ตัวลวง (สลับลำดับ) → {o, a}
const aOpts=(ans,pool,n=4)=>{const o=aShuf([ans,...aShuf(pool.filter(x=>x!==ans)).slice(0,n-1)]);return{o,a:o.indexOf(ans)}};

// ---------- ฐาน 1: อ่านรอยทาง (เครื่องหมายเดินทางของลูกเสือ) ----------
const tStone=(x,y,rx,ry,c)=>`<ellipse cx="${x}" cy="${y+ry*.35}" rx="${rx}" ry="${ry*.5}" fill="#000" opacity=".08"/><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c||'#9AA3B5'}"/><ellipse cx="${x-rx*.3}" cy="${y-ry*.35}" rx="${rx*.35}" ry="${ry*.25}" fill="#fff" opacity=".35"/>`;
const tStick=(x1,y1,x2,y2,w=6)=>`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#9B6A4C" stroke-width="${w}" stroke-linecap="round"/><path d="M${x1} ${y1}L${x2} ${y2}" stroke="#B9845A" stroke-width="${w*.4}" stroke-linecap="round" opacity=".7"/>`;
const tGround=b=>`<svg viewBox="0 0 220 130" class="tsign" role="img" aria-label="เครื่องหมายบนพื้นดิน"><rect width="220" height="130" rx="14" fill="#E9D6AE"/>${[[24,20],[190,24],[30,110],[196,104],[110,14]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2" fill="#C7AE7E"/>`).join('')}<path d="M8 118q20-8 30 0M180 18q14-6 26 2" stroke="#7FC38A" stroke-width="3" fill="none" stroke-linecap="round"/>${b}</svg>`;
const TRAIL=[
  ['ไปทางนี้',tGround(tStick(50,66,166,66)+tStick(166,66,140,46)+tStick(166,66,140,86)),'ลูกศรจากกิ่งไม้ (หรือก้อนหิน) ชี้บอกทางที่ต้องเดินต่อไป'],
  ['ห้ามไปทางนี้',tGround(tStick(78,30,142,100)+tStick(142,30,78,100)),'กิ่งไม้ไขว้เป็นกากบาท แปลว่าทางนี้ผิด ห้ามไป'],
  ['ถึงที่หมายแล้ว (กลับบ้านแล้ว)',tGround([...Array(10)].map((_,i)=>{const a=i/10*Math.PI*2;return tStone(110+Math.cos(a)*40,65+Math.sin(a)*34,8,6)}).join('')+tStone(110,65,9,7,'#7E879A')),'วงกลมมีจุดตรงกลาง แปลว่าเดินทางสิ้นสุดแล้ว หรือ “กลับบ้านแล้ว”'],
  ['มาถูกทางแล้ว เดินต่อไป',tGround(tStone(110,84,30,18)+tStone(110,54,18,13,'#B3BAC9')),'ก้อนหินเล็กวางซ้อนบนก้อนใหญ่ แปลว่า “ทางนี้ถูกต้อง”'],
  ['เลี้ยวขวา',tGround(tStone(96,84,30,18)+tStone(96,54,18,13,'#B3BAC9')+tStone(150,90,13,10,'#8C95A8')),'หินซ้อน 2 ก้อน และมีก้อนเล็กวางด้านขวา แปลว่า “เลี้ยวขวา”'],
  ['เลี้ยวซ้าย',tGround(tStone(124,84,30,18)+tStone(124,54,18,13,'#B3BAC9')+tStone(70,90,13,10,'#8C95A8')),'หินซ้อน 2 ก้อน และมีก้อนเล็กวางด้านซ้าย แปลว่า “เลี้ยวซ้าย”'],
  ['ระวัง! ข้างหน้ามีอันตราย',tGround(tStone(110,94,30,16)+tStone(110,68,22,13,'#B3BAC9')+tStone(110,46,14,10,'#8C95A8')),'หินซ้อนกัน 3 ก้อน เป็นสัญญาณเตือนว่าข้างหน้ามีอันตราย'],
  ['มีข่าวสารซ่อนอยู่ห่างไป 5 ก้าว',tGround(tStick(30,66,120,66)+tStick(120,66,100,50)+tStick(120,66,100,82)+tStick(136,40,190,40,5)+tStick(190,40,190,92,5)+tStick(190,92,136,92,5)+tStick(136,92,136,40,5)+[[150,54],[176,54],[163,66],[150,78],[176,78]].map(([x,y])=>tStone(x,y,5,4,'#7E879A')).join('')),'ลูกศรชี้ไปที่กรอบสี่เหลี่ยม ข้างในมีก้อนหิน 5 ก้อน แปลว่ามีข่าวสารซ่อนอยู่ห่างไปตามลูกศร 5 ก้าว']];
function genTrail(){const M=TRAIL.map(t=>t[0]);return aShuf(TRAIL).slice(0,5).map(([a,svg,why])=>({art:svg,q:'เครื่องหมายเดินทางนี้แปลว่าอะไร?',...aOpts(a,M),one:1,why}))}

// ---------- ฐาน 2: ถอดรหัสลับ (สัญลักษณ์ ↔ คำ) ----------
const SYM=[c=>`<circle cx="12" cy="12" r="8" fill="${c}"/>`,c=>`<path d="M12 3L21 20H3Z" fill="${c}"/>`,c=>`<rect x="4" y="4" width="16" height="16" rx="2" fill="${c}"/>`,c=>`<path d="M12 2L22 12 12 22 2 12Z" fill="${c}"/>`,
  c=>`<path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z" fill="${c}"/>`,c=>`<path d="M16 3a9 9 0 1 0 5 14A8 8 0 0 1 16 3Z" fill="${c}"/>`,c=>`<path d="M12 21s-8.5-5.3-8.5-11.2A4.8 4.8 0 0 1 12 6.6a4.8 4.8 0 0 1 8.5 3.2C20.5 15.7 12 21 12 21z" fill="${c}"/>`,c=>`<path d="M12 2l8.7 5v10L12 22l-8.7-5V7Z" fill="${c}"/>`];
const SYMC=['#FF6B8B','#FFB020','#4D7CFE','#22C3A6','#8B5CF6','#FF8A3D','#E5484D','#2FBF6A'];
const symSVG=(i,s=30)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true">${SYM[i](SYMC[i])}</svg>`;
const PHR=[['ลูก','เสือ'],['กอง','ไฟ'],['ไป','ค่าย'],['เดิน','ป่า'],['ทำ','ดี'],['จง','เตรียม','พร้อม'],['ช่วย','เหลือ','เพื่อน'],['ตาม','หา','ธง'],['รัก','ผืน','ป่า'],['หมู่','ของ','เรา','เก่ง']];
function genCode(){const L=[...aShuf(PHR.filter(p=>p.length==2)).slice(0,2),...aShuf(PHR.filter(p=>p.length==3)).slice(0,2),PHR[PHR.length-1]];
  return L.map(ph=>{const words=[...new Set(ph)],extra=aShuf([...new Set(PHR.flat())].filter(w=>!words.includes(w))).slice(0,6-words.length),K=aShuf([...words,...extra]),sy=aShuf([0,1,2,3,4,5,6,7]).slice(0,K.length),of=w=>sy[K.indexOf(w)];
    const ans=ph.join(' '),wrong=new Set();if(ph.length>1)wrong.add([...ph].reverse().join(' '));
    for(let t=0;wrong.size<3&&t<40;t++){const x=[...ph];x[Math.floor(Math.random()*x.length)]=K[Math.floor(Math.random()*K.length)];const s=x.join(' ');if(s!==ans)wrong.add(s)}
    const o=aShuf([ans,...[...wrong].slice(0,3)]);
    return{art:`<div class="ckey">${K.map(w=>`<span>${symSVG(of(w),26)}<b>${w}</b></span>`).join('')}</div><p class="cmsg-l">ข้อความลับ</p><div class="cmsg">${ph.map(w=>symSVG(of(w),40)).join('')}</div>`,
      q:'ข้อความลับนี้อ่านว่าอะไร?',o,a:o.indexOf(ans),one:1,why:`เทียบสัญลักษณ์กับตารางทีละตัว จะได้ “${ans}”`}})}

// ---------- ฐาน 3: ตั้งค่ายพักแรม ----------
function campScene(R){const mk=(x,y,L)=>`<g class="spot" data-l="${L}" transform="translate(${x} ${y})"><path d="M0 18l-7-9h14z" fill="#fff"/><circle r="15" fill="#fff"/><text y="6" text-anchor="middle" font-family="Mali,sans-serif" font-size="17" font-weight="700" fill="#2B2F4A">${L}</text></g>`;
  return `<svg viewBox="0 0 360 250" class="acsc" role="img" aria-label="${R.alt}"><rect width="360" height="250" fill="#DDF3FF"/><circle cx="300" cy="34" r="16" fill="#FFC93C"/><path d="M60 40a9 9 0 0 1 16-4 7 7 0 0 1 9 7H52a6 6 0 0 1 8-3z" fill="#fff"/>
  <path d="M0 104L50 70 100 98 160 62 230 96 290 72 360 100V130H0Z" fill="#A8E6B8"/><rect y="112" width="360" height="138" fill="#9BE0AE"/><path d="M110 168Q175 132 250 166Q180 176 110 168Z" fill="#B9EDC6"/>
  <path d="M0 112Q46 140 30 180T60 250H0Z" fill="#7FD3F5"/><path d="M0 112Q30 128 34 140M14 196Q30 214 26 236" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>
  ${aTree(130,96,16)}${aTree(214,90,14)}
  <rect x="312" y="80" width="9" height="108" rx="3" fill="#8A7362"/><path d="M316 112L290 88M290 88L282 92M316 98L340 76M340 76l6 2M316 130L344 114M284 120L262 138" stroke="#8A7362" stroke-width="5" stroke-linecap="round" fill="none"/>
  <path d="M196 236L212 196 228 236Z" fill="#C98A55"/><path d="M212 196L228 236H212Z" fill="#B07448"/>${[[236,236],[244,230],[190,232],[250,238]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.6" fill="#2B2F4A"/>`).join('')}
  ${R.extra||''}${R.spots.map(([x,y],i)=>mk(x,y,'ABCD'[i])).join('')}</svg>`}
const tentAt=(x,g=166,w=58,h=40,c='#FF8A3D')=>`<path d="M${x} ${g}L${x+w/2} ${g-h}L${x+w} ${g}Z" fill="${c}"/><path d="M${x+w/2} ${g-h}L${x+w} ${g}H${x+w/2}Z" fill="#000" opacity=".12"/><path d="M${x+w/2} ${g-h*.62}L${x+w*.64} ${g}H${x+w*.36}Z" fill="#7A3A12" opacity=".7"/>`;
function genCamp(){const s1=[[300,168],[82,196],[180,130],[256,214]],s2=[[226,150],[300,166],[150,206],[90,140]];
  const R=[{art:campScene({alt:'ลานป่า มีลำธารทางซ้าย ต้นไม้แห้งทางขวา จอมปลวกด้านล่าง ลานโล่งบนเนินตรงกลาง',spots:s1}),q:'จุดไหนกางเต็นท์ได้ปลอดภัยที่สุด?',o:['ใต้ต้นไม้แห้ง','ริมลำธาร','ลานโล่งบนเนิน','ข้างจอมปลวก'],a:2,L:1,
      why:'ลานโล่งบนเนิน พื้นราบ อยู่สูงกว่าลำธาร ไม่มีกิ่งไม้แห้งอยู่ด้านบน และห่างจากจอมปลวก',bad:{0:'กิ่งไม้แห้งอาจหักหล่นลงมาใส่เต็นท์ได้',1:'ถ้าฝนตก น้ำในลำธารอาจเอ่อขึ้นมาท่วมเต็นท์',3:'จอมปลวกมีปลวกกับมดเยอะ อาจกัดเราตอนนอน'}},
    {art:campScene({alt:'ลานป่าที่กางเต็นท์ไว้กลางลานแล้ว มีหญ้าแห้งด้านล่างซ้าย และถังน้ำวางบนลานดินโล่ง',spots:s2,extra:tentAt(150)+`<path d="M60 150q6-14 10 0q4-12 8 0q5-14 9 0q4-12 9 0" fill="#E6C25A"/><path d="M70 160q6-14 10 0q4-12 8 0q5-14 9 0" fill="#D9B248"/><ellipse cx="150" cy="232" rx="34" ry="10" fill="#D8B98A"/><rect x="186" y="214" width="14" height="16" rx="3" fill="#4D7CFE"/><rect x="186" y="214" width="14" height="4" rx="2" fill="#7FA0FF"/>`}),
      q:'ควรก่อกองไฟตรงไหน?',o:['ข้างประตูเต็นท์','ใต้ต้นไม้แห้ง','ลานดินโล่งที่มีถังน้ำ','บนกองหญ้าแห้ง'],a:2,L:1,
      why:'ลานดินโล่ง ห่างเต็นท์และต้นไม้ มีถังน้ำไว้ดับไฟ — ก่อไฟเสร็จต้องดับให้สนิททุกครั้ง',bad:{0:'สะเก็ดไฟอาจปลิวไปติดเต็นท์ได้',1:'ไฟอาจลามขึ้นกิ่งไม้แห้งด้านบน',3:'หญ้าแห้งติดไฟง่าย ไฟจะลามจนคุมไม่อยู่'}},
    {art:'<div class="aem">🍽️</div>',q:'ล้างจานเสร็จแล้ว ควรเทน้ำล้างจานและเศษอาหารที่ไหน?',o:['เทลงลำธาร','เทไว้หน้าเต็นท์','เทใต้ต้นไม้กลางลาน','หลุมที่ขุดไว้ ห่างลำธารและที่พัก'],a:3,one:1,why:'เทลงหลุมที่ขุดไว้ห่างจากแหล่งน้ำและที่พัก แล้วกลบให้เรียบร้อย ไม่ทำให้น้ำสกปรกและไม่ล่อสัตว์มาที่ค่าย'},
    {art:'<div class="aem">🍙</div>',q:'ควรเก็บอาหารในค่ายอย่างไร?',o:['เก็บไว้ในเต็นท์นอน','วางไว้บนพื้นไม่ต้องปิด','ใส่ภาชนะปิดสนิท วางให้สูงและห่างเต็นท์นอน','แช่ไว้ในลำธารให้เย็น'],a:2,one:1,why:'ภาชนะปิดสนิทกันมด แมลง และสัตว์ วางให้สูงและห่างที่นอน สัตว์จะได้ไม่มาวนเวียนใกล้เต็นท์'},
    {art:'<div class="aem">💧</div>',q:'ถ้าต้องใช้น้ำจากลำธาร ควรตักน้ำดื่มอย่างไร?',o:['ตักจากต้นน้ำ เหนือจุดอาบน้ำซักผ้า แล้วต้มก่อนดื่ม','ตักจากปลายน้ำ ใต้จุดซักผ้า','ตักจากแอ่งน้ำนิ่ง','ตักแล้วดื่มได้เลย ไม่ต้องต้ม'],a:0,one:1,why:'ตักน้ำจากต้นน้ำที่สะอาดกว่า และต้มให้เดือดก่อนดื่มเสมอ ถ้ามีน้ำดื่มบรรจุขวดยิ่งดี'}];
  R.slice(0,2).forEach((r,k)=>{r.after=()=>$$('.acsc .spot').forEach(g=>{g.style.cursor='pointer';g.setAttribute('tabindex','-1');g.onclick=()=>{const j='ABCD'.indexOf(g.dataset.l);if(!AG.lock)aAns(j)}});
    r.mark=j=>{const g=$$('.acsc .spot');g.forEach((e,i)=>{const c=e.querySelector('circle'),p=e.querySelector('path'),t=e.querySelector('text');const col=i===r.a?'#22C3A6':i===j?'#FF6B8B':null;if(col){c.setAttribute('fill',col);p.setAttribute('fill',col);t.setAttribute('fill','#fff')}})}});
  return R}

// ---------- ฐาน 4: ภารกิจกู้ภัย (ปฐมพยาบาลเบื้องต้น) ----------
const AID=[['🩸','เพื่อนโดนมีดบาดนิ้ว เลือดไหล',['ใช้ผ้าสะอาดกดที่แผลให้เลือดหยุด แล้วบอกครู','ทายาสีฟันที่แผล','ใช้ปากดูดเลือดออก','ปล่อยไว้ เดี๋ยวก็หยุดเอง'],'กดแผลด้วยผ้าสะอาดตรง ๆ จนเลือดหยุด แล้วล้างแผลและปิดพลาสเตอร์ บอกครูทุกครั้ง'],
  ['🦶','เพื่อนข้อเท้าพลิก บวมและเจ็บ',['ให้หยุดเดิน ประคบเย็น และยกเท้าให้สูง','นวดแรง ๆ ให้หายเร็ว','ให้เดินต่อเพื่อยืดเส้น','ประคบร้อนทันที'],'ช่วงแรกให้พักข้อเท้า ประคบเย็น และยกสูงเพื่อลดบวม ห้ามนวดแรง แล้วแจ้งครู'],
  ['🐝','เพื่อนโดนผึ้งต่อยที่แขน',['พาออกห่างจากรังผึ้ง ขูดเหล็กในออกด้วยของแข็งแบน ๆ แล้วประคบเย็น','ใช้นิ้วบีบเหล็กในออกแรง ๆ','เกาให้หายคัน','ไม่ต้องทำอะไร'],'ขูดเหล็กในออกด้วยบัตรหรือของแข็งแบน ๆ ไม่บีบ ล้างแผลและประคบเย็น ถ้าหายใจลำบากหรือบวมมากต้องรีบบอกครูทันที'],
  ['🤧','เพื่อนเลือดกำเดาไหล',['นั่งโน้มตัวไปข้างหน้า บีบปีกจมูกไว้','ให้นอนหงาย','ให้เงยหน้าขึ้นสูง ๆ','ให้สั่งน้ำมูกแรง ๆ'],'นั่งโน้มตัวไปข้างหน้า บีบปีกจมูกประมาณ 10 นาที ไม่ควรนอนหงายหรือเงยหน้า เพราะเลือดจะไหลลงคอ'],
  ['🥵','เดินกลางแดดนาน เพื่อนหน้ามืด ตัวร้อน',['พาเข้าที่ร่ม คลายเสื้อผ้า เช็ดตัวด้วยน้ำ แล้วบอกครู','ให้วิ่งต่อจะได้ชิน','ให้ยืนตากแดดรอ','ให้กินขนมหวาน ๆ ทันที'],'พาเข้าที่ร่ม ให้นอนพัก คลายเสื้อผ้า เช็ดตัวด้วยน้ำ ถ้ายังรู้สึกตัวดีให้จิบน้ำ แล้วแจ้งครูหรือโทร 1669'],
  ['🔥','มือเพื่อนโดนหม้อร้อนลวกเล็กน้อย',['ให้น้ำสะอาดไหลผ่านแผลนาน ๆ จนหายแสบ','ทายาสีฟัน','ราดน้ำปลา','เจาะตุ่มพองออก'],'ให้น้ำสะอาดไหลผ่านแผลนาน ๆ ห้ามทายาสีฟันหรือน้ำปลา ห้ามเจาะตุ่มพอง แล้วบอกครู']];
function genAid(){return aShuf(AID).slice(0,5).map(([em,sc,o,why])=>({art:`<div class="aem">${em}</div><p class="c" style="margin:6px 0 0;font-weight:700">${sc}</p>`,q:'ควรช่วยเพื่อนอย่างไร?',...aOpts(o[0],o),one:1,why}))}

// ---------- ฐาน 5: ล่าสมบัติ (เดินตามทิศบนตาราง 6×6) ----------
const MD8=[['เหนือ','อุดร',0,-1],['ตะวันออกเฉียงเหนือ','อีสาน',1,-1],['ตะวันออก','บูรพา',1,0],['ตะวันออกเฉียงใต้','อาคเนย์',1,1],['ใต้','ทักษิณ',0,1],['ตะวันตกเฉียงใต้','หรดี',-1,1],['ตะวันตก','ประจิม',-1,0],['ตะวันตกเฉียงเหนือ','พายัพ',-1,-1]];
const GSZ=6;
function genMap(){const R=[];for(let k=0;k<5;k++){let x,y,mv,tx,ty;
    for(let t=0;t<200;t++){x=Math.floor(Math.random()*GSZ);y=Math.floor(Math.random()*GSZ);mv=[];tx=x;ty=y;const n=k<2?2:3;let ok=1;
      for(let s=0;s<n;s++){const d=k<2?[0,2,4,6][Math.floor(Math.random()*4)]:Math.floor(Math.random()*8),st=d%2?1:1+Math.floor(Math.random()*2),nx=tx+MD8[d][2]*st,ny=ty+MD8[d][3]*st;
        if(nx<0||ny<0||nx>=GSZ||ny>=GSZ||mv.length&&mv[mv.length-1].d==d){ok=0;break}mv.push({d,st,old:k>=3&&Math.random()<.6});tx=nx;ty=ny}
      if(ok&&(tx!=x||ty!=y))break}
    const deco={};for(let i=0;i<7;i++)deco[Math.floor(Math.random()*GSZ*GSZ)]=['🌳','🪨','🌲','🌼','🍄'][i%5];delete deco[y*GSZ+x];
    const steps=mv.map(m=>`ไปทาง<b>${MD8[m.d][m.old?1:0]}</b> ${m.st} ช่อง`).join(' แล้ว '),tgt=ty*GSZ+tx;
    R.push({q:`เริ่มที่ตัวเรา ${steps} — สมบัติอยู่ช่องไหน? แตะช่องนั้นเลย`,a:tgt,chk:j=>j===tgt,
      why:mv.some(m=>m.old)?'ทิศโบราณ: อุดร=เหนือ · อีสาน=ตะวันออกเฉียงเหนือ · บูรพา=ตะวันออก · อาคเนย์=ตะวันออกเฉียงใต้ · ทักษิณ=ใต้ · หรดี=ตะวันตกเฉียงใต้ · ประจิม=ตะวันตก · พายัพ=ตะวันตกเฉียงเหนือ':'ด้านบนคือทิศเหนือ ด้านขวาคือตะวันออก ด้านล่างคือใต้ ด้านซ้ายคือตะวันตก ทิศเฉียงเดิน 1 ช่องแนวทแยง',
      grid:`<div class="tgw"><span class="tgn">เหนือ ▲</span><div class="tg" style="grid-template-columns:repeat(${GSZ},1fr)">${[...Array(GSZ*GSZ)].map((_,i)=>`<button id="tg${i}" onclick="aAns(${i})" aria-label="แถว ${Math.floor(i/GSZ)+1} คอลัมน์ ${i%GSZ+1}${i==y*GSZ+x?' (ตัวเรา)':''}">${i==y*GSZ+x?`<svg viewBox="-13 -62 26 26" class="tgme" aria-hidden="true">${chBody(chParse(myChar()))}</svg>`:deco[i]||''}</button>`).join('')}</div></div>`,
      mark:(j,ok)=>{const t=$('#tg'+tgt),c=$('#tg'+j);if(c&&!ok)c.classList.add('no');if(t){t.classList.add('ok');t.innerHTML='💰'};$$('.tg button').forEach(b=>b.disabled=true)}})}
  return R}

// ---------- ฐาน 6: ธงที่หายไป (คำถามความรู้ลูกเสือสามัญ) ----------
function genFlag(){let B=typeof knBank=='function'?knBank('s').filter(q=>!q.pic&&q.o&&q.o.length>=2):[];
  if(B.length<5)B=[{q:'คติพจน์ของลูกเสือสามัญคือข้อใด',a:'จงเตรียมพร้อม',o:['จงเตรียมพร้อม','ทำดีที่สุด','มองไกล','บริการ']},{q:'วันลูกเสือแห่งชาติตรงกับวันใด',a:'1 กรกฎาคม',o:['1 กรกฎาคม','16 มกราคม','5 ธันวาคม','14 กุมภาพันธ์']},
    {q:'ลูกเสือสามัญทำความเคารพโดยชูกี่นิ้ว',a:'3 นิ้ว',o:['3 นิ้ว','2 นิ้ว','1 นิ้ว','5 นิ้ว']},{q:'ลูกเสือทั่วโลกจับมือทักทายกันด้วยมือข้างใด',a:'มือซ้าย',o:['มือซ้าย','มือขวา','ทั้งสองมือ','ไม่จับมือ']},{q:'คำปฏิญาณของลูกเสือมีกี่ข้อ',a:'3 ข้อ',o:['3 ข้อ','2 ข้อ','5 ข้อ','10 ข้อ']}];
  return aShuf(B).slice(0,5).map(q=>({q:esc(q.q),...aOpts(q.a,q.o),one:1,why:`คำตอบคือ “${esc(q.a)}”`}))}
const AGEN={trail:genTrail,code:genCode,camp:genCamp,aid:genAid,map:genMap,flag:genFlag};

// แถบชวนผจญภัย (หน้าของฉัน / ลานเล่น)
function advStrip(){if(!advOn())return '';return `<button class="card advstrip" onclick="sgo('adv')"><span class="avi">${chSVG(myChar())}</span><span><b>ผจญภัยลูกเสือ</b><small>ผ่านฐาน เก็บไม้ เชือก ผ้าใบ ไปสร้างค่ายกับเพื่อนในหมู่</small></span><span class="fsgo">ไปผจญภัย ›</span></button>`}
