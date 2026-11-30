// รายงานพิมพ์ A4 (ฟอนต์ TH Sarabun New) — พิมพ์หรือบันทึกเป็น PDF
const DOT='..................................................';
// แสดงคอลัมน์เลขประจำตัวในรายงานหรือไม่ (ติ๊กออกได้ · จำค่าไว้ในเครื่อง)
const RID=()=>{const e=$('#rid');return e?e.checked:!LS('rpNoId')};
const frame=h=>`<table class="frame"><thead><tr><td><div class="sp1"></div></td></tr></thead><tbody><tr><td>${h}</td></tr></tbody><tfoot><tr><td><div class="sp2"></div></td></tr></tfoot></table>`;
const sg=l=>`<div class="sg">${l.map(x=>`<div>ลงชื่อ ${DOT.slice(0,30)}<br>( ${esc(x[1]||DOT.slice(0,30))} )<br>${x[0]}</div>`).join('')}</div>`;
const ph=(t,s)=>`<div class="ph"><img class="pl" src="assets/logo.png" alt=""><br><b>${esc(D.cfg.school)}</b><br>${esc(D.cfg.area)}<h2>${t}</h2>${s||''}</div>`;
const RT=[['roll','ทะเบียนกองลูกเสือ'],['pat','รายชื่อแยกตามหมู่ (หมู่ไหนมีใครบ้าง)'],['att','บัญชีเวลาเรียนลูกเสือ'],['blank','แบบเช็กชื่อ (ว่าง สำหรับพิมพ์ไปกรอก)'],['ev','สรุปผลการประเมินกิจกรรมลูกเสือ (รายกอง)'],['evall','สรุปผลการประเมินระดับโรงเรียน'],['aw','ทะเบียนผู้ได้รับเครื่องหมาย'],['act','รายงานผลการดำเนินกิจกรรม (พร้อมภาพ)'],['card','ระเบียนลูกเสือรายบุคคล'],['ld','ทำเนียบผู้กำกับลูกเสือ'],['cert','เกียรติบัตร (A4 แนวนอน)']];
const mOpt=v=>{const G=units().map(u=>[u.name,mbOf(u.id)]),nu=D.mb.filter(m=>!uOf(m.unit)&&!isG(m)),gr=D.mb.filter(isG);if(nu.length)G.push(['ยังไม่มีกอง',nu]);if(gr.length)G.push(['จบการศึกษาแล้ว',gr]);
  return G.filter(g=>g[1].length).map(([n,L])=>`<optgroup label="${esc(n)}">${L.map(m=>`<option value="${m.id}"${m.id==v?' selected':''}>${esc(m.name)}${m.code?' ('+esc(m.code)+')':''}</option>`).join('')}</optgroup>`).join('')};
const awItems=()=>{const c={};[...D.aw].sort((a,b)=>String(b.d).localeCompare(String(a.d))).forEach(a=>c[a.item]=1);return Object.keys(c)};
function rep(o){o=o||{};if(!D.un.length)return M(head('รายงาน','')+noUnit());const ck=o.ck||'act';
  M(head('รายงาน','เลือกรายงาน ตรวจตัวอย่าง แล้วพิมพ์หรือบันทึกเป็น PDF')+`<div class="card noprint"><div class="row"><label>รายงาน<select id="rt" onchange="ru()">${opts(RT,o.t||'roll')}</select></label>
  <label class="f-cert">แบบเกียรติบัตร<select id="rc" onchange="ru()">${opts([['act','เข้าร่วมกิจกรรม/เข้าค่าย'],['aw','ได้รับเครื่องหมาย'],['ev','ผ่านการประเมินกิจกรรมลูกเสือ']],ck)}</select></label>
  <label class="f-card">ลูกเสือ<select id="rM" onchange="gen()">${mOpt(o.t=='card'?o.id:'')}</select></label>
  <label class="f-roll f-pat f-att f-blank f-ev f-aw f-cert-aw f-cert-ev">กองลูกเสือ<select id="rU" onchange="gen()">${opts(units().map(u=>[u.id,u.name]),o.u||curU())}${`<option value="*"${o.u=="*"?" selected":""}>— ทุกกอง —</option>`}</select></label>
  <label class="f-pat f-roll f-card" style="flex:0;min-width:190px"><span><input type="checkbox" id="rid" ${LS('rpNoId')?'':'checked'} onchange="LS('rpNoId',this.checked?null:'1');gen()" style="width:auto"> แสดงเลขประจำตัว</span></label>
  <label class="f-pat" style="flex:0;min-width:190px"><span><input type="checkbox" id="rpg" onchange="gen()" style="width:auto"> ขึ้นหน้าใหม่ทุกหมู่</span></label>
  <label class="f-pat" style="flex:0;min-width:170px"><span><input type="checkbox" id="rps" checked onchange="gen()" style="width:auto"> มีช่องลายมือชื่อ</span></label>
  <label class="f-att f-ev f-evall f-cert-ev">ภาคเรียน<select id="rr" onchange="gen()">${opts(terms(),D.cfg.term)}</select></label>
  <label class="f-act f-cert-act">กิจกรรม<select id="ra" onchange="gen()">${opts([...D.ac].sort((a,b)=>String(b.d1).localeCompare(String(a.d1))).map(a=>[a.id,`${fmt(a.d1)} · ${a.title}`]),o.id)}</select></label>
  <label class="f-cert-aw">เครื่องหมาย<select id="rI" onchange="gen()">${opts(awItems())}</select></label>
  <label class="f-cert">ข้อความเหตุผล (เว้นว่าง = อัตโนมัติ)<input id="rx" placeholder="เช่น ได้เข้าร่วมกิจกรรมวันคล้ายวันสถาปนาลูกเสือแห่งชาติ" onchange="gen()"></label>
  <label class="f-cert" style="max-width:170px">สีเกียรติบัตร<select id="rth" onchange="gen()">${opts([['g','เขียว-ทอง'],['b','น้ำเงิน-ทอง'],['r','แดงเลือดหมู-ทอง']])}</select></label>
  <label class="f-cert" style="max-width:190px">เลขที่ (คำขึ้นต้น ถ้ามี)<input id="rn" placeholder="เช่น บร.ลส." onchange="gen()"></label>
  <label class="f-blank">จำนวนช่อง<select id="rb" onchange="gen()">${opts(['10','15','20'],'15')}</select></label>
  <label>ลงวันที่<input type="date" id="rd" value="${today()}" onchange="gen()"></label>
  <label class="nc" style="max-width:220px">รูปแบบเอกสาร<select id="rsty" onchange="LS('rpTheme',this.value);gen()">${opts([['g','พรีเมียม เขียว-ทอง'],['a','วิชาการ (เส้นแนวนอน)'],['o','ทางการ (ตารางเส้นครบ)']],PGT())}</select></label>
  <label style="flex:0;min-width:110px"><span><input type="checkbox" id="th" checked onchange="gen()" style="width:auto"> เลขไทย</span></label></div>
  <p style="margin-top:12px"><button class="btn gold" onclick="prt()">${ic('print','sm')} พิมพ์</button> <button class="btn" onclick="pdf()">${ic('pdf','sm')} PDF (ดูตัวอย่าง/ดาวน์โหลด)</button><br><small class="mu-t">ตัวอย่างด้านล่างแบ่งหน้าเหมือนกระดาษจริง (<b id="pgc">…</b>) · ตอนพิมพ์: เลือกกระดาษ A4 ขนาดจริง (100%) และไม่ต้องติ๊ก “ส่วนหัวและส่วนท้าย”</small></p></div><div class="sheetwrap"><div class="paper" id="pp"></div></div>`);ru()}
function ru(){const t=$('#rt').value,k=t=='cert'?'f-cert-'+$('#rc').value:'-';$$('.row label[class*="f-"]').forEach(e=>e.style.display=e.classList.contains('f-'+t)||e.classList.contains(k)?'':'none');gen()}
function prt(){const o=document.title,cert=$('#rt').value=='cert';document.title=$('#rt').selectedOptions[0].text+'_'+today();let st=null;
  if(cert){st=document.createElement('style');st.textContent='@page{size:A4 landscape;margin:0}';document.head.appendChild(st)}
  window.onafterprint=()=>{document.title=o;if(st)st.remove()};window.print()}
const sub=(u,T)=>`${esc(u.name)} (${TY[u.ty]||''})${T?` · ภาคเรียนที่ ${esc(T)}`:''}`;
const lead=u=>[['ผู้กำกับลูกเสือ',ld1(u)]];
function gen(){const t=$('#rt').value,u=uOf($("#rU").value)||units()[0],uA=$('#rU').value=='*',T=$('#rr').value,dt=$('#rd').value||today(),P=$('#pp');let h='';
  if(t=='pat')h=(uA?units():[u]).flatMap((x,i)=>{const R=rPat(x,$('#rpg').checked,$('#rps').checked);if(i)R[0].br=1;return R}).map(x=>(x.br?`<div class="pgbrk${x.one?' pg1':''}"></div>`:'')+x.h).join('');
  else if(t=='roll')h=rRoll(u);else if(t=='att')h=rAtt(u,T);else if(t=='blank')h=rBlank(u,+$('#rb').value);else if(t=='ev')h=rEv(u,T,dt);else if(t=='evall')h=rAll(T,dt);else if(t=='aw')h=rAw(u);
  else if(t=='ld')h=rLd(dt);
  else if(t=='card'){const m=D.mb.find(x=>x.id==$('#rM').value);h=m?rCard(m,dt):'<p>ยังไม่มีลูกเสือ</p>'}
  else if(t=='cert'){P.className='paper cp';h=rCert($('#rc').value,u,T,dt);if($('#th').checked)h=h.replace(/>([^<]+)</g,(m,x)=>'>'+thn(x)+'<');P.innerHTML=h;cfit();return}
  else{const a=D.ac.find(x=>x.id==$('#ra').value);h=a?rAct(a,dt):'<p>ยังไม่มีกิจกรรม — บันทึกได้ที่เมนู กิจกรรม/เข้าค่าย</p>'}
  if($('#th').checked)h=h.replace(/>([^<]+)</g,(m,x)=>'>'+thn(x)+'<');pgRender(P,h,{title:$('#rt').selectedOptions[0].text.replace(/\s*\(.*\)$/,'')})}
// รายชื่อแยกตามหมู่ · 2 แบบ
//  แยกหน้า (pg): หน้าแรกสรุปทุกหมู่ แล้ว 1 หมู่ = 1 หน้าครบในตัว (หัวกระดาษ · ข้อมูลหมู่ · ตาราง · ที่ลงชื่อ)
//  รวม: ตารางเดียว หมู่ละช่วง (ไม่ตัดหมู่ข้ามหน้าถ้าพอดี) · หัวตารางซ้ำทุกหน้า · คืนค่าเป็นรายการก้อน [{h,br}]
function rPat(u,pg,sgn){const L=mbOf(u.id),g={},ord=[...patOf(u)];L.forEach(m=>{const p=m.patrol||'';(g[p]=g[p]||[]).push(m);if(p&&!ord.includes(p))ord.push(p)});if(g[''])ord.push('');
  const P=ord.filter(p=>g[p]),nb=G=>G.filter(m=>m.sex!='ญ').length,ng=G=>G.filter(m=>m.sex=='ญ').length,plL=p=>(u.pleads||{})[p]||[],pl=p=>plL(p).join(', '),pn=p=>p||'ยังไม่ได้จัดหมู่';
  const rl=(G,r)=>{const x=G.find(m=>m.role==r);return x?esc(x.name):'-'},nc=2+(RID()?1:0)+2+(sgn?1:0);
  const head=`<thead><tr><th class="c" style="width:7%">ที่</th>${RID()?'<th class="c" style="width:17%">เลขประจำตัว</th>':''}<th>ชื่อ-สกุล</th><th class="c" style="width:9%">ชั้น</th><th style="width:15%">ตำแหน่ง</th>${sgn?'<th style="width:20%">ลายมือชื่อ</th>':''}</tr></thead>`;
  const rows=G=>G.map((m,j)=>`<tr><td class="c">${j+1}</td>${RID()?`<td class="c">${esc(m.code)}</td>`:''}<td>${esc(m.name)}</td><td class="c">${esc(m.cls)}</td><td>${esc(m.role||'ลูกหมู่')}</td>${sgn?'<td></td>':''}</tr>`).join('');
  const summary=`<table class="pt pts"><thead><tr><th>หมู่</th><th>นายหมู่</th><th>ผู้กำกับประจำหมู่</th><th class="c">คน</th><th class="c">ลส.</th><th class="c">นน.</th></tr></thead><tbody>${P.map(p=>`<tr><td>${esc(pn(p))}</td><td>${rl(g[p],'นายหมู่')}</td><td>${esc(pl(p))||'-'}</td><td class="c">${g[p].length}</td><td class="c">${nb(g[p])}</td><td class="c">${ng(g[p])}</td></tr>`).join('')}<tr><th colspan="3">รวม ${P.filter(Boolean).length} หมู่</th><th class="c">${L.length}</th><th class="c">${nb(L)}</th><th class="c">${ng(L)}</th></tr></tbody></table>`;
  const title=ph('รายชื่อลูกเสือ-เนตรนารีแยกตามหมู่',sub(u)+`<br>ผู้กำกับลูกเสือ ${esc(ldN(u))||DOT.slice(0,30)}`);
  if(!L.length)return[{h:title+'<p class="c">ยังไม่มีรายชื่อในกองนี้</p>'}];
  if(!pg)return[{h:title+summary+`<table class="pt ptall">${head}${P.map(p=>`<tbody><tr class="pgh"><td colspan="${nc}"><b>${esc(pn(p))}</b> · ${g[p].length} คน (ลูกเสือ ${nb(g[p])} · เนตรนารี ${ng(g[p])})${pl(p)?` · ผู้กำกับประจำหมู่: ${esc(pl(p))}`:''}</td></tr>${rows(g[p])}</tbody>`).join('')}</table>`+sg(lead(u)),flow:1}];
  // แยกหน้า: หน้าละ 1 หมู่
  const page=p=>{const G=g[p],sgs=[...plL(p).slice(0,2).map(n=>['ผู้กำกับประจำหมู่',n]),['ผู้กำกับลูกเสือ',ld1(u)]];
    return ph('รายชื่อสมาชิก'+(p?esc(p):'ที่ยังไม่ได้จัดหมู่'),sub(u))+`<table class="pt inf pgi"><tbody>
      <tr><th>นายหมู่</th><td>${rl(G,'นายหมู่')}</td><th>รองนายหมู่</th><td>${rl(G,'รองนายหมู่')}</td></tr>
      <tr><th>ผู้กำกับประจำหมู่</th><td colspan="3">${esc(pl(p))||'-'}</td></tr>
      <tr><th>จำนวนสมาชิก</th><td colspan="3">${G.length} คน (ลูกเสือ ${nb(G)} คน · เนตรนารี ${ng(G)} คน)</td></tr></tbody></table>
     <table class="pt">${head}<tbody>${rows(G)}</tbody></table>`+sg(sgs)};
  return[{h:title+summary+sg(lead(u))},...P.map(p=>({h:page(p),br:1,one:1}))]}
// กรอบหน้า A4 แบบหลายก้อน: ก้อนละแถว (เบราว์เซอร์ไม่ตัดแถวกลางหน้า) · br = ขึ้นหน้าใหม่ก่อนก้อนนี้
const frameR=parts=>`<table class="frame"><thead><tr><td><div class="sp1"></div></td></tr></thead><tbody>${parts.map(x=>`<tr class="frow${x.br?' pgbr':''}${x.flow?' fl':''}"><td>${x.h}</td></tr>`).join('')}</tbody><tfoot><tr><td><div class="sp2"></div></td></tr></tfoot></table>`;
function rRoll(u){const L=mbOf(u.id),g={};L.forEach(m=>(g[m.patrol||'ไม่ระบุหมู่']=g[m.patrol||'ไม่ระบุหมู่']||[]).push(m));let n=0;
  return ph('ทะเบียนกองลูกเสือ',sub(u)+`<br>ผู้กำกับลูกเสือ ${esc(ldN(u))||DOT.slice(0,30)}`)+`<table class="pt"><thead><tr><th class="c">ที่</th>${RID()?'<th class="c">เลขประจำตัว</th>':''}<th>ชื่อ-สกุล</th><th class="c">ชั้น</th><th>หมู่</th><th>ตำแหน่ง</th></tr></thead><tbody>${Object.entries(g).map(([p,G])=>G.map(m=>`<tr><td class="c">${++n}</td>${RID()?`<td class="c">${esc(m.code)}</td>`:''}<td>${esc(m.name)}</td><td class="c">${esc(m.cls)}</td><td>${esc(p)}</td><td>${esc(m.role||'ลูกหมู่')}</td></tr>`).join('')).join('')||`<tr><td colspan="${RID()?6:5}" class="c">ไม่มีรายชื่อ</td></tr>`}</tbody></table><p>รวม ${L.length} คน (ชาย ${L.filter(m=>m.sex!='ญ').length} คน หญิง ${L.filter(m=>m.sex=='ญ').length} คน) · ${Object.keys(g).length} หมู่</p>`+sg(lead(u))}
function rAtt(u,T){const L=mbOf(u.id),S=ssOf(u.id,T),pp=+D.cfg.passPct||80;
  return ph('บัญชีเวลาเรียนกิจกรรมลูกเสือ',sub(u,T))+`<table class="pt xs"><thead><tr><th class="c">ที่</th><th>ชื่อ-สกุล</th>${S.map(s=>`<th class="c vd">${fmtS(s.d)}</th>`).join('')}<th class="c">มา</th><th class="c">ขาด</th><th class="c">ลา</th><th class="c">ร้อยละ</th></tr></thead><tbody>${L.map((m,i)=>{const a=att1(m,T);return `<tr><td class="c">${i+1}</td><td class="nw">${esc(m.name)}</td>${S.map(s=>`<td class="c">${s.marks[m.id]?ST[s.marks[m.id]][2]:''}</td>`).join('')}<td class="c">${a.p+a.l}</td><td class="c">${a.a}</td><td class="c">${a.e}</td><td class="c">${a.pct==null?'-':a.pct}${a.pct!=null&&a.pct<pp?'*':''}</td></tr>`}).join('')}</tbody></table><p style="font-size:13pt">✓ มา · ส มาสาย · ล ลา · ข ขาด · * เวลาเรียนต่ำกว่าร้อยละ ${pp} · จำนวน ${S.length} คาบ</p>`+sg(lead(u))}
function rBlank(u,n){const L=mbOf(u.id);return ph('แบบบันทึกการเข้าเรียนกิจกรรมลูกเสือ',sub(u,D.cfg.term))+`<table class="pt xs"><thead><tr><th class="c">ที่</th><th>ชื่อ-สกุล</th>${Array(n).fill(0).map(()=>'<th class="c vd" style="width:7mm">&nbsp;</th>').join('')}</tr></thead><tbody>${L.map((m,i)=>`<tr><td class="c">${i+1}</td><td class="nw">${esc(m.name)}</td>${Array(n).fill('<td></td>').join('')}</tr>`).join('')}</tbody></table><p style="font-size:13pt">ช่องหัวตาราง: เขียนวันที่ · ในช่อง: ✓ มา · ส สาย · ล ลา · ข ขาด</p>`+sg(lead(u))}
function rEv(u,T,dt){const L=mbOf(u.id).map(m=>({m,...res1(m,T)})),p=L.filter(x=>x.r=='ผ่าน').length,f=L.filter(x=>x.r=='ไม่ผ่าน').length,pp=+D.cfg.passPct||80;
  return ph('แบบสรุปผลการประเมินกิจกรรมลูกเสือ',sub(u,T))+`<table class="pt"><thead><tr><th class="c">ที่</th><th>ชื่อ-สกุล</th><th class="c">ชั้น</th><th class="c">เวลาเรียน<br>(ร้อยละ)</th><th class="c">การปฏิบัติ<br>กิจกรรม</th><th class="c">ผลการ<br>ประเมิน</th><th>หมายเหตุ</th></tr></thead><tbody>${L.map((x,i)=>`<tr><td class="c">${i+1}</td><td>${esc(x.m.name)}</td><td class="c">${esc(x.m.cls)}</td><td class="c">${x.pct==null?'-':x.pct}</td><td class="c">${x.perf=='p'?'ผ่าน':x.perf=='f'?'ไม่ผ่าน':'-'}</td><td class="c"><b>${x.r=='รอประเมิน'?'-':x.r}</b></td><td>${esc(x.note)}</td></tr>`).join('')}</tbody></table>
  <p>สรุป: จำนวนลูกเสือ ${L.length} คน ผ่าน ${p} คน คิดเป็นร้อยละ ${L.length?Math.round(p/L.length*100):0} · ไม่ผ่าน ${f} คน${L.length-p-f?` · ยังไม่ประเมิน ${L.length-p-f} คน`:''}</p><p style="font-size:13pt">เกณฑ์: มีเวลาเรียนไม่น้อยกว่าร้อยละ ${pp} และผ่านการปฏิบัติกิจกรรม · ข้อมูล ณ วันที่ ${fmtL(dt)}</p>`+sg([['ผู้กำกับลูกเสือ',u.leader],['หัวหน้ากิจกรรมพัฒนาผู้เรียน',D.cfg.head]])+appr()}
const appr=()=>`<div class="sgn" style="margin-top:18px;width:100%"><p>${'&nbsp;'.repeat(4)}☐ อนุมัติ ${'&nbsp;'.repeat(6)}☐ ไม่อนุมัติ</p><div class="sp3"></div>ลงชื่อ ${DOT.slice(0,30)}<br>( ${esc(D.cfg.dir||DOT.slice(0,30))} )<br>ผู้อำนวยการ${esc(D.cfg.school)}</div>`;
function rAll(T,dt){let tt=[0,0,0];const rows=units().map(u=>{const L=mbOf(u.id).map(m=>res1(m,T)),p=L.filter(x=>x.r=='ผ่าน').length,f=L.filter(x=>x.r=='ไม่ผ่าน').length;tt[0]+=L.length;tt[1]+=p;tt[2]+=f;
    return `<tr><td>${esc(u.name)}</td><td class="c">${esc(u.cls)}</td><td class="c">${L.length}</td><td class="c">${p}</td><td class="c">${f}</td><td class="c">${L.length-p-f}</td><td class="c">${L.length?(p/L.length*100).toFixed(2):'-'}</td></tr>`}).join('');
  return ph('สรุปผลการประเมินกิจกรรมลูกเสือ',`ภาคเรียนที่ ${esc(T)}`)+`<table class="pt"><thead><tr><th>กองลูกเสือ</th><th class="c">ชั้น</th><th class="c">จำนวน</th><th class="c">ผ่าน</th><th class="c">ไม่ผ่าน</th><th class="c">รอประเมิน</th><th class="c">ร้อยละผ่าน</th></tr></thead><tbody>${rows}<tr><th colspan="2">รวม</th><th class="c">${tt[0]}</th><th class="c">${tt[1]}</th><th class="c">${tt[2]}</th><th class="c">${tt[0]-tt[1]-tt[2]}</th><th class="c">${tt[0]?(tt[1]/tt[0]*100).toFixed(2):'-'}</th></tr></tbody></table><p style="font-size:13pt">ข้อมูล ณ วันที่ ${fmtL(dt)}</p>`+sg([['ผู้กำกับกลุ่มลูกเสือ',D.cfg.group],['หัวหน้ากิจกรรมพัฒนาผู้เรียน',D.cfg.head]])+appr()}
function rAw(u){const L=mbOf(u.id);let n=0;const rows=L.flatMap(m=>D.aw.filter(a=>a.mid==m.id).sort((a,b)=>a.kind.localeCompare(b.kind)||a.d.localeCompare(b.d)).map(a=>`<tr><td class="c">${++n}</td><td>${esc(m.name)}</td><td class="c">${esc(m.cls)}</td><td>${a.kind=='r'?'เครื่องหมายชั้น':'วิชาพิเศษ'}</td><td>${esc(a.item)}</td><td class="c">${fmt(a.d)}</td><td>${esc(a.note)}</td></tr>`)).join('');
  return ph('ทะเบียนผู้ได้รับเครื่องหมายลูกเสือ',sub(u))+`<table class="pt"><thead><tr><th class="c">ที่</th><th>ชื่อ-สกุล</th><th class="c">ชั้น</th><th>ประเภท</th><th>เครื่องหมาย</th><th class="c">วันที่</th><th>หมายเหตุ</th></tr></thead><tbody>${rows||'<tr><td colspan="7" class="c">ยังไม่มีการมอบเครื่องหมาย</td></tr>'}</tbody></table>`+sg(lead(u))}
const PHF={};
function rAct(a,dt){const L=a.mids.map(mOf).sort((x,y)=>byTh(x.cls,y.cls)||byTh(x.name,y.name)),I=ainfo(a),P=PHF[a.id];
  if(P===undefined&&D.ph.some(p=>p.act==a.id)){PHF[a.id]=null;phList(a.id,1).then(x=>{PHF[a.id]=x;if($('#rt')&&$('#rt').value=='act'&&$('#ra').value==a.id)gen()}).catch(e=>{PHF[a.id]=[];toast(e.message)})}
  const nT=t=>L.filter(m=>(uOf(m.unit)||{}).ty==t).length,nb=+I.bud||0,para=x=>esc(x).replace(/\n/g,'<br>');let k=0;
  const sec=(t,x)=>x?`<p class="s6"><b>${++k}. ${t}</b></p><p class="ti">${para(x)}</p>`:'';
  const info=[['ชื่อกิจกรรม',a.title],['ประเภท',a.kind],['วันที่',fmtL(a.d1)+(a.d2&&a.d2!=a.d1?' ถึง '+fmtL(a.d2):'')],['สถานที่',a.place],['ผู้รับผิดชอบ',I.lead]].filter(x=>x[1]);
  const ppl=`ลูกเสือ-เนตรนารี ${L.length} คน${L.length?` (สำรอง ${nT('c')} คน สามัญ ${nT('s')} คน · ลูกเสือ ${L.filter(m=>m.sex!='ญ').length} คน เนตรนารี ${L.filter(m=>m.sex=='ญ').length} คน)`:''}${(I.staff||[]).length?`\nผู้กำกับและครูที่ร่วมกิจกรรม ${I.staff.length} คน ได้แก่ ${I.staff.join(', ')}`:''}`;
  const pics=P===null?'<p class="ti">กำลังโหลดภาพกิจกรรม…</p>':P&&P.length?`<div class="phr">${P.map(p=>`<div class="phc"><img src="${p.data||p.th}" alt=""><div>${esc(p.cap||'')}</div></div>`).join('')}</div>`:'';
  return ph('รายงานผลการดำเนินกิจกรรมลูกเสือ','')+`<table class="pt inf"><tbody>${info.map(x=>`<tr><th>${x[0]}</th><td>${esc(x[1])}</td></tr>`).join('')}</tbody></table>`
  +sec('วัตถุประสงค์',I.obj)+sec('วิธีดำเนินการ / รายละเอียดกิจกรรม',I.how)+sec('ผู้เข้าร่วมกิจกรรม',ppl)
  +sec('งบประมาณ',nb?`${nb.toLocaleString('th-TH')} บาท${I.src?' จาก'+I.src:''}`:I.src?'ไม่ใช้งบประมาณ':'')+sec('ผลการดำเนินงาน',I.res)+(I.sat?sec('ความพึงพอใจของผู้เข้าร่วม',`ร้อยละ ${I.sat}`):'')+sec('ผลที่ได้รับ / ประโยชน์',I.out)+sec('ปัญหา อุปสรรค และข้อเสนอแนะ',I.prob)
  +(pics?`<p class="s6"><b>${++k}. ภาพกิจกรรม</b></p>${pics}`:'')
  +sg([['ผู้รายงาน',I.lead||a.who],['หัวหน้ากิจกรรมพัฒนาผู้เรียน',D.cfg.head]])+appr()
  +(L.length?`<p class="s6 pbrk"><b>รายชื่อลูกเสือที่เข้าร่วมกิจกรรม</b> ${esc(a.title)}</p><table class="pt"><thead><tr><th class="c">ที่</th><th>ชื่อ-สกุล</th><th class="c">ชั้น</th><th>กอง</th></tr></thead><tbody>${L.map((m,i)=>`<tr><td class="c">${i+1}</td><td>${esc(m.name)}</td><td class="c">${esc(m.cls)}</td><td>${esc((uOf(m.unit)||{}).name)}</td></tr>`).join('')}</tbody></table>`:'')}

// ---------- ระเบียนลูกเสือรายบุคคล ----------
function rCard(m,dt){const u=uOf(m.unit),H=mHist(m),A=mAw(m),C=mAc(m),L=ld1(u);
  const inf=[...(RID()?[['เลขประจำตัว',m.code]]:[]),['ชื่อ-สกุล',m.name],['เพศ',m.sex=='ญ'?'หญิง':'ชาย'],['ชั้น',m.cls],['ประเภท',u?TYP(u.ty,m.sex):''],['กองลูกเสือ',u?u.name:isG(m)?'จบการศึกษาแล้ว':''],['หมู่',m.patrol],['ตำแหน่ง',m.role||'ลูกหมู่']];
  return ph('ระเบียนสะสมกิจกรรมลูกเสือ','')+`<table class="pt inf"><tbody>${inf.filter((_,i)=>i%2==0).map((x,k)=>{const y=inf[k*2+1];return `<tr><th>${x[0]}</th><td${y?'':' colspan="3"'}>${esc(x[1])||'-'}</td>${y?`<th>${y[0]}</th><td>${esc(y[1])||'-'}</td>`:''}</tr>`}).join('')}</tbody></table>
  <p class="s6"><b>1. เวลาเรียนและผลการประเมินรายภาคเรียน</b></p><table class="pt"><thead><tr><th class="c">ภาคเรียน</th><th>กองลูกเสือ</th><th class="c">คาบ</th><th class="c">มา</th><th class="c">ลา</th><th class="c">ขาด</th><th class="c">ร้อยละ</th><th class="c">การปฏิบัติ</th><th class="c">ผล</th></tr></thead><tbody>${H.map(x=>`<tr><td class="c">${esc(x.t)}</td><td>${esc(x.u?x.u.name:'-')}</td><td class="c">${x.n}</td><td class="c">${x.p+x.l}</td><td class="c">${x.e}</td><td class="c">${x.a}</td><td class="c">${x.pct==null?'-':x.pct}</td><td class="c">${x.perf=='p'?'ผ่าน':x.perf=='f'?'ไม่ผ่าน':'-'}</td><td class="c"><b>${x.r=='รอประเมิน'?'-':x.r}</b></td></tr>`).join('')||'<tr><td colspan="9" class="c">ยังไม่มีข้อมูล</td></tr>'}</tbody></table>
  <p class="s6"><b>2. เครื่องหมายลูกเสือที่ได้รับ</b></p><table class="pt"><thead><tr><th class="c">ที่</th><th>ประเภท</th><th>เครื่องหมาย</th><th class="c">วันที่</th><th>หมายเหตุ</th></tr></thead><tbody>${A.map((a,i)=>`<tr><td class="c">${i+1}</td><td>${a.kind=='r'?'เครื่องหมายชั้น':'วิชาพิเศษ'}</td><td>${esc(a.item)}</td><td class="c">${fmt(a.d)}</td><td>${esc(a.note)}</td></tr>`).join('')||'<tr><td colspan="5" class="c">-</td></tr>'}</tbody></table>
  <p class="s6"><b>3. กิจกรรม/ค่ายที่เข้าร่วม</b></p><table class="pt"><thead><tr><th class="c">ที่</th><th>กิจกรรม</th><th>ประเภท</th><th class="c">วันที่</th><th>สถานที่</th></tr></thead><tbody>${C.map((a,i)=>`<tr><td class="c">${i+1}</td><td>${esc(a.title)}</td><td>${esc(a.kind)}</td><td class="c">${fmt(a.d1)}${a.d2&&a.d2!=a.d1?'–'+fmt(a.d2):''}</td><td>${esc(a.place)}</td></tr>`).join('')||'<tr><td colspan="5" class="c">-</td></tr>'}</tbody></table>
  <p style="font-size:13pt">ข้อมูล ณ วันที่ ${fmtL(dt)}</p>`+sg([['ผู้กำกับลูกเสือ',L],['หัวหน้ากิจกรรมพัฒนาผู้เรียน',D.cfg.head]])}
// ---------- เกียรติบัตร (A4 แนวนอน 1 คน/หน้า) ----------
const tTxt=T=>{const[a,b]=String(T).split('/');return b?`ภาคเรียนที่ ${a} ปีการศึกษา ${b}`:'ภาคเรียนที่ '+T};
const dRange=(a,b)=>b&&b!=a?`ระหว่างวันที่ ${fmtL(a)} ถึงวันที่ ${fmtL(b)}`:`เมื่อวันที่ ${fmtL(a)}`;
function rCert(k,u,T,dt){let L=[],why='',sgL=['ผู้กำกับลูกเสือ',ld1(u)];
  if(k=='act'){const a=D.ac.find(x=>x.id==$('#ra').value);if(!a)return '<p class="cmsg">ยังไม่มีกิจกรรม — บันทึกได้ที่เมนู กิจกรรม/เข้าค่าย</p>';
    L=a.mids.map(id=>D.mb.find(m=>m.id==id)).filter(Boolean).sort((x,y)=>byTh(x.cls,y.cls)||byTh(x.name,y.name));why=`ได้เข้าร่วม${a.title} ${dRange(a.d1,a.d2)}${a.place?' ณ '+a.place:''}`;sgL=['ผู้กำกับกลุ่มลูกเสือ',D.cfg.group]}
  else if(k=='aw'){const it=$('#rI').value;if(!it)return '<p class="cmsg">ยังไม่มีการมอบเครื่องหมาย — มอบได้ที่เมนู เครื่องหมาย</p>';const W=D.aw.filter(a=>a.item==it);
    L=mbOf(u.id).filter(m=>W.some(a=>a.mid==m.id));const w=m=>W.find(a=>a.mid==m.id);
    why=m=>{const a=w(m);return `${a.kind=='r'?'ผ่านการทดสอบและได้รับเครื่องหมาย':'ผ่านการทดสอบและได้รับเครื่องหมายวิชาพิเศษ'}${esc(it)}${a.d?' '+dRange(a.d):''}`}}
  else{L=mbOf(u.id).filter(m=>res1(m,T).r=='ผ่าน');why=`ผ่านการประเมินกิจกรรม${u?TY[u.ty]:'ลูกเสือ'} ${tTxt(T)}`}
  const cx=$('#rx').value.trim(),nb=$('#rn').value.trim(),yr=String(D.cfg.term).split('/')[1]||'';
  if(!L.length)return '<p class="cmsg">ไม่มีรายชื่อสำหรับเกียรติบัตรนี้</p>';
  const th=($('#rth')||{}).value||'g',bg=certBg(th);
  const s2=(t,n)=>`<div><span class="cdl"></span>( ${esc(n)||'&nbsp;'.repeat(40)} )<br>${t}</div>`;
  return L.map((m,i)=>{const mu=uOf(m.unit);return `<div class="cert th-${th}">${bg}${nb?`<div class="cno">เลขที่ ${esc(nb)} ${i+1}/${esc(yr)}</div>`:''}<div class="cbody">
    <img class="clg" src="assets/logo.png" alt=""><div class="csc">${esc(D.cfg.school)}</div><div class="crib">เกียรติบัตร</div><div class="ctx">ขอมอบเกียรติบัตรฉบับนี้ไว้เพื่อแสดงว่า</div>
    <div class="cnm">${esc(m.name)}</div><div class="ctx">${mu?TYP(mu.ty,m.sex)+' ':''}${isG(m)?'':'ชั้น'+esc(clsL(m.cls))}</div><div class="ctx cwh">${cx?esc(cx):typeof why=='function'?why(m):esc(why)}</div>
    <div class="ctx">ขอให้เป็นลูกเสือที่ดี มีความเจริญก้าวหน้าตลอดไป</div><div class="cdt">ให้ไว้ ณ วันที่ ${fmtL(dt)}</div>
    <div class="csg">${s2(sgL[0],sgL[1])}${s2('ผู้อำนวยการ'+esc(D.cfg.school),D.cfg.dir)}</div></div></div>`}).join('')}
// พื้นหลังเกียรติบัตร (SVG ล้วน หน่วย mm): กรอบ 2 ชั้น มุมตราลูกเสือ ริบบิ้นหัวเรื่อง ตราประทับ และวิวค่ายลูกเสือด้านล่าง
const CTH={g:['#14532D','#2FBF6A','#DDF3E3','#C7EBD1'],b:['#1E2A78','#4D7CFE','#E1E8FF','#CCD8FF'],r:['#7A1F3D','#FF6B8B','#FFE4EA','#FFD0DA']};
function certBg(t){const[d,a,l1,l2]=CTH[t]||CTH.g,G='#E2A42B',GL='#F6CF5C',W='#FFFDF7';
  const fl=(x,y,s,c)=>`<g transform="translate(${x-24*s} ${y-24*s}) scale(${s})"><path d="M24 4C30 12 30 20 24 27C18 20 18 12 24 4Z" fill="${c}"/><path d="M21.5 25C14 27 7 22 10.5 14C13 19 17 21.5 21.5 22.5ZM26.5 25C34 27 41 22 37.5 14C35 19 31 21.5 26.5 22.5Z" fill="${c}"/><rect x="15" y="26" width="18" height="4.5" rx="2.2" fill="${c}"/><path d="M20 31L24 42L28 31Z" fill="${c}"/></g>`;
  const corner=(x,y,r)=>`<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 0h26v3.2H3.2V26H0z" fill="${G}"/><path d="M6 6h14v1.6H7.6V20H6z" fill="${G}" opacity=".7"/><circle cx="0" cy="0" r="10.5" fill="${d}"/><circle cx="0" cy="0" r="8.6" fill="${G}"/><circle cx="0" cy="0" r="7" fill="${d}"/></g>`+fl(x,y,.26,GL);
  const tent=(x,w,h,c)=>`<path d="M${x} 196L${x+w/2} ${196-h}L${x+w} 196Z" fill="${c}"/><path d="M${x+w/2} ${196-h*.55}L${x+w*.6} 196H${x+w*.4}Z" fill="${l2}" opacity=".9"/>`;
  const tree=(x,y,r)=>`<rect x="${x-.7}" y="${y}" width="1.4" height="${196-y}" fill="#D9C6A5"/><circle cx="${x}" cy="${y-r*.3}" r="${r}" fill="${l2}"/><circle cx="${x-r*.6}" cy="${y+r*.2}" r="${r*.7}" fill="${l1}"/>`;
  const scal=Array.from({length:24},(_,i)=>{const t=i/24*Math.PI*2;return `<circle cx="${(148.5+Math.cos(t)*13.2).toFixed(2)}" cy="${(166+Math.sin(t)*13.2).toFixed(2)}" r="2.6" fill="${G}"/>`}).join('');
  return `<svg viewBox="0 0 297 210" preserveAspectRatio="none" aria-hidden="true">
  <rect width="297" height="210" fill="${W}"/><circle cx="40" cy="34" r="70" fill="${l1}" opacity=".35"/><circle cx="262" cy="40" r="56" fill="${l1}" opacity=".3"/>
  <g opacity=".55">${fl(148.5,112,2.5,l1)}</g>
  <path d="M8 196Q50 168 100 184T190 180T289 172V196Z" fill="${l1}"/><path d="M8 196Q70 182 130 190T289 186V196Z" fill="${l2}"/>
  ${tree(24,170,7)}${tree(36,176,5)}${tent(44,22,16,l2)}${tent(232,24,17,l2)}${tree(262,168,8)}${tree(276,176,5)}
  <rect x="${231+12-.4}" y="166" width=".8" height="14" fill="#D9C6A5"/><path d="M${243.4} 166h7l-1.6 1.8 1.6 1.8h-7z" fill="${a}" opacity=".7"/>
  <rect x="5" y="5" width="287" height="200" rx="5" fill="none" stroke="${d}" stroke-width="3.2"/><rect x="9.5" y="9.5" width="278" height="191" rx="3" fill="none" stroke="${G}" stroke-width=".9"/><rect x="11.6" y="11.6" width="273.8" height="186.8" rx="2" fill="none" stroke="${G}" stroke-width=".35"/>
  ${corner(17,17,0)}${corner(280,17,90)}${corner(280,193,180)}${corner(17,193,270)}
  <path d="M86 52h125v17H86z" fill="${d}"/><path d="M86 55l-14 0 6 5.5-6 5.5h14z" fill="${d}" opacity=".78"/><path d="M211 55l14 0-6 5.5 6 5.5h-14z" fill="${d}" opacity=".78"/><path d="M86 69l-5 4V55l5-3z" fill="${d}" opacity=".55"/><path d="M211 69l5 4V55l-5-3z" fill="${d}" opacity=".55"/>
  <rect x="88.5" y="54" width="120" height=".7" fill="${GL}"/><rect x="88.5" y="66.3" width="120" height=".7" fill="${GL}"/>
  <path d="M141 174l-6 22 6.5-4 4 5.5 2-21z" fill="${a}"/><path d="M156 174l6 22-6.5-4-4 5.5-2-21z" fill="${a}" opacity=".85"/>
  ${scal}<circle cx="148.5" cy="166" r="13" fill="${G}"/><circle cx="148.5" cy="166" r="10.6" fill="${d}"/><circle cx="148.5" cy="166" r="9.2" fill="none" stroke="${GL}" stroke-width=".4" stroke-dasharray="1 .9"/>${fl(148.5,165.6,.33,GL)}
  </svg>`}

// ย่อตัวอย่างเกียรติบัตรให้พอดีจอ (ไม่มีผลตอนพิมพ์/PDF)
function cfit(){const P=$('#pp'),w=P&&P.parentElement;if(P&&w)P.style.setProperty('--cz',Math.min(1,(w.clientWidth-8)/1123).toFixed(3))}
addEventListener('resize',()=>{if($('#pp.cp'))cfit()});

// ---------- ทำเนียบผู้กำกับลูกเสือ ----------
function rLd(dt){const L=[...LDS()].sort((a,b)=>SPOS.indexOf(a.spos)-SPOS.indexOf(b.spos)||byTh(a.name,b.name));
  return ph('ทำเนียบผู้กำกับลูกเสือ',`ปีการศึกษา ${esc(String(D.cfg.term).split('/')[1]||'')}`)+`<table class="pt"><thead><tr><th class="c">ที่</th><th>ชื่อ-สกุล</th><th>ตำแหน่งทางลูกเสือ</th><th>ตำแหน่งงาน</th><th>วุฒิทางลูกเสือ</th><th>กองที่รับผิดชอบ</th></tr></thead><tbody>${L.map((l,i)=>`<tr><td class="c">${i+1}</td><td>${esc(l.name)}</td><td>${esc(l.spos)}</td><td>${esc(l.pos)}</td><td>${esc(l.qual)}</td><td>${(l.units||[]).map(uOf).filter(Boolean).map(u=>esc(u.name)).join('<br>')||'-'}</td></tr>`).join('')||'<tr><td colspan="6" class="c">ยังไม่มีรายชื่อ — เพิ่มได้ที่เมนู กองและผู้กำกับ</td></tr>'}</tbody></table><p style="font-size:13pt">ข้อมูล ณ วันที่ ${fmtL(dt)}</p>`+sg([['ผู้กำกับกลุ่มลูกเสือ',D.cfg.group],['หัวหน้ากิจกรรมพัฒนาผู้เรียน',D.cfg.head]])+appr()}
