// ปุ่ม "ติดตั้งลงหน้าจอ" (Add to Home Screen / ติดตั้งเว็บแอป)
// วางช่อง <div data-inst></div> ไว้ในหน้าไหนก็ได้ ระบบจะเติมการ์ดให้เอง และซ่อนเองถ้าเครื่องนี้ติดตั้งแล้ว
// - Android / คอมพิวเตอร์ (Chrome, Edge, Samsung): กดปุ่มเดียว ขึ้นหน้าต่างติดตั้งของเครื่อง (beforeinstallprompt)
// - iPhone / iPad: กดแล้วแสดงขั้นตอน แชร์ → เพิ่มไปยังหน้าจอโฮม
// - เปิดผ่าน LINE / Facebook: บอกให้เปิดในเบราว์เซอร์ก่อน
// ถือว่าติดตั้งแล้วเมื่อ: เปิดจากไอคอน (standalone) · เคยติดตั้งสำเร็จ (appinstalled) · เบราว์เซอร์บอกว่ามีแอปนี้แล้ว (getInstalledRelatedApps) · ผู้ใช้กด "ติดตั้งแล้ว"
let BIP=null,IREL=0;
const ANDROID=/Android/i.test(navigator.userAgent);
const SHAREI=`<svg class="shi" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 10H6.5A1.5 1.5 0 0 0 5 11.5v8A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5v-8A1.5 1.5 0 0 0 17.5 10H16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
// สถานะ: '' = ไม่ต้องแสดง · prompt = กดติดตั้งได้ทันที · ios / android = แสดงขั้นตอน · inapp = ต้องเปิดในเบราว์เซอร์ก่อน
function instState(){
  if(DEMO||STANDALONE()||IREL||LS('inst'))return '';
  if(+LS('instlater')>Date.now())return '';
  if(BIP)return 'prompt';
  if(INAPP)return 'inapp';
  if(IOS)return 'ios';
  if(ANDROID)return 'android';
  return ''}
function instHTML(st){const stu=document.body.classList.contains('stu');
  const steps=L=>`<ol class="psteps">${L.map(x=>`<li>${x}</li>`).join('')}</ol>`,done=`<p class="idone">ติดตั้งเรียบร้อยแล้ว? <a href="#" onclick="instDone();return false">ซ่อนปุ่มนี้</a></p>`;
  const S=st=='ios'?steps([`กดปุ่ม <b>แชร์</b> ${SHAREI} ของเบราว์เซอร์ (Safari อยู่แถบล่าง)`,'เลื่อนหาแล้วเลือก <b>เพิ่มไปยังหน้าจอโฮม</b>','กด <b>เพิ่ม</b> มุมขวาบน',`เปิด <b>ห้องลูกเสือ</b> จากไอคอนบนหน้าจอ${stu?' แล้วกด “เปิดแจ้งเตือน”':''}`])
   :st=='android'?steps(['กดปุ่ม <b>⋮</b> มุมขวาบนของ Chrome','เลือก <b>ติดตั้งแอป</b> หรือ <b>เพิ่มลงในหน้าจอหลัก</b>','กด <b>ติดตั้ง</b> แล้วเปิดจากไอคอน <b>ห้องลูกเสือ</b>'])
   :st=='inapp'?`<p class="sub" style="margin:8px 0 0">ตอนนี้เปิดผ่านแอป LINE/Facebook ซึ่งติดตั้งไม่ได้</p>`+steps(['กดปุ่ม <b>⋯</b> มุมขวา','เลือก <b>เปิดในเบราว์เซอร์</b> (Chrome หรือ Safari)','กดปุ่ม <b>ติดตั้ง</b> อีกครั้ง']):'';
  return `<div class="card instc"><div class="ih">${ic('phone')}<div><b>ติดตั้งลงหน้าจอ</b><small>กดไอคอนเปิดได้ทันที เหมือนแอป${stu&&st!='prompt'?' · รับแจ้งเตือนได้':''}</small></div>
   <button class="btn sm" onclick="instGo(this)">${ic('dl','sm')} ติดตั้ง</button><button class="ix" onclick="instLater()" aria-label="ไว้ทีหลัง" title="ไว้ทีหลัง">×</button></div>
   ${S?`<div class="isteps" hidden>${S}${st=='inapp'?'':done}</div>`:''}</div>`}
function instR(){const st=instState();$$('[data-inst]').forEach(w=>{w.innerHTML=st?instHTML(st):'';w.dataset.inst=st?'1':'0'});
  if(typeof pushCardR=='function'&&$('#spush'))pushCardR()}
async function instGo(b){
  if(BIP){const e=BIP;BIP=null;b.disabled=true;try{await e.prompt();const c=await e.userChoice;if(c&&c.outcome=='accepted'){LS('inst','1');toast('ติดตั้งแล้ว! เปิดได้จากไอคอน “ห้องลูกเสือ” บนหน้าจอ')}}catch(x){}return instR()}
  const s=b.closest('.instc').querySelector('.isteps');if(s){s.hidden=!s.hidden;b.innerHTML=s.hidden?`${ic('dl','sm')} ติดตั้ง`:'ปิดขั้นตอน'}}
function instLater(){LS('instlater',Date.now()+7*864e5);instR();toast('ซ่อนไว้ 7 วัน')}
function instDone(){LS('inst','1');instR()}
// เบราว์เซอร์พร้อมติดตั้ง → แสดงปุ่มกดติดตั้งทันที (แปลว่ายังไม่ได้ติดตั้ง จึงล้างค่าที่จำไว้)
addEventListener('beforeinstallprompt',e=>{e.preventDefault();BIP=e;LS('inst',null);instR()});
addEventListener('appinstalled',()=>{BIP=null;LS('inst','1');instR()});
if(STANDALONE())LS('inst','1');
// Android/Chrome: ถามได้ว่าเครื่องนี้ติดตั้งเว็บแอปนี้แล้วหรือยัง (ต้องมี related_applications ใน manifest)
(async()=>{try{if(navigator.getInstalledRelatedApps&&!STANDALONE()){const L=await navigator.getInstalledRelatedApps();if(L&&L.length){IREL=1;instR()}}}catch(e){}})();
// เติมการ์ดให้ช่อง data-inst ที่เพิ่งแสดงบนหน้าจอ
new MutationObserver(()=>{if($$('[data-inst=""]').length)instR()}).observe($('#m'),{childList:true,subtree:true});
