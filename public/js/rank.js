// ---------- ระดับยศ (แบบเกม SF) ตามดาวสะสมทั้งหมด ----------
// แสดงเฉพาะไอคอนต่อท้ายชื่อ (ชื่อยศอยู่ใน title และตารางยศ) · ยศไม่มีวันลด · ไม่ขึ้นในรายงานทางการ
// ครูปรับความเร็วได้ที่ ตั้งค่า (cfg.rankSpeed: 1 เร็ว · 1.5 ปกติ · 2 ท้าทาย)
const RK=[['ทหารฝึกหัด',0],['พลทหาร',3],['สิบตรี',6],['สิบโท',10],['สิบเอก',14],['จ่าสิบตรี',19],['จ่าสิบโท',24],['จ่าสิบเอก',30],
  ['ร้อยตรี',37],['ร้อยโท',45],['ร้อยเอก',54],['พันตรี',64],['พันโท',76],['พันเอก',90],['พลตรี',106],['พลโท',124],['พลเอก',145],['จอมพล',170]];
const RKP=30;   // หลังจอมพล: ดาวเกียรติยศ 1 ดวงทุก 30 ดาว (คูณความเร็ว)
const rkMul=c=>{const v=+((c||{}).rankSpeed);return [1,1.5,2].includes(v)?v:1};
const rkThr=(i,m)=>Math.round(RK[i][1]*m);
// ยศจากดาว: i = ลำดับยศ, p = ดาวเกียรติยศหลังจอมพล, next/need/pct = ความคืบหน้าไปยศถัดไป
function rkOf(t,m=1){t=Math.max(0,+t||0);let i=0;while(i+1<RK.length&&t>=rkThr(i+1,m))i++;
  const top=rkThr(RK.length-1,m),pm=Math.round(RKP*m),p=i==RK.length-1?Math.floor((t-top)/pm):0;
  const lo=i<RK.length-1?rkThr(i,m):top+p*pm,hi=i<RK.length-1?rkThr(i+1,m):top+(p+1)*pm;
  return {i,p,t,lo,hi,need:hi-t,pct:Math.round((t-lo)/Math.max(1,hi-lo)*100),name:RK[i][0]+(p?' ★'+p:''),nextName:i<RK.length-1?RK[i+1][0]:RK[i][0]+' ★'+(p+1)}}
const rkKey=r=>r.i*1000+r.p;
// ไอคอนยศ (SVG 32×32): ฝึกหัด=เทา · พลทหาร–สิบเอก=บั้งทอง · จ่า=บั้ง+โค้งล่าง · ร้อย=ดาวเงิน · พัน=ช่อใบไม้+ดาว · พล=ดาวทองพื้นแดง · จอมพล=กระบี่ไขว้+ช่อทอง
const RKSVG=(()=>{const G='#FFC93C',GD='#B8860B',S='#E8ECF5',SD='#8D97B0';
  const shield=(a,b,e)=>`<path d="M16 1.5L29 6V16C29 23.5 23.4 28.6 16 30.5C8.6 28.6 3 23.5 3 16V6Z" fill="${a}" stroke="${e}" stroke-width="1.6" stroke-linejoin="round"/><path d="M16 4L26.5 7.6V16C26.5 22 22 26.2 16 27.9Z" fill="${b}" opacity=".35"/>`;
  const chev=(n,y0=8,gap=4.6)=>Array.from({length:n},(_,k)=>`<path d="M8.5 ${y0+k*gap+4}L16 ${y0+k*gap}L23.5 ${y0+k*gap+4}" fill="none" stroke="${G}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
  const rock=(n,y0)=>Array.from({length:n},(_,k)=>`<path d="M9 ${y0+k*3.6}Q16 ${y0+k*3.6+4.2} 23 ${y0+k*3.6}" fill="none" stroke="${G}" stroke-width="2.2" stroke-linecap="round"/>`).join('');
  const star=(x,y,r,c,e)=>{let d='';for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,rr=k%2?r*.45:r;d+=(k?'L':'M')+(x+Math.cos(a)*rr).toFixed(2)+' '+(y+Math.sin(a)*rr).toFixed(2)}return `<path d="${d}Z" fill="${c}" stroke="${e}" stroke-width=".8" stroke-linejoin="round"/>`};
  const stars=(n,c,e,y=15,r=4.4)=>{const X=n==1?[16]:n==2?[11.5,20.5]:[9,16,23];return X.map(x=>star(x,y,n==3?3.6:r,c,e)).join('')};
  const laurel=c=>`<path d="M8 21Q9 27 16 28.5Q23 27 24 21" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"/>${[0,1,2].map(k=>`<ellipse cx="${9.2+k*1.6}" cy="${21.6+k*2.1}" rx="1.9" ry="1" fill="${c}" transform="rotate(${50-k*14} ${9.2+k*1.6} ${21.6+k*2.1})"/><ellipse cx="${22.8-k*1.6}" cy="${21.6+k*2.1}" rx="1.9" ry="1" fill="${c}" transform="rotate(${-50+k*14} ${22.8-k*1.6} ${21.6+k*2.1})"/>`).join('')}`;
  return i=>{
    if(i==0)return shield('#B9C0CF','#fff','#7D879E')+`<path d="M10 16L16 12L22 16" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/>`;
    if(i<=4)return shield('#5F6F3C','#fff','#3E4A26')+chev(i,i==1?11:i==2?9:i==3?7:5.5,i==4?4.4:4.8);
    if(i<=7)return shield('#4E5F2E','#fff','#334019')+chev(3,4.5,4.2)+rock(i-4,18.5);
    if(i<=10)return shield('#25407A','#fff','#16295A')+stars(i-7,S,SD);
    if(i<=13)return shield('#1F356B','#fff','#132350')+stars(i-10,S,SD,12.5,4)+laurel(G);
    if(i<=16)return shield('#B3262E','#fff','#7E141B')+stars(i-13,G,GD,15.5);
    return shield('#C9302C','#FFD37A','#7E141B')+`<path d="M9 23L23 9M23 23L9 9" stroke="${S}" stroke-width="2.4" stroke-linecap="round"/><path d="M9 23L11.5 20.5M23 23L20.5 20.5" stroke="${G}" stroke-width="3.4" stroke-linecap="round"/>`+star(16,11.5,4.6,G,GD)+laurel(G)}})();
// ไอคอนยศ (+ดาวเกียรติยศเล็ก ๆ หลังจอมพล) · ชื่อยศอยู่ใน title สำหรับวางเมาส์/โปรแกรมอ่านจอ
function rkIcon(t,m,cls){const r=typeof t=='object'&&t?t:rkOf(t,m);
  return `<span class="rki ${cls||''}" title="${r.name} · ดาวสะสม ${r.t}" role="img" aria-label="ยศ ${r.name}"><svg viewBox="0 0 32 32">${RKSVG(r.i)}</svg>${r.p?`<b class="rkp">${r.p>9?'★':'★'.repeat(Math.min(r.p,3))}</b>`:''}</span>`}
const rkIconI=(i,cls)=>`<span class="rki ${cls||''}" title="${RK[i][0]}"><svg viewBox="0 0 32 32">${RKSVG(i)}</svg></span>`;
// ---------- การ์ดความคืบหน้า · บอร์ดระดับยศ · ตารางยศ · ฉลองเลื่อนยศ (ใช้ร่วมกันทั้งครูและนักเรียน) ----------
function rkCard(r,link){const nx=r.i<RK.length-1?rkIconI(r.i+1,'rkn'):rkIcon({...r,p:r.p+1,name:r.nextName},0,'rkn');
  return `<div class="card rkc"${link?' role="button" tabindex="0" onclick="SBV=\'rk\';sgo(\'board\')"':''}>${rkIcon(r,0,'rkb')}<div class="rkcx"><small>ยศของฉัน</small>
    <div class="rkbar"><i style="width:${r.pct}%"></i></div><p>${ic('star','sm')} <b>${r.t}</b> ดาว · อีก <b>${r.need}</b> ดาวเลื่อนยศ</p></div><span class="rkcn">${nx}<small>ถัดไป</small></span></div>`}
function rkLegend(m){return `<details class="rklg"><summary>${ic('list','sm')} ตารางยศทั้งหมด</summary><div class="rklgg">${RK.map((x,i)=>`<span>${rkIconI(i,'rkm')}<small>${x[0]}<br>${rkThr(i,m)} ดาว</small></span>`).join('')}</div>
  <p class="sub" style="margin:6px 0 0">หลังจอมพล ได้ดาวเกียรติยศ ★ เพิ่ม 1 ดวงทุก ${Math.round(RKP*m)} ดาว · ยศไม่มีวันลด</p></details>`}
// L = [{id,name,sex,p,t,av,me}] · o.stars = แสดงจำนวนดาวรายคน (ครู)
function rkBoard(L,m,o={}){const R=L.map(x=>({...x,r:rkOf(x.t,m)})).sort((a,b)=>b.t-a.t||byTh(a.name,b.name)),G=[];
  R.forEach(x=>{const k=rkKey(x.r);let g=G.find(y=>y.k==k);if(!g)G.push(g={k,r:x.r,L:[]});g.L.push(x)});
  if(!R.length)return '<p class="sub">ยังไม่มีสมาชิกในกอง</p>';
  return `<div class="rkbd">${G.map(g=>`<div class="rkrow">${rkIcon(g.r,0,'rkg')}<div class="rkppl">${g.L.map(x=>`<span class="rkp1${x.me?' me':''}">${typeof avHTML=='function'?avHTML(x.av||'',x.sex):''}<span><b>${esc(o.full?x.name:fname(x.name))}</b>${o.stars?`<small>${ic('star','sm')}${x.t}${x.p?' · '+esc(x.p):''}</small>`:x.p?`<small>${esc(x.p)}</small>`:''}</span></span>`).join('')}</div></div>`).join('')}</div>`}
// นักเรียน: เปิดแอปแล้วยศสูงขึ้น → ฉลอง (ครั้งแรกที่เปิดระบบยศ แสดงยศปัจจุบัน)
// (ชุดทดสอบอัตโนมัติอื่น ๆ ไม่ให้หน้าต่างฉลองบังปุ่ม: ข้ามเมื่อเป็น webdriver เว้นแต่ตั้ง window.__rkTest)
function rkCheckUp(){if(!SME||!RKME||(navigator.webdriver&&!window.__rkTest))return;const k='rk_'+SME.me.code,old=LS(k),cur=rkKey(RKME);if(old!==''&&+old>=cur)return;LS(k,String(cur));
  const first=old==='',v=document.createElement('div');v.className='mdl rkup';v.onclick=e=>{if(e.target==v||e.target.closest('.rkok'))v.remove()};
  v.innerHTML=`<div class="card mdc"><div class="rkfx">${'<i></i>'.repeat(14)}</div>${rkIcon(RKME,0,'rkhuge')}<h2>${first?'ระบบยศมาแล้ว!':'เลื่อนยศแล้ว!'}</h2>
    <p class="sub">${first?`ยศของเธอตอนนี้มาจากดาวสะสม ${RKME.t} ดวง`:`เก่งมาก! ดาวสะสมครบ ${RKME.t} ดวงแล้ว`}<br>สะสมดาวต่ออีก ${RKME.need} ดวง เพื่อเลื่อนยศถัดไป</p>
    <button class="btn rkok">${ic('ok','sm')} เยี่ยมเลย!</button></div>`;document.body.appendChild(v)}
