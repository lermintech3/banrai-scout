// รูปโปรไฟล์นักเรียน: ตัวการ์ตูนลูกเสือแบบ flat ให้เลือก 12 แบบ (p0–p11) หรือรูปถ่ายของตัวเอง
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
const avIdx=(av,sex)=>{const m=/^p(\d+)$/.exec(av||'');return m&&+m[1]<AVS.length?+m[1]:sex=='ญ'?1:0};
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
