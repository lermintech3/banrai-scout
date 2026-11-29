// กิจกรรม / เข้าค่ายพักแรม — รายละเอียดครบสำหรับรายงาน + แนบภาพกิจกรรม (ย่อขนาดในเครื่องก่อนส่ง สูงสุด 20 ภาพ/กิจกรรม)
let AE=null,APH=[],ACOV={},AQ='';
const PHMAX=20;
const AIF=[['obj','วัตถุประสงค์','target','เช่น 1. เพื่อให้ลูกเสือมีทักษะการใช้ชีวิตกลางแจ้ง\n2. เพื่อปลูกฝังระเบียบวินัย'],['how','วิธีดำเนินการ / รายละเอียดกิจกรรม','list','ลำดับขั้นตอน ฐานกิจกรรม กำหนดการ'],
  ['res','ผลการดำเนินงาน','ok','เช่น ลูกเสือเข้าร่วม 45 คน คิดเป็นร้อยละ 95 ผ่านทุกฐาน'],['out','ผลที่ได้รับ / ประโยชน์','star','สิ่งที่ลูกเสือได้เรียนรู้'],['prob','ปัญหา อุปสรรค และข้อเสนอแนะ','bulb','']];
const ainfo=a=>{const i={...(a.info||{})};if(!i.res&&a.note)i.res=a.note;return i};
function ac(id){AE=id?D.ac.find(a=>a.id==id):null;const a=AE||{title:'',kind:ACTK[0],d1:today(),d2:'',place:'',mids:[],note:'',link:'',info:{}},I=ainfo(a),sel=new Set(a.mids),stf=new Set(I.staff||[]);
  APH=[];
  M(head('กิจกรรม / เข้าค่าย','บันทึกกิจกรรม ค่ายพักแรม วันสำคัญ พร้อมรายละเอียดสำหรับรายงาน และแนบภาพกิจกรรม')+`<div class="card" id="acf"><h3>${ic(AE?'edit':'plus')} ${AE?'แก้ไขกิจกรรม':'บันทึกกิจกรรมใหม่'}</h3>
  <div class="sec"><h4>${ic('cal','sm')} ข้อมูลกิจกรรม</h4><div class="fm"><label class="w">ชื่อกิจกรรม<input id="c1" value="${esc(a.title)}" placeholder="เช่น เข้าค่ายพักแรมลูกเสือสามัญ ป.4–6"></label><label>ประเภท<select id="c2">${opts(ACTK,a.kind)}</select></label><label>วันที่เริ่ม<input type="date" id="c3" value="${esc(a.d1)}"></label><label>ถึงวันที่ (ถ้ามี)<input type="date" id="c4" value="${esc(a.d2)}"></label><label>สถานที่<input id="c5" value="${esc(a.place)}"></label>
  <label>ผู้รับผิดชอบโครงการ<input id="cL" list="ldl2" value="${esc(I.lead||'')}" placeholder="ชื่อครู"><datalist id="ldl2">${opts(LDS().map(l=>l.name))}</datalist></label><label>งบประมาณ (บาท)<input id="cB" type="number" min="0" value="${esc(I.bud||'')}" placeholder="0"></label><label>แหล่งงบประมาณ<input id="cS" value="${esc(I.src||'')}" placeholder="เช่น เงินอุดหนุนกิจกรรมพัฒนาผู้เรียน"></label><label>ความพึงพอใจ (ร้อยละ)<input id="cP" type="number" min="0" max="100" value="${esc(I.sat||'')}"></label></div></div>
  <div class="sec"><h4>${ic('list','sm')} รายละเอียดสำหรับรายงาน</h4><div class="fm">${AIF.map(([k,t,icn,ph])=>`<label class="w"><span>${ic(icn,'sm')} ${t}</span><textarea id="ci_${k}" rows="${k=='how'||k=='res'?4:3}" placeholder="${esc(ph)}">${esc(I[k]||'')}</textarea></label>`).join('')}</div></div>
  <div class="sec"><h4>${ic('leader','sm')} ผู้กำกับ/ครูที่ร่วมกิจกรรม <span class="bd ok" id="cnS"></span></h4>${LDS().length?`<div class="chk">${LDS().map(l=>`<label class="ck"><input type="checkbox" class="stf" value="${esc(l.name)}" ${stf.has(l.name)?'checked':''} onchange="ccount()"><span>${esc(l.name)}<small>${esc(l.spos||'')}</small></span></label>`).join('')}</div>`:''}
   <label class="row1">ผู้ร่วมอื่น ๆ (คั่นด้วยจุลภาค)<input id="cO" value="${esc((I.staff||[]).filter(n=>!LDS().some(l=>l.name==n)).join(', '))}" placeholder="เช่น วิทยากรจากค่ายลูกเสือ, ผู้ปกครองอาสา"></label></div>
  <div class="sec"><h4>${ic('mb','sm')} ลูกเสือที่เข้าร่วม <span class="bd ok" id="cn"></span></h4><div class="uchips">${units().map(u=>`<button type="button" class="btn sm ghost" onclick="cu('${u.id}')">${TYI[u.ty]||''} ${esc(u.name)}</button>`).join('')} <button type="button" class="btn sm ghost" onclick="cu('')">ล้างทั้งหมด</button></div>
  ${units().map(u=>{const g=mbOf(u.id);return g.length?`<details class="ud"><summary>${esc(u.name)} <small id="cc_${u.id}"></small></summary><div class="chk">${g.map(m=>`<label class="ck"><input type="checkbox" data-u="${u.id}" value="${m.id}" ${sel.has(m.id)?'checked':''} onchange="ccount()"><span>${esc(m.name)}<small>${esc(m.patrol)}</small></span></label>`).join('')}</div></details>`:''}).join('')}</div>
  <div class="sec"><h4>${ic('photo','sm')} ภาพกิจกรรม <span class="bd mu" id="cph"></span></h4><p class="sub" style="margin:0 0 8px">เลือกได้หลายภาพพร้อมกัน ระบบย่อขนาดให้อัตโนมัติ (สูงสุด ${PHMAX} ภาพ) · ใส่คำบรรยายใต้ภาพได้ · ภาพจะแสดงในรายงานกิจกรรม</p>
   <div class="phg" id="phg"></div><label class="drop sm">${ic('cam','lg')}<b>เพิ่มภาพกิจกรรม</b><small>JPG · PNG · ถ่ายจากมือถือได้เลย</small><input type="file" accept="image/*" multiple onchange="phPick(this)" hidden></label>
   <label class="row1">ลิงก์อัลบั้มภาพทั้งหมด (Google Drive / Facebook ฯลฯ)<input id="c6" value="${esc(a.link)}" placeholder="https://"></label></div>
  <div class="savebar"><button class="btn big" id="csb" onclick="csv()">${ic('save','sm')} บันทึกกิจกรรม</button>${AE?` <button class="btn ghost" onclick="ac()">ยกเลิก</button> <button class="btn red" onclick="cdel('${AE.id}')">${ic('del','sm')} ลบ</button>`:''}</div></div>
  <div class="card"><div class="ab"><h3 style="margin:0">${ic('ac')} กิจกรรมทั้งหมด · ${D.ac.length} รายการ</h3>${D.ac.length>4?`<input class="mini" style="max-width:240px" placeholder="ค้นหากิจกรรม" value="${esc(AQ)}" oninput="AQ=this.value;alst()">`:''}</div><div id="acl"></div></div>`);
  ccount();alst();phPaint();if(AE){phList(AE.id).then(L=>{APH=L.map(p=>({...p,old:1}));phPaint()}).catch(e=>toast(e.message));scrollTo(0,0)}
  if(D.ph.length)phCovers().then(o=>{ACOV=o;alst()}).catch(()=>{})}
function alst(){const q=AQ.trim().toLowerCase(),L=[...D.ac].sort((x,y)=>String(y.d1).localeCompare(String(x.d1))).filter(x=>!q||(x.title+' '+x.kind+' '+x.place).toLowerCase().includes(q)),e=$('#acl');if(!e)return;
  e.innerHTML=L.length?`<div class="acg">${L.map(x=>{const n=D.ph.filter(p=>p.act==x.id).length,c=ACOV[x.id];return `<div class="acc"><div class="acv">${c?`<img src="${c}" alt="" loading="lazy">`:art('sac',PC.ac)}<span class="acd"><b>${(pd(x.d1)||{}).d||''}</b>${pd(x.d1)?MONS[pd(x.d1).m]:''}</span>${n?`<span class="acn">${ic('photo','sm')} ${n}</span>`:''}</div>
    <div class="acb"><b>${esc(x.title)}</b><small>${esc(x.kind)} · ${fmt(x.d1)}${x.d2&&x.d2!=x.d1?' – '+fmt(x.d2):''}</small>${x.place?`<small>${ic('pin','sm')} ${esc(x.place)}</small>`:''}<small>${ic('mb','sm')} ลูกเสือ ${x.mids.length} คน${(ainfo(x).staff||[]).length?` · ${ic('leader','sm')} ${ainfo(x).staff.length}`:''}${x.link?` · <a href="${esc(x.link)}" target="_blank" rel="noopener">${ic('link','sm')} อัลบั้ม</a>`:''}</small></div>
    <div class="acx"><button class="btn sm ghost" onclick="ac('${x.id}')">${ic('edit','sm')} แก้ไข</button><button class="btn sm ghost" onclick="go('rep',0,{t:'act',id:'${x.id}'})">${ic('print','sm')} รายงาน</button><button class="btn sm ghost" onclick="go('rep',0,{t:'cert',ck:'act',id:'${x.id}'})">${ic('cert','sm')} เกียรติบัตร</button></div></div>`}).join('')}</div>`
  :`<div class="empty">${art('sac',PC.ac,'ยังไม่มีกิจกรรม')}<p class="sub">${q?'ไม่พบกิจกรรมที่ค้นหา':'บันทึกกิจกรรมแรกได้จากฟอร์มด้านบน'}</p></div>`}
function phPaint(){const g=$('#phg');if(!g)return;const L=APH.filter(p=>!p.del);$('#cph').textContent=L.length+'/'+PHMAX+' ภาพ';
  g.innerHTML=L.map((p,i)=>`<div class="phi"><img src="${p.th||p.data}" alt=""><div class="pht">${i?`<button type="button" onclick="phMove('${p.id}',-1)" aria-label="เลื่อนซ้าย">‹</button>`:'<span class="cov">ปก</span>'}<button type="button" class="x" onclick="phX('${p.id}')" aria-label="ลบภาพ">✕</button></div><input placeholder="คำบรรยายภาพ" value="${esc(p.cap||'')}" onchange="phCap('${p.id}',this.value)"></div>`).join('')}
async function phPick(inp){const F=[...inp.files];inp.value='';const room=PHMAX-APH.filter(p=>!p.del).length;if(!room)return toast(`แนบได้สูงสุด ${PHMAX} ภาพ`);
  const T=F.slice(0,room);if(F.length>room)toast(`เพิ่มได้อีก ${room} ภาพ (ข้ามที่เกิน)`);
  for(const f of T){try{const r=await shrink(f);APH.push({id:uid(),cap:'',...r,nw:1});phPaint()}catch(e){toast(e.message)}}}
function phX(id){const p=APH.find(x=>x.id==id);if(p.old)p.del=1;else APH=APH.filter(x=>x.id!=id);phPaint()}
function phCap(id,v){const p=APH.find(x=>x.id==id);p.cap=v.trim();p.ch=1}
function phMove(id,d){const L=APH.filter(p=>!p.del),i=L.findIndex(p=>p.id==id),j=i+d;if(j<0||j>=L.length)return;[L[i],L[j]]=[L[j],L[i]];APH=[...L,...APH.filter(p=>p.del)];APH.forEach(p=>p.ch=1);phPaint()}
function cu(id){const b=$$('#acf input[data-u]');if(!id)b.forEach(i=>i.checked=false);else{const g=b.filter(i=>i.dataset.u==id),on=g.some(i=>!i.checked);g.forEach(i=>i.checked=on)}ccount()}
function ccount(){const b=$$('#acf input[data-u]');$('#cn').textContent=b.filter(i=>i.checked).length+' คน';const s=$('#cnS');if(s)s.textContent=$$('#acf input.stf:checked').length+' คน';units().forEach(u=>{const e=$('#cc_'+u.id);if(e){const g=b.filter(i=>i.dataset.u==u.id);e.textContent=`(${g.filter(i=>i.checked).length}/${g.length})`}})}
async function csv(){const t=$('#c1').value.trim();if(!t)return toast('กรุณาใส่ชื่อกิจกรรม');const lk=$('#c6').value.trim(),I={...(AE?AE.info:{})};
  AIF.forEach(([k])=>I[k]=$('#ci_'+k).value.trim());I.lead=$('#cL').value.trim();I.bud=$('#cB').value.trim();I.src=$('#cS').value.trim();I.sat=$('#cP').value.trim();
  I.staff=[...$$('#acf input.stf:checked').map(i=>i.value),...$('#cO').value.split(',').map(x=>x.trim()).filter(Boolean)];
  const a={...(AE||{}),id:AE?AE.id:uid(),title:t,kind:$('#c2').value,d1:$('#c3').value,d2:$('#c4').value,place:$('#c5').value.trim(),link:/^https?:\/\//i.test(lk)?lk:'',note:(I.res||'').slice(0,1000),info:I,mids:$$('#acf input[data-u]:checked').map(i=>i.value),who:AE?AE.who:WHO};
  const btn=$('#csb');btn.disabled=true;
  try{if(!await put('ac',a))return;
    const L=APH.filter(p=>!p.del),todo=L.filter(p=>p.nw).length;let k=0;
    for(const p of APH.filter(p=>p.del&&p.old))await phDel(p.id);
    for(let i=0;i<L.length;i++){const p=L[i];if(p.nw){toast(`กำลังอัปโหลดภาพ ${++k}/${todo}…`);await phAdd({id:p.id,act:a.id,cap:p.cap||'',ord:i,data:p.data,th:p.th})}else if(p.ch||p.ord!=i)await phUpd(p.id,p.cap||'',i)}
    delete PHF[a.id];toast('บันทึกกิจกรรมแล้ว'+(todo?` · อัปโหลดภาพ ${todo} ภาพ`:''));ac()}
  catch(e){toast(e.message+' — ข้อมูลกิจกรรมบันทึกแล้ว ลองเพิ่มภาพอีกครั้ง');AE=D.ac.find(x=>x.id==a.id);APH=APH.filter(p=>!p.nw||!D.ph.some(x=>x.id==p.id))}
  finally{if(btn)btn.disabled=false}}
async function cdel(id){if(!confirm('ลบกิจกรรมนี้? ภาพกิจกรรมที่แนบไว้จะถูกลบด้วย'))return;
  if(MODE=='local')for(const p of D.ph.filter(p=>p.act==id))await phDel(p.id);
  if(await del('ac',id)){D.ph=D.ph.filter(p=>p.act!=id);saveLocal();toast('ลบแล้ว');ac()}}
