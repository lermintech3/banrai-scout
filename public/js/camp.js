// เตรียมเข้าค่าย: ครู/ผู้ดูแลสร้างค่าย → เช็กลิสต์อิสระหลายชุด (เริ่มจากแม่แบบได้) · ติดตามนักเรียนรายคน (ใบขออนุญาต ค่าใช้จ่าย ฯลฯ) · พิมพ์
// เก็บในตาราง camps (data = JSON: src/out/lists/cols/tick) · รายการที่ติ๊ก “นักเรียนเห็น” จะขึ้นในห้องลูกเสือของนักเรียนที่ไปค่าย
let CPI='',CPT='ls',CPE={},CPH={},CPF=0;
const CPTPL=()=>[
  {t:'สิ่งของที่นักเรียนต้องเตรียม',stu:1,items:['เครื่องแบบลูกเสือ/เนตรนารีครบชุด (หมวก ผ้าผูกคอ ห่วงสวม เข็มขัด ถุงเท้า รองเท้า)','ชุดพละหรือชุดลำลอง 2–3 ชุด','ชุดนอน ผ้าห่ม หมอน เสื่อหรือถุงนอน','ของใช้ส่วนตัว (แปรงสีฟัน ยาสีฟัน สบู่ ผ้าเช็ดตัว)','กระติกน้ำ จาน ช้อน แก้วน้ำ','ไฟฉาย','ยาประจำตัว (ถ้ามี) และแจ้งครู','สมุด ปากกา','ไม้ง่าม/ไม้พลอง (ตามที่ครูกำหนด)','เสื้อกันฝน/เสื้อกันหนาว']},
  {t:'งานเอกสาร/ธุรการ (ครู)',stu:0,items:['เขียนโครงการและขออนุมัติผู้บริหาร','หนังสือขออนุญาตผู้ปกครอง + ใบตอบรับ','ประกันอุบัติเหตุนักเรียน','ขออนุญาตพานักเรียนไปนอกสถานศึกษา (ถ้าไปนอกโรงเรียน)','ติดต่อสถานที่ค่าย/วิทยากร','จัดรถรับ-ส่ง','คำสั่งแต่งตั้งคณะทำงาน','ตารางกิจกรรมและฐานผจญภัย','ตารางเวรยามกลางคืน']},
  {t:'อุปกรณ์กลาง',stu:0,items:['เต็นท์/ที่พัก','ธงชาติ ธงลูกเสือ เสาธง','เชือกและอุปกรณ์ประจำฐาน','ชุดปฐมพยาบาลและยาสามัญ','เครื่องเสียง ไมโครโฟน','อุปกรณ์รอบกองไฟ','อาหารและน้ำดื่ม','เกียรติบัตร/ของรางวัล']}];
const CPCOLS=['ใบขออนุญาตผู้ปกครอง','ชำระค่าใช้จ่าย','แจ้งโรคประจำตัว/ยา'];
const cpOf=id=>(D.cp||[]).find(c=>c.id==id);
function cpD(c){const d=c.data=c.data&&typeof c.data=='object'?c.data:{};d.src=d.src||'u';d.out=d.out||[];d.lists=d.lists||[];d.cols=d.cols||[];d.tick=d.tick||{};c.units=c.units||[];return d}
// นักเรียนที่ไปค่าย: ตามกองที่เลือก (ไม่เลือก = ทุกกอง) หรือตามรายชื่อที่ยืนยันในกิจกรรม · ตัดคนที่เอาออก
function cpPpl(c){const d=cpD(c),a=c.act&&D.ac.find(x=>x.id==c.act);
  const L=d.src=='a'&&a?D.mb.filter(m=>(a.mids||[]).includes(m.id)):D.mb.filter(m=>!isG(m)&&uOf(m.unit)&&(!c.units.length||c.units.includes(m.unit)));
  return L.filter(m=>!d.out.includes(m.id)).sort((x,y)=>((uOf(x.unit)||{}).ord||0)-((uOf(y.unit)||{}).ord||0)||pOrd(uOf(x.unit),x.patrol)-pOrd(uOf(y.unit),y.patrol)||byTh(x.patrol,y.patrol)||inP(x,y))}
const cpLeft=c=>{const n=Math.round((new Date(c.d1)-new Date(today()))/864e5);return !c.d1?'':n>1?`อีก ${n} วัน`:n==1?'พรุ่งนี้':n==0?'วันนี้':c.d2&&today()<=c.d2?'กำลังเข้าค่าย':'ผ่านไปแล้ว'};
const cpProg=c=>{const I=cpD(c).lists.flatMap(l=>l.items);return{n:I.length,ok:I.filter(i=>i.done).length}};
const cpReady=c=>{const d=cpD(c),P=cpPpl(c);return{n:P.length,ok:d.cols.length?P.filter(m=>d.cols.every((_,k)=>(d.tick[m.id]||{})[k])).length:0}};
const pbar=(a,b)=>`<div class="cpbar"><span style="width:${b?Math.round(a/b*100):0}%"></span></div>`;
// บันทึกอัตโนมัติ (รวบหลายการแก้ไขเป็นครั้งเดียว)
function cpSave(c,now){cpD(c);clearTimeout(CPH[c.id]);const st=$('#cps');if(st)st.textContent='กำลังบันทึก…';
  CPH[c.id]=setTimeout(async()=>{c.upd=new Date(Date.now()+7*36e5).toISOString().slice(0,16).replace('T',' ');if(await put('cp',c)){const s=$('#cps');if(s)s.textContent='บันทึกแล้ว ✓'}},now?0:600)}

function cp(){if(!D.cp)D.cp=[];if(CPI&&cpOf(CPI))return cpView();CPI='';
  const L=[...(D.cp||[])].sort((a,b)=>String(b.d1).localeCompare(String(a.d1)));
  M(head('เตรียมเข้าค่าย','รายการเตรียมการ · ติดตามนักเรียนรายคน · พิมพ์แจกผู้ปกครอง')+`<div class="card" id="cpnew">${cpForm()}</div>
   ${L.length?`<div class="cpg">${L.map(c=>{const p=cpProg(c),r=cpReady(c);return `<button class="card cpc" onclick="CPI='${c.id}';CPT='ls';cp()"><div class="ab"><b>${ic('fire')} ${esc(c.title)}</b><span class="bd ${cpLeft(c)=='ผ่านไปแล้ว'?'mu':'gd'}">${cpLeft(c)}</span></div>
     <small class="mu-t">${c.d1?fmt(c.d1)+(c.d2&&c.d2!=c.d1?' – '+fmt(c.d2):''):'ยังไม่กำหนดวัน'}${c.place?' · '+esc(c.place):''}</small>
     <div class="cpst"><span>เตรียมการ ${p.ok}/${p.n}</span>${pbar(p.ok,p.n)}<span>นักเรียนพร้อม ${r.ok}/${r.n}</span>${pbar(r.ok,r.n)}</div></button>`}).join('')}</div>`
   :`<div class="card empty">${art('sac',PC.ac,'ไปค่ายกัน!')}<p class="sub">ยังไม่มีค่าย — กรอกฟอร์มด้านบนเพื่อเริ่มเตรียมการ ระบบใส่รายการเตรียมค่ายลูกเสือให้เป็นตัวอย่าง แก้ไขได้ทั้งหมด</p></div>`}`)}
function cpForm(c){const e=c||{title:'',d1:'',d2:'',place:'',act:'',units:[],note:''},U=new Set(e.units||[]),A=D.ac.filter(a=>/ค่าย/.test(a.kind+a.title)).sort((a,b)=>String(b.d1).localeCompare(String(a.d1)));
  return `<h3>${ic(c?'edit':'plus')} ${c?'แก้ไขข้อมูลค่าย':'สร้างค่ายใหม่'}</h3><div class="fm">
   <label class="w">ชื่อค่าย<input id="c1" value="${esc(e.title)}" placeholder="เช่น ค่ายพักแรมลูกเสือสามัญ ปีการศึกษา 2569"></label>
   <label>วันเริ่ม<input id="c2" type="date" value="${esc(e.d1)}"></label><label>ถึงวันที่<input id="c3" type="date" value="${esc(e.d2)}"></label>
   <label>สถานที่<input id="c4" value="${esc(e.place)}" placeholder="เช่น ค่ายลูกเสือ…"></label>
   <label>กิจกรรมที่เกี่ยวข้อง (ไม่บังคับ)<select id="c5"><option value="">— ไม่ผูก —</option>${opts(A.map(a=>[a.id,`${fmt(a.d1)} · ${a.title}`]),e.act)}</select></label>
   <label class="w">หมายเหตุ<input id="c6" value="${esc(e.note||'')}" placeholder="เช่น ค่าใช้จ่ายคนละ 150 บาท · นัดรวมพล 07:30 น."></label></div>
   <div class="row1">กองที่ไปค่าย <small>(ไม่เลือก = ทุกกอง)</small></div><div class="uchips">${units().map(u=>`<label class="chip"><input type="checkbox" class="cU" value="${u.id}" ${U.has(u.id)?'checked':''}><span>${TYI[u.ty]||''} ${esc(u.name)}</span></label>`).join('')}</div>
   ${c?'':`<label class="ck3"><input type="checkbox" id="c7" checked> เริ่มจากแม่แบบเตรียมค่ายลูกเสือ (สิ่งของนักเรียน · งานเอกสาร · อุปกรณ์กลาง · ติดตามใบขออนุญาต/ค่าใช้จ่าย)</label>`}
   <p><button class="btn" onclick="cpSv(${c?`'${c.id}'`:''})">${ic('save','sm')} ${c?'บันทึก':'สร้างค่าย'}</button>${c?` <button class="btn ghost" onclick="CPF=0;cp()">ยกเลิก</button>`:''}</p>`}
async function cpSv(id){const t=$('#c1').value.trim();if(!t)return toast('กรุณาใส่ชื่อค่าย');const o=id?cpOf(id):null;
  const c={...(o||{id:uid(),data:{src:'u',out:[],lists:[],cols:[],tick:{}}}),title:t,d1:$('#c2').value,d2:$('#c3').value||$('#c2').value,place:$('#c4').value.trim(),act:$('#c5').value,note:$('#c6').value.trim(),units:$$('.cU:checked').map(i=>i.value)};
  const d=cpD(c);if(!o&&$('#c7')&&$('#c7').checked){d.lists=CPTPL().map(l=>({id:uid(),t:l.t,stu:l.stu,items:l.items.map(x=>({id:uid(),t:x,done:0}))}));d.cols=[...CPCOLS]}
  if(!o&&c.act){const a=D.ac.find(x=>x.id==c.act);if(a&&(a.mids||[]).length)d.src='a'}
  c.upd=new Date(Date.now()+7*36e5).toISOString().slice(0,16).replace('T',' ');if(await put('cp',c)){toast(o?'บันทึกแล้ว':'สร้างค่ายแล้ว');CPI=c.id;CPF=0;cp()}}

function cpView(){const c=cpOf(CPI),d=cpD(c),p=cpProg(c),r=cpReady(c);
  M(`<div class="noprint">${head(esc(c.title),`${c.d1?fmtL(c.d1)+(c.d2&&c.d2!=c.d1?' – '+fmtL(c.d2):''):'ยังไม่กำหนดวัน'}${c.place?' · '+esc(c.place):''}`)}
   <div class="card cphd"><div class="ab"><div><span class="bd gd">${cpLeft(c)||'-'}</span> <small class="mu-t">${esc(c.note||'')}</small></div><span><button class="btn sm ghost" onclick="CPI='';cp()">${ic('back','sm')} ค่ายทั้งหมด</button> <button class="btn sm ghost" onclick="CPF=1;cpView()">${ic('edit','sm')} แก้ไขข้อมูลค่าย</button> <button class="btn sm ghost red" onclick="cpDel()">${ic('del','sm')} ลบค่าย</button></span></div>
    <div class="cpst"><span>เตรียมการ ${p.ok}/${p.n}</span>${pbar(p.ok,p.n)}<span>นักเรียนพร้อม ${r.ok}/${r.n}</span>${pbar(r.ok,r.n)}</div><small class="mu-t" id="cps"></small></div>
   ${CPF?`<div class="card">${cpForm(c)}</div>`:''}
   <div class="tabs">${[['ls','list','รายการเตรียมการ'],['pp','users','นักเรียนที่ไปค่าย'],['pr','print','พิมพ์']].map(([k,i,t])=>`<button class="${CPT==k?'on':''}" onclick="CPT='${k}';cpView()">${ic(i,'sm')}<span>${t}</span></button>`).join('')}</div>
   <div id="cpb"></div></div><div class="sheetwrap cpsheet"><div class="paper" id="cpp"></div></div>`);
  ({ls:cpLs,pp:cpPp,pr:cpPr})[CPT](c)}
async function cpDel(){const c=cpOf(CPI);if(!confirm(`ลบค่าย “${c.title}” และรายการเตรียมการทั้งหมด?`))return;if(await del('cp',c.id)){toast('ลบค่ายแล้ว');CPI='';cp()}}

// ---------- รายการเตรียมการ (เช็กลิสต์หลายชุด) ----------
const cpL=(c,lid)=>cpD(c).lists.find(l=>l.id==lid);
const cpI=(c,lid,iid)=>(cpL(c,lid)||{items:[]}).items.find(i=>i.id==iid);
function cpLs(c){const d=cpD(c),LD=LDS().map(l=>l.name);
  $('#cpb').innerHTML=`<datalist id="cpwho">${opts(LD)}</datalist>${d.lists.map((l,li)=>{const ok=l.items.filter(i=>i.done).length;return `<div class="card cpl" data-l="${l.id}">
    <div class="cplh"><input class="cplt" value="${esc(l.t)}" onchange="cpLt('${l.id}',this.value)" aria-label="ชื่อรายการ"><span class="mu-t">${ok}/${l.items.length}</span>
     <label class="cpeye" title="แสดงในห้องลูกเสือของนักเรียนที่ไปค่าย"><input type="checkbox" ${l.stu?'checked':''} onchange="cpLs1('${l.id}','stu',this.checked?1:0)"> ${ic('kid','sm')} นักเรียนเห็น</label>
     <span class="cpmv"><button ${li?'':'disabled'} onclick="cpLm('${l.id}',-1)" aria-label="เลื่อนขึ้น">▲</button><button ${li<d.lists.length-1?'':'disabled'} onclick="cpLm('${l.id}',1)" aria-label="เลื่อนลง">▼</button><button onclick="cpLd('${l.id}')" aria-label="ลบรายการนี้">${ic('del','sm')}</button></span></div>${pbar(ok,l.items.length)}
    <div class="cpis">${l.items.map((it,ii)=>`<div class="cpi${it.done?' done':''}"><label class="cpck"><input type="checkbox" ${it.done?'checked':''} onchange="cpIt('${l.id}','${it.id}','done',this.checked?1:0)"></label>
      <div class="cpit"><input value="${esc(it.t)}" onchange="cpIt('${l.id}','${it.id}','t',this.value)" aria-label="รายการ">${it.who||it.due||it.n?`<small>${it.who?`${ic('leader','sm')} ${esc(it.who)}`:''}${it.due?` ${ic('cal','sm')} ${fmt(it.due)}`:''}${it.n?` · ${esc(it.n)}`:''}</small>`:''}
       ${CPE[it.id]?`<div class="cpie"><label>ผู้รับผิดชอบ<input list="cpwho" value="${esc(it.who||'')}" onchange="cpIt('${l.id}','${it.id}','who',this.value)"></label><label>กำหนดเสร็จ<input type="date" value="${esc(it.due||'')}" onchange="cpIt('${l.id}','${it.id}','due',this.value)"></label><label>หมายเหตุ/จำนวน<input value="${esc(it.n||'')}" onchange="cpIt('${l.id}','${it.id}','n',this.value)"></label></div>`:''}</div>
      <span class="cpmv"><button onclick="CPE['${it.id}']=!CPE['${it.id}'];cpLs(cpOf(CPI))" aria-label="รายละเอียด">${ic('edit','sm')}</button><button ${ii?'':'disabled'} onclick="cpIm('${l.id}','${it.id}',-1)" aria-label="เลื่อนขึ้น">▲</button><button ${ii<l.items.length-1?'':'disabled'} onclick="cpIm('${l.id}','${it.id}',1)" aria-label="เลื่อนลง">▼</button><button onclick="cpId('${l.id}','${it.id}')" aria-label="ลบ">✕</button></span></div>`).join('')}</div>
    <div class="cpadd"><textarea rows="1" placeholder="+ เพิ่มรายการ (กด Enter · วางหลายบรรทัดได้)" onkeydown="if(event.key=='Enter'&&!event.shiftKey){event.preventDefault();cpIa('${l.id}',this)}" onpaste="setTimeout(()=>{if(this.value.includes('\\n'))cpIa('${l.id}',this)},0)"></textarea><button class="btn sm" onclick="cpIa('${l.id}',this.previousElementSibling)">เพิ่ม</button></div></div>`}).join('')}
   <div class="card cpnl"><div class="row"><label>เพิ่มรายการชุดใหม่<input id="cpnl" placeholder="เช่น อาหารและเมนู · ฐานกิจกรรม · งบประมาณ" onkeydown="if(event.key=='Enter')cpLa()"></label><button class="btn" style="align-self:flex-end" onclick="cpLa()">${ic('plus','sm')} เพิ่มชุดรายการ</button></div>
    ${d.lists.length?'':`<p style="margin:10px 0 0"><button class="btn ghost" onclick="cpTpl()">${ic('list','sm')} ใส่รายการจากแม่แบบเตรียมค่าย</button></p>`}</div>`}
function cpRe(c){cpSave(c);const y=scrollY;cpView();scrollTo(0,y)}
function cpIt(lid,iid,k,v){const c=cpOf(CPI),it=cpI(c,lid,iid);if(!it)return;it[k]=typeof v=='string'?v.trim():v;if(k=='t'&&!it.t)return cpId(lid,iid);cpRe(c)}
function cpIa(lid,ta){const c=cpOf(CPI),l=cpL(c,lid),L=ta.value.split(/\n+/).map(x=>x.replace(/^[\s•\-*\d.)]+/,'').trim()).filter(Boolean);if(!L.length)return;
  L.forEach(t=>l.items.push({id:uid(),t,done:0}));cpRe(c);setTimeout(()=>{const t=$(`.cpl[data-l="${lid}"] .cpadd textarea`);if(t)t.focus()},30)}
function cpId(lid,iid){const c=cpOf(CPI),l=cpL(c,lid);l.items=l.items.filter(i=>i.id!=iid);cpRe(c)}
function cpIm(lid,iid,k){const c=cpOf(CPI),l=cpL(c,lid),i=l.items.findIndex(x=>x.id==iid),j=i+k;if(j<0||j>=l.items.length)return;[l.items[i],l.items[j]]=[l.items[j],l.items[i]];cpRe(c)}
function cpLt(lid,v){const c=cpOf(CPI);cpL(c,lid).t=v.trim()||'รายการ';cpRe(c)}
function cpLs1(lid,k,v){const c=cpOf(CPI);cpL(c,lid)[k]=v;cpRe(c)}
function cpLm(lid,k){const c=cpOf(CPI),L=cpD(c).lists,i=L.findIndex(x=>x.id==lid),j=i+k;if(j<0||j>=L.length)return;[L[i],L[j]]=[L[j],L[i]];cpRe(c)}
function cpLd(lid){const c=cpOf(CPI),l=cpL(c,lid);if(!confirm(`ลบ “${l.t}” (${l.items.length} รายการ)?`))return;cpD(c).lists=cpD(c).lists.filter(x=>x.id!=lid);cpRe(c)}
function cpLa(){const i=$('#cpnl'),t=i.value.trim();if(!t)return toast('ใส่ชื่อชุดรายการก่อน');const c=cpOf(CPI);cpD(c).lists.push({id:uid(),t,stu:0,items:[]});cpRe(c)}
function cpTpl(){const c=cpOf(CPI),d=cpD(c);d.lists.push(...CPTPL().map(l=>({id:uid(),t:l.t,stu:l.stu,items:l.items.map(x=>({id:uid(),t:x,done:0}))})));if(!d.cols.length)d.cols=[...CPCOLS];cpRe(c)}

// ---------- นักเรียนที่ไปค่าย: ตารางติดตามรายคน (คอลัมน์ตั้งเองได้) ----------
let CPQ='';
function cpPp(c){const d=cpD(c),P=cpPpl(c),a=c.act&&D.ac.find(x=>x.id==c.act),out=D.mb.filter(m=>d.out.includes(m.id)),full=m=>d.cols.length&&d.cols.every((_,k)=>(d.tick[m.id]||{})[k]);
  const Q=P.filter(m=>CPQ!='n'||!full(m)),cnt=k=>P.filter(m=>(d.tick[m.id]||{})[k]).length;
  $('#cpb').innerHTML=`<div class="card"><div class="row"><label>รายชื่อนักเรียนที่ไป<select onchange="cpSrc(this.value)"><option value="u" ${d.src!='a'?'selected':''}>ตามกองที่ไปค่าย (${c.units.length?c.units.map(id=>(uOf(id)||{}).name).join(', '):'ทุกกอง'})</option>${a?`<option value="a" ${d.src=='a'?'selected':''}>ตามรายชื่อที่ยืนยันในกิจกรรม “${esc(a.title)}” (${(a.mids||[]).length} คน)</option>`:''}</select></label>
    <div class="pbf" style="align-self:flex-end">${[['','ทั้งหมด '+P.length],['n','ยังไม่ครบ '+P.filter(m=>!full(m)).length]].map(([k,t])=>`<button class="chip2 ${CPQ==k?'on':''}" onclick="CPQ='${k}';cpPp(cpOf(CPI))">${t}</button>`).join('')}</div></div>
    <p class="sub" style="margin:10px 0 0">ติ๊กเมื่อนักเรียนส่ง/ทำแล้ว · กดหัวคอลัมน์เพื่อเปลี่ยนชื่อ · บันทึกอัตโนมัติ</p></div>
   <div class="card"><div class="wrap"><table class="tb cpt"><thead><tr><th class="c">ที่</th><th>ชื่อ-สกุล</th><th>หมู่</th>${d.cols.map((t,k)=>`<th class="c"><button class="cpch" onclick="cpCr(${k})">${esc(t)}</button><br><small class="mu-t">${cnt(k)}/${P.length}</small><br><button class="cpall" onclick="cpCa(${k})">ติ๊กทุกคน</button></th>`).join('')}<th class="c"><button class="btn sm ghost" onclick="cpCn()">${ic('plus','sm')} คอลัมน์</button></th></tr></thead>
    <tbody>${Q.map((m,i)=>`<tr class="${full(m)?'cpok':''}"><td class="c">${i+1}</td><td><b>${esc(m.name)}</b> <span class="pcl">(${esc(m.cls)})</span></td><td><small>${esc(m.patrol||'-')}</small></td>${d.cols.map((_,k)=>`<td class="c"><input type="checkbox" class="cptk" ${(d.tick[m.id]||{})[k]?'checked':''} onchange="cpTk('${m.id}',${k},this)"></td>`).join('')}<td class="c"><button class="btn sm ghost" onclick="cpOut('${m.id}',1)" title="ไม่ไปค่าย">ไม่ไป</button></td></tr>`).join('')||`<tr><td colspan="${d.cols.length+4}" class="c mu-t">ไม่มีรายชื่อ</td></tr>`}</tbody></table></div>
    ${out.length?`<p class="sub" style="margin:12px 0 0">ไม่ไปค่าย: ${out.map(m=>`<button class="chip2" onclick="cpOut('${m.id}',0)">${esc(m.name)} ↩</button>`).join(' ')}</p>`:''}</div>`}
function cpTk(mid,k,el){const c=cpOf(CPI),d=cpD(c),t=d.tick[mid]=d.tick[mid]||{};if(el.checked)t[k]=1;else delete t[k];cpSave(c);const tr=el.closest('tr');if(tr)tr.classList.toggle('cpok',d.cols.every((_,j)=>t[j]))}
function cpCa(k){const c=cpOf(CPI),d=cpD(c),P=cpPpl(c),all=P.every(m=>(d.tick[m.id]||{})[k]);P.forEach(m=>{const t=d.tick[m.id]=d.tick[m.id]||{};if(all)delete t[k];else t[k]=1});cpRe(c)}
function cpCn(){const n=(prompt('ชื่อคอลัมน์ใหม่ เช่น ส่งใบรับรองแพทย์ · รับเสื้อค่าย')||'').trim();if(!n)return;const c=cpOf(CPI);cpD(c).cols.push(n);cpRe(c)}
function cpCr(k){const c=cpOf(CPI),d=cpD(c),n=prompt('เปลี่ยนชื่อคอลัมน์ (เว้นว่าง = ลบคอลัมน์)',d.cols[k]);if(n==null)return;
  if(n.trim())d.cols[k]=n.trim();else{if(!confirm(`ลบคอลัมน์ “${d.cols[k]}”?`))return;d.cols.splice(k,1);Object.values(d.tick).forEach(t=>{const o={...t};Object.keys(t).forEach(x=>delete t[x]);Object.keys(o).forEach(x=>{const i=+x;if(i<k)t[i]=1;else if(i>k)t[i-1]=1})})}cpRe(c)}
function cpOut(mid,on){const c=cpOf(CPI),d=cpD(c);d.out=on?[...d.out,mid]:d.out.filter(x=>x!=mid);cpRe(c)}
function cpSrc(v){const c=cpOf(CPI);cpD(c).src=v;cpRe(c)}

// ---------- พิมพ์ ----------
function cpPr(c){$('#cpb').innerHTML=`<div class="card"><div class="cpprk">${[['stu','รายการสิ่งของสำหรับนักเรียน/ผู้ปกครอง','เฉพาะชุดที่ติ๊ก “นักเรียนเห็น” มีช่องให้ติ๊ก'],['all','เช็กลิสต์เตรียมการทั้งหมด','ทุกชุดรายการ พร้อมผู้รับผิดชอบ'],['ppl','ตารางติดตามนักเรียนรายคน','รายชื่อ + คอลัมน์ที่ตั้งไว้']].map(([k,t,s])=>`<button onclick="cpPrint('${k}')">${ic('print')}<b>${t}</b><small>${s}</small></button>`).join('')}</div>
   <p class="sub" style="margin:10px 0 0">ตอนพิมพ์: เลือกกระดาษ A4 และไม่ต้องติ๊ก “ส่วนหัวและส่วนท้าย”</p></div>`}
async function cpPrint(k){const c=cpOf(CPI),d=cpD(c),when=c.d1?fmtL(c.d1)+(c.d2&&c.d2!=c.d1?' – '+fmtL(c.d2):''):'',hd=t=>ph(t,`${esc(c.title)}<br>${when}${c.place?' · '+esc(c.place):''}`);let h='';
  const box='<span class="cpbx"></span>';
  if(k=='ppl'){const P=cpPpl(c);h=hd('รายชื่อนักเรียนไปค่าย')+`<table class="pt"><thead><tr><th class="c">ที่</th><th>ชื่อ-สกุล</th><th class="c">ชั้น</th><th>หมู่</th>${d.cols.map(t=>`<th class="c">${esc(t)}</th>`).join('')}</tr></thead><tbody>${P.map((m,i)=>`<tr><td class="c">${i+1}</td><td>${esc(m.name)}</td><td class="c">${esc(m.cls)}</td><td>${esc(m.patrol||'')}</td>${d.cols.map((_,j)=>`<td class="c">${(d.tick[m.id]||{})[j]?'✓':''}</td>`).join('')}</tr>`).join('')}</tbody></table>`+sg(lead(uOf(c.units[0])||units()[0]))}
  else{const L=d.lists.filter(l=>k=='all'||l.stu);if(!L.length)return toast('ยังไม่มีชุดรายการที่ติ๊ก “นักเรียนเห็น”');
    h=hd(k=='stu'?'สิ่งของที่ต้องเตรียมไปค่าย':'รายการเตรียมการเข้าค่าย')+(k=='stu'&&c.note?`<p>${esc(c.note)}</p>`:'')+L.map(l=>`<div class="pgrp"><h3 class="pth">${esc(l.t)}</h3><table class="pt cplp"><tbody>${l.items.map((it,i)=>`<tr><td class="c" style="width:8%">${k=='stu'?box:it.done?'✓':box}</td><td>${esc(it.t)}${k=='all'&&(it.who||it.due||it.n)?`<br><small>${[it.who,it.due?'กำหนด '+fmt(it.due):'',it.n].filter(Boolean).map(esc).join(' · ')}</small>`:''}</td></tr>`).join('')}</tbody></table></div>`).join('')+
      (k=='stu'?`<p style="margin-top:18px">ลงชื่อผู้ปกครอง ${DOT.slice(0,30)} &nbsp; นักเรียน ${DOT.slice(0,30)}</p>`:'')}
  const P=$('#cpp');await pgRender(P,h.replace(/>([^<]+)</g,(m,x)=>'>'+thn(x)+'<'),{title:{stu:'สิ่งของที่ต้องเตรียมไปค่าย',all:'รายการเตรียมการเข้าค่าย',ppl:'รายชื่อนักเรียนไปค่าย'}[k]+' · '+c.title});P.style.transform='';P.style.width='';document.body.classList.add('cpprinting');const o=document.title;document.title=c.title;
  window.onafterprint=()=>{document.body.classList.remove('cpprinting');document.title=o};setTimeout(()=>window.print(),50)}
