// ภาพประกอบความรู้ลูกเสือ (SVG ล้วน สไตล์ flat เดียวกับ illus.js) — เงื่อนเชือก · การแสดงความเคารพ · ทิศ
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
    // เงื่อนพิรอด: บ่วงสองเส้นเกี่ยวกัน ปลายเชือกแต่ละเส้นออกด้านเดียวกัน
    reef:()=>knot(VB,'',[['M8 45H110C132 45 143 54 143 65C143 76 132 85 110 85H8','r'],['M212 57H98C82 57 74 40 62 36C49 32 42 49 42 65C42 81 49 98 62 94C74 90 82 73 98 73H212','b']],
      [[1,77,45],[0,140,57],[1,140,73],[0,76,85]]),
    // เงื่อนขัดสมาธิ: เชือกเส้นใหญ่ทำบ่วง เส้นเล็กสอดขึ้นในบ่วง อ้อมหลัง แล้วสอดใต้ตัวเอง
    sheet:()=>knot(VB,'',[['M212 46H92C70 46 60 55 60 65C60 75 70 84 92 84H212','b',12],['M90 103C98 99 99 92 100 84C102 72 106 66 118 65H172','r',7],['M212 108H128C116 108 110 100 110 90V38C110 30 100 26 92 26C82 26 74 30 74 40V92C74 104 84 107 90 103','r',7]],
      [[0,110,84,8],[0,74,46,9],[0,74,84,9]]),
    // เงื่อนบ่วงสายธนู: บ่วงคงที่ไม่รูด — "กระต่ายออกจากรู อ้อมต้นไม้ แล้วกลับลงรู"
    bowline:()=>knot('0 0 220 150','',[['M80 100C82 90 92 80 94 62','g'],['M112 4V48C112 74 76 84 72 62C68 40 100 32 122 44C140 54 148 74 148 94C148 122 130 142 106 142C80 142 64 120 74 104C76 101 78 100 80 100','g']],
      [],`<path d="M98 36C98 22 104 14 112 14C122 14 128 22 126 34C124 44 118 52 110 60" fill="none" stroke="#FF8A3D" stroke-width="3" stroke-dasharray="6 5" stroke-linecap="round"/><path d="M104 56l6 5 3-9" fill="none" stroke="#FF8A3D" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <g transform="translate(94 52)"><ellipse cx="-4" cy="-11" rx="3.2" ry="8.5" fill="#fff" stroke="${K}" stroke-width="2"/><ellipse cx="4" cy="-11" rx="3.2" ry="8.5" fill="#fff" stroke="${K}" stroke-width="2"/><circle r="8" fill="#fff" stroke="${K}" stroke-width="2"/><circle cx="-2.6" cy="-1" r="1.4" fill="${K}"/><circle cx="2.6" cy="-1" r="1.4" fill="${K}"/><circle cy="2.8" r="1.4" fill="#FF6B8B"/></g>
        <g font-size="12" font-weight="700" fill="${K}"><text x="136" y="16">ต้นไม้</text><text x="30" y="70">รู</text><text x="152" y="62" fill="#E06A1B">กระต่าย</text></g><path d="M133 12H117" stroke="${K}" stroke-width="1.5"/><path d="M42 66H66" stroke="${K}" stroke-width="1.5"/><path d="M150 58C130 54 114 52 104 52" fill="none" stroke="#E06A1B" stroke-width="1.5"/>`),
    // เงื่อนตะกรุดเบ็ด: ผูกเชือกกับเสา เกิดรูปกากบาทด้านหน้า ปลายสองข้างออกคนละทาง
    clove:()=>knot(VB,pole(94,4,32,122),[['M8 42H94L126 58','y'],['M94 62L126 80','y'],['M94 74H212','y']],
      [[1,112,73,10]]),
    // เงื่อนผูกซุง: คล้องรอบท่อนไม้ แล้วพันปลายเชือกกับตัวเองหลายรอบ
    timber:()=>knot(VB,log(36,46,178,40),[['M8 28C50 28 96 30 128 36','r'],['M128 36C140 42 142 88 128 96','r'],['M84 46C84 38 90 32 96 36C102 40 100 30 106 30C112 30 110 40 116 38','r',7]],
      [[2,92,34,7],[2,104,32,7]]),
    // เงื่อนผูกร่น: พับเชือกเป็นรูปตัว S แล้วคล้องบ่วงปลายทั้งสองข้าง ย่อเชือกให้สั้นโดยไม่ต้องตัด
    shank:()=>knot(VB,'',[['M8 42H156C172 42 172 64 156 64H66C50 64 50 86 66 86H212','b'],['M40 42C40 30 60 28 62 42C64 56 44 58 40 46','b'],['M180 86C180 98 160 100 158 86C156 72 176 70 180 82','b']],
      [[1,52,42,9],[2,168,86,9]],''),
    // เงื่อนประมง: ต่อเชือกเส้นเล็ก/ลื่น ผูกปมคร่อมกันแล้วดึงให้ปมเลื่อนมาชนกัน
    fish:()=>knot(VB,'',[['M8 54H124C134 54 138 66 136 74C134 84 126 86 124 78C122 70 130 62 142 62C152 62 154 74 152 82C150 90 142 90 142 82C142 76 150 70 166 70','r',8],['M212 76H98C88 76 84 66 86 58C88 48 96 46 98 54C100 62 92 70 80 70C70 70 66 58 68 50C70 42 78 42 78 50C78 56 70 60 54 60','b',8]],
      [[0,136,76,8],[0,152,76,8],[1,86,54,8],[1,69,54,8]],sp(110,22,6,'#FFC93C')+sp(124,12,3,'#FFC93C'))
  };
  // มือแสดงรหัส (มือขวา ฝ่ามือหันออก): f = จำนวนนิ้วที่ชู (สามัญ 3 · สำรอง 2 แยกเป็นรูปตัววี)
  const hand=f=>{const S='#FFD6B8',SD='#F2B38F',fx=f==3?[[58,26],[71,22],[84,26]]:[[60,24],[80,24]],
      fing=fx.map(([x,y],i)=>`<rect x="${x-6}" y="${y}" width="12" height="44" rx="6" fill="${S}" ${f==2?`transform="rotate(${i?10:-10} ${x} 66)"`:''}/>`).join('');
    return `<svg viewBox="0 0 140 130" class="kart" aria-hidden="true"><path d="M44 62h54v38c0 14-10 24-24 24h-6c-14 0-24-10-24-24z" fill="${S}"/>${fing}
      <path d="M44 74c-10-6-20 0-16 10l14 14" fill="${S}" stroke="${SD}" stroke-width="2"/><path d="M50 78c10 6 26 6 38 2" fill="none" stroke="${SD}" stroke-width="3" stroke-linecap="round"/>
      ${f==3?'<circle cx="96" cy="70" r="6" fill="'+SD+'"/>':'<circle cx="92" cy="72" r="7" fill="'+SD+'"/>'}<rect x="44" y="118" width="54" height="10" rx="5" fill="#C29A6A"/>${sp(118,30,6,'#FFC93C')+sp(126,48,3,'#FFC93C')}</svg>`};
  const shake=()=>`<svg viewBox="0 0 160 120" class="kart" aria-hidden="true"><rect x="6" y="52" width="46" height="28" rx="8" fill="#4D7CFE"/><rect x="108" y="52" width="46" height="28" rx="8" fill="#22C3A6"/>
    <path d="M48 58c14-10 30-10 40-4l18 2v20l-14 8c-10 6-24 6-34 0l-10-6z" fill="#FFD6B8"/><path d="M112 58c-10-6-22-6-32 0l-14 10 10 6 14-6" fill="#F7C4A2" stroke="#E9A985" stroke-width="2"/>
    <text x="80" y="112" text-anchor="middle" font-size="13" font-weight="700" fill="#2B2F4A">มือซ้าย</text>${sp(80,22,7,'#FFC93C')+sp(96,12,3.5,'#FF6B8B')}</svg>`;
  // เข็มทิศ 8 ทิศ
  const DIRS=[['เหนือ','อุดร'],['ตะวันออกเฉียงเหนือ','อีสาน'],['ตะวันออก','บูรพา'],['ตะวันออกเฉียงใต้','อาคเนย์'],['ใต้','ทักษิณ'],['ตะวันตกเฉียงใต้','หรดี'],['ตะวันตก','ประจิม'],['ตะวันตกเฉียงเหนือ','พายัพ']];
  const compass=()=>`<svg viewBox="-14 -6 288 272" class="kart cmp" aria-hidden="true"><circle cx="130" cy="130" r="118" fill="#EEF0FF"/><circle cx="130" cy="130" r="84" fill="#fff" stroke="#C9D3E6" stroke-width="3"/>
    ${DIRS.map(([t,s],i)=>{const a=(i*45-90)*Math.PI/180,x=130+Math.cos(a)*102,y=130+Math.sin(a)*102;return `<text x="${x.toFixed(1)}" y="${(y+5).toFixed(1)}" text-anchor="middle" font-size="${i%2?13:16}" font-weight="700" fill="${i?'#2B2F4A':'#E5484D'}">${s}</text>`}).join('')}
    ${[0,45,90,135].map(d=>`<path d="M130 ${d%90?70:52}L138 130L130 ${d%90?190:208}L122 130Z" fill="${d%90?'#C9D3E6':'#8A94B8'}" transform="rotate(${d} 130 130)"/>`).join('')}
    <path d="M130 50L142 130H118Z" fill="#E5484D"/><circle cx="130" cy="130" r="9" fill="#2B2F4A"/><circle cx="130" cy="130" r="4" fill="#FFC93C"/></svg>`;
  return {knot:k=>A[k]?A[k]():'',hand,shake,compass,DIRS}})();
