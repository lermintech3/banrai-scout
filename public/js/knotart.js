// ---------- เครื่องวาดเชือก 3 มิติ ----------
// เชือกแต่ละเส้น = จุด [x,y,z] (z มาก = อยู่หน้า) → เส้นโค้ง Catmull-Rom → วาดเป็นเส้นต่อเนื่อง (ขอบ เนื้อไล่เฉด แสงสะท้อน ลายเกลียว)
// หาจุดตัดอัตโนมัติ แล้ววาดเส้นที่อยู่ "บน" ซ้ำเฉพาะในวงกลมรอบจุดตัด พร้อมเงาทับเส้นล่าง → ทับ/ลอดถูกต้องตามความลึกจริง
// เสา/ท่อนไม้: วาดส่วนเชือกที่อยู่หลัง (z<0) ก่อน → วัตถุ → ส่วนที่อยู่หน้า
const K3=(()=>{let N=0;
  const COL={r:['#E8445F','#FF8597','#A8203A'],b:['#3F6FE0','#8CADFF','#24428F'],y:['#F2B01E','#FFDB70','#A87300'],g:['#17A88E','#5FE0C6','#0A6A5A'],w:['#D9CBB0','#F7EEDC','#9C8762']};
  const cr=(p0,p1,p2,p3,t)=>{const t2=t*t,t3=t2*t;return [0,1,2].map(i=>.5*((2*p1[i])+(-p0[i]+p2[i])*t+(2*p0[i]-5*p1[i]+4*p2[i]-p3[i])*t2+(-p0[i]+3*p1[i]-3*p2[i]+p3[i])*t3))};
  function sample(P,step=1.6){const Q=[P[0],...P,P[P.length-1]],out=[];
    for(let i=1;i<Q.length-2;i++){const a=Q[i],b=Q[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(2,Math.ceil(L/step));for(let k=0;k<n;k++)out.push(cr(Q[i-1],a,b,Q[i+2],k/n))}
    out.push(P[P.length-1]);return out}
  const f=v=>(+v).toFixed(1);
  const pl=(p,dx=0,dy=0)=>'M'+p.map(q=>f(q[0]+dx)+' '+f(q[1]+dy)).join('L');
  const st=(d,c,w,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"${x}/>`;
  // วาดเชือก 1 ช่วง (p = จุดตัวอย่าง, s0 = ระยะทางสะสมเริ่มต้น เพื่อให้ลายเกลียวต่อเนื่อง)
  function body(p,acc,R){const w=R.w,c=R.c;let o=st(pl(p),'#22263D',w+3.2)+st(pl(p),c[2],w)+st(pl(p,-w*.1,-w*.13),c[0],w*.64)+st(pl(p,-w*.19,-w*.25),c[1],w*.24,' stroke-opacity=".9"');
    const per=w*.8,T=[];for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(!L)continue;const s0=acc[i];let t=Math.ceil(s0/per)*per;
      for(;t<s0+L;t+=per){const u=(t-s0)/L,x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u,dx=(b[0]-a[0])/L,dy=(b[1]-a[1])/L,h=w*.44,k=w*.3;T.push(`M${f(x-dy*h-dx*k)} ${f(y+dx*h-dy*k)}L${f(x+dy*h+dx*k)} ${f(y-dx*h+dy*k)}`)}}
    return o+(T.length?st(T.join(''),c[2],Math.max(1,w*.12),' stroke-opacity=".5"'):'')}
  function render(S){const id='k3_'+(++N),W=S.vb[0],H=S.vb[1],defs=[];
    const R=S.ropes.map(r=>{const p=sample(r.pts),acc=[0];for(let i=1;i<p.length;i++)acc.push(acc[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return {p,acc,w:r.w||10,c:COL[r.c]||COL.r}});
    const props=S.props||[];let out='';
    const prop=o=>{const g=id+'_g'+defs.length;
      if(o.type=='pole'){defs.push(`<linearGradient id="${g}" x1="0" x2="1"><stop offset="0" stop-color="#5E3A27"/><stop offset=".3" stop-color="#B98563"/><stop offset=".5" stop-color="#D2A47C"/><stop offset="1" stop-color="#55331F"/></linearGradient>`);
        return `<rect x="${o.x-o.r}" y="${o.y1}" width="${o.r*2}" height="${o.y2-o.y1}" rx="${o.r*.3}" fill="url(#${g})"/>${[0,1,2,3].map(k=>`<path d="M${f(o.x-o.r*.55+k*o.r*.34)} ${o.y1+10+k*13}v${f((o.y2-o.y1)*.5)}" stroke="#6E4630" stroke-opacity=".35" stroke-width="1.4" stroke-linecap="round"/>`).join('')}`}
      if(o.type=='log'){defs.push(`<linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5E3A27"/><stop offset=".28" stop-color="#C9976F"/><stop offset=".48" stop-color="#B98563"/><stop offset="1" stop-color="#4E2F1E"/></linearGradient>`);
        return `<ellipse cx="${o.x1}" cy="${o.y}" rx="${o.r*.42}" ry="${o.r}" fill="#4E2F1E"/><rect x="${o.x1}" y="${o.y-o.r}" width="${o.x2-o.x1}" height="${o.r*2}" fill="url(#${g})"/>${[0,1,2].map(k=>`<path d="M${o.x1+16+k*26} ${f(o.y-o.r*.55+k*o.r*.42)}h${f((o.x2-o.x1)*.45)}" stroke="#6E4630" stroke-opacity=".3" stroke-width="1.4" stroke-linecap="round"/>`).join('')}
          <ellipse cx="${o.x2}" cy="${o.y}" rx="${o.r*.42}" ry="${o.r}" fill="#E8C690" stroke="#7A4F36" stroke-width="2"/><ellipse cx="${o.x2}" cy="${o.y}" rx="${f(o.r*.24)}" ry="${f(o.r*.58)}" fill="none" stroke="#B98563" stroke-width="1.5"/><ellipse cx="${o.x2}" cy="${o.y}" rx="${f(o.r*.1)}" ry="${f(o.r*.25)}" fill="none" stroke="#B98563" stroke-width="1.3"/>`}
      return ''};
    // ช่วงต่อเนื่องของเชือกตามเงื่อนไข (เช่น อยู่หลังเสา)
    const runs=(r,ok)=>{const L=[];let cur=null;r.p.forEach((q,i)=>{if(ok(q)){if(!cur){cur={s:i};L.push(cur)}cur.e=i}else cur=null});return L.map(x=>({p:r.p.slice(Math.max(0,x.s-1),x.e+2),acc:r.acc.slice(Math.max(0,x.s-1),x.e+2)}))};
    const shadow=(p,w)=>st(pl(p,2.4,3.4),'#1B1E33',w+6,' stroke-opacity=".14"');
    if(props.length){out+=props.map(prop).join('');
      // ส่วนที่อยู่หลังเสา/ท่อนไม้ ถูกบังด้วยหน้ากาก (ตัดตรงขอบวัตถุพอดี เหมือนของจริง)
      const cid=id+'_pc',mid=id+'_m',box=o=>o.type=='pole'?`<rect x="${o.x-o.r}" y="${o.y1}" width="${o.r*2}" height="${o.y2-o.y1}"/>`:`<rect x="${o.x1-o.r*.42}" y="${o.y-o.r}" width="${o.x2-o.x1+o.r*.84}" height="${o.r*2}"/>`;
      const back=R.flatMap(r=>runs(r,q=>q[2]<0).map(x=>st(pl(x.p),'#000',r.w+10)));
      defs.push(`<clipPath id="${cid}">${props.map(box).join('')}</clipPath><mask id="${mid}" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/><g clip-path="url(#${cid})">${back.join('')}</g></mask>`);
      out+=`<g mask="url(#${mid})">${R.map(r=>shadow(r.p,r.w)).join('')}${R.map(r=>body(r.p,r.acc,r)).join('')}</g>`}
    else{R.forEach(r=>out+=shadow(r.p,r.w));R.forEach(r=>out+=body(r.p,r.acc,r))}
    // จุดตัด
    const hid=q=>q[2]<0&&props.some(o=>o.type=='pole'?Math.abs(q[0]-o.x)<o.r:q[0]>o.x1-o.r*.4&&q[0]<o.x2+o.r*.4&&Math.abs(q[1]-o.y)<o.r);
    const X=[];const seg=[];R.forEach((r,ri)=>{for(let i=0;i<r.p.length-1;i++)seg.push([ri,i])});
    for(let a=0;a<seg.length;a++){const[ra,i]=seg[a],P=R[ra].p,a0=P[i],a1=P[i+1];
      for(let b=a+1;b<seg.length;b++){const[rb,j]=seg[b];if(ra==rb&&Math.abs(i-j)<8)continue;const Q=R[rb].p,b0=Q[j],b1=Q[j+1];
        const d=(a1[0]-a0[0])*(b1[1]-b0[1])-(a1[1]-a0[1])*(b1[0]-b0[0]);if(!d)continue;
        const t=((b0[0]-a0[0])*(b1[1]-b0[1])-(b0[1]-a0[1])*(b1[0]-b0[0]))/d,u=((b0[0]-a0[0])*(a1[1]-a0[1])-(b0[1]-a0[1])*(a1[0]-a0[0]))/d;if(t<0||t>1||u<0||u>1)continue;
        const x=a0[0]+(a1[0]-a0[0])*t,y=a0[1]+(a1[1]-a0[1])*t,za=a0[2]+(a1[2]-a0[2])*t,zb=b0[2]+(b1[2]-b0[2])*u;
        const top=za>=zb,ov=top?[ra,i,za]:[rb,j,zb],un=top?[rb,j]:[ra,i];if(hid([x,y,ov[2]]))continue;
        const sn=Math.abs(d)/(Math.hypot(a1[0]-a0[0],a1[1]-a0[1])*Math.hypot(b1[0]-b0[0],b1[1]-b0[1])||1);
        if(X.some(c=>Math.hypot(c.x-x,c.y-y)<3&&c.r==ov[0]))continue;X.push({x,y,r:ov[0],i:ov[1],z:ov[2],u:un,sn:Math.max(.35,sn),w:Math.max(R[ra].w,R[rb].w)})}}
    X.sort((a,b)=>a.z-b.z).forEach((c,k)=>{const r=R[c.r],U=R[c.u[0]],rr=Math.min(c.w*3,(U.w+4)/(2*c.sn)+3),n=Math.ceil(rr*1.6/1.4)+8,s=Math.max(0,c.i-n),e=Math.min(r.p.length,c.i+n),
        us=Math.max(0,c.u[1]-n),ue=Math.min(U.p.length,c.u[1]+n),cid=`${id}_c${k}`,mid=`${id}_u${k}`;
      defs.push(`<clipPath id="${cid}"><circle cx="${f(c.x)}" cy="${f(c.y)}" r="${f(rr)}"/></clipPath><mask id="${mid}" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}">${st(pl(U.p.slice(us,ue)),'#fff',U.w+3)}</mask>`);
      // เงาของเส้นบนตกเฉพาะบนเส้นล่าง แล้ววาดเส้นบนซ้ำในวงกลม
      out+=`<g clip-path="url(#${cid})"><g mask="url(#${mid})">${st(pl(r.p.slice(s,e),2.4,3.4),'#1B1E33',r.w+5,' stroke-opacity=".28"')}</g>${body(r.p.slice(s,e),r.acc.slice(s,e),r)}</g>`});
    return `<svg viewBox="0 0 ${W} ${H}" class="kart k3" aria-hidden="true"><defs>${defs.join('')}</defs>${out}</svg>`}
  return {render}})();

// ---------- รูปทรงเงื่อน (พิกัด 3 มิติของแนวเชือก: z บวก = อยู่หน้า) ----------
const KSPEC={
 // เงื่อนพิรอด: บ่วงแดง (เปิดซ้าย) กับบ่วงน้ำเงิน (เปิดขวา) เกี่ยวกัน · ปลายบ่วงของแต่ละเส้นลอด "ใต้" ขาทั้งสองของอีกเส้น
 reef:{vb:[240,140],ropes:[
  {c:'r',pts:[[-14,44,0],[60,44,.2],[80,44,1],[104,44,.5],[140,44,.2],[162,46,-.3],[176,58,-1],[179,70,-1],[176,82,-1],[162,94,-.3],[140,96,.2],[104,96,.5],[80,96,1],[60,96,.2],[-14,96,0]]},
  {c:'b',pts:[[254,58,0],[190,58,.2],[176,58,1],[150,58,.6],[112,58,.2],[94,52,-.2],[82,36,-.8],[66,30,-1],[54,46,-.8],[51,70,-.4],[54,94,-.8],[66,110,-1],[82,104,-.8],[94,88,-.2],[112,82,.2],[150,82,.6],[176,82,1],[190,82,.2],[254,82,0]]}]},
 // เงื่อนขัดสมาธิ: น้ำเงิน (เส้นใหญ่) ทำบ่วง · แดง (เส้นเล็ก) สอดขึ้นในบ่วง อ้อมหลังขาทั้งสอง แล้วสอดใต้ตัวเอง
 sheet:{vb:[240,150],ropes:[
  {c:'b',w:13,pts:[[254,52,0],[150,52,0],[100,52,0],[76,54,0],[62,70,0],[76,86,0],[100,88,0],[150,88,0],[254,88,0]]},
  {c:'r',w:8,pts:[[118,168,0],[118,112,0],[118,88,-1],[118,70,.5],[118,52,1],[116,38,.5],[104,30,0],[86,32,0],[74,42,-.6],[70,54,-1.2],[68,70,-1],[70,88,-1.2],[76,102,-.4],[90,108,.4],[102,100,.8],[107,88,1.1],[112,76,.6],[122,70,.1],[138,70,.3],[176,70,.2]]}]},
 // เงื่อนบ่วงสายธนู: รูเล็ก + บ่วงใหญ่ · ปลายเชือกขึ้นจากรู อ้อมหลังต้นเชือก แล้วกลับลงรู
 bowline:{vb:[220,172],ropes:[
  {c:'g',pts:[[114,-12,0],[114,26,0],[114,44,-.2],[114,52,-1],[114,64,-.2],[108,78,0],[96,84,0],[82,76,0],[78,62,0],[86,49,0],[100,46,.4],[114,52,1],[128,60,.3],[142,84,0],[148,116,0],[134,146,0],[108,158,0],[82,148,0],[70,122,0],[76,100,0],[86,89,-.3],[91,81,-1],[96,68,.2],[98,48,1],[100,32,.3],[106,22,-.6],[114,18,-1.2],[124,22,-.6],[128,32,.2],[124,46,1.3],[116,62,.5],[110,73,-.1],[106,81,-1],[104,98,0],[104,114,0]]}]},
 // เงื่อนตะกรุดเบ็ด: พันเสา 2 รอบ รอบที่ 2 ทับรอบแรกเป็นกากบาท แล้วสอดปลายใต้รอบที่ 2
 clove:{vb:[240,150],props:[{type:'pole',x:120,r:20,y1:4,y2:146,z:0}],ropes:[
  {c:'y',pts:[[-14,70,0],[80,70,0],[95,72,.6],[110,74,2],[130,78,2],[145,82,.6],[130,90,-2],[110,94,-2],[95,98,-.6],[100,100,.8],[110,90,2.3],[120,76,2.6],[132,60,2.3],[145,50,.6],[130,44,-2],[110,42,-2],[95,46,-.6],[102,52,.9],[118,56,1.8],[134,59,1.7],[146,61,.8],[170,62,.2],[254,62,0]]}]},
 // เงื่อนผูกซุง: คล้องรอบท่อนไม้ พันปลายรอบตัวเอง แล้วบิดเกลียวกับตัวเอง 3 รอบ
 timber:{vb:[240,150],props:[{type:'log',x1:40,x2:226,y:84,r:22,z:0}],ropes:[
  {c:'r',pts:[[-14,24,0],[60,30,.4],[100,40,.8],[124,50,1.2],[132,62,1.6],[134,84,1.7],[130,104,1.4],[124,110,0],[118,104,-1.6],[116,84,-1.7],[118,64,-1.2],[118,54,.2],
   ...[0,1,2].flatMap(k=>{const x=104-k*11;return [[x+4,50,1.4],[x,42,.6],[x-3,40,-.6],[x-6,46,-.4]]}),[66,48,1.2],[58,52,1]]}]},
 // เงื่อนผูกร่น: พับเชือกเป็นตัว S แล้วทำบ่วงสวมปลายพับทั้งสองข้าง
 shank:{vb:[240,140],ropes:[
  {c:'b',pts:[[-14,46,0],[34,46,0],[50,46,.6],[62,52,.4],[72,62,1],[72,82,1],[68,100,.4],[56,104,0],[46,96,-.6],[46,80,-1],[46,62,-1],[52,48,-.5],[62,44,-.6],[80,46,0],[180,46,0],[196,50,0],[202,58,0],[196,66,0],[180,70,0],[60,70,0],[40,74,0],[34,82,0],[40,90,0],[60,94,0],[160,94,0],[176,94,-.6],[186,88,-.4],[192,74,-1],[192,58,-1],[188,42,-.6],[178,36,0],[168,42,.4],[166,58,1],[166,78,1],[172,90,.4],[180,94,.6],[206,94,0],[254,94,0]]}]},
 // เงื่อนประมง: เชือก 2 เส้นวางสวนกัน ปลายแต่ละเส้นผูกปมรอบอีกเส้น แล้วดึงให้ปมชนกัน
 fish:{vb:[240,130],ropes:[
  {c:'r',w:8,pts:[[-14,58,0],[100,58,0],[126,58,.2],[134,60,.8],[138,72,1],[136,84,.2],[130,86,-.4],[126,78,-1],[124,64,-1],[128,52,-.4],[136,50,.4],[142,58,.8],[140,64,.3],[134,66,-.2],[132,64,-.8],[138,58,-.3],[148,62,.4],[160,66,.2],[176,66,0]]},
  {c:'b',w:8,pts:[[254,72,0],[140,72,0],[114,72,-.2],[106,70,-.8],[102,58,-1],[104,46,-.2],[110,44,.4],[114,52,1],[116,66,1],[112,78,.4],[104,80,-.4],[98,72,-.8],[100,66,-.3],[106,64,.2],[108,66,.8],[102,72,.3],[92,68,-.4],[80,64,-.2],[64,64,0]]}]}
};

// ภาพประกอบความรู้ลูกเสือ (SVG ล้วน) — เงื่อนเชือก 3 มิติ (K3 + KSPEC) · ภาพช่วยจำ · การแสดงความเคารพ · ทิศ
// เชือกวาด 3 ชั้น: ขอบเข้ม + สีเชือก + ลายเกลียว · จุดตัด "ทับ" วาดเชือกเส้นบนซ้ำเฉพาะวงกลมรอบจุดตัด
const KART=(()=>{let n=0;const K='#2B2F4A',BR='#9B6A4C',BRD='#7A4F36',W='#fff';
  const RC={r:'#FF6B8B',b:'#4D7CFE',y:'#FFC93C',g:'#22C3A6'};
  const rope=(d,c,w=9)=>`<path d="${d}" fill="none" stroke="${K}" stroke-width="${w+4}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${RC[c]||c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${W}" stroke-opacity=".45" stroke-width="${Math.max(1.5,w*.22)}" stroke-dasharray="3 5" stroke-linecap="round"/>`;
  // over: [[ชั้นเชือกที่อยู่บน, cx, cy, r]] — วาดเชือกเส้นนั้นซ้ำเฉพาะในวงกลม
  const knot=(vb,bg,R,over=[],fg='')=>{const id='kc'+(++n);
    return `<svg viewBox="${vb}" class="kart" aria-hidden="true">${bg}${R.map(r=>rope(...r)).join('')}${over.map(([i,x,y,rr],j)=>`<clipPath id="${id}_${j}"><circle cx="${x}" cy="${y}" r="${rr||13}"/></clipPath><g clip-path="url(#${id}_${j})">${rope(...R[i])}</g>`).join('')}${fg}</svg>`};
  const pole=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w/2}" fill="${BR}"/><rect x="${x+w*.18}" y="${y+6}" width="${w*.16}" height="${h-12}" rx="${w*.08}" fill="#B98563"/>`;
  const log=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h/2}" fill="${BR}"/><ellipse cx="${x+w-h/2}" cy="${y+h/2}" rx="${h*.36}" ry="${h/2-2}" fill="#D9A75F"/><ellipse cx="${x+w-h/2}" cy="${y+h/2}" rx="${h*.18}" ry="${h*.26}" fill="none" stroke="${BRD}" stroke-width="2"/><rect x="${x+10}" y="${y+h*.28}" width="${w*.55}" height="3" rx="1.5" fill="#B98563"/>`;
  const sp=(x,y,s,c)=>`<path d="M${x} ${y-s}Q${x} ${y} ${x+s} ${y}Q${x} ${y} ${x} ${y+s}Q${x} ${y} ${x-s} ${y}Q${x} ${y} ${x} ${y-s}Z" fill="${c}"/>`;
  const VB='0 0 220 130';
  const A={
    // ภาพช่วยจำเงื่อนบ่วงสายธนู: กระต่ายออกจากรู อ้อมต้นไม้ แล้วกลับลงรู
    bowlinemn:()=>knot('0 0 220 150','',[['M80 100C82 90 92 80 94 62','g'],['M112 4V48C112 74 76 84 72 62C68 40 100 32 122 44C140 54 148 74 148 94C148 122 130 142 106 142C80 142 64 120 74 104C76 101 78 100 80 100','g']],
      [],`<path d="M98 36C98 22 104 14 112 14C122 14 128 22 126 34C124 44 118 52 110 60" fill="none" stroke="#FF8A3D" stroke-width="3" stroke-dasharray="6 5" stroke-linecap="round"/><path d="M104 56l6 5 3-9" fill="none" stroke="#FF8A3D" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <g transform="translate(94 52)"><ellipse cx="-4" cy="-11" rx="3.2" ry="8.5" fill="#fff" stroke="${K}" stroke-width="2"/><ellipse cx="4" cy="-11" rx="3.2" ry="8.5" fill="#fff" stroke="${K}" stroke-width="2"/><circle r="8" fill="#fff" stroke="${K}" stroke-width="2"/><circle cx="-2.6" cy="-1" r="1.4" fill="${K}"/><circle cx="2.6" cy="-1" r="1.4" fill="${K}"/><circle cy="2.8" r="1.4" fill="#FF6B8B"/></g>
        <g font-size="12" font-weight="700" fill="${K}"><text x="136" y="16">ต้นไม้</text><text x="30" y="70">รู</text><text x="152" y="62" fill="#E06A1B">กระต่าย</text></g><path d="M133 12H117" stroke="${K}" stroke-width="1.5"/><path d="M42 66H66" stroke="${K}" stroke-width="1.5"/><path d="M150 58C130 54 114 52 104 52" fill="none" stroke="#E06A1B" stroke-width="1.5"/>`)
  };
  // มือแสดงรหัส (มือขวา ฝ่ามือหันออก): f = จำนวนนิ้วที่ชู (สามัญ 3 · สำรอง 2 แยกเป็นรูปตัววี)
  const hand=f=>{const S='#FFD6B8',SD='#F2B38F',fx=f==3?[[58,26],[71,22],[84,26]]:[[60,24],[80,24]],
      fing=fx.map(([x,y],i)=>`<rect x="${x-6}" y="${y}" width="12" height="44" rx="6" fill="${S}" ${f==2?`transform="rotate(${i?10:-10} ${x} 66)"`:''}/>`).join('');
    return `<svg viewBox="0 0 140 130" class="kart" aria-hidden="true"><path d="M44 62h54v38c0 14-10 24-24 24h-6c-14 0-24-10-24-24z" fill="${S}"/>${fing}
      <path d="M44 74c-10-6-20 0-16 10l14 14" fill="${S}" stroke="${SD}" stroke-width="2"/><path d="M50 78c10 6 26 6 38 2" fill="none" stroke="${SD}" stroke-width="3" stroke-linecap="round"/>
      ${f==3?'<circle cx="96" cy="70" r="6" fill="'+SD+'"/>':'<circle cx="92" cy="72" r="7" fill="'+SD+'"/>'}<rect x="44" y="118" width="54" height="10" rx="5" fill="#C29A6A"/>${sp(118,30,6,'#FFC93C')+sp(126,48,3,'#FFC93C')}</svg>`};
  // เข็มทิศ 8 ทิศ
  const DIRS=[['เหนือ','อุดร'],['ตะวันออกเฉียงเหนือ','อีสาน'],['ตะวันออก','บูรพา'],['ตะวันออกเฉียงใต้','อาคเนย์'],['ใต้','ทักษิณ'],['ตะวันตกเฉียงใต้','หรดี'],['ตะวันตก','ประจิม'],['ตะวันตกเฉียงเหนือ','พายัพ']];
  const compass=()=>`<svg viewBox="-14 -6 288 272" class="kart cmp" aria-hidden="true"><circle cx="130" cy="130" r="118" fill="#EEF0FF"/><circle cx="130" cy="130" r="84" fill="#fff" stroke="#C9D3E6" stroke-width="3"/>
    ${DIRS.map(([t,s],i)=>{const a=(i*45-90)*Math.PI/180,x=130+Math.cos(a)*102,y=130+Math.sin(a)*102;return `<text x="${x.toFixed(1)}" y="${(y+5).toFixed(1)}" text-anchor="middle" font-size="${i%2?13:16}" font-weight="700" fill="${i?'#2B2F4A':'#E5484D'}">${s}</text>`}).join('')}
    ${[0,45,90,135].map(d=>`<path d="M130 ${d%90?70:52}L138 130L130 ${d%90?190:208}L122 130Z" fill="${d%90?'#C9D3E6':'#8A94B8'}" transform="rotate(${d} 130 130)"/>`).join('')}
    <path d="M130 50L142 130H118Z" fill="#E5484D"/><circle cx="130" cy="130" r="9" fill="#2B2F4A"/><circle cx="130" cy="130" r="4" fill="#FFC93C"/></svg>`;
  const KC={};
  return {knot:k=>typeof KSPEC!='undefined'&&KSPEC[k]?(KC[k]=KC[k]||K3.render(KSPEC[k])):A[k]?A[k]():'',hand,compass,DIRS}})();
