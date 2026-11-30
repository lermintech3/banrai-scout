/* คัดลอกมาจาก Banrai-Hub/illus.js ผ่าน school-smart-miniapp (+ ฉากลูกเสือ: sdash satt sev saw sac smb sun srep sset simp spromo slead sphoto scert)
   ภาพประกอบการ์ด (รูปแบบปุ่ม "การ์ดภาพประกอบ")
   วาดด้วย SVG ล้วน ไม่ต้องใช้ไฟล์รูป • สีหลักมาจากสีของปุ่มแต่ละปุ่ม
   window.illusArt(icon, color) → สตริง <svg> • ไอคอนที่ไม่มีภาพเฉพาะจะใช้ภาพ "link" */
(function(){
 const hex = c => { c = /^#[0-9a-f]{6}$/i.test(c || "") ? c : "#8A6CFF"; return [1,3,5].map(i => parseInt(c.slice(i, i + 2), 16)); };
 const mix = (c, to, t) => { const a = hex(c), b = hex(to); return "#" + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, "0")).join(""); };

 // สีป๊อปประจำชุด (สไตล์อิลลัสเตรเตอร์สีสด)
 let Y = "#FFC93C"; const P = "#FF6B8B", T = "#22C3A6", B = "#4D7CFE", W = "#FFFFFF", K = "#2B2F4A", S = "#FFD6B8", G = "#C9D3E6";

 const sp = (x, y, s, c, o = 1) => `<path d="M${x} ${y-s}Q${x} ${y} ${x+s} ${y}Q${x} ${y} ${x} ${y+s}Q${x} ${y} ${x-s} ${y}Q${x} ${y} ${x} ${y-s}Z" fill="${c}" opacity="${o}"/>`;
 const shadow = (cx, cy, rx, c) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${(rx * .16).toFixed(1)}" fill="${c}" opacity=".28"/>`;
 const check = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${W}" stroke-width="2.5" opacity=".55"/><path d="M${x-r*.42} ${y+r*.02}l${r*.3} ${r*.3} ${r*.55}-${r*.58}" fill="none" stroke="${W}" stroke-width="${(r*.24).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const kid = (x, y, shirt, hair) =>
  `<path d="M${x-24} ${y+52}V${y+38}A24 22 0 0 1 ${x+24} ${y+38}V${y+52}Z" fill="${shirt}"/>`
  + `<path d="M${x-7} ${y+17}h14l-7 9z" fill="${W}" opacity=".85"/>`
  + `<circle cx="${x}" cy="${y}" r="16" fill="${S}"/>`
  + `<path d="M${x-17} ${y+2}A17 17 0 0 1 ${x+17} ${y+2}Q${x+4} ${y-9} ${x-17} ${y+2}Z" fill="${hair}"/>`
  + `<circle cx="${x-5.5}" cy="${y+4}" r="1.9" fill="${K}"/><circle cx="${x+5.5}" cy="${y+4}" r="1.9" fill="${K}"/>`
  + `<ellipse cx="${x-9.5}" cy="${y+9}" rx="3" ry="2" fill="${P}" opacity=".5"/><ellipse cx="${x+9.5}" cy="${y+9}" rx="3" ry="2" fill="${P}" opacity=".5"/>`
  + `<path d="M${x-3.5} ${y+9.5}q3.5 3.2 7 0" fill="none" stroke="${K}" stroke-width="1.6" stroke-linecap="round"/>`;
 const cube = (x, y, s, c, L) => { const d = s * .28;
  return `<path d="M${x} ${y}l${d}-${d}h${s}l-${d} ${d}z" fill="${mix(c, W, .35)}"/><path d="M${x+s} ${y}l${d}-${d}v${s}l-${d} ${d}z" fill="${mix(c, K, .25)}"/>`
   + `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="${c}"/><rect x="${x+4}" y="${y+4}" width="${s-8}" height="${s-8}" rx="3" fill="none" stroke="${W}" stroke-width="2" opacity=".5"/>`
   + `<text x="${x+s/2}" y="${y+s/2+7}" text-anchor="middle" font-size="${Math.round(s*.52)}" font-weight="800" font-family="Arial,sans-serif" fill="${W}">${L}</text>`; };
 const lines = (x, y, w, n, gap, c) => Array.from({length:n}, (_, i) => `<rect x="${x}" y="${y+i*gap}" width="${i % 2 ? w*.7 : w}" height="4" rx="2" fill="${c}"/>`).join("");
 const pencil = (x, y, rot, len = 62) => `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="0" y="-6" width="${len}" height="12" rx="2" fill="${Y}"/><rect x="0" y="-6" width="${len}" height="4" fill="#FFE08A"/>`
  + `<rect x="${len}" y="-6" width="9" height="12" fill="${G}"/><rect x="${len+9}" y="-6" width="11" height="12" rx="4" fill="${P}"/><path d="M0 -6L-14 0L0 6Z" fill="${S}"/><path d="M-9 -2.2L-14 0L-9 2.2Z" fill="${K}"/></g>`;

 const A = {
  users: (a, d) => kid(124, 58, B, "#5A3A2E") + kid(84, 62, a, "#3B2B3A") + check(46, 44, 13, T) + sp(158, 62, 6, Y) + sp(148, 46, 3.5, W),
  home: (a, d) => shadow(100, 120, 52, d)
   + `<circle cx="48" cy="96" r="18" fill="${T}"/><circle cx="40" cy="84" r="12" fill="${mix(T, W, .2)}"/><rect x="45" y="100" width="6" height="20" rx="2" fill="#9B6A4C"/>`
   + `<rect x="114" y="46" width="10" height="22" fill="${d}"/>`
   + `<rect x="68" y="70" width="64" height="50" rx="3" fill="${W}"/><path d="M60 76L100 42L140 76Z" fill="${a}" stroke="${a}" stroke-width="6" stroke-linejoin="round"/>`
   + `<rect x="91" y="94" width="18" height="26" rx="3" fill="${d}"/><circle cx="105" cy="108" r="1.6" fill="${Y}"/>`
   + `<rect x="74" y="80" width="13" height="13" rx="2" fill="${Y}"/><rect x="113" y="80" width="13" height="13" rx="2" fill="${Y}"/><path d="M80.5 80v13M74 86.5h13M119.5 80v13M113 86.5h13" stroke="${W}" stroke-width="1.6"/>`
   + `<g transform="translate(-6 18)"><path d="M156 52c0-9 7-15 14-15s14 6 14 15c0 11-14 24-14 24s-14-13-14-24z" fill="${P}"/><circle cx="170" cy="52" r="5.5" fill="${W}"/></g>`,
  book: (a, d) => shadow(100, 120, 54, d)
   + `<path d="M100 64Q76 52 50 58V116Q76 108 100 118Q124 108 150 116V58Q124 52 100 64Z" fill="${d}"/>`
   + `<path d="M100 60Q78 48 56 54V110Q78 104 100 114Z" fill="${W}"/><path d="M100 60Q122 48 144 54V110Q122 104 100 114Z" fill="#F3F5FF"/>`
   + `<path d="M66 66q14-3 26 2M66 76q14-3 26 2M66 86q14-3 26 2M66 96q10-2 18 1" fill="none" stroke="${mix(a, W, .5)}" stroke-width="3" stroke-linecap="round"/>`
   + `<path d="M108 68q12-5 26-2M108 78q12-5 26-2M108 88q12-5 26-2" fill="none" stroke="${mix(a, W, .5)}" stroke-width="3" stroke-linecap="round"/>`
   + `<path d="M126 52v26l6-5 6 5V50z" fill="${P}"/>` + sp(52, 36, 7, Y) + sp(150, 32, 5, W) + sp(164, 50, 3, Y),
  edit: (a, d) => shadow(96, 122, 46, d)
   + `<g transform="rotate(-7 92 80)"><rect x="60" y="38" width="64" height="82" rx="7" fill="${W}"/><rect x="60" y="38" width="64" height="14" rx="7" fill="${a}"/><rect x="60" y="45" width="64" height="7" fill="${a}"/>`
   + lines(70, 62, 30, 5, 10, mix(a, W, .72)) + `<circle cx="110" cy="96" r="12" fill="${P}"/><text x="110" y="100.5" text-anchor="middle" font-size="12" font-weight="800" font-family="Arial,sans-serif" fill="${W}">A+</text></g>`
   + pencil(130, 104, -58) + sp(150, 36, 6, Y) + sp(46, 52, 4, W),
  chart: (a, d) => shadow(100, 122, 50, d)
   + `<rect x="56" y="36" width="88" height="80" rx="10" fill="${W}"/><rect x="56" y="36" width="88" height="80" rx="10" fill="none" stroke="${mix(a, W, .6)}" stroke-width="2"/>`
   + `<rect x="68" y="84" width="13" height="22" rx="3" fill="${T}"/><rect x="87" y="70" width="13" height="36" rx="3" fill="${Y}"/><rect x="106" y="76" width="13" height="30" rx="3" fill="${P}"/><rect x="125" y="56" width="11" height="50" rx="3" fill="${a}"/>`
   + `<path d="M66 72L88 56L108 62L132 44" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M124 42h9v9" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`
   + sp(42, 44, 6, Y) + sp(160, 96, 5, W) + sp(158, 34, 3.5, Y),
  file: (a, d) => shadow(100, 122, 44, d)
   + `<path d="M68 34h44l20 20v66H68z" fill="${W}"/><path d="M112 34v20h20z" fill="${mix(a, W, .55)}"/>`
   + `<rect x="78" y="48" width="26" height="6" rx="3" fill="${a}"/>`
   + [62, 78, 94].map(y => `<rect x="78" y="${y}" width="10" height="10" rx="3" fill="${mix(a, W, .75)}"/><rect x="94" y="${y+3}" width="28" height="4" rx="2" fill="${G}"/>`).join("")
   + `<path d="M80 67l2.5 2.5 4.5-5M80 83l2.5 2.5 4.5-5" fill="none" stroke="${a}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`
   + pencil(146, 108, -122, 50) + sp(48, 40, 6, Y) + sp(152, 40, 4, W),
  filecheck: (a, d) => shadow(96, 122, 44, d)
   + `<path d="M62 34h44l20 20v66H62z" fill="${W}"/><path d="M106 34v20h20z" fill="${mix(a, W, .55)}"/>`
   + lines(72, 50, 26, 2, 9, a) + lines(72, 72, 40, 4, 9, G)
   + check(128, 100, 20, T) + sp(150, 40, 7, Y) + sp(44, 56, 4, W) + sp(46, 98, 3.5, Y),
  blocks: (a, d) => shadow(100, 122, 58, d)
   + cube(56, 84, 34, a, "A") + cube(94, 84, 34, Y, "B") + cube(75, 46, 34, P, "C")
   + `<circle cx="150" cy="106" r="14" fill="${T}"/><path d="M136 106a14 14 0 0 0 28 0" fill="${B}"/><path d="M137 100q13 6 26 0" fill="none" stroke="${W}" stroke-width="3"/>`
   + sp(146, 46, 7, Y) + sp(42, 52, 5, W),
  clipboard: (a, d) => shadow(100, 122, 44, d)
   + `<rect x="64" y="38" width="72" height="84" rx="9" fill="${d}"/><rect x="71" y="48" width="58" height="68" rx="5" fill="${W}"/><rect x="86" y="32" width="28" height="12" rx="5" fill="${G}"/>`
   + [58, 76, 94].map((y, i) => `<circle cx="81" cy="${y+4}" r="5" fill="${[T, Y, P][i]}"/>` + [0, 1, 2].map(j => sp(96 + j * 11, y + 4, 4.5, j <= 2 - i ? Y : G)).join("")).join("")
   + `<circle cx="144" cy="44" r="13" fill="${Y}"/><circle cx="140" cy="42" r="1.7" fill="${K}"/><circle cx="148" cy="42" r="1.7" fill="${K}"/><path d="M139 47q5 4 10 0" fill="none" stroke="${K}" stroke-width="1.6" stroke-linecap="round"/>`
   + sp(48, 48, 6, W),
  bookcheck: (a, d) => shadow(100, 122, 56, d)
   + `<rect x="56" y="100" width="88" height="18" rx="4" fill="${T}"/><rect x="132" y="103" width="9" height="12" fill="${W}"/><rect x="66" y="100" width="5" height="18" fill="${W}" opacity=".5"/>`
   + `<rect x="62" y="82" width="80" height="18" rx="4" fill="${Y}"/><rect x="62" y="85" width="9" height="12" fill="${W}"/><rect x="128" y="82" width="5" height="18" fill="${W}" opacity=".5"/>`
   + `<rect x="54" y="64" width="84" height="18" rx="4" fill="${a}"/><rect x="126" y="67" width="9" height="12" fill="${W}"/><rect x="64" y="64" width="5" height="18" fill="${W}" opacity=".5"/>`
   + `<path d="M96 64V40Q108 34 122 40V64Q108 58 96 64ZM96 64V40Q84 34 70 40V64Q84 58 96 64Z" fill="${W}" stroke="${mix(a, K, .2)}" stroke-width="2.5" stroke-linejoin="round"/>`
   + check(150, 44, 13, T) + sp(46, 44, 6, Y) + sp(162, 76, 4, W),
  wrench: (a, d) => shadow(100, 122, 54, d)
   + `<g transform="rotate(-24 84 64)"><rect x="80" y="38" width="9" height="46" rx="4.5" fill="#AEB9CF"/><circle cx="84.5" cy="38" r="11" fill="#AEB9CF"/><rect x="80" y="24" width="9" height="14" fill="${mix(a, W, .78)}"/></g>`
   + `<g transform="rotate(18 120 60)"><rect x="116" y="30" width="7" height="40" rx="2" fill="#AEB9CF"/><rect x="112" y="54" width="15" height="28" rx="6" fill="${P}"/></g>`
   + `<rect x="54" y="74" width="92" height="46" rx="8" fill="${a}"/><rect x="54" y="74" width="92" height="14" rx="6" fill="${d}"/><rect x="92" y="82" width="16" height="12" rx="3" fill="${Y}"/>`
   + `<path d="M80 74v-8a4 4 0 0 1 4-4h32a4 4 0 0 1 4 4v8" fill="none" stroke="${K}" stroke-width="4" opacity=".7"/>`
   + sp(42, 44, 6, Y) + sp(160, 42, 5, W),
  calendar: (a, d) => shadow(100, 122, 46, d)
   + `<rect x="58" y="42" width="84" height="78" rx="11" fill="${W}"/><path d="M58 53a11 11 0 0 1 11-11h62a11 11 0 0 1 11 11v11H58z" fill="${a}"/>`
   + `<rect x="74" y="34" width="7" height="18" rx="3.5" fill="${K}"/><rect x="119" y="34" width="7" height="18" rx="3.5" fill="${K}"/>`
   + [0, 1, 2].map(r => [0, 1, 2, 3].map(c => (r === 1 && c === 2) ? "" : `<rect x="${68 + c*17}" y="${72 + r*15}" width="11" height="9" rx="3" fill="${mix(a, W, .78)}"/>`).join("")).join("")
   + `<circle cx="107.5" cy="91.5" r="9" fill="${P}"/>` + sp(107.5, 91.5, 5, W)
   + sp(46, 46, 6, Y) + sp(158, 40, 5, Y) + sp(162, 100, 3.5, W),
  calendarcheck: (a, d) => shadow(96, 122, 44, d)
   + `<rect x="52" y="44" width="80" height="76" rx="11" fill="${W}"/><path d="M52 55a11 11 0 0 1 11-11h58a11 11 0 0 1 11 11v10H52z" fill="${a}"/>`
   + `<rect x="68" y="36" width="7" height="17" rx="3.5" fill="${K}"/><rect x="109" y="36" width="7" height="17" rx="3.5" fill="${K}"/>`
   + [0, 1, 2].map(r => [0, 1, 2, 3].map(c => `<rect x="${62 + c*16}" y="${73 + r*14}" width="10" height="8" rx="3" fill="${mix(a, W, .78)}"/>`).join("")).join("")
   + check(132, 104, 17, T)
   + `<path d="M140 46l30-12-10 28-7-9z" fill="${Y}"/><path d="M153 53l17-19-16 26z" fill="${mix(Y, K, .2)}"/><path d="M136 52q-10 4-18-2" fill="none" stroke="${W}" stroke-width="2.4" stroke-dasharray="3 4" stroke-linecap="round"/>`
   + sp(40, 52, 5, W),
  school: (a, d) => shadow(100, 122, 60, d)
   + `<circle cx="38" cy="100" r="14" fill="${T}"/><rect x="35" y="106" width="6" height="14" rx="2" fill="#9B6A4C"/><circle cx="164" cy="102" r="12" fill="${mix(T, W, .2)}"/><rect x="161" y="106" width="6" height="14" rx="2" fill="#9B6A4C"/>`
   + `<rect x="54" y="66" width="92" height="54" rx="3" fill="${W}"/><path d="M48 70L100 40L152 70Z" fill="${a}" stroke="${a}" stroke-width="6" stroke-linejoin="round"/>`
   + `<circle cx="100" cy="58" r="8" fill="${W}"/><path d="M100 53v5l3.5 2" fill="none" stroke="${K}" stroke-width="1.8" stroke-linecap="round"/>`
   + `<rect x="99" y="16" width="2.5" height="26" fill="${K}"/><path d="M101.5 17h18l-5 5 5 5h-18z" fill="${P}"/>`
   + [62, 80, 112, 130].map(x => `<rect x="${x}" y="76" width="10" height="11" rx="2" fill="${Y}"/>`).join("")
   + `<rect x="90" y="96" width="20" height="24" rx="3" fill="${d}"/><rect x="62" y="96" width="10" height="11" rx="2" fill="${Y}"/><rect x="130" y="96" width="10" height="11" rx="2" fill="${Y}"/>`
   + sp(162, 46, 5, W),
  globe: (a, d) => shadow(100, 122, 40, d)
   + `<circle cx="100" cy="76" r="36" fill="${B}"/><path d="M76 56q10-6 18 0t4 12-12 8-6 10-10-4q-4-12 6-26zM112 46q14 4 20 16-6 4-12 0t-12 4-4-10 8-10zM108 92q10-6 18 0-2 10-12 14-8-6-6-14z" fill="${T}"/>`
   + `<path d="M78 50a36 36 0 0 1 22-10" fill="none" stroke="${W}" stroke-width="4" stroke-linecap="round" opacity=".55"/>`
   + `<ellipse cx="100" cy="76" rx="56" ry="14" fill="none" stroke="${Y}" stroke-width="4" transform="rotate(-16 100 76)"/><circle cx="150" cy="58" r="6" fill="${P}"/>`
   + sp(46, 40, 6, W) + sp(160, 104, 5, Y),
  link: (a, d) => shadow(100, 122, 46, d)
   + `<rect x="56" y="58" width="58" height="30" rx="15" fill="none" stroke="${a}" stroke-width="11" transform="rotate(-35 85 73)"/>`
   + `<rect x="88" y="58" width="58" height="30" rx="15" fill="none" stroke="${Y}" stroke-width="11" transform="rotate(-35 117 73)"/>`
   + sp(52, 40, 7, Y) + sp(150, 36, 5, W) + sp(156, 102, 4, P),
  megaphone: (a, d) => shadow(96, 122, 46, d)
   + `<path d="M60 64h18l44-24v72L78 88H60a6 6 0 0 1-6-6V70a6 6 0 0 1 6-6z" fill="${a}"/><rect x="118" y="38" width="12" height="76" rx="6" fill="${d}"/>`
   + `<path d="M64 88l6 26h12l-4-26" fill="${G}"/><rect x="60" y="64" width="18" height="24" fill="${W}" opacity=".35"/>`
   + `<path d="M142 62q8 14 0 28M152 54q14 22 0 44" fill="none" stroke="${Y}" stroke-width="5" stroke-linecap="round"/>` + sp(44, 46, 6, W) + sp(160, 36, 5, P),
  bell: (a, d) => shadow(100, 122, 40, d)
   + `<path d="M72 98c6-6 4-18 6-30 3-16 12-24 22-24s19 8 22 24c2 12 0 24 6 30z" fill="${Y}"/><path d="M84 66c2-10 6-14 12-16" fill="none" stroke="${W}" stroke-width="4" stroke-linecap="round" opacity=".7"/>`
   + `<rect x="66" y="96" width="68" height="9" rx="4.5" fill="${mix(Y, K, .15)}"/><circle cx="100" cy="112" r="7" fill="${a}"/><circle cx="100" cy="40" r="5" fill="${mix(Y, K, .15)}"/>`
   + `<path d="M52 56q-6 12 0 24M142 56q6 12 0 24M42 50q-10 18 0 36M152 50q10 18 0 36" fill="none" stroke="${W}" stroke-width="4" stroke-linecap="round"/>` + sp(160, 34, 5, P),
  camera: (a, d) => shadow(100, 122, 50, d)
   + `<rect x="78" y="44" width="28" height="14" rx="4" fill="${d}"/><rect x="52" y="54" width="96" height="62" rx="12" fill="${a}"/><rect x="52" y="64" width="96" height="10" fill="${d}" opacity=".35"/>`
   + `<circle cx="100" cy="86" r="22" fill="${W}"/><circle cx="100" cy="86" r="16" fill="${K}"/><circle cx="100" cy="86" r="9" fill="${B}"/><circle cx="95" cy="81" r="4" fill="${W}" opacity=".85"/>`
   + `<rect x="128" y="62" width="12" height="7" rx="3" fill="${Y}"/>` + sp(158, 42, 7, Y) + sp(44, 48, 5, W),
  wallet: (a, d) => shadow(100, 122, 52, d)
   + `<rect x="62" y="44" width="62" height="38" rx="6" fill="${Y}" transform="rotate(-10 93 63)"/><rect x="70" y="46" width="40" height="6" fill="${K}" opacity=".7" transform="rotate(-10 93 63)"/>`
   + `<rect x="52" y="62" width="96" height="56" rx="12" fill="${a}"/><path d="M110 78h40v24h-40a12 12 0 0 1 0-24z" fill="${d}"/><circle cx="114" cy="90" r="5" fill="${Y}"/>`
   + `<circle cx="160" cy="114" r="10" fill="${Y}"/><circle cx="160" cy="114" r="6" fill="none" stroke="${mix(Y, K, .2)}" stroke-width="2"/><circle cx="44" cy="112" r="8" fill="${Y}"/>`
   + sp(158, 46, 6, W) + sp(42, 48, 5, Y),
  truck: (a, d) => shadow(100, 122, 62, d)
   + `<rect x="40" y="54" width="76" height="52" rx="6" fill="${a}"/><path d="M116 70h24l16 18v18h-40z" fill="${Y}"/><path d="M122 76h16l10 12h-26z" fill="${W}" opacity=".85"/>`
   + `<rect x="50" y="66" width="30" height="5" rx="2.5" fill="${W}" opacity=".7"/><rect x="50" y="76" width="20" height="5" rx="2.5" fill="${W}" opacity=".7"/>`
   + [62, 134].map(x => `<circle cx="${x}" cy="108" r="11" fill="${K}"/><circle cx="${x}" cy="108" r="4.5" fill="${G}"/>`).join("")
   + `<path d="M28 70h-12M30 82h-18M28 94h-10" stroke="${W}" stroke-width="3.5" stroke-linecap="round"/>` + sp(160, 44, 6, Y),
  utensils: (a, d) => shadow(100, 122, 48, d)
   + `<circle cx="100" cy="80" r="38" fill="${W}"/><circle cx="100" cy="80" r="28" fill="${mix(a, W, .82)}"/>`
   + `<circle cx="92" cy="76" r="9" fill="${P}"/><circle cx="108" cy="72" r="7" fill="${T}"/><circle cx="104" cy="88" r="8" fill="${Y}"/>`
   + `<rect x="46" y="44" width="5" height="70" rx="2.5" fill="#AEB9CF"/><path d="M40 42v18a8.5 8.5 0 0 0 17 0V42" fill="none" stroke="#AEB9CF" stroke-width="4" stroke-linecap="round"/>`
   + `<rect x="150" y="70" width="5" height="46" rx="2.5" fill="#AEB9CF"/><ellipse cx="152.5" cy="58" rx="9" ry="14" fill="#AEB9CF"/>` + sp(150, 32, 5, Y),
  star: (a, d) => shadow(100, 122, 40, d)
   + `<path d="M100 32l14 28 31 4-22 22 5 31-28-14-28 14 5-31-22-22 31-4z" fill="${Y}" stroke="${Y}" stroke-width="6" stroke-linejoin="round"/>`
   + `<circle cx="91" cy="78" r="2.6" fill="${K}"/><circle cx="109" cy="78" r="2.6" fill="${K}"/><path d="M93 86q7 6 14 0" fill="none" stroke="${K}" stroke-width="2.2" stroke-linecap="round"/>`
   + `<ellipse cx="84" cy="85" rx="4" ry="2.5" fill="${P}" opacity=".55"/><ellipse cx="116" cy="85" rx="4" ry="2.5" fill="${P}" opacity=".55"/>`
   + sp(44, 44, 7, W) + sp(158, 40, 6, P) + sp(160, 98, 4, W),
  heart: (a, d) => shadow(100, 122, 40, d)
   + `<path d="M100 114S56 88 56 60a22 22 0 0 1 44-6 22 22 0 0 1 44 6c0 28-44 54-44 54z" fill="${P}"/><path d="M68 58a12 12 0 0 1 12-12" fill="none" stroke="${W}" stroke-width="5" stroke-linecap="round" opacity=".6"/>`
   + `<path d="M152 50s-10-6-10-12a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 6-10 12-10 12z" fill="${Y}"/><path d="M44 92s-8-5-8-10a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 5-8 10-8 10z" fill="${W}"/>` + sp(150, 96, 5, W),
  mail: (a, d) => shadow(100, 122, 52, d)
   + `<rect x="74" y="34" width="52" height="50" rx="4" fill="${W}"/>` + lines(82, 44, 36, 3, 9, mix(a, W, .6))
   + `<path d="M52 66l48 30 48-30v46a6 6 0 0 1-6 6H58a6 6 0 0 1-6-6z" fill="${a}"/><path d="M52 112l38-26M148 112l-38-26" stroke="${d}" stroke-width="3"/>`
   + `<path d="M52 66l48 30 48-30" fill="none" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>`
   + `<path d="M160 50s-9-6-9-11a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1c0 5-9 11-9 11z" fill="${P}"/>` + sp(42, 48, 6, Y),
  folder: (a, d) => shadow(100, 122, 54, d)
   + `<path d="M50 50a6 6 0 0 1 6-6h26l8 8h54a6 6 0 0 1 6 6v58H50z" fill="${d}"/>`
   + `<rect x="62" y="40" width="58" height="50" rx="4" fill="${W}" transform="rotate(-6 91 65)"/><rect x="78" y="44" width="58" height="46" rx="4" fill="#F3F5FF" transform="rotate(5 107 67)"/>`
   + `<path d="M46 70a6 6 0 0 1 6-6h96a6 6 0 0 1 6 6l-4 44a6 6 0 0 1-6 6H56a6 6 0 0 1-6-6z" fill="${a}"/><rect x="88" y="82" width="24" height="6" rx="3" fill="${W}" opacity=".6"/>`
   + sp(160, 42, 6, Y) + sp(40, 48, 5, W),
  shield: (a, d) => shadow(100, 122, 40, d)
   + `<path d="M100 30l38 14v28c0 24-16 40-38 48-22-8-38-24-38-48V44z" fill="${a}"/><path d="M100 30l38 14v28c0 24-16 40-38 48z" fill="${d}" opacity=".35"/>`
   + `<path d="M84 74l11 11 22-22" fill="none" stroke="${W}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`
   + sp(46, 44, 7, Y) + sp(156, 42, 5, W) + sp(158, 96, 4, Y),
  laptop: (a, d) => shadow(100, 122, 64, d)
   + `<rect x="56" y="40" width="88" height="62" rx="7" fill="${K}"/><rect x="62" y="46" width="76" height="50" rx="3" fill="${mix(a, W, .85)}"/>`
   + `<rect x="62" y="46" width="76" height="10" fill="${a}"/><rect x="70" y="80" width="9" height="10" rx="2" fill="${T}"/><rect x="83" y="70" width="9" height="20" rx="2" fill="${Y}"/><rect x="96" y="74" width="9" height="16" rx="2" fill="${P}"/>`
   + `<rect x="112" y="64" width="18" height="4" rx="2" fill="${G}"/><rect x="112" y="72" width="14" height="4" rx="2" fill="${G}"/>`
   + `<path d="M40 102h120l-8 12H48z" fill="${G}"/><rect x="86" y="102" width="28" height="4" rx="2" fill="#AEB9CF"/>` + sp(160, 36, 6, Y) + sp(40, 50, 5, W),
  trophy: (a, d) => shadow(100, 122, 36, d)
   + `<path d="M72 46H58v8a16 16 0 0 0 18 16M128 46h14v8a16 16 0 0 1-18 16" fill="none" stroke="${mix(Y, K, .12)}" stroke-width="6"/>`
   + `<path d="M70 36h60v22a30 30 0 0 1-60 0z" fill="${Y}"/><path d="M80 42v14a20 20 0 0 0 8 16" fill="none" stroke="${W}" stroke-width="4" stroke-linecap="round" opacity=".6"/>`
   + `<rect x="94" y="86" width="12" height="16" fill="${mix(Y, K, .12)}"/><rect x="76" y="100" width="48" height="18" rx="4" fill="${a}"/>` + sp(100, 58, 9, W)
   + sp(46, 42, 7, Y) + sp(156, 40, 6, P) + sp(160, 100, 4, W),
  gear: (a, d) => shadow(100, 122, 50, d)
   + `<circle cx="86" cy="76" r="26" fill="none" stroke="${a}" stroke-width="10" stroke-dasharray="9 7.3"/><circle cx="86" cy="76" r="22" fill="${a}"/><circle cx="86" cy="76" r="9" fill="${mix(a, W, .82)}"/>`
   + `<circle cx="132" cy="50" r="16" fill="none" stroke="${Y}" stroke-width="8" stroke-dasharray="6.5 6"/><circle cx="132" cy="50" r="13" fill="${Y}"/><circle cx="132" cy="50" r="5" fill="${W}"/>`
   + sp(46, 44, 6, W) + sp(150, 100, 5, P)
 };

 /* ===== ฉากเรื่องราว (การ์ดแนวนอน 200×95) ===== */
 const WD = "#E2A86B", WL = "#F2C48D", WK = "#B9845A", GR = "#6CCB8F", GL = "#A8E6B8";
 const SK = [S, "#F1C29A", "#E0A47E"], HR = ["#3B2B3A", "#5A3A2E", "#2B2F4A", "#7A4A2E"];
 // คน: พิกัดเฉพาะตัว (เท้าอยู่ y=0 สูง 56) • aL/aR = จุดข้อศอก/มือ • hs = ทรงผม short|long|bun|cap
 const person = o => {
  const sk = o.skin || S, sh = o.shirt, pa = o.pants || K, hr = o.hair || HR[0];
  const aL = o.aL || [[-10.5,-28],[-10.5,-21]], aR = o.aR || [[10.5,-28],[10.5,-21]];
  const arm = (sx, pts) => `<path d="M${sx} -36.5L${pts.map(p => p.join(" ")).join("L")}" fill="none" stroke="${sh}" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>`;
  const hand = pts => { const p = pts[pts.length - 1]; return `<circle cx="${p[0]}" cy="${p[1]}" r="2.3" fill="${sk}"/>`; };
  let g = "";
  if(o.hs === "long") g += `<path d="M-9.6 -48Q-10.6 -35 -7 -33.5H7Q10.6 -35 9.6 -48Z" fill="${hr}"/>`;
  if(o.hs === "bun") g += `<circle cx="0" cy="-57.5" r="4.3" fill="${hr}"/>`;
  if(o.back) g += o.back;
  if(!o.noLegs){
   g += o.skirt ? `<rect x="-5.5" y="-15" width="3.6" height="14" fill="${sk}"/><rect x="1.9" y="-15" width="3.6" height="14" fill="${sk}"/><path d="M-8.5 -20L-10.5 -10H10.5L8.5 -20Z" fill="${pa}"/>`
    : `<rect x="-7" y="-19.5" width="6" height="18.5" rx="1.5" fill="${pa}"/><rect x="1" y="-19.5" width="6" height="18.5" rx="1.5" fill="${pa}"/>`;
   g += `<ellipse cx="-4.3" cy="-1" rx="4.3" ry="2" fill="${K}"/><ellipse cx="4.3" cy="-1" rx="4.3" ry="2" fill="${K}"/>`;
  }
  g += `<rect x="-2.3" y="-42" width="4.6" height="3.5" fill="${sk}"/><path d="M-9 -36.5Q-9 -40 -5.5 -40H5.5Q9 -40 9 -36.5L8 -18.5H-8Z" fill="${sh}"/><path d="M-3 -40L0 -36.8 3 -40Z" fill="${W}" opacity=".85"/>`;
  g += `<circle cx="0" cy="-48" r="8.4" fill="${sk}"/>`;
  g += o.hs === "cap" ? `<path d="M-8.9 -49A8.9 8.9 0 0 1 8.9 -49Z" fill="${o.capC || B}"/><rect x="-1" y="-50.5" width="13" height="2.6" rx="1.3" fill="${o.capC || B}"/>`
   : `<path d="M-9 -47A9 9 0 0 1 9 -47Q2.1 -52.8 -9 -47Z" fill="${hr}"/>`;
  g += `<circle cx="-3" cy="-46.6" r="1.1" fill="${K}"/><circle cx="3" cy="-46.6" r="1.1" fill="${K}"/><ellipse cx="-5.4" cy="-43.6" rx="1.7" ry="1.05" fill="${P}" opacity=".5"/><ellipse cx="5.4" cy="-43.6" rx="1.7" ry="1.05" fill="${P}" opacity=".5"/>`
   + `<path d="M-2.1 -43.6q2.1 ${o.open ? 2.6 : 1.7} 4.2 0" fill="${o.open ? "#C0395A" : "none"}" stroke="${K}" stroke-width=".9" stroke-linecap="round"/>`;
  g += arm(-7, aL) + arm(7, aR) + (o.hold || "") + hand(aL) + hand(aR);
  return g;
 };
 const at = (x, y, sc, flip, g) => `<g transform="translate(${x} ${y}) scale(${flip ? -sc : sc} ${sc})">${g}</g>`;
 const room = (a, floor = 84) => `<rect width="200" height="95" fill="${mix(a, W, .6)}"/><circle cx="34" cy="8" r="40" fill="${W}" opacity=".18"/><rect y="${floor}" width="200" height="${95 - floor}" fill="${mix(a, "#FFB85C", .3)}"/><rect y="${floor - 1.5}" width="200" height="2" fill="${mix(a, K, .12)}"/>`;
 const sky = (a, sun = [130, 15]) => `<rect width="200" height="95" fill="${mix(a, W, .58)}"/><circle cx="${sun[0]}" cy="${sun[1]}" r="8" fill="${Y}" opacity=".95"/>`
  + `<path d="M58 30a6 6 0 0 1 11-3 5 5 0 0 1 6 5H52a4 4 0 0 1 6-2z" fill="${W}" opacity=".9"/><path d="M170 42a5 5 0 0 1 9-2 4 4 0 0 1 5 4h-18a3.5 3.5 0 0 1 4-2z" fill="${W}" opacity=".85"/>`
  + `<path d="M0 72Q40 58 90 68T200 64V95H0Z" fill="#7EE08F"/><rect y="84" width="200" height="11" fill="#2FBF6A"/>`;
 const tree = (x, y, r = 11) => `<rect x="${x-2}" y="${y}" width="4" height="${86 - y}" rx="1.5" fill="#9B6A4C"/><circle cx="${x}" cy="${y - r*.4}" r="${r}" fill="#4CC38A"/><circle cx="${x - r*.6}" cy="${y + r*.2}" r="${r*.7}" fill="#3FB07B"/>`;
 const sdesk = (x, y = 70) => `<rect x="${x-15}" y="${y}" width="30" height="4" rx="1" fill="${WL}"/><rect x="${x-13}" y="${y+4}" width="26" height="${88-y-4}" fill="${WD}"/>`;
 const desk = (x1, x2, y = 64) => `<rect x="${x1}" y="${y}" width="${x2-x1}" height="4.5" rx="1.5" fill="${WL}"/><rect x="${x1+3}" y="${y+4.5}" width="${x2-x1-6}" height="${88-y-4}" fill="${WD}"/><rect x="${x1+8}" y="${y+10}" width="${x2-x1-16}" height="2" rx="1" fill="${WK}" opacity=".5"/>`;
 const bubble = (x, y, c = T) => `<circle cx="${x}" cy="${y}" r="5.2" fill="${c}"/><path d="M${x-2.2} ${y}l1.6 1.6 3-3.4" fill="none" stroke="${W}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`;
 const openBook = (c, y = -33) => `<path d="M0 ${y}Q-6 ${y-3} -12 ${y-1}V${y+9}Q-6 ${y+7} 0 ${y+10}Q6 ${y+7} 12 ${y+9}V${y-1}Q6 ${y-3} 0 ${y}Z" fill="${W}" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"/><path d="M0 ${y}V${y+10}" stroke="${c}" stroke-width="1"/>`;
 const tablet = `<rect x="9" y="-40" width="11" height="15" rx="1.6" fill="${K}"/><rect x="10.3" y="-38.7" width="8.4" height="12.4" rx="1" fill="${W}"/><path d="M11.6 -35h5.6M11.6 -31.5h5.6M11.6 -28h3.6" stroke="${G}" stroke-width="1.2"/>`;
 const confetti = (pts) => pts.map(([x, y, c, r], i) => i % 2 ? `<rect x="${x}" y="${y}" width="3" height="1.6" rx=".6" fill="${c}" transform="rotate(${r} ${x} ${y})"/>` : `<circle cx="${x}" cy="${y}" r="1.4" fill="${c}"/>`).join("");
 const shelf = (x, y, w, h, n) => { let g = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${WK}"/><rect x="${x+2.5}" y="${y+2.5}" width="${w-5}" height="${h-5}" fill="${mix(WK, W, .55)}"/>`;
  const rows = n, rh = (h - 5) / rows, cs = [P, Y, T, B, "#8B5CF6", "#FF8A3D"];
  for(let r = 0; r < rows; r++){ let bx = x + 4, k = r * 2; const by = y + 2.5 + (r + 1) * rh;
   while(bx < x + w - 7){ const bw = 3 + (k % 3), bh = rh - 3 - (k % 2) * 2; g += `<rect x="${bx}" y="${by - bh}" width="${bw}" height="${bh}" rx=".6" fill="${cs[k % 6]}"/>`; bx += bw + .8; k++; }
   g += `<rect x="${x+2.5}" y="${by - .8}" width="${w-5}" height="2" fill="${WK}"/>`; }
  return g; };

 const SC = {
  users: (a, d) => room(a)
   + `<rect x="112" y="11" width="80" height="42" rx="3" fill="#C99A63"/><rect x="115" y="14" width="74" height="36" rx="2" fill="#2E5E4E"/>`
   + [22, 31, 40].map(y => `<path d="M120 ${y}l2.3 2.3 4-4.6" fill="none" stroke="${W}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><rect x="130" y="${y-1}" width="${y === 31 ? 22 : 32}" height="2.2" rx="1.1" fill="${W}" opacity=".75"/>`).join("")
   + at(166, 88, 1, true, person({shirt:a, pants:d, skirt:true, hs:"long", hair:HR[1], aR:[[11,-30],[12,-33]], hold:tablet}))
   + at(26, 92, .66, false, person({shirt:B, pants:K, hair:HR[0]}))
   + at(60, 92, .66, false, person({shirt:P, pants:K, hs:"bun", hair:HR[3], skin:SK[1], open:true, aR:[[11,-44],[12,-57]]}))
   + at(94, 92, .66, false, person({shirt:Y, pants:K, hair:HR[2], skin:SK[2], open:true, aR:[[11,-44],[12,-57]]}))
   + sdesk(26) + sdesk(60) + sdesk(94) + bubble(70, 42) + bubble(104, 42),
  home: (a, d) => sky(a, [118, 16]) + tree(20, 58, 12) + tree(44, 66, 8)
   + `<path d="M154 84Q126 89 96 95H128Q144 90 164 84Z" fill="#F3E3C3"/>`
   + `<rect x="140" y="52" width="46" height="33" fill="${W}"/><path d="M134 55L163 31L192 55Z" fill="${a}" stroke="${a}" stroke-width="4" stroke-linejoin="round"/><rect x="171" y="60" width="9" height="9" rx="1.5" fill="${Y}"/><path d="M175.5 60v9M171 64.5h9" stroke="${W}" stroke-width="1.2"/>`
   + `<rect x="148" y="64" width="13" height="21" rx="2" fill="${d}"/>`
   + at(152, 88, .92, true, person({shirt:P, pants:K, skirt:true, hs:"bun", hair:HR[0], skin:SK[1], open:true, aR:[[11,-42],[14,-52]]}))
   + at(106, 89, 1, false, person({shirt:a, pants:K, hair:HR[2], open:true, aR:[[12,-42],[15,-51]], aL:[[-10,-28],[-12,-22]], hold:`<rect x="-17" y="-23" width="9" height="10" rx="1.5" fill="${d}"/><path d="M-15 -23v-2.5h5v2.5" fill="none" stroke="${d}" stroke-width="1.2"/>`}))
   + `<path d="M130 44s-4-2.6-4-5.2a2 2 0 0 1 4-.6 2 2 0 0 1 4 .6c0 2.6-4 5.2-4 5.2z" fill="${P}"/>`,
  book: (a, d) => room(a) + shelf(138, 14, 54, 70, 3)
   + `<rect x="30" y="74" width="14" height="12" rx="2" fill="${d}"/><path d="M37 74c-6-6-9-14-4-20 3 5 4 12 4 20zM37 74c4-8 10-12 15-11-2 6-8 10-15 11zM37 74c-6-3-12-2-14 2 5 2 10 1 14-2z" fill="#3FB07B"/>`
   + `<rect x="62" y="80" width="22" height="4" rx="1" fill="${P}"/><rect x="64" y="76" width="18" height="4" rx="1" fill="${T}"/><rect x="61" y="72" width="20" height="4" rx="1" fill="${Y}"/>`
   + at(108, 88, 1, false, person({shirt:a, pants:d, skirt:true, hs:"long", hair:HR[0], aL:[[-9,-29],[-8,-32]], aR:[[9,-29],[8,-32]], hold:openBook(d, -35)}))
   + `<circle cx="124" cy="33" r="4.5" fill="${Y}"/><rect x="122.3" y="37" width="3.4" height="2.6" rx=".8" fill="${G}"/><path d="M124 25v-3M130 28l2-2M118 28l-2-2" stroke="${Y}" stroke-width="1.4" stroke-linecap="round"/>`,
  edit: (a, d) => room(a)
   + `<rect x="18" y="30" width="38" height="32" rx="2" fill="${W}"/><rect x="21" y="33" width="15" height="12" fill="${mix(B, W, .7)}"/><rect x="38" y="33" width="15" height="12" fill="${mix(B, W, .7)}"/><rect x="21" y="47" width="15" height="12" fill="${mix(B, W, .7)}"/><rect x="38" y="47" width="15" height="12" fill="${mix(B, W, .7)}"/>`
   + at(150, 92, 1, false, person({shirt:a, pants:K, hair:HR[1], skin:SK[1], aR:[[12,-27],[16,-22]], aL:[[-12,-27],[-16,-24]]}))
   + desk(78, 196)
   + `<rect x="104" y="44" width="28" height="19" rx="2" fill="${K}"/><rect x="106" y="46" width="24" height="15" rx="1" fill="${W}"/><rect x="109" y="54" width="3.5" height="5" fill="${T}"/><rect x="114" y="50" width="3.5" height="9" fill="${Y}"/><rect x="119" y="52" width="3.5" height="7" fill="${P}"/><rect x="124" y="48" width="3.5" height="11" fill="${a}"/><path d="M100 64h36l-3-2.2h-30z" fill="${G}"/>`
   + `<path d="M158 64l4-7h22l-4 7z" fill="${W}"/><path d="M164 60h12" stroke="${G}" stroke-width="1"/>` + `<g transform="translate(184 60) scale(.38)">${pencil(0, 0, -150, 40)}</g>`
   + `<circle cx="180" cy="40" r="7.5" fill="${P}"/><text x="180" y="42.6" text-anchor="middle" font-size="7.5" font-weight="800" font-family="Arial,sans-serif" fill="${W}">A+</text>`,
  chart: (a, d) => room(a)
   + `<rect x="96" y="10" width="92" height="52" rx="3" fill="${G}"/><rect x="99" y="13" width="86" height="46" rx="2" fill="${W}"/>`
   + `<rect x="108" y="40" width="10" height="14" rx="1.5" fill="${T}"/><rect x="124" y="32" width="10" height="22" rx="1.5" fill="${Y}"/><rect x="140" y="36" width="10" height="18" rx="1.5" fill="${P}"/><rect x="156" y="24" width="10" height="30" rx="1.5" fill="${a}"/>`
   + `<path d="M106 30L126 22L144 26L170 17" fill="none" stroke="${K}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M164 16h6.5v6.5" fill="none" stroke="${K}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`
   + `<rect x="138" y="62" width="4" height="22" fill="${G}"/>`
   + at(72, 88, 1, false, person({shirt:a, pants:d, skirt:true, hs:"bun", hair:HR[2], skin:SK[1], open:true, aR:[[13,-39],[22,-46]], hold:`<path d="M22 -46L38 -60" stroke="#9B6A4C" stroke-width="1.6" stroke-linecap="round"/>`}))
   + `<circle cx="28" cy="88" r="8" fill="${HR[0]}"/><ellipse cx="28" cy="97" rx="13" ry="7" fill="${B}"/><circle cx="160" cy="90" r="8" fill="${HR[3]}"/><ellipse cx="160" cy="99" rx="13" ry="7" fill="${P}"/>`,
  file: (a, d) => room(a)
   + `<rect x="16" y="50" width="48" height="2.5" rx="1" fill="${WK}"/>` + [P, Y, T, B, a, "#8B5CF6"].map((c, i) => `<rect x="${19 + i*7}" y="${33 + (i % 2) * 2}" width="6" height="${17 - (i % 2) * 2}" rx="1" fill="${c}"/>`).join("")
   + `<circle cx="146" cy="26" r="8" fill="${W}" stroke="${G}" stroke-width="1.6"/><path d="M146 21v5l3.5 2" fill="none" stroke="${K}" stroke-width="1.3" stroke-linecap="round"/>`
   + at(108, 89, 1, false, person({shirt:a, pants:K, hs:"long", hair:HR[1], aR:[[12,-30],[19,-31]], aL:[[-12,-28],[-14,-24]]}))
   + desk(70, 196)
   + `<path d="M124 64l5-9h26l-5 9z" fill="${W}"/><path d="M130 58.5h3M135 58.5h14M128 61.5h3M133 61.5h14" stroke="${G}" stroke-width="1.1"/>` + `<g transform="translate(130 59) scale(.38)">${pencil(0, 0, -150, 40)}</g>`
   + `<rect x="166" y="54" width="26" height="10" rx="1" fill="${W}" stroke="${G}" stroke-width="1"/><rect x="168" y="50" width="26" height="4" rx="1" fill="${mix(a, W, .5)}"/><rect x="165" y="46" width="26" height="4" rx="1" fill="${W}" stroke="${G}" stroke-width="1"/>`,
  filecheck: (a, d) => room(a)
   + `<path d="M0 6Q100 22 200 6" fill="none" stroke="${G}" stroke-width="1"/>` + [[14,9,P],[34,12,Y],[54,14,T],[74,15.5,B],[94,16,a],[114,16,P],[134,15,Y],[154,13.5,T],[174,11,B]].map(([x, y, c]) => `<path d="M${x-5} ${y}h10l-5 8z" fill="${c}"/>`).join("")
   + at(52, 88, .92, false, person({shirt:T, pants:K, hair:HR[1], skin:SK[1], open:true, aL:[[-11,-42],[-13,-52]], aR:[[11,-42],[13,-52]]}))
   + at(108, 88, .78, false, person({shirt:a, pants:K, hs:"bun", hair:HR[0], open:true, aL:[[-8,-48],[-8,-53]], aR:[[8,-48],[8,-53]], hold:`<rect x="-12" y="-71" width="24" height="17" rx="1.5" fill="${W}" stroke="${G}" stroke-width="1"/><path d="M-8 -66h10M-8 -62h7" stroke="${G}" stroke-width="1.4"/><circle cx="6" cy="-60" r="4" fill="${T}"/><path d="M4.3 -60l1.2 1.2 2.4-2.6" fill="none" stroke="${W}" stroke-width="1.2" stroke-linecap="round"/>`}))
   + at(160, 88, 1, true, person({shirt:d, pants:K, skirt:true, hs:"long", hair:HR[2], skin:SK[2], open:true, aL:[[-7,-30],[0,-33]], aR:[[7,-30],[1,-34]]}))
   + confetti([[80,30,P,20],[134,28,Y,-30],[94,22,T,0],[146,40,B,40],[70,44,Y,0],[128,46,P,60],[184,34,T,0],[30,30,Y,-20]]),
  blocks: (a, d) => room(a)
   + [["A",P],["B",Y],["C",T],["D",B]].map(([L, c], i) => `<rect x="${20 + i*14}" y="${34 + (i % 2) * 3}" width="11" height="11" rx="2" fill="${c}"/><text x="${25.5 + i*14}" y="${42.5 + (i % 2) * 3}" text-anchor="middle" font-size="8" font-weight="800" font-family="Arial,sans-serif" fill="${W}">${L}</text>`).join("")
   + `<ellipse cx="95" cy="89" rx="62" ry="5" fill="${P}" opacity=".3"/>`
   + cube(108, 75, 12, a, "A") + cube(122, 75, 12, Y, "B") + cube(115, 61, 12, P, "C")
   + `<circle cx="58" cy="82" r="6" fill="${T}"/><path d="M52 82a6 6 0 0 0 12 0" fill="${B}"/>`
   + at(88, 88, .62, false, person({shirt:B, pants:K, hair:HR[1], skin:SK[1], open:true, aR:[[12,-34],[22,-38]]}))
   + at(168, 88, 1, true, person({shirt:a, pants:d, skirt:true, hs:"bun", hair:HR[0], aR:[[11,-30],[12,-33]], hold:tablet})),
  clipboard: (a, d) => room(a)
   + `<rect x="16" y="28" width="52" height="40" rx="2" fill="${W}" stroke="${G}" stroke-width="1"/>` + [0, 1, 2].map(r => `<circle cx="23" cy="${37 + r*11}" r="3" fill="${[P, T, B][r]}"/>` + [0, 1, 2, 3].map(c => sp(33 + c*9, 37 + r*11, 3.4, c < 4 - r ? Y : G)).join("")).join("")
   + at(112, 88, .64, false, person({shirt:P, pants:K, hs:"bun", hair:HR[3], skin:SK[1], open:true, aR:[[12,-44],[13,-58]], hold:sp(13, -64, 9, Y)}))
   + at(158, 88, 1, true, person({shirt:a, pants:d, skirt:true, hs:"long", hair:HR[0], open:true, aR:[[11,-30],[12,-33]], hold:`<rect x="9" y="-41" width="12" height="16" rx="1.5" fill="${WK}"/><rect x="10.5" y="-38.5" width="9" height="12" fill="${W}"/><rect x="12.5" y="-42" width="5" height="2.5" rx="1" fill="${G}"/>`}))
   + sp(90, 40, 4, Y) + sp(136, 30, 3, W) + sp(84, 60, 2.5, P),
  bookcheck: (a, d) => room(a) + shelf(140, 46, 52, 38, 2)
   + `<ellipse cx="74" cy="80" rx="27" ry="11" fill="${a}"/><ellipse cx="66" cy="74" rx="16" ry="9" fill="${mix(a, W, .25)}"/>`
   + at(72, 84, .6, false, person({shirt:Y, pants:K, hair:HR[0], skin:SK[2], noLegs:true, aL:[[-9,-29],[-8,-32]], aR:[[9,-29],[8,-32]], hold:openBook(P, -35)}))
   + at(110, 88, .6, false, person({shirt:T, pants:K, hs:"bun", hair:HR[1], open:true, aL:[[-12,-34],[-20,-36]]}))
   + bubble(166, 36) + sp(124, 40, 3.5, Y) + sp(40, 44, 3, W),
  school: (a, d) => sky(a, [74, 14]) + tree(16, 64, 10)
   + `<rect x="98" y="46" width="88" height="39" fill="${W}"/><path d="M92 48L142 27L192 48Z" fill="${a}" stroke="${a}" stroke-width="4" stroke-linejoin="round"/><circle cx="142" cy="39" r="5" fill="${W}"/><path d="M142 36v3l2 1.5" fill="none" stroke="${K}" stroke-width="1" stroke-linecap="round"/>`
   + [104, 118, 158, 172].map(x => `<rect x="${x}" y="53" width="9" height="9" rx="1.5" fill="${Y}"/><rect x="${x}" y="68" width="9" height="9" rx="1.5" fill="${Y}"/>`).join("")
   + `<rect x="135" y="64" width="14" height="21" rx="2" fill="${d}"/><rect x="86" y="14" width="1.8" height="71" fill="${G}"/><path d="M87.8 15h14v3.3h-14zM87.8 18.3h14v3.4h-14z" fill="${P}"/><path d="M87.8 21.7h14v3.3h-14z" fill="${B}"/>`
   + at(40, 88, .6, false, person({shirt:W, pants:B, hair:HR[0], back:`<rect x="-13" y="-38" width="7" height="13" rx="2" fill="${P}"/>`}))
   + at(60, 88, .6, false, person({shirt:W, pants:B, skirt:true, hs:"bun", hair:HR[1], skin:SK[1], open:true, back:`<rect x="-13" y="-38" width="7" height="13" rx="2" fill="${Y}"/>`, aR:[[11,-42],[13,-50]]})),
  wrench: (a, d) => room(a)
   + `<path d="M150 0v14" stroke="${G}" stroke-width="1.2"/><path d="M141 22q9-12 18 0z" fill="${a}"/><circle cx="150" cy="24" r="3" fill="${Y}"/><path d="M150 31v3M143 29l-2 2M157 29l2 2" stroke="${Y}" stroke-width="1.3" stroke-linecap="round"/>`
   + `<path d="M132 88L142 36M164 88L156 36" stroke="#AEB9CF" stroke-width="2.6" stroke-linecap="round"/>` + [80, 68, 56, 44].map(y => `<path d="M${132 + (88 - y) * .19} ${y}H${164 - (88 - y) * .15}" stroke="#AEB9CF" stroke-width="2.2"/>`).join("")
   + at(149, 68, .88, false, person({shirt:"#FF8A3D", pants:B, hs:"cap", capC:d, skin:SK[1], aR:[[6,-46],[2,-56]], aL:[[-10,-30],[-8,-24]]}))
   + `<rect x="92" y="74" width="28" height="14" rx="2" fill="${a}"/><rect x="92" y="74" width="28" height="4" rx="2" fill="${d}"/><path d="M100 74v-3.5h12V74" fill="none" stroke="${K}" stroke-width="1.6"/><rect x="104" y="77" width="4" height="3" rx="1" fill="${Y}"/>`
   + `<path d="M40 74h18l-2 14H42z" fill="${B}"/><path d="M38 74h22" stroke="${mix(B, K, .3)}" stroke-width="2"/><path d="M52 74L70 36" stroke="#9B6A4C" stroke-width="2" stroke-linecap="round"/><path d="M66 32l8 3-2 5-8-3z" fill="${W}" stroke="${G}" stroke-width="1"/>`,
  calendar: (a, d) => room(a)
   + `<rect x="120" y="12" width="66" height="58" rx="3" fill="${W}"/><path d="M120 15a3 3 0 0 1 3-3h60a3 3 0 0 1 3 3v8h-66z" fill="${a}"/><rect x="132" y="8" width="3" height="8" rx="1.5" fill="${K}"/><rect x="171" y="8" width="3" height="8" rx="1.5" fill="${K}"/>`
   + [0, 1, 2, 3].map(r => [0, 1, 2, 3, 4].map(c => `<rect x="${124 + c*12}" y="${27 + r*10.5}" width="9" height="7.5" rx="1.5" fill="${({"0,2":P, "1,4":T, "2,1":Y, "3,3":B})[r + "," + c] || mix(a, W, .82)}"/>`).join("")).join("")
   + `<rect x="30" y="30" width="16" height="16" rx="1.5" fill="${Y}" transform="rotate(-6 38 38)"/><rect x="50" y="34" width="16" height="16" rx="1.5" fill="${P}" opacity=".85" transform="rotate(5 58 42)"/><path d="M33 37h10M33 41h7" stroke="${W}" stroke-width="1.4" transform="rotate(-6 38 38)"/>`
   + at(96, 88, 1, false, person({shirt:a, pants:d, skirt:true, hs:"long", hair:HR[0], skin:SK[1], aR:[[12,-41],[22,-48]], hold:`<rect x="20" y="-56" width="10" height="10" rx="1" fill="${Y}" transform="rotate(8 25 -51)"/>`, aL:[[-9,-29],[-6,-31]]})),
  calendarcheck: (a, d) => sky(a, [182, 50])
   + `<path d="M120 26l18-6-5 15-4-5z" fill="${W}"/><path d="M126 25l-14 3" stroke="${W}" stroke-width="1.4" stroke-dasharray="2 2.5" stroke-linecap="round"/>`
   + `<rect x="20" y="38" width="26" height="24" rx="2" fill="${W}"/><rect x="20" y="38" width="26" height="7" rx="2" fill="${a}"/>` + bubble(33, 54)
   + `<rect x="166" y="46" width="2" height="40" fill="${G}"/><circle cx="167" cy="44" r="7" fill="${a}"/><rect x="163" y="42" width="8" height="4" rx="1" fill="${W}"/>`
   + at(94, 88, 1, false, person({shirt:a, pants:d, skirt:true, hs:"bun", hair:HR[2], open:true, aL:[[-11,-42],[-14,-51]], aR:[[11,-28],[16,-22]], hold:`<path d="M16 -22L21 -32" stroke="${G}" stroke-width="1.4"/>`}))
   + `<rect x="112" y="62" width="16" height="22" rx="2.5" fill="${P}"/><path d="M116 62v-6h8v6" fill="none" stroke="${G}" stroke-width="1.4"/><circle cx="115" cy="85.5" r="2" fill="${K}"/><circle cx="125" cy="85.5" r="2" fill="${K}"/><rect x="112" y="70" width="16" height="2.5" fill="${mix(P, K, .2)}"/>`
 };

 // ===== ฉากเพิ่มเติมสำหรับระบบจัดการข้อมูล (school-smart-miniapp) =====
 const cake = (x, y) => `<rect x="${x-22}" y="${y-16}" width="44" height="16" rx="3" fill="${P}"/><rect x="${x-22}" y="${y-16}" width="44" height="4" rx="2" fill="${W}" opacity=".9"/>`
  + `<rect x="${x-15}" y="${y-29}" width="30" height="13" rx="3" fill="${Y}"/><path d="M${x-15} ${y-26}q3.75 4 7.5 0t7.5 0 7.5 0 7.5 0" fill="none" stroke="${W}" stroke-width="2" stroke-linecap="round"/>`
  + [-8, 0, 8].map(dx => `<rect x="${x+dx-1.3}" y="${y-38}" width="2.6" height="9" rx="1" fill="${[B, T, "#8B5CF6"][(dx+8)/8]}"/><path d="M${x+dx} ${y-44}q2.6 3 0 5q-2.6 -2 0 -5z" fill="#FF8A3D"/>`).join("");
 const balloon = (x, y, c) => `<path d="M${x} ${y+12}q-2 8 1 16" fill="none" stroke="${G}" stroke-width="1"/><ellipse cx="${x}" cy="${y}" rx="8" ry="10" fill="${c}"/><ellipse cx="${x-2.5}" cy="${y-3.5}" rx="2" ry="3" fill="${W}" opacity=".45"/><path d="M${x-1.5} ${y+10}h3l-1.5 2.4z" fill="${c}"/>`;
 const bunting = (x1, x2, y, n) => { let g = `<path d="M${x1} ${y}Q${(x1+x2)/2} ${y+6} ${x2} ${y}" fill="none" stroke="${G}" stroke-width="1"/>`; const cs = [P, Y, T, B, "#FF8A3D"];
  for(let i = 0; i < n; i++){ const t = (i + .5) / n, x = x1 + (x2 - x1) * t, yy = y + 6 * 4 * t * (1 - t) * .5 + 1; g += `<path d="M${x-4} ${yy}h8l-4 7z" fill="${cs[i % 5]}"/>`; } return g; };
 const shirt = (x, y, c, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-1 -2h2" stroke="${G}" stroke-width="1.2"/><path d="M0 -2q-3 -4 0 -6" fill="none" stroke="${G}" stroke-width="1.2"/><path d="M-6 0L-13 4L-11 10L-7 8V22H7V8L11 10L13 4L6 0Q0 4 -6 0Z" fill="${c}"/><path d="M-3 0L0 4 3 0" fill="none" stroke="${W}" stroke-width="1.2" opacity=".8"/></g>`;
 const whistle = `<circle cx="14" cy="-47" r="2.6" fill="${Y}"/><rect x="9" y="-48.3" width="5" height="2.6" rx="1" fill="${Y}"/>`;
 Object.assign(SC, {
  duty: (a, d) => sky(a, [160, 14]) + tree(18, 62, 10)
   + `<rect x="120" y="34" width="9" height="52" rx="1.5" fill="${W}"/><rect x="184" y="34" width="9" height="52" rx="1.5" fill="${W}"/><rect x="116" y="30" width="81" height="11" rx="3" fill="${a}"/><rect x="138" y="32.5" width="37" height="6" rx="1.5" fill="${W}" opacity=".85"/>`
   + `<path d="M129 52H184M129 62H184M129 72H184" stroke="${mix(a, K, .2)}" stroke-width="1.6" opacity=".45"/>`
   + at(92, 88, 1, false, person({shirt:a, pants:d, skirt:true, hs:"bun", hair:HR[0], open:true, aL:[[-11,-42],[-15,-52]], aR:[[10,-40],[12,-46]], hold:whistle}))
   + at(140, 90, .62, true, person({shirt:W, pants:B, hair:HR[2], skin:SK[1], open:true, aR:[[11,-44],[13,-56]]}))
   + at(164, 90, .62, true, person({shirt:W, pants:K, skirt:true, hs:"long", hair:HR[1], skin:SK[2]}))
   + `<rect x="152" y="66" width="9" height="11" rx="2" fill="${P}"/>`,
  uniform: (a, d) => room(a)
   + `<path d="M108 20H188" stroke="${WK}" stroke-width="3" stroke-linecap="round"/><path d="M114 20V86M182 20V86" stroke="${WK}" stroke-width="3" stroke-linecap="round"/>`
   + shirt(126, 28, W) + shirt(146, 28, "#C8A165") + shirt(166, 28, B) + `<rect x="139" y="50" width="14" height="10" rx="1.5" fill="${mix("#C8A165", K, .25)}"/><rect x="159" y="50" width="14" height="10" rx="1.5" fill="${K}"/>`
   + `<path d="M24 26h40v30H24z" fill="${W}"/><path d="M30 34h28M30 41h20M30 48h24" stroke="${G}" stroke-width="2" stroke-linecap="round"/><circle cx="58" cy="26" r="3" fill="${P}"/>`
   + at(80, 88, 1, false, person({shirt:a, pants:d, skirt:true, hs:"long", hair:HR[1], skin:SK[1], open:true, aR:[[12,-40],[24,-46]]}))
   + at(44, 90, .66, false, person({shirt:W, pants:B, hair:HR[0], open:true})),
  birthday: (a, d) => room(a) + bunting(6, 194, 8, 12)
   + `<rect x="98" y="66" width="70" height="4.5" rx="1.5" fill="${WL}"/><rect x="104" y="70.5" width="5" height="17" fill="${WD}"/><rect x="157" y="70.5" width="5" height="17" fill="${WD}"/>`
   + cake(133, 66) + balloon(182, 34, P) + balloon(170, 42, Y) + balloon(22, 38, T)
   + `<rect x="34" y="58" width="16" height="14" rx="1.5" fill="${B}"/><rect x="40" y="58" width="4" height="14" fill="${Y}"/><rect x="32" y="55" width="20" height="4" rx="1" fill="${mix(B, K, .15)}"/><path d="M42 55q-6 -6 -2 -7t2 7q2 -8 5 -6t-5 6" fill="none" stroke="${Y}" stroke-width="1.6"/>`
   + at(76, 88, 1, false, person({shirt:a, pants:d, skirt:true, hs:"bun", hair:HR[3], skin:SK[1], open:true, aL:[[-11,-44],[-14,-56]], aR:[[11,-44],[14,-56]]}))
   + confetti([[60,20,P,20],[88,14,T,-30],[112,24,Y,10],[150,16,B,40],[30,22,"#8B5CF6",0],[124,40,P,-20]]),
  academic: (a, d) => room(a)
   + `<rect x="86" y="10" width="104" height="60" rx="3" fill="#C99A63"/><rect x="89" y="13" width="98" height="54" rx="2" fill="${W}"/>`
   + `<text x="110" y="43" font-size="22" font-weight="800" font-family="Arial,sans-serif" fill="${a}">200</text><text x="152" y="42" font-size="9" font-weight="700" font-family="Mali,Prompt,sans-serif" fill="${mix(a, K, .4)}">วัน</text>`
   + `<rect x="98" y="52" width="80" height="7" rx="3.5" fill="${mix(a, W, .8)}"/><rect x="98" y="52" width="46" height="7" rx="3.5" fill="${T}"/>`
   + [0,1,2,3,4,5,6].map(i => `<rect x="${98 + i*11.6}" y="18" width="8" height="6" rx="1.2" fill="${[P, Y, mix(a, W, .7), T, mix(a, W, .7), B, Y][i]}"/>`).join("")
   + at(58, 88, 1, false, person({shirt:a, pants:d, skirt:true, hs:"long", hair:HR[0], skin:SK[1], open:true, aR:[[12,-40],[20,-46]], hold:`<path d="M20 -46L36 -58" stroke="#9B6A4C" stroke-width="1.8" stroke-linecap="round"/>`}))
   + `<rect x="14" y="76" width="26" height="4" rx="1" fill="${P}"/><rect x="16" y="72" width="22" height="4" rx="1" fill="${Y}"/><rect x="13" y="80" width="28" height="5" rx="1" fill="${B}"/>`,
 });

 /* ===== ฉากระบบลูกเสือ (เพิ่มสำหรับ banrai-scout) — ใช้ person()/at()/sky()/room()/tree() ชุดเดิมเพื่อให้หน้าตาเหมือนกันทุกภาพ ===== */
 const KH = "#D9A75F", KD = "#3E5C3A", GN = "#2FBF6A";   // เสื้อกากี กางเกงเขียวเข้ม เขียวลูกเสือ
 const scarf = c => `<path d="M-5.6 -40L0 -30.5 5.6 -40Z" fill="${c}"/><circle cx="0" cy="-37.6" r="1.5" fill="${mix(c, K, .35)}"/>`;
 const hat = `<path d="M-6.6 -54L-5 -61.5Q0 -64.5 5 -61.5L6.6 -54Z" fill="#B8864E"/><path d="M-2.6 -62.6L0 -59.6 2.6 -62.6" fill="none" stroke="#8C6234" stroke-width="1"/><ellipse cx="0" cy="-54" rx="13" ry="2.4" fill="#C99A5B"/><rect x="-6.6" y="-56.2" width="13.2" height="1.8" fill="#6B4A2A"/>`;
 // ลูกเสือ (เด็ก): เสื้อกากี + ผ้าผูกคอ • g = หญิง (กระโปรง)
 const scout = (o = {}) => person({shirt: KH, pants: o.g ? "#2E4F6E" : KD, skirt: !!o.g, hs: o.g ? (o.hs || "long") : (o.hs || "short"), hair: o.hair || HR[o.hi || 0], skin: SK[o.sk || 0], open: o.open, aL: o.aL, aR: o.aR, capC: o.capC, hold: scarf(o.sc || P) + (o.hold || "")});
 // ผู้กำกับ (ผู้ใหญ่): เสื้อกากี + หมวกปีก
 const leader = (o = {}) => person({shirt: KH, pants: o.g ? "#2E4F6E" : KD, skirt: !!o.g, hs: o.g ? "bun" : "short", hair: HR[o.hi || 2], skin: SK[o.sk || 1], open: o.open, aL: o.aL, aR: o.aR, hold: scarf(o.sc || Y) + (o.hold || "")}) + hat;
 const salute = [[8, -42], [5, -51]];   // แขนขวาทำความเคารพ
 const fleur = (x, y, s, c) => `<g transform="translate(${x - 24 * s} ${y - 24 * s}) scale(${s})"><path d="M24 4C30 12 30 20 24 27C18 20 18 12 24 4Z" fill="${c}"/><path d="M21.5 25C14 27 7 22 10.5 14C13 19 17 21.5 21.5 22.5ZM26.5 25C34 27 41 22 37.5 14C35 19 31 21.5 26.5 22.5Z" fill="${c}"/><rect x="15" y="26" width="18" height="4.5" rx="2.2" fill="${c}"/><path d="M20 31L24 42L28 31Z" fill="${c}"/></g>`;
 const tent = (x, w, h, c) => `<path d="M${x} 86L${x + w / 2} ${86 - h}L${x + w} 86Z" fill="${c}"/><path d="M${x + w / 2} ${86 - h}L${x + w} 86H${x + w / 2}Z" fill="${mix(c, K, .18)}"/><path d="M${x + w / 2} ${86 - h * .62}L${x + w * .64} 86H${x + w * .36}Z" fill="${mix(c, K, .55)}"/><rect x="${x + w / 2 - .8}" y="${86 - h - 7}" width="1.6" height="8" fill="#9B6A4C"/><path d="M${x + w / 2 + .8} ${86 - h - 7}h7l-2 2.2 2 2.2h-7z" fill="${P}"/>`;
 const pole = (x, h, c) => `<rect x="${x - 1.2}" y="${86 - h}" width="2.4" height="${h}" rx="1" fill="#9B6A4C"/><circle cx="${x}" cy="${86 - h}" r="2" fill="${Y}"/><path d="M${x + 1.2} ${88 - h}h30q-4 6 0 12h-30z" fill="${c}"/>` + fleur(x + 15, 94 - h, .2, W);
 const fire = (x) => `<rect x="${x - 11}" y="82" width="22" height="4" rx="2" fill="#8C5A3A" transform="rotate(14 ${x} 84)"/><rect x="${x - 11}" y="82" width="22" height="4" rx="2" fill="#9B6A4C" transform="rotate(-14 ${x} 84)"/>`
  + `<path d="M${x} 58C${x + 9} 68 ${x + 10} 76 ${x} 82C${x - 10} 76 ${x - 9} 68 ${x} 58Z" fill="#FF8A3D"/><path d="M${x} 66C${x + 6} 72 ${x + 6} 77 ${x} 81C${x - 6} 77 ${x - 6} 72 ${x} 66Z" fill="${Y}"/>`;
 const medal = (x, y, r) => `<path d="M${x - r * .7} ${y - r * 2.1}L${x - r * .2} ${y - r * .6}H${x + r * .2}L${x - r * .1} ${y - r * 2.1}Z" fill="${B}"/><path d="M${x + r * .7} ${y - r * 2.1}L${x + r * .2} ${y - r * .6}H${x - r * .2}L${x + r * .1} ${y - r * 2.1}Z" fill="${P}"/>`
  + `<circle cx="${x}" cy="${y}" r="${r}" fill="${Y}"/><circle cx="${x}" cy="${y}" r="${r * .72}" fill="${mix(Y, "#FF8A3D", .35)}"/>` + sp(x, y, r * .5, W);
 const clip = `<g transform="translate(13 -42)"><rect x="0" y="0" width="12" height="15" rx="1.5" fill="#9B6A4C"/><rect x="1.5" y="2" width="9" height="11.5" rx="1" fill="${W}"/><rect x="3.5" y="-1" width="5" height="2.6" rx="1" fill="${G}"/><path d="M3 5.5l1.2 1.2 2-2.2M3 9.5l1.2 1.2 2-2.2" fill="none" stroke="${GN}" stroke-width="1" stroke-linecap="round"/></g>`;
 const board = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#C99A63"/><rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="${h - 6}" rx="2" fill="#2E5E4E"/>`;
 const kids = (xs, cs) => xs.map((x, i) => at(x, 88, .66, i % 2, scout({sc: cs[i % cs.length], g: i % 2 === 1, hi: i % 4, sk: i % 3, open: i === 0}))).join("");
 Object.assign(SC, {
  // ภาพรวม: ลานค่าย เต็นท์ เสาธง ผู้กำกับกับลูกเสือ
  sdash: (a, d) => sky(a, [120, 14]) + tree(18, 60, 12) + tent(146, 50, 36, GN) + pole(82, 58, a)
   + at(60, 88, 1, false, leader({open: true, aL: [[-12, -40], [-17, -50]]})) + kids([108, 124, 140], [P, Y, B]) + sp(40, 24, 3.5, W) + sp(186, 30, 2.6, Y),
  // เช็กชื่อ: ผู้กำกับถือคลิปบอร์ด ลูกเสือทำความเคารพ
  satt: (a, d) => sky(a, [26, 14]) + tree(190, 60, 11) + at(78, 88, 1, false, leader({aR: [[11, -34], [16, -38]], hold: clip}))
   + [112, 130, 148, 166].map((x, i) => at(x, 88, .66, false, scout({sc: [P, Y, B, T][i], g: i % 2 === 1, hi: i, sk: i % 3, aR: salute})) + bubble(x, 40, i === 3 ? Y : T)).join(""),
  // ประเมินผล: กระดานดาว + ลูกเสือชูใบประเมิน
  sev: (a, d) => room(a) + board(110, 10, 80, 44) + [0, 1, 2].map(r => [0, 1, 2, 3, 4].map(c => sp(124 + c * 13, 22 + r * 12, 3.6, c <= 4 - r ? Y : mix(Y, K, .55))).join("")).join("")
   + at(92, 88, 1, true, leader({g: true, open: true, aL: [[-12, -40], [-20, -46]]}))
   + at(150, 88, .66, false, scout({sc: B, open: true, aR: [[10, -44], [12, -56]], hold: `<g transform="translate(6 -70)"><rect width="13" height="16" rx="1.5" fill="${W}"/><circle cx="6.5" cy="9" r="4.6" fill="${P}"/><path d="M4.4 9l1.5 1.5 2.6-3" fill="none" stroke="${W}" stroke-width="1.2" stroke-linecap="round"/></g>`})),
  // เครื่องหมาย: มอบเหรียญ + คอนเฟตติ
  saw: (a, d) => sky(a, [170, 13]) + medal(116, 38, 11) + confetti([[84, 18, P, 20], [96, 12, Y, -30], [140, 16, B, 40], [150, 30, T, 10], [70, 34, Y, 60], [134, 52, P, -20]])
   + at(88, 88, 1, false, leader({aR: [[12, -36], [18, -44]], hold: `<circle cx="20" cy="-46" r="3.6" fill="${Y}"/>`})) + at(138, 88, .66, true, scout({sc: P, open: true, aR: salute})) + tree(186, 62, 10),
  // กิจกรรม/ค่าย: กองไฟ เต็นท์ ลูกเสือรอบกองไฟ
  sac: (a, d) => sky(a, [30, 13]) + tree(16, 58, 12) + tent(140, 50, 34, "#FF8A3D") + fire(112)
   + at(82, 88, 1, false, leader({open: true, aR: [[11, -36], [18, -42]]})) + at(96, 88, .62, true, scout({sc: B, g: true})) + at(128, 88, .62, false, scout({sc: Y, open: true})) + sp(112, 46, 3, Y),
  // ทะเบียนลูกเสือ: แถวลูกเสือ + บอร์ดรายชื่อ
  smb: (a, d) => room(a) + board(18, 12, 54, 40) + [0, 1, 2, 3].map(i => `<circle cx="28" cy="${22 + i * 8}" r="2.4" fill="${[P, Y, T, B][i]}"/><rect x="34" y="${20.8 + i * 8}" width="${i % 2 ? 22 : 30}" height="2.4" rx="1.2" fill="${W}" opacity=".8"/>`).join("")
   + kids([96, 114, 132, 150, 168], [P, Y, B, T, "#8B5CF6"]),
  // กองลูกเสือ: เสาธงตราลูกเสือ + หมู่ถือธงหมู่
  sun: (a, d) => sky(a, [26, 14]) + pole(70, 66, GN) + at(56, 88, 1, false, leader({aR: salute}))
   + [104, 122, 140, 158, 176].map((x, i) => at(x, 88, .66, false, scout({sc: [Y, P, B, T, Y][i], g: i % 2 === 1, hi: i % 4, sk: i % 3, aR: i === 0 ? [[10, -30], [12, -38]] : undefined, hold: i === 0 ? `<rect x="11.4" y="-74" width="1.4" height="38" fill="#9B6A4C"/><path d="M12.8 -74l14 4-14 4z" fill="${P}"/>` : ""}))).join(""),
  // รายงาน: กองเอกสาร + เครื่องพิมพ์
  srep: (a, d) => room(a) + `<rect x="120" y="46" width="56" height="24" rx="5" fill="${mix(a, K, .2)}"/><rect x="128" y="36" width="40" height="12" rx="2" fill="${W}"/><rect x="128" y="62" width="40" height="22" rx="2" fill="${W}"/><rect x="133" y="68" width="24" height="2.4" rx="1.2" fill="${G}"/><rect x="133" y="74" width="30" height="2.4" rx="1.2" fill="${G}"/><circle cx="168" cy="54" r="2" fill="${T}"/>`
   + `<rect x="114" y="70" width="68" height="18" fill="${WD}"/><rect x="112" y="68" width="72" height="4" rx="1.5" fill="${WL}"/>`
   + at(86, 88, 1, false, leader({g: true, open: true, aR: [[12, -36], [18, -42]], hold: `<g transform="translate(15 -52)"><rect width="12" height="15" rx="1" fill="${W}"/><rect x="2" y="3" width="8" height="1.6" fill="${a}"/><rect x="2" y="7" width="7" height="1.4" fill="${G}"/><rect x="2" y="10" width="8" height="1.4" fill="${G}"/></g>`})) + sp(186, 20, 4, Y),
  // ตั้งค่า
  sset: (a, d) => room(a) + `<circle cx="146" cy="40" r="20" fill="none" stroke="${mix(a, K, .25)}" stroke-width="8" stroke-dasharray="7 5.6"/><circle cx="146" cy="40" r="17" fill="${mix(a, K, .25)}"/><circle cx="146" cy="40" r="7" fill="${mix(a, W, .7)}"/><circle cx="176" cy="62" r="11" fill="none" stroke="${Y}" stroke-width="6" stroke-dasharray="5 4.3"/><circle cx="176" cy="62" r="9" fill="${Y}"/><circle cx="176" cy="62" r="3.6" fill="${W}"/>`
   + at(96, 88, 1, false, leader({open: true, aR: [[12, -38], [18, -46]], hold: `<path d="M18 -46l8 -8" stroke="${G}" stroke-width="3" stroke-linecap="round"/><circle cx="27" cy="-55" r="3.4" fill="none" stroke="${G}" stroke-width="2.4"/>`})),
  // นำเข้าข้อมูล: แล็ปท็อป + ไฟล์ตารางวิ่งเข้า
  simp: (a, d) => room(a) + desk(100, 186, 64) + `<rect x="120" y="36" width="44" height="28" rx="3" fill="${K}"/><rect x="123" y="39" width="38" height="22" rx="1.5" fill="${W}"/><rect x="114" y="62" width="56" height="3" rx="1.5" fill="${G}"/>`
   + [0, 1, 2].map(r => [0, 1, 2].map(c => `<rect x="${127 + c * 10}" y="${43 + r * 5.6}" width="9" height="4.4" rx=".8" fill="${r === 0 ? GN : mix(GN, W, .7)}"/>`).join("")).join("")
   + `<g transform="translate(150 6)"><path d="M0 0h16l6 6v20H0z" fill="${W}"/><path d="M16 0v6h6z" fill="${mix(GN, W, .5)}"/><rect x="3" y="9" width="16" height="3" rx="1" fill="${GN}"/><rect x="3" y="14" width="12" height="2.4" rx="1" fill="${G}"/><rect x="3" y="19" width="14" height="2.4" rx="1" fill="${G}"/></g><path d="M156 34v-2M162 34v-2" stroke="${a}" stroke-width="2" stroke-linecap="round"/>`
   + at(80, 88, 1, false, leader({open: true, aR: [[12, -34], [22, -30]]})) + sp(186, 16, 4, Y),
  // เลื่อนชั้น: ขั้นบันได + หมวกบัณฑิต
  spromo: (a, d) => sky(a, [26, 14]) + [0, 1, 2].map(i => `<rect x="${96 + i * 30}" y="${76 - i * 10}" width="30" height="${12 + i * 10}" fill="${[T, Y, P][i]}"/><rect x="${96 + i * 30}" y="${76 - i * 10}" width="30" height="3" fill="${W}" opacity=".35"/>`).join("")
   + [0, 1, 2].map(i => at(111 + i * 30, 76 - i * 10, .62, false, scout({sc: [B, P, Y][i], g: i === 1, hi: i, sk: i, open: i === 2, aR: i === 2 ? [[10, -44], [12, -56]] : undefined}) + `<path d="M-11 -59L0 -64 11 -59 0 -54Z" fill="${K}"/><rect x="-5" y="-58" width="10" height="4" fill="${K}"/><path d="M8 -59v6" stroke="${Y}" stroke-width="1.2"/>`)).join("")
   + confetti([[60, 20, P, 20], [72, 34, Y, -30], [180, 20, B, 40], [190, 40, T, 10]]) + at(62, 88, 1, false, leader({aR: salute})),
  // ผู้กำกับลูกเสือ
  slead: (a, d) => sky(a, [170, 14]) + pole(30, 60, GN) + at(104, 88, 1, false, leader({open: true, aR: salute})) + at(134, 88, 1, true, leader({g: true, sk: 0, hi: 0, sc: P, aR: [[12, -36], [16, -40]], hold: clip})) + tree(182, 60, 12),
  // ภาพกิจกรรม: ลูกเสือถ่ายรูป
  sphoto: (a, d) => sky(a, [170, 14]) + tent(128, 52, 34, GN) + `<g transform="translate(38 20)"><rect width="38" height="30" rx="3" fill="${W}"/><rect x="3" y="3" width="32" height="20" rx="1.5" fill="${mix(a, W, .5)}"/><path d="M3 23L14 12 22 19 27 15 35 22V23Z" fill="${GN}"/><circle cx="28" cy="9" r="3" fill="${Y}"/></g>`
   + at(104, 88, .66, false, scout({sc: Y, aR: [[10, -40], [6, -48]], aL: [[-10, -40], [-6, -48]], hold: `<rect x="-8" y="-54" width="16" height="10" rx="2" fill="${K}"/><circle cx="0" cy="-49" r="3" fill="${G}"/>`})) + at(178, 88, .66, true, scout({sc: P, g: true, open: true, aR: salute})),
  // เกียรติบัตร
  scert: (a, d) => room(a) + `<g transform="translate(112 12)"><rect width="66" height="46" rx="2" fill="${W}"/><rect x="3" y="3" width="60" height="40" fill="none" stroke="${Y}" stroke-width="2"/><rect x="18" y="10" width="30" height="4" rx="2" fill="${a}"/><rect x="12" y="20" width="42" height="2.4" rx="1.2" fill="${G}"/><rect x="16" y="26" width="34" height="2.4" rx="1.2" fill="${G}"/>${medal(52, 36, 5)}</g>`
   + at(86, 88, .66, false, scout({sc: B, open: true, aR: [[10, -44], [12, -56]]})) + at(60, 88, 1, false, leader({g: true, open: true, aR: [[12, -36], [18, -42]]})) + confetti([[100, 10, P, 20], [190, 16, T, -30], [104, 64, Y, 40]])
 });

 /* ===== ฉากห้องลูกเสือ (นักเรียน) + งานนักเรียน (ครู) ===== */
 const heartP = (x, y, s, c) => `<path d="M${x} ${y + s * .9}C${x - s * 1.3} ${y} ${x - s * 1.1} ${y - s * .9} ${x} ${y - s * .35}C${x + s * 1.1} ${y - s * .9} ${x + s * 1.3} ${y} ${x} ${y + s * .9}Z" fill="${c}"/>`;
 const flagPole = (x, h, c, n) => `<rect x="${x - 1.2}" y="${86 - h}" width="2.4" height="${h}" rx="1" fill="#9B6A4C"/><path d="M${x + 1.2} ${88 - h}h22l-4 5 4 5h-22z" fill="${c}"/>` + Array.from({length: n}, (_, i) => sp(x + 7 + i * 6, 93 - h, 2.4, W)).join("");
 Object.assign(SC, {
  // หน้าของฉัน: ลูกเสือโบกมือ + เหรียญดาว
  sme: (a, d) => sky(a, [172, 14]) + tree(18, 60, 11) + medal(150, 40, 10) + confetti([[128, 18, P, 20], [170, 30, T, -30], [118, 40, Y, 40], [184, 52, B, 10]])
   + at(62, 88, .7, false, scout({sc: Y, open: true, aR: [[10, -44], [14, -58]]})) + at(86, 88, .7, true, scout({sc: P, g: true, hi: 1, sk: 1, open: true, aR: [[10, -44], [14, -58]]})) + at(110, 88, .7, false, scout({sc: B, hi: 3, sk: 2, aR: salute})),
  // ภารกิจ: ลูกเสือปักธงบนเนิน
  smis: (a, d) => sky(a, [30, 14]) + `<path d="M70 86Q120 34 182 86Z" fill="${mix(GN, W, .25)}"/><path d="M120 50Q150 58 182 86H140Z" fill="${mix(GN, K, .1)}" opacity=".5"/>` + flagPole(126, 46, "#FF8A3D", 3) + tree(190, 64, 9)
   + at(104, 70, .62, false, scout({sc: B, open: true, aR: [[10, -40], [18, -46]]})) + at(56, 88, 1, false, leader({aR: [[12, -36], [18, -44]], hold: clip})),
  // บันทึกความดี: ลูกเสือรดน้ำต้นไม้ + หัวใจ
  sgood: (a, d) => sky(a, [172, 14]) + `<rect x="118" y="74" width="16" height="12" rx="2" fill="#C26A3D"/><path d="M126 74V58" stroke="${GN}" stroke-width="2.2"/><ellipse cx="120" cy="62" rx="6" ry="3.4" fill="${GN}" transform="rotate(-30 120 62)"/><ellipse cx="132" cy="58" rx="6" ry="3.4" fill="#4CC38A" transform="rotate(30 132 58)"/>`
   + `<path d="M104 52h8l6 6" fill="none" stroke="#7FB8FF" stroke-width="1.6" stroke-dasharray="2 2"/>` + heartP(150, 34, 7, P) + heartP(166, 22, 4.5, mix(P, W, .3)) + heartP(138, 18, 3.5, Y)
   + at(88, 88, .7, false, scout({sc: Y, g: true, hi: 1, open: true, aR: [[10, -34], [16, -38]], hold: `<g transform="translate(14 -44)"><rect width="10" height="8" rx="2" fill="${B}"/><path d="M10 2l6 -3" stroke="${B}" stroke-width="2" stroke-linecap="round"/></g>`})) + tree(30, 62, 12),
  // แบบทดสอบ: กระดาน ก ข ค ง + ลูกเสือยกมือ
  squiz: (a, d) => room(a) + board(96, 10, 92, 46) + ["ก", "ข", "ค", "ง"].map((t, i) => `<circle cx="${112 + i * 20}" cy="26" r="6.5" fill="${i === 1 ? GN : W}" opacity="${i === 1 ? 1 : .9}"/><text x="${112 + i * 20}" y="29.4" text-anchor="middle" font-size="9" font-weight="700" font-family="Mali,Sarabun,sans-serif" fill="${i === 1 ? W : "#2E5E4E"}">${t}</text>`).join("")
   + `<rect x="106" y="40" width="54" height="3" rx="1.5" fill="${W}" opacity=".6"/><rect x="106" y="46" width="36" height="3" rx="1.5" fill="${W}" opacity=".4"/>`
   + at(70, 88, .7, false, scout({sc: P, open: true, aR: [[10, -44], [12, -60]]})) + at(42, 88, .7, true, scout({sc: B, g: true, hi: 1, sk: 1})) + sp(178, 70, 4, Y),
  // สมัครกิจกรรม: เต็นท์ + คลิปบอร์ดรายชื่อ
  sreg: (a, d) => sky(a, [26, 14]) + tent(126, 56, 38, "#FF8A3D") + tree(192, 60, 10)
   + `<g transform="translate(30 22)"><rect width="30" height="38" rx="3" fill="#9B6A4C"/><rect x="3" y="5" width="24" height="30" rx="2" fill="${W}"/><rect x="9" y="1" width="12" height="6" rx="2" fill="${G}"/>` + [0, 1, 2].map(i => `<circle cx="9" cy="${13 + i * 8}" r="2.6" fill="${i < 2 ? GN : G}"/><rect x="14" y="${11.8 + i * 8}" width="10" height="2.4" rx="1.2" fill="${G}"/>`).join("") + `</g>`
   + at(88, 88, .7, false, scout({sc: Y, open: true, aR: [[10, -42], [6, -52]]})) + at(108, 88, .7, true, scout({sc: T, g: true, hi: 2, sk: 1, aR: salute})),
  // กระดานดาวของหมู่: เสาธงหมู่ 3 ต้น สูงไม่เท่ากัน + ดาว
  sboard: (a, d) => sky(a, [172, 14]) + flagPole(70, 50, P, 2) + flagPole(104, 62, B, 3) + flagPole(138, 42, T, 2) + confetti([[90, 14, Y, 20], [124, 12, P, -30], [160, 26, T, 30]])
   + at(46, 88, .66, false, scout({sc: P, aR: salute})) + at(88, 88, .66, true, scout({sc: B, g: true, hi: 1, sk: 1, open: true, aR: [[10, -44], [12, -56]]})) + at(160, 88, .66, false, scout({sc: T, hi: 3, sk: 2})),
  // งานนักเรียน (ครู): ผู้กำกับตรวจงาน + รูปงาน + เครื่องหมายถูก
  stw: (a, d) => room(a) + [0, 1, 2].map(i => `<g transform="translate(${104 + i * 30} ${14 + (i % 2) * 6}) rotate(${[-6, 4, -3][i]})"><rect width="26" height="22" rx="2" fill="${W}"/><rect x="2.5" y="2.5" width="21" height="13" rx="1" fill="${[mix(GN, W, .4), mix(B, W, .5), mix(P, W, .5)][i]}"/><path d="M2.5 15.5l7-6 5 4 3-2 6 4z" fill="${[GN, B, P][i]}"/></g>`).join("")
   + bubble(120, 54, GN) + bubble(150, 60, Y) + at(70, 88, 1, true, leader({g: true, hi: 0, sk: 0, sc: P, aR: [[12, -36], [16, -40]], hold: clip})) + sp(186, 70, 4, Y)
 });

 window.illusArt = function(icon, color){
  const a = /^#[0-9a-f]{6}$/i.test(color || "") ? color : "#8A6CFF", d = mix(a, K, .28);
  const ca = hex(a); Y = (Math.abs(ca[0] - 255) + Math.abs(ca[1] - 201) + Math.abs(ca[2] - 60) < 150) ? "#FF8A3D" : "#FFC93C";   // ปุ่มสีเหลือง → ใช้ส้มแทนให้ตัดกัน
  let body;
  if(SC[icon]) body = SC[icon](a, d);
  else {   // ไอคอนอื่น: คนกำลังนำเสนอของชิ้นนั้น
   const obj = (A[icon] || A.link)(a, d);
   body = room(a) + `<g transform="translate(76 20) scale(.55)">${obj}</g>` + at(52, 88, 1, false, person({shirt:a, pants:d, hs:"long", hair:HR[0], open:true, aR:[[12,-36],[21,-40]]}));
  }
  return `<svg class="art-svg" viewBox="0 0 200 95" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><g class="art-obj">${body}</g></svg>`;
 };
 window.illusBg = c => { const a = /^#[0-9a-f]{6}$/i.test(c || "") ? c : "#8A6CFF"; return `linear-gradient(170deg,${mix(a, W, .9)} 0%,${mix(a, W, .74)} 45%,${mix(a, W, .56)} 100%)`; };
 window.illusInk = c => mix(/^#[0-9a-f]{6}$/i.test(c || "") ? c : "#8A6CFF", K, .62);   // สีตัวหนังสือบนภาพ
})();
