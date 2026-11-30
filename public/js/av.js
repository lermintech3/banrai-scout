// รูปโปรไฟล์นักเรียน: อีโมจิลูกเสือ/เนตรนารี (p12/p13 ค่าเริ่มต้นตามเพศ) + ตัวการ์ตูนลูกเสือแบบ flat 12 แบบ (p0–p11) หรือรูปถ่ายของตัวเอง
// รูปถ่ายถูกครอปเป็นสี่เหลี่ยมจัตุรัส 256px และย่อให้ไม่เกิน 30 KB ในเบราว์เซอร์ก่อนส่ง (เก็บในตาราง st_prof)
const AVS=(()=>{const K='#2B2F4A',KH='#D9A75F',NV='#2E3A6E';
  // [พื้นหลัง, ผิว, สีผม, ทรงผม, หมวก, ผ้าผูกคอ, เสื้อ]
  return[['#C7D2FE','#FFD6B8','#3B2B3A','short','','#FF6B8B',KH],['#FBCFE8','#FFD6B8','#3B2B3A','bob','','#4D7CFE',KH],
    ['#BBF7D0','#F1C19A','#2B1D16','spiky','scout','#FFC93C',KH],['#FDE68A','#F1C19A','#4A2E1F','pony','','#22C3A6',KH],
    ['#BAE6FD','#E8AE84','#1F1A1A','buzz','cap','#FF8A3D',KH],['#DDD6FE','#FFE0C7','#6B3E26','long','','#8B5CF6',KH],
    ['#FED7AA','#E8AE84','#1F1A1A','short','scout','#2FBF6A',KH],['#A7F3D0','#FFD6B8','#2B1D16','pony','beret','#FF6B8B',KH],
    ['#FECACA','#C98B62','#1F1A1A','spiky','','#4D7CFE',NV],['#C7D2FE','#C98B62','#1F1A1A','bob','beret','#FFC93C',NV],
    ['#E9D5FF','#FFE0C7','#8A5A3C','buzz','','#22C3A6',KH],['#FEF3C7','#F1C19A','#3B2B3A','long','scout','#FF8A3D',KH]]
    .map(([bg,sk,hc,hs,hat,sc,sh])=>{
      const back=hs=='long'?`<path d="M27 42Q25 72 33 77H67Q75 72 73 42Z" fill="${hc}"/>`:hs=='bob'?`<path d="M27 44Q26 63 33 66H67Q74 63 73 44Z" fill="${hc}"/>`:hs=='pony'?`<circle cx="74" cy="38" r="8" fill="${hc}"/><path d="M73 44Q80 56 74 64Q70 54 68 47Z" fill="${hc}"/>`:'';
      const top=hs=='short'?`<path d="M29 43A21 21 0 0 1 71 43Q66 31 52 30Q40 30 34 36Q31 39 29 43Z" fill="${hc}"/>`
        :hs=='spiky'?`<path d="M29 43A21 21 0 0 1 71 43L67 34 63 30 58 25 52 28 47 23 42 28 36 26 33 33Z" fill="${hc}"/>`
        :hs=='buzz'?`<path d="M30 40A21 21 0 0 1 70 40Q50 28 30 40Z" fill="${hc}"/>`
        :`<path d="M28 46A22 22 0 0 1 72 46Q70 33 58 32Q52 40 38 40Q33 41 28 46Z" fill="${hc}"/>`;
      const hats={scout:`<ellipse cx="50" cy="29" rx="31" ry="6.5" fill="#8B5A3C"/><path d="M36 29Q37 12 50 12Q63 12 64 29Z" fill="#A0693F"/><path d="M45 13L50 22 55 13" fill="none" stroke="#7A4C30" stroke-width="2.2" stroke-linecap="round"/><rect x="36" y="24" width="28" height="4" fill="#6E4329"/>`,
        cap:`<path d="M29 37Q30 18 50 18Q70 18 71 37Z" fill="${NV}"/><path d="M29 37H71" stroke="#FFC93C" stroke-width="3"/><circle cx="50" cy="18" r="2.6" fill="#FFC93C"/>`,
        beret:`<path d="M27 36Q28 19 52 19Q74 20 74 31Q70 37 27 36Z" fill="#2FBF6A"/><circle cx="56" cy="19" r="2.4" fill="#2FBF6A"/><circle cx="40" cy="30" r="3.2" fill="#FFC93C"/>`};
      return `<rect width="100" height="100" fill="${bg}"/><circle cx="16" cy="18" r="9" fill="#fff" opacity=".35"/><circle cx="86" cy="80" r="14" fill="#fff" opacity=".25"/>
        ${back}<path d="M13 100C13 80 30 71 50 71C70 71 87 80 87 100Z" fill="${sh}"/><rect x="44" y="58" width="12" height="15" rx="4" fill="${sk}"/>
        <path d="M36 71L50 91 64 71Z" fill="${sc}"/><circle cx="50" cy="80" r="3.6" fill="#9B6A4C"/>
        <circle cx="50" cy="45" r="21" fill="${sk}"/>${top}
        <circle cx="42" cy="48" r="2.7" fill="${K}"/><circle cx="58" cy="48" r="2.7" fill="${K}"/><circle cx="43" cy="47" r=".9" fill="#fff"/><circle cx="59" cy="47" r=".9" fill="#fff"/>
        <ellipse cx="37" cy="55" rx="3.6" ry="2.2" fill="#FF6B8B" opacity=".45"/><ellipse cx="63" cy="55" rx="3.6" ry="2.2" fill="#FF6B8B" opacity=".45"/>
        <path d="M44.5 55.5Q50 60.5 55.5 55.5" fill="none" stroke="${K}" stroke-width="2.3" stroke-linecap="round"/>${hats[hat]||''}`})})();
// ตัวการ์ตูนสไตล์อีโมจิ: ลูกเสือ (ชุดกากี หมวกปีกกว้าง) · เนตรนารี (ชุดเขียว หมวกเบเร่ต์)
const AVEMO=(()=>{const K='#2B2F4A';
  const face=(g)=>`<circle cx="50" cy="50" r="22" fill="url(#${g}sk)"/>
    <ellipse cx="41.5" cy="50" rx="3.1" ry="4" fill="${K}"/><ellipse cx="58.5" cy="50" rx="3.1" ry="4" fill="${K}"/><circle cx="42.6" cy="48.6" r="1.2" fill="#fff"/><circle cx="59.6" cy="48.6" r="1.2" fill="#fff"/>
    <ellipse cx="35.5" cy="57" rx="4.2" ry="2.6" fill="#FF7A8A" opacity=".45"/><ellipse cx="64.5" cy="57" rx="4.2" ry="2.6" fill="#FF7A8A" opacity=".45"/>
    <path d="M42.5 58Q50 66 57.5 58Q50 61 42.5 58Z" fill="#8A2E3B" stroke="${K}" stroke-width="1.6" stroke-linejoin="round"/><path d="M45 59.4Q50 61.2 55 59.4L54.6 60.6Q50 62 45.4 60.6Z" fill="#fff"/>
    <ellipse cx="43" cy="38" rx="7" ry="3.5" fill="#fff" opacity=".22" transform="rotate(-18 43 38)"/>`;
  const sk=g=>`<radialGradient id="${g}sk" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#FFE3C6"/><stop offset=".7" stop-color="#F7C49B"/><stop offset="1" stop-color="#E9A87C"/></radialGradient>`;
  // ตัวเสื้อ: สีหลัก/เงา/กระเป๋า · ผ้าผูกคอ + ห่วงสวม
  const body=(c,d,sc,sd)=>`<path d="M14 100C14 82 28 72 50 72C72 72 86 82 86 100Z" fill="${c}"/><path d="M14 100C14 90 18 84 24 80L30 100Z" fill="${d}" opacity=".55"/><path d="M86 100C86 90 82 84 76 80L70 100Z" fill="${d}" opacity=".55"/>
    <rect x="24" y="86" width="13" height="10" rx="2" fill="${d}"/><path d="M24 86H37V89.5H24Z" fill="${d}" opacity=".7"/><rect x="63" y="86" width="13" height="10" rx="2" fill="${d}"/><path d="M63 86H76V89.5H63Z" fill="${d}" opacity=".7"/>
    <rect x="44" y="62" width="12" height="12" rx="4" fill="#EDB088"/>
    <path d="M33 73L50 96 67 73Q58 78 50 78Q42 78 33 73Z" fill="${sc}"/><path d="M40 75.5L50 90 60 75.5Q55 77.4 50 77.4Q45 77.4 40 75.5Z" fill="${sd}" opacity=".35"/>
    <path d="M36 72L44 80M64 72L56 80" stroke="${d}" stroke-width="3" stroke-linecap="round"/><rect x="46" y="80" width="8" height="7" rx="2.5" fill="#9B6A4C" stroke="#7A4F36" stroke-width="1.2"/>`;
  const boy=`<defs>${sk('eb')}<linearGradient id="ebhat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D8B57A"/><stop offset="1" stop-color="#B48A4E"/></linearGradient></defs>
    <rect width="100" height="100" fill="#FFF1CC"/><circle cx="14" cy="16" r="8" fill="#fff" opacity=".5"/><circle cx="88" cy="84" r="13" fill="#fff" opacity=".35"/>
    ${body('#C9A26A','#A7814C','#E5484D','#9E1C2C')}
    <path d="M28.5 48Q28 34 38 30H62Q72 34 71.5 48Q66 41 50 41Q34 41 28.5 48Z" fill="#2B1D16"/>${face('eb')}
    <path d="M30 47Q29 39 34 37L37 45Q34 45 30 47Z" fill="#2B1D16"/><path d="M70 47Q71 39 66 37L63 45Q66 45 70 47Z" fill="#2B1D16"/><path d="M36 37Q44 44 50 39Q56 44 64 37Q58 41 50 41Q42 41 36 37Z" fill="#2B1D16"/>
    <ellipse cx="50" cy="36" rx="34" ry="7.5" fill="url(#ebhat)"/><ellipse cx="50" cy="35" rx="34" ry="6" fill="none" stroke="#9C7440" stroke-width="1.2"/>
    <path d="M35 35Q35 14 50 13Q65 14 65 35Z" fill="url(#ebhat)"/><path d="M42 15L50 25 58 15" fill="none" stroke="#9C7440" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M35 31Q50 34 65 31V35Q50 38 35 35Z" fill="#6E4A2A"/><path d="M38 20Q42 16 46 16" stroke="#fff" stroke-opacity=".35" stroke-width="2" stroke-linecap="round" fill="none"/>`;
  const girl=`<defs>${sk('eg')}</defs>
    <rect width="100" height="100" fill="#DDF5E6"/><circle cx="14" cy="16" r="8" fill="#fff" opacity=".55"/><circle cx="88" cy="84" r="13" fill="#fff" opacity=".4"/>
    <path d="M26 46Q24 66 30 74H70Q76 66 74 46Z" fill="#2B1D16"/><circle cx="24" cy="62" r="6.5" fill="#2B1D16"/><circle cx="76" cy="62" r="6.5" fill="#2B1D16"/><circle cx="27.5" cy="56.5" r="2.4" fill="#FFC93C"/><circle cx="72.5" cy="56.5" r="2.4" fill="#FFC93C"/>
    ${body('#2F8F5B','#1F6B44','#FFC93C','#B98A00')}
    ${face('eg')}
    <path d="M28.5 50Q27 31 50 29Q73 31 71.5 50Q68 40 58 37Q52 44 38 43Q32 44 28.5 50Z" fill="#2B1D16"/>
    <path d="M25 37Q24 20 50 19Q78 20 78 31Q74 39 25 37Z" fill="#2F8F5B"/><path d="M25 37Q50 40 77 33" fill="none" stroke="#1F6B44" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="57" cy="19" r="2.6" fill="#1F6B44"/><circle cx="37" cy="29.5" r="4.2" fill="#FFC93C" stroke="#B98A00" stroke-width="1.2"/><path d="M37 27L37.9 29 40 29.3 38.4 30.7 38.9 32.8 37 31.7 35.1 32.8 35.6 30.7 34 29.3 36.1 29Z" fill="#B98A00"/>
    <path d="M33 25Q40 21 48 21" stroke="#fff" stroke-opacity=".3" stroke-width="2" stroke-linecap="round" fill="none"/>`;
  return {boy,girl}})();
AVS.push(AVEMO.boy,AVEMO.girl);   // p12 = ลูกเสือ · p13 = เนตรนารี (ค่าเริ่มต้นตามเพศ)
const AVORD=[12,13,0,1,2,3,4,5,6,7,8,9,10,11];   // ลำดับในหน้าเลือกรูป: อีโมจิลูกเสือ/เนตรนารีมาก่อน
const avIdx=(av,sex)=>{const m=/^p(\d+)$/.exec(av||'');return m&&+m[1]<AVS.length?+m[1]:sex=='ญ'?13:12};
// ตัวการ์ตูนตามเพศ (ไม่มีรูปที่เลือก) สำหรับรายการ/กระดานหมู่
const avSex=(sex,cls)=>`<span class="avi ${cls||''}">${avSVG(sex=='ญ'?13:12)}</span>`;
const avPhoto=av=>/^data:image\/jpeg;base64,/.test(av||'');
const avSVG=i=>`<svg viewBox="0 0 100 100" aria-hidden="true">${AVS[i]||AVS[0]}</svg>`;
// av = ค่าที่เก็บ ('' / 'p3' / รูปถ่าย) · sex ใช้เลือกตัวการ์ตูนเริ่มต้น
const avHTML=(av,sex,cls)=>avPhoto(av)?`<img class="avi ${cls||''}" src="${av}" alt="รูปโปรไฟล์">`:`<span class="avi ${cls||''}">${avSVG(avIdx(av,sex))}</span>`;
// รูปถ่าย → สี่เหลี่ยมจัตุรัส (ครอปกลางภาพ) 256px · JPEG ≤ 30 KB
function toAvatar(file,max=30*1024){return new Promise((ok,no)=>{if(file.type&&!/^image\//.test(file.type))return no(new Error('เลือกไฟล์รูปภาพนะ'));
  const u=URL.createObjectURL(file),im=new Image();
  im.onload=()=>{URL.revokeObjectURL(u);const s=Math.min(im.naturalWidth,im.naturalHeight),sx=(im.naturalWidth-s)/2,sy=(im.naturalHeight-s)/2;let px=256,q=.86;
    for(let i=0;i<16;i++){const c=document.createElement('canvas');c.width=c.height=px;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,px,px);x.drawImage(im,sx,sy,s,s,0,0,px,px);
      const d=c.toDataURL('image/jpeg',q);if(d.length<=Math.ceil(max*4/3)+30)return ok(d);if(q>.5)q=Math.round((q-.1)*100)/100;else{px=Math.round(px*.8);q=.8}}
    no(new Error('ย่อรูปไม่สำเร็จ ลองเลือกรูปอื่น'))};
  im.onerror=()=>{URL.revokeObjectURL(u);no(new Error('เปิดไฟล์รูปนี้ไม่ได้ ลองเลือกรูปอื่น'))};im.src=u})}
