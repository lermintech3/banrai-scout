// ตัวช่วยทั่วไป
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const today=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
const MONS=['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];
const MON=['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'];
const pd=d=>{const[y,m,x]=String(d||'').split('-').map(Number);return y?{y,m:m-1,d:x}:null};
const fmt=d=>{const x=pd(d);return x?`${x.d} ${MONS[x.m]} ${String(x.y+543).slice(2)}`:'-'};
const fmtL=d=>{const x=pd(d);return x?`${x.d} ${MON[x.m]} ${x.y+543}`:'-'};
const fmtS=d=>{const x=pd(d);return x?`${x.d}/${x.m+1}`:''};
const thn=s=>String(s).replace(/\d/g,d=>'๐๑๒๓๔๕๖๗๘๙'[d]);
const toast=t=>{const e=$('#ts');e.textContent=t;e.style.display='block';clearTimeout(toast.h);toast.h=setTimeout(()=>e.style.display='none',3500)};
const byTh=(a,b)=>String(a).localeCompare(String(b),'th',{numeric:true});
const opts=(L,v)=>L.map(x=>{const[k,t]=Array.isArray(x)?x:[x,x];return `<option value="${esc(k)}"${k==v?' selected':''}>${esc(t)}</option>`}).join('');
function dl(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:type||'text/plain'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
