// ---------- ลานเล่นลูกเสือ (นักเรียน): เช็กอินรายวัน · รู้ไหม? · ต้นไม้ความดี · มินิเกม 4 เกม · สมุดสติกเกอร์ · กรอบรูป/ฉายา ----------
// เกมไม่ให้ดาว (กันเล่นปั๊มดาว) เก็บแค่สถิติสูงสุดของตัวเอง · ไม่มีอันดับรายคน (นักเรียนเห็นเฉพาะข้อมูลของตัวเอง)
// ผู้ดูแลปิดมินิเกม/เช็กอิน หรือให้ดาวเมื่อเช็กอินครบ 7 วันติดกันได้ที่ ตั้งค่า (cfg.fun)
const bkkDay=(n=0)=>new Date(Date.now()+7*36e5+n*864e5).toISOString().slice(0,10);
const funF=()=>(SME&&SME.cfg&&SME.cfg.fun)||{games:1,ci:1,ciStars:0};
const funD=()=>{SME.fun=SME.fun||{};SME.fun.ci=SME.fun.ci||{};SME.fun.games=SME.fun.games||{};return SME.fun};
const funTy=()=>SME&&SME.me&&SME.me.ty=='c'?'c':'s';
// ไฟต่อเนื่องที่ยังไม่ดับ (เช็กอินวันนี้หรือเมื่อวาน)
const ciCur=c=>c&&(c.last==bkkDay()||c.last==bkkDay(-1))?+c.streak||0:0;

// ---------- สติกเกอร์ความสำเร็จ: [id, อีโมจิ, ชื่อ (ใช้เป็นฉายาได้), วิธีได้, สี, ความคืบหน้า(x)→[ตอนนี้, เป้า]] ----------
const ACH=[
  ['hello','👋','ลูกเสือหน้าใหม่','เข้าห้องลูกเสือครั้งแรก','#A5E3FF',x=>[1,1]],
  ['face','📸','หน้าตาสดใส','ตั้งรูปโปรไฟล์','#FFD6E5',x=>[x.av?1:0,1]],
  ['deco','🎨','นักตกแต่ง','เปลี่ยนธีมสีห้องของตัวเอง','#E5D4FF',x=>[x.prefs.skin?1:0,1]],
  ['star1','⭐','ดาวดวงแรก','ได้ดาวดวงแรก','#FFE08A',x=>[x.stars,1]],
  ['star10','🌟','ดาวรุ่งพุ่งแรง','สะสมดาวครบ 10 ดวง','#FFE08A',x=>[x.stars,10]],
  ['star50','💫','ดาวจรัสแสง','สะสมดาวครบ 50 ดวง','#FFD166',x=>[x.stars,50]],
  ['star100','🏆','ร้อยดาวลูกเสือ','สะสมดาวครบ 100 ดวง','#FFC93C',x=>[x.stars,100]],
  ['mis1','🚩','ภารกิจแรก','ครูตรวจผ่านภารกิจแรก','#FFD0B0',x=>[x.cnt.mis,1]],
  ['mis10','🧭','นักผจญภัย','ภารกิจผ่าน 10 ครั้ง','#FFC199',x=>[x.cnt.mis,10]],
  ['good1','💗','ใจดีมีน้ำใจ','ครูรับรองความดีครั้งแรก','#FFC2D6',x=>[x.cnt.good,1]],
  ['good20','🦸','ฮีโร่ความดี','ความดีผ่าน 20 ครั้ง','#FFB0C8',x=>[x.cnt.good,20]],
  ['quiz1','🧠','หัวไวใจสู้','ผ่านแบบทดสอบชุดแรก','#D6CCFF',x=>[x.cnt.quiz,1]],
  ['camp','🏕️','ชาวค่าย','ได้ยืนยันเข้าร่วมกิจกรรม/ค่าย','#C8F0D2',x=>[x.cnt.reg,1]],
  ['att','📅','มาครบไม่ขาด','เวลาเรียนภาคนี้ผ่านเกณฑ์','#BDEBFF',x=>[x.att.n&&x.att.pct>=x.pass?1:0,1]],
  ['badge','🎖️','เครื่องหมายแรก','ได้เครื่องหมายลูกเสือชิ้นแรก','#F5D9A8',x=>[x.aw.length,1]],
  ['rank','🪖','นายร้อยลูกเสือ','เลื่อนยศถึง “ร้อยตรี”','#C9D3E6',x=>[x.rk.i,8]],
  ['ci3','🔥','ไฟเริ่มติด','เช็กอิน 3 วันติดกัน','#FFC6A0',x=>[x.ci.best||0,3]],
  ['ci7','☄️','ไฟลุกโชน','เช็กอิน 7 วันติดกัน','#FFB08A',x=>[x.ci.best||0,7]],
  ['ci30','🌋','ไฟไม่มีวันดับ','เช็กอิน 30 วันติดกัน','#FF9E7A',x=>[x.ci.best||0,30]],
  ['play','🎮','นักเล่นตัวยง','เล่นมินิเกมรวม 10 ครั้ง','#C6E7FF',x=>[Object.values(x.games).reduce((s,g)=>s+(+g.plays||0),0),10]],
  ['knot','🪢','เซียนเงื่อน','จับคู่เงื่อนได้ 80 คะแนนขึ้นไป','#FFD3B5',x=>[+(x.games.knot||{}).best||0,80]],
  ['dir','🧭','เข็มทิศมีชีวิต','เกมทิศได้ 150 คะแนนขึ้นไป','#D9CCFF',x=>[+(x.games.dir||{}).best||0,150]],
  ['fast','⚡','ตอบไวไฟลุก','เกมตอบไวถูก 15 ข้อขึ้นไป','#BFF0E0',x=>[+(x.games.fast||{}).best||0,15]],
  ['catch','🌠','นักล่าดาว','เกมล่าดาวได้ 40 แต้มขึ้นไป','#FFF0A8',x=>[+(x.games.catch||{}).best||0,40]]];
function funCtx(){const j=SME,f=funD();return{stars:+j.stars||0,cnt:j.cnt||{},ci:f.ci,games:f.games,av:j.av,prefs:SKP,aw:j.aw||[],att:j.att||{},pass:(j.cfg||{}).passPct||80,rk:rkOf(j.stars,rkMul(j.cfg))}}
function funAch(){const x=funCtx();return ACH.map(([id,em,nm,ds,col,f])=>{const[c,g]=f(x);return{id,em,nm,ds,col,cur:Math.max(0,Math.min(+c||0,g)),goal:g,done:(+c||0)>=g}})}
const achDone=id=>(funAch().find(a=>a.id==id)||{}).done;
// สติกเกอร์ใหม่: แจ้งเตือน + พลุ (ครั้งแรกที่เปิดระบบนี้ จำของเดิมไว้เฉย ๆ ไม่ฉลองย้อนหลัง)
function funTouch(){if(!SME||MD!='student')return;const k='ach_'+SME.me.code,old=LS(k),A=funAch().filter(a=>a.done).map(a=>a.id);LS(k,A.join(','));
  if(old==='')return;const seen=old.split(','),nw=A.filter(i=>!seen.includes(i));if(!nw.length)return;FUN.fresh=nw;
  const a=ACH.find(x=>x[0]==nw[0]);setTimeout(()=>{yay(1,'fire');toast(`ได้สติกเกอร์ใหม่ ${a[1]} “${a[2]}”${nw.length>1?` และอีก ${nw.length-1} ชิ้น`:''} · ใช้เป็นฉายาได้ที่ แต่งห้อง`)},350)}
const FUN={fresh:[]};

// ---------- กรอบรูปโปรไฟล์ (ปลดล็อกจากสติกเกอร์) ----------
const FRAMES=[['','ไม่มีกรอบ',''],['leaf','ใบไม้เขียว',''],['sky','ฟ้าใส','star1'],['rainbow','สายรุ้ง','star10'],['flame','เปลวไฟ','ci7'],['gold','ทองคำ','rank'],['galaxy','กาแล็กซี','star50'],['crown','มงกุฎ','star100']];
const funFrame=()=>{const f=FRAMES.find(x=>x[0]==SKP.fr);return f&&f[0]&&(!f[2]||achDone(f[2]))?'fr-'+f[0]:''};
const funTitle=()=>{const a=SKP.tit&&funAch().find(x=>x.id==SKP.tit&&x.done);return a?`${a.em} ${a.nm}`:''};
// ส่วน “กรอบรูป + ฉายา” ในหน้าแต่งห้องของนักเรียน
function funDeco(){if(!SME)return '';const A=funAch(),me=SME.me;
  return `<div class="card"><h3>${ic('kid')} กรอบรูปโปรไฟล์</h3><p class="sub">ปลดล็อกกรอบใหม่ได้จากสติกเกอร์ความสำเร็จ</p><div class="frg">${FRAMES.map(([id,nm,need])=>{const ok=!need||A.find(a=>a.id==need).done,a=need&&ACH.find(x=>x[0]==need);
    return `<button class="fro ${(SKP.fr||'')==id?'on':''} ${ok?'':'lock'}" ${ok?`onclick="skSet('fr','${id}'||null)"`:`onclick="toast('ปลดล็อกเมื่อได้สติกเกอร์ ${a[1]} “${a[2]}” (${a[3]})')"`} aria-label="กรอบ${nm}${ok?'':' (ยังล็อก)'}"><span class="shav ${id?'fr-'+id:''}">${avHTML(SME.av,me.sex)}</span><small>${nm}${ok?'':`<br>${a[1]}`}</small></button>`}).join('')}</div></div>
   <div class="card"><h3>🏷️ ฉายาใต้ชื่อ</h3><p class="sub">เลือกจากสติกเกอร์ที่ได้แล้ว แสดงที่หัวโปรไฟล์หน้าของฉัน</p><div class="tit"><button class="${SKP.tit?'':'on'}" onclick="skSet('tit',null)">ไม่แสดง</button>${A.map(a=>`<button class="${SKP.tit==a.id?'on':''}" ${a.done?`onclick="skSet('tit','${a.id}')"`:'disabled'} title="${esc(a.ds)}">${a.em} ${a.nm}</button>`).join('')}</div></div>`}
// แถบลัดไปลานเล่น (หน้าของฉัน)
function funStrip(){const F=funF();if(!F.ci&&!F.games)return '';const c=funD().ci,cur=ciCur(c),done=c.last==bkkDay(),A=funAch(),n=A.filter(a=>a.done).length;
  return `<button class="card funstrip" onclick="sgo('play')"><span class="fsf">${F.ci?(cur?'🔥':'🕯️'):'🎮'}</span><span><b>${F.ci?(done?`เช็กอินแล้ว · ไฟลูกเสือ ${cur} วันติด`:cur?`ไฟ ${cur} วันติด — เช็กอินวันนี้ก่อนไฟดับ!`:'ยังไม่ได้เช็กอินวันนี้ — มาจุดไฟกัน!'):'ลานเล่นลูกเสือ'}</b><small>${F.games?'มินิเกม 4 เกม · ':''}ต้นไม้ความดี · สติกเกอร์ ${n}/${A.length}</small></span><span class="fsgo">ลานเล่น ›</span></button>`}
// หน้า “แต่งห้อง” ของนักเรียน
async function sSkin(){SKRE=()=>M(sHead('แต่งห้องของฉัน','เลือกธีมสี กรอบรูป ฉายา ลายพื้นหลัง — ตามไปทุกเครื่องที่เข้าห้องลูกเสือ','sset','skin','แต่งให้สวย!')+skinBody(1));SKRE()}

// ---------- หน้าลานเล่น ----------
const FACTS0=['ลูกเสือไทยก่อตั้งโดยพระบาทสมเด็จพระมงกุฎเกล้าเจ้าอยู่หัว (รัชกาลที่ 6) เมื่อวันที่ 1 กรกฎาคม พ.ศ. 2454','วันที่ 1 กรกฎาคมของทุกปีคือ “วันลูกเสือแห่งชาติ”',
  'ผู้ให้กำเนิดลูกเสือโลกคือ ลอร์ด เบเดน-โพเอลล์ เรียกสั้น ๆ ว่า “บี-พี”','บี-พี พาเด็ก ๆ ไปทดลองเข้าค่ายลูกเสือครั้งแรกที่เกาะบราวน์ซี ประเทศอังกฤษ เมื่อปี พ.ศ. 2450',
  'ลูกเสือทั่วโลกจับมือทักทายกันด้วยมือซ้าย','คติพจน์: ลูกเสือสำรอง “ทำดีที่สุด” · สามัญ “จงเตรียมพร้อม” · สามัญรุ่นใหญ่ “มองไกล” · วิสามัญ “บริการ”',
  'ลูกเสือสำรองทำความเคารพโดยชู 2 นิ้ว ลูกเสือสามัญชู 3 นิ้ว','ชื่อทิศแบบไทยโบราณ: เหนือ = อุดร · ใต้ = ทักษิณ · ตะวันออก = บูรพา · ตะวันตก = ประจิม',
  'ทิศเฉียง: อีสาน (ตะวันออกเฉียงเหนือ) · อาคเนย์ (ตะวันออกเฉียงใต้) · หรดี (ตะวันตกเฉียงใต้) · พายัพ (ตะวันตกเฉียงเหนือ)',
  'ดวงอาทิตย์ขึ้นทางทิศตะวันออก และตกทางทิศตะวันตก ใช้หาทิศตอนกลางวันได้','กลางคืนหาทิศเหนือได้จาก “ดาวเหนือ” ซึ่งอยู่ทางทิศเหนือเสมอ',
  'เจ็บป่วยฉุกเฉิน โทร 1669 เรียกรถพยาบาลได้ฟรีทั่วประเทศ','ไฟไหม้ โทร 199 · แจ้งเหตุด่วนเหตุร้าย (ตำรวจ) โทร 191',
  'เลือดกำเดาไหล ให้นั่งโน้มตัวไปข้างหน้า บีบปีกจมูกไว้ ไม่ควรนอนหงายหรือเงยหน้า','ถูกไฟหรือน้ำร้อนลวก ให้น้ำสะอาดไหลผ่านแผลนาน ๆ ห้ามทายาสีฟันหรือน้ำปลา',
  'เงื่อนพิรอด ใช้ต่อเชือก 2 เส้นที่มีขนาดเท่ากัน','เงื่อนขัดสมาธิ ใช้ต่อเชือก 2 เส้นที่มีขนาดต่างกัน','เงื่อนบ่วงสายธนู ทำเป็นบ่วงที่ไม่รูดรัด ใช้คล้องตัวช่วยชีวิตได้',
  'ลูกเสือที่ดีทำความดีอย่างน้อยวันละ 1 อย่าง — บันทึกไว้ที่เมนู “ความดี” ได้เลย'];
function funFacts(){const ty=funTy(),pr=typeof KN!='undefined'&&KN.find(a=>a.id==(ty=='c'?'pr-c':'pr-s'));let L=[...FACTS0];
  try{if(pr)pr.b[1].items.forEach((s,i)=>L.push(`กฎของลูกเสือ${ty=='c'?'สำรอง':''} ข้อ ${i+1}: ${s}`))}catch(e){}return L}
const funDayN=()=>Math.floor(Date.parse(bkkDay()+'T00:00:00Z')/864e5);
let FACTI=null;
const factHTML=()=>{const L=funFacts(),i=(FACTI==null?funDayN():FACTI)%L.length;return `<div class="fact"><span class="fic">💡</span><div><b>รู้ไหม? ${FACTI==null?'· ประจำวันนี้':''}</b><p>${esc(L[i])}</p></div></div>`};
function factNext(){const L=funFacts();let n;do{n=Math.floor(Math.random()*L.length)}while(L.length>1&&n==((FACTI==null?funDayN():FACTI)%L.length));FACTI=n;$('#fact').innerHTML=factHTML();snd('pop')}

// ไฟ (SVG) สีจางเมื่อยังไม่มีไฟต่อเนื่อง
const flameSVG=on=>`<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 4C44 18 52 28 50 42A18 18 0 0 1 14 42C12 32 20 26 22 16C26 24 28 26 30 26C30 18 30 12 32 4Z" fill="${on?'#FF6A3D':'#D7DAE8'}"/><path d="M32 24C40 33 43 39 41 46A9.5 9.5 0 0 1 23 46C22 40 27 36 28 30C30 34 31 35 32 35Z" fill="${on?'#FFC93C':'#EEF0F6'}"/></svg>`;
const WD=['อา','จ','อ','พ','พฤ','ศ','ส'];
function ciHTML(){const F=funF(),c=funD().ci,cur=ciCur(c),done=c.last==bkkDay(),H=new Set(c.h||[]);
  const days=[...Array(7)].map((_,i)=>bkkDay(i-6)),wk=days.map(d=>`<span class="${H.has(d)?'on':''} ${d==bkkDay()?'td':''}"><i>${H.has(d)?'🔥':''}</i>${WD[new Date(d+'T00:00:00Z').getUTCDay()]}</span>`).join('');
  return `<div class="cin"><div class="cinh"><div class="flm ${cur?'on':''}">${flameSVG(cur)}<b>${cur||''}</b></div><div><h3>${cur?`ไฟลูกเสือ ${cur} วันติด!`:'จุดไฟลูกเสือกันเถอะ'}</h3>
    <p>${done?'วันนี้เช็กอินแล้ว พรุ่งนี้มาต่อไฟนะ':cur?'เช็กอินวันนี้ ไฟจะได้ไม่ดับ':'เข้ามากดเช็กอินทุกวัน ไฟจะลุกโชนขึ้นเรื่อย ๆ'}</p></div></div>
    <div class="wk">${wk}</div>
    <button class="btn big w100 cibtn ${done?'done':''}" ${done?'disabled':''} onclick="ciGo(this)">${done?'✓ เช็กอินแล้ววันนี้':'🔥 เช็กอินวันนี้'}</button>
    <div class="cist"><span>สถิติสูงสุด <b>${c.best||0}</b> วัน</span><span>เช็กอินรวม <b>${c.n||0}</b> วัน</span>${F.ciStars?`<span>ครบทุก 7 วันติด ได้ <b>+${F.ciStars}</b> ⭐</span>`:''}</div></div>`}
async function ciGo(b){b.disabled=true;let r;try{r=await sq('POST','checkin')}catch(e){b.disabled=false;return toast(e.message)}
  funD().ci=r.ci;if(r.star){SME.stars=(+SME.stars||0)+r.star;RKME=rkOf(SME.stars,rkMul(SME.cfg))}
  $('#cin').innerHTML=ciHTML();if(!r.already){yay(r.ci.streak%7==0,'fire');toast(r.star?`ไฟติดต่อกัน ${r.ci.streak} วัน! ได้รับ ${r.star} ดาว ⭐`:r.ci.streak>1?`เยี่ยม! ไฟลูกเสือ ${r.ci.streak} วันติดแล้ว`:'เช็กอินแล้ว! พรุ่งนี้มาต่อไฟนะ')}
  funTouch();if(r.star)rkCheckUp()}

// ---------- ต้นไม้ความดี: โตตามจำนวนความดีที่ครูรับรอง ----------
const TREE=[[0,'เมล็ดพันธุ์ความดี'],[1,'ต้นอ่อนแตกใบ'],[3,'ต้นกล้าน้อย'],[6,'ต้นไม้วัยซน'],[10,'ต้นไม้แข็งแรง'],[15,'ต้นไม้ใหญ่ร่มรื่น'],[25,'ต้นไม้ออกดอก'],[40,'ต้นไม้ออกผลแห่งความดี']];
function treeSVG(st,g){const L='#2FBF6A',L2='#22A55A',L3='#7ED957',BR='#9B6A4C';let s=`<ellipse cx="85" cy="152" rx="62" ry="10" fill="#B07A4C" opacity=".35"/><path d="M30 152Q85 136 140 152Z" fill="#8FD3A0"/>`;
  if(st==0)return s+`<ellipse cx="85" cy="146" rx="9" ry="6" fill="${BR}"/><path d="M85 140q2-8 7-10" stroke="${L}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M118 112l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#FFC93C"/>`;
  if(st<=2){const h=st==1?24:42;s+=`<path d="M85 150V${150-h}" stroke="${L2}" stroke-width="5" stroke-linecap="round"/><g class="crn"><ellipse cx="${85-12}" cy="${150-h+4}" rx="12" ry="6" fill="${L}" transform="rotate(-25 ${73} ${154-h})"/><ellipse cx="${85+12}" cy="${150-h+2}" rx="12" ry="6" fill="${L3}" transform="rotate(25 ${97} ${152-h})"/>${st==2?`<ellipse cx="74" cy="${150-h+22}" rx="10" ry="5" fill="${L3}" transform="rotate(-20 74 ${172-h})"/><ellipse cx="96" cy="${150-h+18}" rx="10" ry="5" fill="${L}" transform="rotate(20 96 ${168-h})"/>`:''}</g>`;return s}
  const k=Math.min(1,.55+st*.07),th=34+st*7,cy=150-th-20*k;
  s+=`<path d="M${85-6*k} 150Q${85-4} ${150-th/2} ${85-3} ${150-th}H${85+3}Q${85+4} ${150-th/2} ${85+6*k} 150Z" fill="${BR}"/><path d="M85 ${150-th*.55}l-14 -12M85 ${150-th*.7}l12 -10" stroke="${BR}" stroke-width="4" stroke-linecap="round"/>`;
  const C=[[0,0,34],[-26,10,24],[26,10,24],[-16,-18,22],[18,-16,22],[0,-30,20]].slice(0,st>=5?6:st>=4?5:4);
  s+=`<g class="crn">${C.map(([x,y,r],i)=>`<circle cx="${85+x*k}" cy="${cy+y*k}" r="${r*k}" fill="${i%2?L:L2}"/>`).join('')}<circle cx="${85-10*k}" cy="${cy-12*k}" r="${10*k}" fill="#fff" opacity=".18"/>`;
  if(st>=6){const n=st>=7?Math.min(14,4+Math.floor((g-40)/3)):6;for(let i=0;i<n;i++){const a=i*2.4,r=(14+(i*7)%22)*k;s+=st>=7&&i%2?`<circle cx="${(85+Math.cos(a)*r).toFixed(1)}" cy="${(cy+Math.sin(a)*r*.8).toFixed(1)}" r="${4.6*k}" fill="#FF8A3D"/>`:`<circle cx="${(85+Math.cos(a)*r).toFixed(1)}" cy="${(cy+Math.sin(a)*r*.8).toFixed(1)}" r="${3.6*k}" fill="#FF9EC0"/><circle cx="${(85+Math.cos(a)*r).toFixed(1)}" cy="${(cy+Math.sin(a)*r*.8).toFixed(1)}" r="${1.4*k}" fill="#FFE08A"/>`}}
  return s+'</g>'}
function treeHTML(){const g=+(SME.cnt||{}).good||0;let st=0;TREE.forEach((t,i)=>{if(g>=t[0])st=i});const nx=TREE[st+1],lo=TREE[st][0];
  return `<div class="tree"><svg viewBox="0 0 170 170" role="img" aria-label="${TREE[st][1]}" onclick="treeTap(this)">${treeSVG(st,g)}</svg><div class="tst"><b>${TREE[st][1]}</b>
   <p>ความดีที่ครูรับรองแล้ว <b>${g}</b> ครั้ง</p>${nx?`<div class="tbar"><i style="width:${Math.round((g-lo)/(nx[0]-lo)*100)}%"></i></div><small class="mu-t">อีก ${nx[0]-g} ความดี จะโตเป็น “${nx[1]}”</small>`:'<p class="okt">ต้นไม้โตเต็มที่แล้ว ออกผลเพิ่มทุก 3 ความดี!</p>'}
   <p style="margin-top:10px"><button class="btn sm" onclick="sgo('good')">${ic('heart','sm')} บันทึกความดีวันนี้</button></p></div></div>`}
const TREEMSG=['ต้นไม้ขอบคุณที่ทำความดีนะ 🌱','ทำความดีต่อไป ต้นไม้จะโตขึ้นอีก!','ซู่ ๆ ใบไม้ไหวตามลม 🍃','ความดีเล็ก ๆ ทำให้โลกสดใส ☀️'];
function treeTap(el){el.classList.remove('wig');void el.offsetWidth;el.classList.add('wig');snd('pop');toast(TREEMSG[Math.floor(Math.random()*TREEMSG.length)])}

// ---------- มินิเกม ----------
const GMS=[['knot','🪢','จับคู่เงื่อน','พลิกการ์ดจับคู่ภาพเงื่อนกับชื่อ','g-knot'],['dir','🧭','ทิศ 8 ทิศ','ดูเข็มชี้แล้วตอบชื่อทิศให้ไว','g-dir'],['fast','⚡','ตอบไวไฟลุก','ตอบคำถามลูกเสือให้ได้มากที่สุดใน 60 วินาที','g-fast'],['catch','🌠','ล่าดาวกลางป่า','แตะดาวให้ไว ระวังผึ้ง!','g-catch']];
const gmsHTML=()=>`<div class="gms">${GMS.map(([id,em,nm,ds,cl])=>{const g=funD().games[id];return `<button class="gm ${cl}" onclick="gPlay('${id}')"><span class="gmi">${em}</span><b>${nm}</b><small>${ds}</small><span class="gmb"><span>${g?`🏅 สถิติ ${g.best} · เล่น ${g.plays} ครั้ง`:'▶ ยังไม่เคยเล่น'}</span></span></button>`}).join('')}</div>`;
function stkHTML(){const A=funAch(),n=A.filter(a=>a.done).length;return `<div class="stkh"><h3 style="margin:0">${ic('aw')} สมุดสติกเกอร์</h3><span class="bd ok">${n}/${A.length} ชิ้น</span></div><p class="sub" style="margin:4px 0 12px">ได้สติกเกอร์แล้วใช้เป็น “ฉายา” และปลดล็อกกรอบรูปได้ที่ แต่งห้อง</p>
  <div class="stk">${A.map(a=>`<button class="sk ${a.done?'':'lk'} ${FUN.fresh.includes(a.id)?'new':''}" style="--sc:${a.col}" onclick="toast('${a.em} ${esc(a.nm)}: ${esc(a.ds)}${a.done?' ✓ ได้แล้ว':` (${a.cur}/${a.goal})`}')"><span class="ske">${a.em}</span><b>${a.nm}</b>${a.done?'<small>ได้แล้ว ✓</small>':a.goal>1?`<span class="skb"><i style="width:${Math.round(a.cur/a.goal*100)}%"></i></span><small>${a.cur}/${a.goal}</small>`:`<small>${a.ds}</small>`}</button>`).join('')}</div>`}
async function sPlay(){if(!SME)return;const F=funF();FUN.fresh=FUN.fresh||[];
  M(sHead('ลานเล่นลูกเสือ','เช็กอินทุกวัน เล่นเกมฝึกความรู้ ปลูกต้นไม้ความดี สะสมสติกเกอร์','sboard','play','เล่นกัน!')+
   advStrip()+`<div class="fz">${F.ci?`<div class="card" id="cin">${ciHTML()}</div>`:''}<div class="card" id="fact" style="display:flex;flex-direction:column;justify-content:center">${factHTML()}<p style="margin:12px 0 0"><button class="btn sm ghost" onclick="factNext()">🎲 สุ่มเรื่องอื่น</button> <button class="btn sm ghost" onclick="sgo('know')">${ic('book','sm')} อ่านความรู้ลูกเสือ</button></p></div></div>
   <div class="card"><h3>${ic('tree')} ต้นไม้ความดีของ${esc(fname(SME.me.name))}</h3>${treeHTML()}</div>
   ${F.games?`<div class="card"><h3>${ic('game')} มินิเกม</h3><p class="sub">ฝึกความรู้ลูกเสือแบบสนุก ๆ · เก็บสถิติของตัวเอง</p>${gmsHTML()}</div>`:''}
   <div class="card">${stkHTML()}</div>`);setTimeout(()=>{FUN.fresh=[]},1500)}

// โครงหน้าเกม · จบเกม: ส่งคะแนน → สถิติใหม่ฉลอง
const gHead=(id,stat)=>{const g=GMS.find(x=>x[0]==id);return `<div class="gwrap" id="gm-${id}"><div class="ghd"><button class="btn sm ghost" onclick="gQuit()">${ic('back','sm')} ลานเล่น</button><h2>${g[1]} ${g[2]}</h2><div class="gst" id="gst">${stat||''}</div></div>`};
let GT=null;const gStop=()=>{clearInterval(GT);clearTimeout(GT);GT=null};
const gAlive=id=>!!document.getElementById('gm-'+id);
function gQuit(){gStop();sgo('play')}
function gPlay(id){gStop();FACTI=FACTI;scrollTo(0,0);({knot:gKnot,dir:gDir,fast:gFast,catch:gCatch})[id]()}
async function gEnd(id,score,detail){gStop();const prev=+(funD().games[id]||{}).best||0;let r=null;
  try{r=await sq('POST','game',{g:id,score})}catch(e){toast(e.message)}
  if(r){funD().games=r.games||funD().games}const rec=r&&(r.rec||(r.first&&score>0));
  const box=$('#gm-'+id);if(!box)return;box.innerHTML=gHead(id).replace(`<div class="gwrap" id="gm-${id}">`,'')+`<div class="card gend">${art('saw',PC.aw,rec?'สถิติใหม่!':'เก่งมาก!')}
   <div class="gbig">${score}</div><small class="mu-t">คะแนน</small>${rec?`<div><span class="grec">🏅 สถิติใหม่ของฉัน!</span></div>`:`<p class="mu-t">สถิติสูงสุดของฉัน ${Math.max(prev,score)}</p>`}${detail?`<p>${detail}</p>`:''}
   <div class="gbtn"><button class="btn big" onclick="gPlay('${id}')">↻ เล่นอีกครั้ง</button><button class="btn big ghost" onclick="gQuit()">กลับลานเล่น</button></div></div>`;
  if(rec)yay(1,'fire');else snd('star');funTouch()}
const gShuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

// เกม 1: จับคู่เงื่อน (ภาพเงื่อน ↔ ชื่อเงื่อน) 6 คู่ · คะแนน = 100 − ครั้งที่เกิน − เวลา
let GK=null;
function gKnot(){const K=gShuf((typeof KN!='undefined'?KN:[]).filter(a=>a.cat=='kt'&&a.pic)).slice(0,6);if(K.length<3)return toast('ยังไม่มีข้อมูลเงื่อน');
  const C=gShuf(K.flatMap((a,i)=>[{k:i,t:'p',a},{k:i,t:'n',a}]));GK={C,open:[],ok:0,mv:0,t0:Date.now(),lock:0,n:K.length};
  M(gHead('knot',`<span>🔁 <b id="gkm">0</b> ครั้ง</span><span>⏱️ <b id="gkt">0</b> วิ</span>`)+`<p class="ghelp">พลิกการ์ดทีละ 2 ใบ หา <b>ภาพเงื่อน</b> กับ <b>ชื่อเงื่อน</b> ที่คู่กัน · ยิ่งพลิกน้อยและเร็ว ยิ่งได้คะแนนมาก</p>
   <div class="mm">${C.map((c,i)=>`<button class="mmc" id="mc${i}" onclick="gkFlip(${i})" aria-label="การ์ดใบที่ ${i+1}"><span class="mf">🪢</span>${c.t=='p'?`<span class="mb">${c.a.pic()}</span>`:`<span class="mb tx">${esc(c.a.t)}<small style="font-weight:600;color:#9A6A2A">${esc(c.a.sub||'')}</small></span>`}</button>`).join('')}</div></div>`);
  GT=setInterval(()=>{if(!gAlive('knot'))return gStop();const e=$('#gkt');if(e)e.textContent=Math.floor((Date.now()-GK.t0)/1000)},500)}
function gkFlip(i){const z=GK,el=$('#mc'+i);if(z.lock||!el||el.classList.contains('up')||el.classList.contains('ok'))return;el.classList.add('up');snd('flip');z.open.push(i);
  if(z.open.length<2)return;z.mv++;$('#gkm').textContent=z.mv;const[a,b]=z.open;z.open=[];
  if(z.C[a].k==z.C[b].k&&z.C[a].t!=z.C[b].t){[a,b].forEach(j=>{const e=$('#mc'+j);e.classList.remove('up');e.classList.add('ok')});z.ok++;snd('ok');
    if(z.ok==z.n){const s=Math.round((Date.now()-z.t0)/1000),sc=Math.max(10,Math.min(100,100-(z.mv-z.n)*4-Math.floor(s/4)));setTimeout(()=>gEnd('knot',sc,`จับคู่ครบ ${z.n} คู่ ใช้ ${z.mv} ครั้ง · ${s} วินาที`),700)}}
  else{z.lock=1;setTimeout(()=>{[a,b].forEach(j=>{const e=$('#mc'+j);if(e)e.classList.remove('up')});z.lock=0},850)}}

// เกม 2: ทิศ 8 ทิศ — เข็มชี้ทิศ ตอบชื่อทิศ (สามัญ: สลับชื่อไทยโบราณ) 10 ข้อ · ข้อละ 10 + โบนัสความเร็ว
const DIR8=[['เหนือ','อุดร'],['ตะวันออกเฉียงเหนือ','อีสาน'],['ตะวันออก','บูรพา'],['ตะวันออกเฉียงใต้','อาคเนย์'],['ใต้','ทักษิณ'],['ตะวันตกเฉียงใต้','หรดี'],['ตะวันตก','ประจิม'],['ตะวันตกเฉียงเหนือ','พายัพ']];
let GD=null;
const cmpSVG=()=>`<svg viewBox="0 0 260 260" aria-hidden="true"><circle cx="130" cy="130" r="122" fill="#FFF6D8" stroke="#C9973F" stroke-width="8"/><circle cx="130" cy="130" r="104" fill="#fff" stroke="#F0DDB0" stroke-width="2"/>
  ${[...Array(32)].map((_,i)=>{const a=i*11.25*Math.PI/180,r1=i%4?98:90;return `<line x1="${(130+Math.sin(a)*r1).toFixed(1)}" y1="${(130-Math.cos(a)*r1).toFixed(1)}" x2="${(130+Math.sin(a)*104).toFixed(1)}" y2="${(130-Math.cos(a)*104).toFixed(1)}" stroke="${i%4?'#E3D3A8':'#B98A2E'}" stroke-width="${i%4?1.5:3}"/>`}).join('')}
  <text x="130" y="66" text-anchor="middle" font-size="19" font-weight="700" fill="#E5484D" font-family="Mali,Sarabun,sans-serif">เหนือ</text><path d="M130 18l7 12h-14z" fill="#E5484D"/>
  <g class="cpar" id="cpar"><path d="M130 76L141 130H119Z" fill="#E5484D"/><path d="M130 184L141 130H119Z" fill="#C9D3E6"/><circle cx="130" cy="130" r="11" fill="#2B2F4A"/><circle cx="130" cy="130" r="5" fill="#FFC93C"/></g></svg>`;
function gDir(){const old=funTy()=='s';GD={i:0,sc:0,ok:0,Q:[...Array(10)].map((_,k)=>({d:Math.floor(Math.random()*8),m:old&&k%2?1:0})),turn:0};
  M(gHead('dir',`<span>ข้อ <b id="gdi">1</b>/10</span><span>⭐ <b id="gds">0</b></span>`)+`<p class="ghelp">ลูกศร<b style="color:#E5484D">สีแดง</b>ชี้ไปทิศไหน? ด้านบนของเข็มทิศคือ <b>ทิศเหนือ</b>${old?' · บางข้อถามชื่อทิศแบบไทยโบราณ (อุดร อีสาน บูรพา …)':''}</p>
   <div class="cpw">${cmpSVG()}</div><div class="gtm"><i id="gdtm" style="width:100%"></i></div><div class="gq" id="gdq" style="text-align:center"></div><div class="gopt" id="gdo"></div></div>`);gdNext()}
function gdNext(){const z=GD;if(z.i>=10)return gEnd('dir',z.sc,`ตอบถูก ${z.ok} จาก 10 ข้อ`);const q=z.Q[z.i];$('#gdi').textContent=z.i+1;
  z.turn+=((q.d*45-z.turn%360)+360)%360+(z.i?0:360);$('#cpar').style.transform=`rotate(${z.turn}deg)`;
  $('#gdq').textContent=q.m?'ชื่อทิศแบบไทยโบราณคือ?':'ลูกศรชี้ไปทิศอะไร?';const ans=DIR8[q.d][q.m],O=gShuf([ans,...gShuf(DIR8.map(d=>d[q.m]).filter(x=>x!=ans)).slice(0,3)]);
  $('#gdo').innerHTML=O.map(o=>`<button onclick="gdAns(this,${o==ans})">${o}</button>`).join('');z.t0=Date.now();z.lock=0;
  clearInterval(GT);GT=setInterval(()=>{if(!gAlive('dir'))return gStop();const left=Math.max(0,10-(Date.now()-z.t0)/1000),e=$('#gdtm');if(e)e.style.width=left*10+'%';if(left<=0)gdAns(null,false)},100)}
function gdAns(b,ok){const z=GD;if(z.lock)return;z.lock=1;clearInterval(GT);const q=z.Q[z.i],ans=DIR8[q.d][q.m];
  $$('#gdo button').forEach(x=>{if(x.textContent==ans)x.classList.add('ok')});
  if(ok){const bonus=Math.max(0,Math.round(10-(Date.now()-z.t0)/1000));z.sc+=10+bonus;z.ok++;snd('ok')}else{if(b)b.classList.add('no');snd('bad');buzz(80)}
  $('#gds').textContent=z.sc;z.i++;setTimeout(gdNext,ok?650:1300)}

// เกม 3: ตอบไวไฟลุก — 60 วินาที ชีวิต 3 ดวง คำถามจากคลังความรู้ลูกเสือ (ตามประเภทกอง) · คะแนน = จำนวนข้อที่ถูก
let GF=null;
function gFast(){const B=typeof knBank=='function'?knBank(funTy()).filter(q=>!q.pic&&q.o&&q.o.length>=2):[];if(B.length<4)return toast('ยังไม่มีคลังคำถาม');
  GF={B:gShuf(B),i:0,ok:0,life:3,t0:Date.now(),lock:0};
  M(gHead('fast',`<span>✅ <b id="gfo">0</b></span><span class="lives" id="gfl">❤️❤️❤️</span>`)+`<p class="ghelp">ตอบให้ถูกมากที่สุดใน <b>60 วินาที</b> · ตอบผิดเสียหัวใจ 1 ดวง (มี 3 ดวง)</p>
   <div class="gtm"><i id="gftm" style="width:100%"></i></div><div class="card" style="margin:0"><div class="gq" id="gfq"></div><div class="gopt one" id="gfa"></div></div></div>`);gfNext();
  GT=setInterval(()=>{if(!gAlive('fast'))return gStop();const left=Math.max(0,60-(Date.now()-GF.t0)/1000),e=$('#gftm');if(e)e.style.width=(left/60*100)+'%';if(left<=0)gfDone('หมดเวลา!')},200)}
function gfNext(){const z=GF;if(z.i>=z.B.length){z.B=gShuf(z.B);z.i=0}const q=z.B[z.i++];z.q=q;$('#gfq').textContent=q.q;$('#gfa').innerHTML=gShuf(q.o).map(o=>`<button onclick="gfAns(this)">${esc(o)}</button>`).join('');z.lock=0}
function gfAns(b){const z=GF;if(z.lock)return;z.lock=1;const ok=b.textContent==z.q.a;
  if(ok){z.ok++;b.classList.add('ok');snd('ok');$('#gfo').textContent=z.ok;setTimeout(()=>gAlive('fast')&&gfNext(),350)}
  else{z.life--;b.classList.add('no');$$('#gfa button').forEach(x=>{if(x.textContent==z.q.a)x.classList.add('ok')});snd('bad');buzz(80);$('#gfl').textContent='❤️'.repeat(z.life)+'🤍'.repeat(3-z.life);
    if(z.life<=0)return setTimeout(()=>gfDone('หัวใจหมดแล้ว!'),900);setTimeout(()=>gAlive('fast')&&gfNext(),1100)}}
function gfDone(why){if(!GF||GF.end)return;GF.end=1;gEnd('fast',GF.ok,`${why} ตอบถูก ${GF.ok} ข้อ`)}

// เกม 4: ล่าดาวกลางป่า — 30 วินาที แตะ ⭐ +1 · 🌟 +3 · ระวัง 🐝 −2 (ยิ่งนานยิ่งเร็ว)
let GC=null;
function gCatch(){GC={sc:0,t0:Date.now(),n:0,hit:0};
  M(gHead('catch',`<span>⭐ <b id="gcs">0</b></span><span>⏱️ <b id="gct">30</b></span>`)+`<p class="ghelp">แตะ ⭐ ได้ 1 แต้ม · 🌟 ได้ 3 แต้ม · อย่าแตะ 🐝 เสีย 2 แต้ม · เวลา 30 วินาที</p>
   <div class="cfld" id="gcf">${[12,34,58,80].map((x,i)=>`<span class="tr" style="left:${x}%;transform:scale(${.8+i%2*.4})"></span>`).join('')}</div></div>`);
  const spawn=()=>{if(!gAlive('catch'))return gStop();const el=(Date.now()-GC.t0)/1000;if(el>=30)return gcDone();$('#gct').textContent=Math.ceil(30-el);
    const r=Math.random(),k=r<.16?'bee':r<.26?'gold':'star',f=$('#gcf'),b=document.createElement('button'),life=Math.max(650,1500-el*28);
    b.className='it';b.textContent=k=='bee'?'🐝':k=='gold'?'🌟':'⭐';b.setAttribute('aria-label',k=='bee'?'ผึ้ง':'ดาว');b.style.left=(8+Math.random()*84)+'%';b.style.top=(10+Math.random()*72)+'%';
    b.onpointerdown=e=>{e.preventDefault();if(b.classList.contains('gone'))return;b.classList.add('gone');const p=k=='bee'?-2:k=='gold'?3:1;GC.sc=Math.max(0,GC.sc+p);GC.hit++;$('#gcs').textContent=GC.sc;
      snd(p<0?'bad':p>1?'star':'tick');if(p<0)buzz(60);const t=document.createElement('span');t.className='pts';t.textContent=(p>0?'+':'')+p;t.style.left=b.style.left;t.style.top=b.style.top;f.appendChild(t);setTimeout(()=>{t.remove();b.remove()},700)};
    f.appendChild(b);setTimeout(()=>{if(!b.classList.contains('gone')){b.classList.add('gone');setTimeout(()=>b.remove(),300)}},life);
    GT=setTimeout(spawn,Math.max(330,720-el*13))};
  GT=setTimeout(spawn,500)}
function gcDone(){gStop();gEnd('catch',GC.sc,`เก็บได้ ${GC.hit} ชิ้น`)}
