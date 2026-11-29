// เช็กชื่อรายคาบ + ตารางเวลาเรียนรายภาค
let AD=today(),AK={},AS=null;
function att(){if(!D.un.length)return M(head('เช็กชื่อ','')+noUnit());const u=uOf(curU()),L=mbOf(u.id);
  AS=D.ss.find(s=>s.unit==u.id&&s.d==AD)||null;AK={};L.forEach(m=>AK[m.id]=(AS&&AS.marks[m.id])||'p');
  const S=ssOf(u.id),pp=+D.cfg.passPct||80,grp={};L.forEach(m=>(grp[m.patrol||'ไม่ระบุหมู่']=grp[m.patrol||'ไม่ระบุหมู่']||[]).push(m));
  M(head('เช็กชื่อ','แตะสถานะของลูกเสือแต่ละคน ค่าเริ่มต้นคือ “มา” · บันทึกซ้ำวันเดิมได้ (จะแก้ของเดิม)')+`<div class="card"><div class="row">${uSel('att')}<label>วันที่<input type="date" id="ad" value="${AD}" onchange="AD=this.value;att()"></label><label>เรื่องที่เรียน<input id="at" value="${esc(AS?AS.topic:'')}" placeholder="เช่น เงื่อนเชือก"></label><label style="max-width:130px">ชั่วโมง<input type="number" id="ah" min="0.5" step="0.5" value="${AS?AS.hrs:1}"></label></div>
  ${AS?`<p class="note">${ic('edit','sm')} วันที่นี้เช็กชื่อไปแล้วโดย ${esc(AS.who)||'ผู้ดูแล'} — แก้ไขแล้วกดบันทึกได้เลย</p>`:''}</div>
  ${L.length?`<div class="card"><div class="ab"><div id="asum" class="asum"></div><div><button class="btn sm ghost" onclick="aall('p')">ทุกคนมา</button></div></div>
  ${Object.entries(grp).map(([p,g])=>`<div class="pg"><h4>${esc(p)} <small>${g.length} คน</small></h4>${g.map(m=>`<div class="ar" id="r_${m.id}"><div class="an"><b>${esc(m.name)}</b><small>${m.role&&m.role!='ลูกหมู่'?`<span class="bd gd">${esc(m.role)}</span> `:''}${esc(m.code)}</small></div><div class="sg4">${Object.entries(ST).map(([k,v])=>`<button type="button" data-k="${k}" class="s-${v[1]}" onclick="aset('${m.id}','${k}')">${v[0]}</button>`).join('')}</div></div>`).join('')}</div>`).join('')}
  <div class="savebar"><button class="btn gold big" onclick="asv()">${ic('save','sm')} บันทึกการเช็กชื่อ (${L.length} คน)</button>${AS?` <button class="btn red" onclick="adel('${AS.id}')">ลบคาบนี้</button>`:''}</div></div>`:`<div class="card empty">${art('smb',PC.mb,'ยังไม่มีสมาชิก')}<h3 style="justify-content:center">กองนี้ยังไม่มีลูกเสือ</h3><button class="btn" onclick="go('mb')">ไปที่ทะเบียนลูกเสือ</button></div>`}
  <div class="card"><h3>${ic('cal')} ตารางเวลาเรียน ภาคเรียน ${esc(D.cfg.term)} · ${S.length} คาบ</h3>${S.length?`<div class="wrap"><table class="tb mx"><thead><tr><th>ชื่อ</th>${S.map(s=>`<th class="c"><a href="#" onclick="AD='${s.d}';att();return false" title="${esc(s.topic)}">${fmtS(s.d)}</a></th>`).join('')}<th class="c">มา/คาบ</th><th>ร้อยละ</th></tr></thead><tbody>${L.map(m=>{const a=att1(m);return `<tr><td class="nm">${esc(m.name)}</td>${S.map(s=>{const k=s.marks[m.id];return `<td class="c">${k?`<span class="dot d-${ST[k][1]}">${ST[k][2]}</span>`:'<span class="mu-t">·</span>'}</td>`}).join('')}<td class="c">${a.p+a.l}/${a.n}</td><td style="min-width:110px">${pctB(a.pct)}</td></tr>`}).join('')}</tbody></table></div><p class="sub">✓ มา · ส สาย (นับเป็นมาเรียน) · ล ลา · ข ขาด — กดวันที่หัวตารางเพื่อแก้ไขคาบนั้น · เกณฑ์ผ่าน ${pp}%</p>`:'<p class="sub">ยังไม่มีการเช็กชื่อในภาคเรียนนี้</p>'}</div>`);
  apaint()}
function aset(id,k){AK[id]=k;apaint()}
function aall(k){Object.keys(AK).forEach(i=>AK[i]=k);apaint()}
function apaint(){const c={p:0,l:0,e:0,a:0};Object.entries(AK).forEach(([id,k])=>{c[k]++;const r=$('#r_'+id);if(r){r.className='ar k-'+k;r.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k==k))}});
  const e=$('#asum');if(e)e.innerHTML=Object.entries(ST).map(([k,v])=>`<span class="bd ${v[1]}">${v[0]} ${c[k]}</span>`).join(' ')}
async function asv(){const u=curU();if(!AD)return toast('กรุณาเลือกวันที่');
  const s={...(AS||{}),id:AS?AS.id:uid(),unit:u,term:AS?AS.term:D.cfg.term,d:AD,topic:$('#at').value.trim(),hrs:+$('#ah').value||1,marks:{...AK},who:AS?AS.who:(WHO||(ADM()?'ผู้ดูแล':''))};
  if(await put('ss',s)){toast('บันทึกการเช็กชื่อแล้ว');att()}}
async function adel(id){if(!confirm('ลบการเช็กชื่อคาบนี้?'))return;if(await del('ss',id)){toast('ลบแล้ว');att()}}
