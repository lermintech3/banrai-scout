// ตรวจการเข้ารหัสแจ้งเตือนกับค่าตัวอย่างใน RFC 8291 ภาคผนวก A — รัน: node tests/push-rfc8291.mjs
import{encrypt,b64u,ub64}from'../lib/push.js';
const asPriv='yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw',asPubB='BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8';
const P=ub64(asPubB),jwk={kty:'EC',crv:'P-256',d:asPriv,x:b64u(P.slice(1,33)),y:b64u(P.slice(33,65)),ext:true};
const as={privateKey:await crypto.subtle.importKey('jwk',jwk,{name:'ECDH',namedCurve:'P-256'},true,['deriveBits']),publicKey:await crypto.subtle.importKey('raw',P,{name:'ECDH',namedCurve:'P-256'},true,[])};
const out=await encrypt({p256dh:'BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4',auth:'BTBZMqHH6r4Tts7J_aSIgg'},'When I grow up, I want to be a watermelon',{as,salt:ub64('DGv6ra1nlYgDCS1FRnbzlw')});
const want='DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN';
console.log(b64u(out)===want?'RFC 8291 ผ่าน: ผลเข้ารหัสตรงกับค่าตัวอย่างทุกไบต์':'ไม่ตรง!\n'+b64u(out)+'\n'+want);process.exit(b64u(out)===want?0:1);
