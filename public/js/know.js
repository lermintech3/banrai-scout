// ---------- ความรู้ลูกเสือ (ใช้ร่วมกันทั้งหน้าครูและหน้านักเรียน) ----------
// เนื้อหาหลักเขียนไว้ในไฟล์นี้ · คำปฏิญาณ กฎ คติพจน์ ตามถ้อยคำของสำนักงานลูกเสือแห่งชาติ (scoutthailand.org)
// ครูเพิ่มบทความเองได้ (ตาราง kn) · นักเรียนเห็นตามประเภทกองของตัวเอง (สำรอง/สามัญ) และสลับดูอีกประเภทได้
// โหมดฝึก: ท่องจำ (อ่าน · เติมคำ · ปิดทั้งหมด) และทดสอบความรู้แบบสุ่ม · ครูพิมพ์ใบความรู้/ฉายขึ้นจอได้ (นักเรียนไม่ต้องใช้มือถือที่โรงเรียน)
const KNC=[['pr','คำปฏิญาณ กฎ คติพจน์','scout','#4D7CFE'],['kt','เงื่อนเชือก','link','#FF6B8B'],['sl','การแสดงความเคารพ','ok','#22C3A6'],
  ['hs','ประวัติและวันสำคัญ','hist','#FF8A3D'],['dir','ทิศและเข็มทิศ','target','#8B5CF6'],['fa','ปฐมพยาบาลเบื้องต้น','heart','#E5484D'],['my','บทความจากครู','book','#2FBF6A']];
const KLV={'':'ทุกประเภท',c:'ลูกเสือสำรอง',s:'ลูกเสือสามัญ'};
const KYT=q=>'https://www.youtube.com/results?search_query='+encodeURIComponent(q);
// ภาพถ่ายเงื่อนจริงจาก Wikimedia Commons (ใช้ตามสัญญาอนุญาต พร้อมเครดิตผู้ถ่ายใต้ภาพ) · โหลดไม่ได้ (ออฟไลน์) จะแสดงภาพจำลอง 3 มิติแทน
const KLIC={'by-sa/4.0':'CC BY-SA 4.0','by-sa/3.0':'CC BY-SA 3.0',pd:'สาธารณสมบัติ'};
const kwmSrc=(ph,w)=>{const f=encodeURIComponent(ph.f);return ph.w&&w>=ph.w?`https://upload.wikimedia.org/wikipedia/commons/${ph.h}/${f}`:`https://upload.wikimedia.org/wikipedia/commons/thumb/${ph.h}/${f}/${w}px-${f}`};
const kwmPage=ph=>'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(ph.f);
const kwmCred=ph=>`ภาพ: <a href="${kwmPage(ph)}" target="_blank" rel="noopener">${esc(ph.by)} / Wikimedia Commons</a> · ${ph.lic=='pd'?'สาธารณสมบัติ':`<a href="https://creativecommons.org/licenses/${ph.lic}/deed.th" target="_blank" rel="noopener">${KLIC[ph.lic]}</a>`}`;
// รูปเงื่อน: ภาพถ่ายจริง ถ้าโหลดไม่ได้ใช้ภาพ 3 มิติ
const kwmImg=(a,w)=>a.ph?`<span class="kph"><img src="${kwmSrc(a.ph,w)}" alt="${esc(a.t)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.classList.add('fb')"><span class="kfb">${a.pic?a.pic():''}</span></span>`:(a.pic?a.pic():'');
const KN=[
 // ===== คำปฏิญาณ กฎ คติพจน์ =====
 {id:'pr-s',cat:'pr',lv:'s',t:'คำปฏิญาณและกฎของลูกเสือสามัญ',sub:'คำปฏิญาณ 3 ข้อ · กฎ 10 ข้อ · คติพจน์',pic:()=>KART.hand(3),b:[
  {rec:'คำปฏิญาณ',head:'ด้วยเกียรติของข้า ข้าสัญญาว่า',items:['ข้าจะจงรักภักดีต่อชาติ ศาสนา พระมหากษัตริย์','ข้าจะช่วยเหลือผู้อื่นทุกเมื่อ','ข้าจะปฏิบัติตามกฎของลูกเสือ']},
  {rec:'กฎของลูกเสือ 10 ข้อ',items:['ลูกเสือมีเกียรติเชื่อถือได้','ลูกเสือมีความจงรักภักดีต่อชาติ ศาสนา พระมหากษัตริย์ และซื่อตรงต่อผู้มีพระคุณ','ลูกเสือมีหน้าที่กระทำตนให้เป็นประโยชน์และช่วยเหลือผู้อื่น','ลูกเสือเป็นมิตรของคนทุกคน และเป็นพี่น้องกับลูกเสืออื่นทั่วโลก','ลูกเสือเป็นผู้สุภาพเรียบร้อย','ลูกเสือมีความเมตตากรุณาต่อสัตว์','ลูกเสือเชื่อฟังคำสั่งของบิดามารดา และผู้บังคับบัญชาด้วยความเคารพ','ลูกเสือมีใจร่าเริง และไม่ย่อท้อต่อความยากลำบาก','ลูกเสือเป็นผู้มัธยัสถ์','ลูกเสือประพฤติชอบด้วยกาย วาจา ใจ'],
   mean:['พูดจริง ทำจริง รักษาสัญญา คนอื่นไว้ใจได้','รักชาติ ศาสนา พระมหากษัตริย์ และไม่ลืมบุญคุณพ่อแม่ ครู และผู้ที่เคยช่วยเรา','ทำตัวให้มีประโยชน์ ช่วยงานบ้าน ช่วยเพื่อน ช่วยคนที่ลำบาก','เป็นเพื่อนกับทุกคน ไม่แบ่งพวก ลูกเสือทั่วโลกคือพี่น้องกัน','พูดจาสุภาพ แต่งกายเรียบร้อย รู้จักกาลเทศะ','ไม่รังแกสัตว์ ช่วยดูแลสัตว์ที่บาดเจ็บหรือหิว','ทำตามคำสอนของพ่อแม่และครูด้วยความเคารพ','ยิ้มสู้ อดทน ไม่ท้อเมื่อเจองานยาก','ใช้ของอย่างประหยัด รู้จักเก็บออม ไม่ฟุ่มเฟือย','ทำดี พูดดี คิดดี ทั้งต่อหน้าและลับหลัง']},
  {motto:'จงเตรียมพร้อม',en:'Be Prepared',p:'ลูกเสือต้องพร้อมเสมอ ทั้งร่างกาย จิตใจ และความรู้ เพื่อช่วยเหลือตัวเองและผู้อื่นได้ทุกเมื่อ'},
  {tip:'กล่าวคำปฏิญาณพร้อมทำ “รหัส” ด้วยมือขวา สามนิ้วที่ชูขึ้นหมายถึงคำปฏิญาณ 3 ข้อ'}]},
 {id:'pr-c',cat:'pr',lv:'c',t:'คำปฏิญาณและกฎของลูกเสือสำรอง',sub:'คำปฏิญาณ 2 ข้อ · กฎ 2 ข้อ · คติพจน์',pic:()=>KART.hand(2),b:[
  {rec:'คำปฏิญาณ',head:'ข้าสัญญาว่า',items:['ข้าจะจงรักภักดีต่อชาติ ศาสนา พระมหากษัตริย์','ข้าจะยึดมั่นในกฎของลูกเสือสำรองและบำเพ็ญประโยชน์ต่อผู้อื่นทุกวัน']},
  {rec:'กฎของลูกเสือสำรอง 2 ข้อ',items:['ลูกเสือสำรองทำตามลูกเสือรุ่นพี่','ลูกเสือสำรองไม่ทำตามใจตนเอง'],mean:['เชื่อฟังและทำตามแบบอย่างที่ดีของรุ่นพี่และผู้กำกับ','รู้จักอดทน ไม่ทำตามใจตัวเองจนทำให้ตัวเองหรือคนอื่นเดือดร้อน']},
  {motto:'ทำดีที่สุด',en:'Do Our Best',p:'ไม่ว่าจะทำอะไร ทั้งเรียน เล่น หรือช่วยงาน ให้ตั้งใจทำให้ดีที่สุดเท่าที่เราทำได้'},
  {tip:'กล่าวคำปฏิญาณพร้อมทำ “รหัส” ของลูกเสือสำรอง สองนิ้วที่ชูขึ้นหมายถึงคำปฏิญาณ 2 ข้อ'}]},
 {id:'pr-m',cat:'pr',lv:'',t:'ลูกเสือ 4 ประเภทและคติพจน์',sub:'สำรอง · สามัญ · สามัญรุ่นใหญ่ · วิสามัญ',pic:()=>KART.knot('reef'),b:[
  {tbl:[['ประเภท','ชั้นเรียน','คติพจน์'],['ลูกเสือสำรอง','ประถมศึกษาปีที่ 1–3','ทำดีที่สุด (Do Our Best)'],['ลูกเสือสามัญ','ประถมศึกษาปีที่ 4–6','จงเตรียมพร้อม (Be Prepared)'],['ลูกเสือสามัญรุ่นใหญ่','มัธยมศึกษาปีที่ 1–3','มองไกล (Look Wide)'],['ลูกเสือวิสามัญ','มัธยมปลาย/อาชีวศึกษา','บริการ (Service)']]},
  {p:'ลูกเสือหญิงเรียกว่า “เนตรนารี” ใช้คำปฏิญาณ กฎ และคติพจน์เดียวกับลูกเสือประเภทเดียวกัน'}]},
 // ===== เงื่อนเชือก =====
 {id:'kt-reef',cat:'kt',ph:{f:'Knot-square-ABoK_1204-USCG.jpg',h:'2/27',by:'USCG PTC Developer',lic:'by-sa/4.0'},lv:'',t:'เงื่อนพิรอด',en:'Reef Knot',sub:'ต่อเชือก 2 เส้นที่ขนาดเท่ากัน',pic:()=>KART.knot('reef'),b:[
  {h:'ใช้ทำอะไร',ul:['ต่อเชือก 2 เส้นที่ขนาดและชนิดเดียวกัน','ผูกผ้าพันแผล ผ้าคล้องแขน ผูกห่อของ','ผูกชายผ้าพันคอ']},
  {h:'วิธีผูก',ol:['จับปลายเชือกไว้มือละข้าง','เอาปลายขวาทับปลายซ้าย แล้วพันลอดลงไป 1 รอบ','เอาปลายที่ตอนนี้อยู่ทางซ้ายทับปลายทางขวา แล้วพันลอดอีก 1 รอบ','ดึงปลายทั้งสองให้แน่น ปลายเชือกแต่ละเส้นจะออกมาข้างเดียวกับตัวเชือกของมัน']},
  {tip:'ท่องไว้ว่า “ขวาทับซ้าย ซ้ายทับขวา” ถ้าทับผิดข้างจะได้เงื่อนที่ลื่นหลุดง่าย'},{warn:'ไม่ใช้ต่อเชือกต่างขนาด และไม่ใช้กับงานที่ต้องรับน้ำหนักมาก เพราะอาจลื่นหลุด'},{yt:'วิธีผูกเงื่อนพิรอด ลูกเสือ'}]},
 {id:'kt-sheet',cat:'kt',ph:{f:'Sheet_Bend_-_ABoK_1431_-_USCG.jpg',h:'a/a7',by:'USCG PTC Developer',lic:'by-sa/4.0'},lv:'',t:'เงื่อนขัดสมาธิ',en:'Sheet Bend',sub:'ต่อเชือกต่างขนาดหรือต่างชนิด',pic:()=>KART.knot('sheet'),b:[
  {h:'ใช้ทำอะไร',ul:['ต่อเชือก 2 เส้นที่ขนาดต่างกัน หรือคนละชนิด','ต่อเชือกเข้ากับมุมผ้าใบหรือผ้าเต็นท์']},
  {h:'วิธีผูก',ol:['พับปลายเชือกเส้นใหญ่ให้เป็นบ่วง','สอดปลายเชือกเส้นเล็กขึ้นในบ่วงจากด้านล่าง','อ้อมไปด้านหลังบ่วงให้รอบทั้งสองขา','สอดปลายเส้นเล็กลอดใต้ตัวเอง (ไม่ลอดบ่วง)','ดึงเชือกทั้งสองเส้นให้แน่น']},
  {tip:'ถ้าเชือกลื่น ให้อ้อมสองรอบก่อนสอดลอด เรียกว่า “ขัดสมาธิสองชั้น” จะแน่นกว่า'},{yt:'วิธีผูกเงื่อนขัดสมาธิ ลูกเสือ'}]},
 {id:'kt-bowline',cat:'kt',ph:{f:'Knot-bowline-ABoK_1010-USCG.jpg',h:'7/78',by:'USCG PTC Developer',lic:'by-sa/4.0'},lv:'',t:'เงื่อนบ่วงสายธนู',en:'Bowline',sub:'ทำบ่วงที่ไม่รูดรัด แก้ง่าย',pic:()=>KART.knot('bowline'),b:[
  {h:'ใช้ทำอะไร',ul:['ทำบ่วงคล้องเสา หลัก หรือห่วง','ใช้เป็นบ่วงช่วยดึงคน เพราะบ่วงไม่รูดเข้ามารัด','ผูกแล้วแก้ออกง่าย แม้ถูกดึงแรงมาแล้ว']},
  {img:'bowlinemn',cap:'ภาพช่วยจำ: ปลายเชือก (กระต่าย) โผล่ขึ้นจากรู วิ่งอ้อมหลังต้นไม้ แล้วกลับลงรูเดิม'},
  {h:'วิธีผูก (กระต่าย รู ต้นไม้)',ol:['ทำบ่วงเล็กบนเชือก เรียกว่า “รู” เชือกส่วนยาวด้านบนคือ “ต้นไม้”','ปลายเชือก (กระต่าย) โผล่ขึ้นมาจากรู','กระต่ายวิ่งอ้อมหลังต้นไม้','กระต่ายกลับลงรูเดิม','จับปลายเชือกกับบ่วงไว้ แล้วดึงต้นไม้ให้แน่น']},
  {warn:'ฝึกผูกกับเสา เก้าอี้ หรือหมอนเท่านั้น ห้ามคล้องคอหรือคล้องตัวเพื่อน ถ้าไม่มีครูดูแล'},{yt:'วิธีผูกเงื่อนบ่วงสายธนู ลูกเสือ'}]},
 {id:'kt-clove',cat:'kt',ph:{f:'Clove_Hitch_-_ABoK_11_-_USCG.jpg',h:'1/1f',by:'USCG PTC Developer',lic:'by-sa/4.0'},lv:'',t:'เงื่อนตะกรุดเบ็ด',en:'Clove Hitch',sub:'ผูกเชือกกับเสาหรือหลัก',pic:()=>KART.knot('clove'),b:[
  {h:'ใช้ทำอะไร',ul:['ผูกเชือกกับเสา หลัก หรือราว','ใช้เริ่มต้นและจบการผูกแน่น เช่น ทำเสาธง ชั้นวางของในค่าย','ผูกเรือกับหลักแบบชั่วคราว']},
  {h:'วิธีผูก',ol:['พันเชือกรอบเสา 1 รอบ','พันรอบที่ 2 ให้ทับเส้นแรกเป็นรูปกากบาท','สอดปลายเชือกลอดใต้รอบที่ 2','ดึงปลายทั้งสองข้างให้แน่น ปลายจะออกคนละทาง']},
  {tip:'ถ้าเสามีปลายด้านบนเปิด ทำบ่วง 2 บ่วงซ้อนกันแล้วสวมลงไปก็ได้ เร็วมาก'},{yt:'วิธีผูกเงื่อนตะกรุดเบ็ด ลูกเสือ'}]},
 {id:'kt-timber',cat:'kt',ph:{f:'Timber_Hitch_Final.jpg',h:'b/ba',by:'Chris 73',lic:'by-sa/3.0',w:407},lv:'',t:'เงื่อนผูกซุง',en:'Timber Hitch',sub:'ลากท่อนไม้ ยิ่งดึงยิ่งแน่น',pic:()=>KART.knot('timber'),b:[
  {h:'ใช้ทำอะไร',ul:['ผูกลากท่อนไม้ ไม้ไผ่ หรือมัดฟืน','ใช้เริ่มต้นการผูกแน่นแบบทแยง']},
  {h:'วิธีผูก',ol:['คล้องเชือกรอบท่อนไม้','พันปลายเชือกรอบตัวเชือกเอง 1 รอบ','บิดปลายเชือกพันกับตัวเองอีก 3 รอบ','ดึงตัวเชือกให้ตึง']},
  {tip:'ยิ่งดึงยิ่งแน่น แต่พอหย่อนเชือกก็แก้ออกได้ง่าย'},{yt:'วิธีผูกเงื่อนผูกซุง ลูกเสือ'}]},
 {id:'kt-shank',cat:'kt',ph:{f:'Sheepshank_knot.jpg',h:'4/4d',by:'Tom Murphy VII',lic:'by-sa/3.0'},lv:'',t:'เงื่อนผูกร่น',en:'Sheepshank',sub:'ย่อเชือกให้สั้นโดยไม่ต้องตัด',pic:()=>KART.knot('shank'),b:[
  {h:'ใช้ทำอะไร',ul:['ย่อเชือกที่ยาวเกินให้สั้นลงโดยไม่ต้องตัด','เก็บส่วนที่ชำรุดของเชือกไว้ตรงกลาง ไม่ให้รับแรงดึง']},
  {h:'วิธีผูก',ol:['พับเชือกเป็นรูปตัว S (เป็น 3 ทบ)','ทำบ่วงเล็กที่เชือกด้านหนึ่ง แล้วสวมคล้องปลายทบ','ทำแบบเดียวกันที่อีกด้าน','ดึงปลายทั้งสองให้ตึง']},
  {warn:'เงื่อนนี้อยู่ได้เมื่อเชือกตึงเท่านั้น ถ้าเชือกหย่อนจะหลุด'},{yt:'วิธีผูกเงื่อนผูกร่น ลูกเสือ'}]},
 {id:'kt-fish',cat:'kt',ph:{f:'Spierenstich.jpg',h:'9/9c',by:'Markus Bärlocher',lic:'pd'},lv:'',t:'เงื่อนประมง',en:"Fisherman's Knot",sub:'ต่อเชือกเส้นเล็กหรือลื่น',pic:()=>KART.knot('fish'),b:[
  {h:'ใช้ทำอะไร',ul:['ต่อเชือกเส้นเล็กหรือลื่น เช่น สายเอ็น ด้าย เชือกไนลอน','ต่อสายเบ็ดตกปลา']},
  {h:'วิธีผูก',ol:['วางปลายเชือก 2 เส้นให้ขนานกันแบบสวนทาง','เอาปลายเส้นแรกผูกเป็นปมรอบเส้นที่สอง','เอาปลายเส้นที่สองผูกเป็นปมรอบเส้นแรก','ดึงตัวเชือกทั้งสองเส้น ให้ปมเลื่อนมาชนกันพอดี']},
  {yt:'วิธีผูกเงื่อนประมง ลูกเสือ'}]},
 // ===== การแสดงความเคารพ =====
 {id:'sl-s',cat:'sl',lv:'s',t:'การแสดงความเคารพของลูกเสือสามัญ',sub:'รหัส · วันทยหัตถ์ · จับมือซ้าย',pic:()=>KART.hand(3),b:[
  {h:'รหัส (ชูสามนิ้ว)',ul:['ยกมือขวาขึ้นเสมอไหล่ ฝ่ามือหันไปข้างหน้า','นิ้วชี้ นิ้วกลาง นิ้วนาง เหยียดตรงชิดกัน','นิ้วหัวแม่มือกดปลายนิ้วก้อยไว้','ใช้ตอนกล่าวหรือทบทวนคำปฏิญาณ']},
  {h:'วันทยหัตถ์',ul:['ทำมือแบบเดียวกับรหัส','ยกมือขวาขึ้นให้ปลายนิ้วชี้แตะขอบหมวกเหนือคิ้วขวา','ใช้เคารพธงชาติ ผู้บังคับบัญชา หรือผู้ใหญ่ ขณะแต่งเครื่องแบบ']},
  {h:'จับมือซ้าย',p:'ลูกเสือทั่วโลกจับมือกันด้วยมือซ้าย เพื่อแสดงความเป็นมิตรและความไว้ใจกัน'},
  {tip:'สามนิ้วหมายถึงคำปฏิญาณ 3 ข้อ · นิ้วหัวแม่มือที่กดนิ้วก้อยหมายถึงผู้ที่แข็งแรงกว่าช่วยเหลือผู้ที่อ่อนแอกว่า'},
  {p:'ท่าทางอาจต่างกันเล็กน้อยตามที่ผู้กำกับสอน ให้ยึดตามที่ผู้กำกับลูกเสือสาธิตเป็นหลัก'}]},
 {id:'sl-c',cat:'sl',lv:'c',t:'การแสดงความเคารพของลูกเสือสำรอง',sub:'รหัสสองนิ้ว · จับมือซ้าย',pic:()=>KART.hand(2),b:[
  {h:'รหัส (ชูสองนิ้ว)',ul:['ยกมือขวาขึ้นเสมอไหล่ ฝ่ามือหันไปข้างหน้า','นิ้วชี้กับนิ้วกลางเหยียดตรง แยกเป็นรูปตัววี','นิ้วหัวแม่มือกดนิ้วนางและนิ้วก้อยไว้','ใช้ตอนกล่าวหรือทบทวนคำปฏิญาณ']},
  {h:'จับมือซ้าย',p:'ลูกเสือทั่วโลกจับมือกันด้วยมือซ้าย เพื่อแสดงความเป็นมิตรและความไว้ใจกัน'},
  {tip:'สองนิ้วหมายถึงคำปฏิญาณ 2 ข้อของลูกเสือสำรอง'},{p:'ให้ยึดท่าทางตามที่ผู้กำกับลูกเสือสาธิตเป็นหลัก'}]},
 // ===== ประวัติและวันสำคัญ =====
 {id:'hs-world',cat:'hs',lv:'',t:'กำเนิดลูกเสือโลก',sub:'บี-พี ผู้ให้กำเนิดลูกเสือ',b:[
  {p:'ลูกเสือเกิดขึ้นครั้งแรกที่ประเทศอังกฤษ เมื่อปี พ.ศ. 2450 (ค.ศ. 1907) โดยลอร์ด เบเดน-โพเอลล์ หรือที่ลูกเสือทั่วโลกเรียกสั้น ๆ ว่า “บี-พี” (B-P)'},
  {p:'บี-พีพาเด็กไปเข้าค่ายพักแรม ฝึกให้อยู่กับธรรมชาติ ช่วยเหลือตัวเอง ทำงานเป็นหมู่ และช่วยเหลือผู้อื่น จนกิจการลูกเสือแพร่หลายไปทั่วโลก'},
  {tip:'วันที่ 22 กุมภาพันธ์ เป็นวันเกิดของบี-พี ลูกเสือหลายประเทศจัดกิจกรรมรำลึกในวันนี้'}]},
 {id:'hs-th',cat:'hs',lv:'',t:'กำเนิดลูกเสือไทย',sub:'รัชกาลที่ 6 · 1 กรกฎาคม 2454',b:[
  {p:'พระบาทสมเด็จพระมงกุฎเกล้าเจ้าอยู่หัว รัชกาลที่ 6 ทรงตั้งกองเสือป่าสำหรับผู้ใหญ่ขึ้นก่อน แล้วทรงเห็นว่าเด็กก็ควรได้ฝึกด้วย จึงทรงสถาปนาลูกเสือไทยเมื่อวันที่ 1 กรกฎาคม พ.ศ. 2454'},
  {p:'กองลูกเสือกองแรกของไทยตั้งขึ้นที่โรงเรียนมหาดเล็กหลวง ซึ่งปัจจุบันคือโรงเรียนวชิราวุธวิทยาลัย'},
  {p:'พระองค์พระราชทานคติพจน์ให้ลูกเสือไทยว่า “เสียชีพ อย่าเสียสัตย์” หมายถึง ยอมตายดีกว่ายอมเสียความซื่อสัตย์'}]},
 {id:'hs-day',cat:'hs',lv:'',t:'วันสำคัญของลูกเสือ',sub:'วันที่ลูกเสือควรจำ',b:[
  {tbl:[['วันที่','วันสำคัญ'],['1 กรกฎาคม','วันสถาปนาลูกเสือแห่งชาติ'],['25 พฤศจิกายน','วันมหาธีรราชเจ้า วันรำลึกถึงรัชกาลที่ 6 ผู้พระราชทานกำเนิดลูกเสือไทย'],['22 กุมภาพันธ์','วันเกิดบี-พี ผู้ให้กำเนิดลูกเสือโลก']]},
  {tip:'ในวันสำคัญ ลูกเสือมักแต่งเครื่องแบบ ร่วมพิธีทบทวนคำปฏิญาณ และทำความดีเพื่อสังคม'}]},
 // ===== ทิศ =====
 {id:'dir-8',cat:'dir',lv:'',t:'ทิศทั้ง 8',sub:'ชื่อทิศ · ใช้เข็มทิศ · หาทิศจากดวงอาทิตย์',pic:()=>KART.compass(),b:[
  {tbl:[['ทิศ','ชื่อเรียก','องศา'],...KART.DIRS.map((d,i)=>[d[0],d[1],i*45+'°'])]},
  {h:'หาทิศจากดวงอาทิตย์',ul:['ดวงอาทิตย์ขึ้นทางทิศตะวันออก และตกทางทิศตะวันตก','ถ้าหันหน้าไปทางทิศเหนือ มือขวาคือทิศตะวันออก มือซ้ายคือทิศตะวันตก ข้างหลังคือทิศใต้']},
  {h:'ใช้เข็มทิศ',ol:['วางเข็มทิศให้ราบบนฝ่ามือ','รอให้เข็มนิ่ง ปลายเข็มสีแดงชี้ไปทางทิศเหนือ','หมุนตัวเรือนให้อักษร N ตรงกับปลายเข็มสีแดง แล้วอ่านทิศอื่นได้เลย']},
  {warn:'ถือเข็มทิศให้ห่างจากโลหะ แม่เหล็ก และโทรศัพท์มือถือ เพราะทำให้เข็มชี้ผิด'}]},
 // ===== ปฐมพยาบาล =====
 {id:'fa-basic',cat:'fa',lv:'',t:'ปฐมพยาบาลเบื้องต้น',sub:'แผลถลอก เลือดกำเดา ไฟลวก แมลงต่อย ข้อเท้าแพลง',b:[
  {warn:'บอกครูหรือผู้ใหญ่ทุกครั้งที่มีคนบาดเจ็บ · เหตุฉุกเฉินโทร 1669'},
  {h:'แผลถลอก',ol:['ล้างแผลด้วยน้ำสะอาด','ซับให้แห้งเบา ๆ','ปิดด้วยผ้าก๊อซหรือพลาสเตอร์ยา']},
  {h:'เลือดกำเดาไหล',ol:['นั่งลง โน้มตัวไปข้างหน้าเล็กน้อย ไม่เงยหน้า','บีบปีกจมูกไว้ประมาณ 10 นาที หายใจทางปาก','ถ้าเลือดไม่หยุดภายใน 20 นาที ต้องไปพบแพทย์']},
  {h:'ไฟหรือน้ำร้อนลวก',ol:['ให้น้ำสะอาดไหลผ่านแผลอย่างน้อย 20 นาที','ห้ามทายาสีฟัน น้ำปลา หรือไข่ขาว','ไม่เจาะตุ่มพอง ถ้าแผลใหญ่ให้ไปพบแพทย์']},
  {h:'ผึ้งหรือต่อต่อย',ol:['ออกห่างจากรังทันที','ถ้ามีเหล็กใน ใช้ขอบบัตรแข็งขูดออก ไม่ใช้นิ้วบีบ','ประคบเย็น','ถ้าหายใจลำบาก หน้าหรือคอบวม ต้องโทร 1669 ทันที']},
  {h:'ข้อเท้าแพลง',ol:['หยุดพัก ไม่เดินต่อ','ประคบเย็นครั้งละ 15–20 นาที','ยกเท้าให้สูง','ถ้าปวดหรือบวมมาก ให้ไปพบแพทย์']}]}
];
// ---------- สถานะหน้า ----------
let KNS={cat:'',id:'',lv:'',mode:'',quiz:null,ed:null,drill:{}},KNMY=[];
const knRole=()=>document.body.classList.contains('stu')?'s':'t';
const knKey=()=>'kn_'+(knRole()=='s'&&typeof SME!='undefined'&&SME?SME.me.code:'t');
const knP=()=>{try{return JSON.parse(localStorage.getItem(knKey()))||{read:{},best:{}}}catch(e){return {read:{},best:{}}}};
const knSave=p=>{try{localStorage.setItem(knKey(),JSON.stringify(p))}catch(e){}};
const knMyLv=()=>knRole()=='s'&&typeof SME!='undefined'&&SME?(SME.me.ty||''):'';
const knAll=()=>[...KN,...KNMY.filter(a=>+a.vis!==0).map(a=>({id:'my-'+a.id,cat:KNC.some(c=>c[0]==a.cat)?a.cat:'my',lv:a.lv||'',t:a.title,sub:a.who?'โดย '+a.who:'บทความจากครู',my:a,b:[...String(a.body||'').split(/\n{2,}/).filter(x=>x.trim()).map(p=>({p})),...(a.link?[{link:a.link}]:[])]}))];
const knVis=a=>{const lv=KNS.lv;return !lv||!a.lv||a.lv==lv};
const knCat=k=>KNC.find(c=>c[0]==k)||KNC[KNC.length-1];
const knBox=a=>a.ph?kwmImg(a,330):a.pic?a.pic():`<div class="knph" style="background:${knCat(a.cat)[3]}1A;color:${knCat(a.cat)[3]}">${ic(knCat(a.cat)[2])}</div>`;
// ---------- หน้าหลัก ----------
function knHead(){const r=knRole(),p=knP(),L=knAll().filter(knVis),rd=L.filter(a=>p.read[a.id]).length;
  return `<div class="card knhero"><div><h2>${ic('book')} ความรู้ลูกเสือ</h2><p class="sub">${r=='s'?'อ่าน ท่องจำ และฝึกทำที่บ้าน แล้วไปลองทำจริงในชั่วโมงลูกเสือ':'คลังความรู้สำหรับสอน · พิมพ์ใบความรู้ หรือฉายขึ้นจอให้นักเรียนดูพร้อมกันได้'}</p>
    <div class="knlv">${['','c','s'].map(k=>`<button class="chip2 ${KNS.lv==k?'on':''}" onclick="KNS.lv='${k}';knR()">${KLV[k]}</button>`).join('')}</div></div>
    <div class="knst"><b>${rd}<small>/${L.length}</small></b><span>เรื่องที่อ่านแล้ว</span>${pbar(rd,L.length)}<button class="btn" onclick="knQuiz()">${ic('quiz','sm')} ทดสอบความรู้</button>${p.best[KNS.lv||'all']!=null?`<small class="mu-t">คะแนนสูงสุด ${p.best[KNS.lv||'all']}/10</small>`:''}</div></div>`}
function knR(){if(KNS.quiz)return knQuizR();if(KNS.id)return knArt();const r=knRole(),A=knAll().filter(knVis);
  const cats=KNC.filter(c=>A.some(a=>a.cat==c[0])||(c[0]=='my'&&r=='t'));
  const body=KNS.cat?knList(KNS.cat):`<div class="kncg">${cats.map(([k,t,i,c])=>{const n=A.filter(a=>a.cat==k).length,rd=A.filter(a=>a.cat==k&&knP().read[a.id]).length;
      return `<button class="card knc" onclick="KNS.cat='${k}';knR()" style="--kc:${c}"><span class="kni">${ic(i)}</span><b>${t}</b><small>${n} เรื่อง${rd?` · อ่านแล้ว ${rd}`:''}</small></button>`}).join('')}</div>
    ${r=='t'?knMine():''}`;
  M((r=='t'?head('ความรู้ลูกเสือ','คำปฏิญาณ กฎ เงื่อนเชือก การแสดงความเคารพ ประวัติ ทิศ ปฐมพยาบาล · เพิ่มบทความเองได้'):'')+knHead()+body);scrollTo(0,0)}
function knList(k){const[,t,i,c]=knCat(k),A=knAll().filter(a=>a.cat==k&&knVis(a)),p=knP();
  return `<div class="ab knbar"><button class="btn ghost sm" onclick="KNS.cat='';knR()">${ic('back','sm')} หมวดทั้งหมด</button>${knRole()=='t'&&k=='kt'?`<button class="btn ghost sm" onclick="knPrintCat('kt')">${ic('print','sm')} พิมพ์เงื่อนทั้งหมด</button>`:''}</div>
   <h2 class="knct" style="color:${c}">${ic(i)} ${t}</h2>
   ${A.length?`<div class="knl">${A.map(a=>`<button class="card kni2 ${p.read[a.id]?'rd':''}" onclick="KNS.id='${a.id}';knR()"><span class="knpic">${knBox(a)}</span><span><b>${esc(a.t)}${a.en?` <small class="mu-t">${esc(a.en)}</small>`:''}</b><small>${esc(a.sub||'')}</small>${a.lv?`<em class="bd ${a.lv=='c'?'wn':'gd'}">${KLV[a.lv]}</em>`:''}${p.read[a.id]?`<em class="bd ok">${ic('ok','sm')} อ่านแล้ว</em>`:''}</span></button>`).join('')}</div>`
   :`<div class="card empty"><p class="sub">ยังไม่มีเรื่องในหมวดนี้${knRole()=='t'?' — เพิ่มบทความได้ที่หน้าหลักของความรู้ลูกเสือ':''}</p></div>`}`}
// ---------- บทความ ----------
const knSeg=s=>{try{return [...new Intl.Segmenter('th',{granularity:'word'}).segment(s)].map(x=>x.segment)}catch(e){return s.split(/(\s+)/)}};
function knRecite(b,bi){const m=KNS.drill[bi]||0,hide=(w,i)=>m==2||(m==1&&w.trim()&&i%3==1);let n=0;
  const line=s=>`<span class="knt">${m==0?esc(s):m==2?`<button class="kbl kbw" onclick="this.classList.add('on')" aria-label="แตะเพื่อดูข้อนี้">${esc(s)}</button>`:knSeg(s).map((w,i)=>hide(w,i)&&w.trim()?`<button class="kbl" onclick="this.classList.add('on')" aria-label="แตะเพื่อดูคำ">${esc(w)}</button>`:esc(w)).join('')}</span>`;
  return `<div class="card knrec"><div class="ab"><h3>${esc(b.rec)}</h3><div class="seg">${['อ่าน','เติมคำ','ปิดทั้งหมด'].map((t,i)=>`<button class="${m==i?'on':''}" onclick="KNS.drill[${bi}]=${i};knArt(1)">${t}</button>`).join('')}</div></div>
   ${m?`<p class="sub" style="margin:0 0 8px">${m==1?'ท่องในใจก่อน แล้วแตะช่องสีเหลืองเพื่อดูคำที่ถูก':'ท่องทีละข้อ แล้วแตะแถบสีเหลืองเพื่อเฉลย'}</p>`:''}${b.head?`<p class="knhd">${line(b.head)}</p>`:''}
   <ol class="knol">${b.items.map((s,i)=>`<li><b class="knn">ข้อ ${i+1}</b><span>${line(s)}${b.mean&&m==0?`<small class="knm">${ic('bulb','sm')} ${esc(b.mean[i])}</small>`:''}</span></li>`).join('')}</ol></div>`}
function knBlock(b,bi){
  if(b.rec)return knRecite(b,bi);
  if(b.motto)return `<div class="card knmot"><small>คติพจน์</small><b>“${esc(b.motto)}”</b><i>${esc(b.en||'')}</i><p>${esc(b.p||'')}</p></div>`;
  if(b.tbl)return `<div class="card"><table class="tb kntb"><thead><tr>${b.tbl[0].map(x=>`<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${b.tbl.slice(1).map(r=>`<tr>${r.map(x=>`<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  if(b.img)return `<div class="card knimg"><div class="knimgb">${KART.knot(b.img)}</div><p class="sub">${esc(b.cap||'')}</p></div>`;
  if(b.tip)return `<div class="kntip">${ic('bulb','sm')}<span>${esc(b.tip)}</span></div>`;
  if(b.warn)return `<div class="knwarn">${ic('warn','sm')}<span>${esc(b.warn)}</span></div>`;
  if(b.yt)return `<p class="knyt"><a class="btn ghost sm" href="${KYT(b.yt)}" target="_blank" rel="noopener">${ic('cam','sm')} ดูวิดีโอวิธีทำ (YouTube)</a></p>`;
  if(b.link)return /^https?:\/\//.test(b.link)?`<p class="knyt"><a class="btn ghost sm" href="${esc(b.link)}" target="_blank" rel="noopener">${ic('link','sm')} เปิดลิงก์ประกอบ</a></p>`:'';
  return `<div class="card knsec">${b.h?`<h3>${esc(b.h)}</h3>`:''}${b.p?`<p>${esc(b.p).replace(/\n/g,'<br>')}</p>`:''}${b.ul?`<ul>${b.ul.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}${b.ol?`<ol class="knst2">${b.ol.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`:''}</div>`}
function knArt(keep){const a=knAll().find(x=>x.id==KNS.id);if(!a){KNS.id='';return knR()}const p=knP();if(!p.read[a.id]){p.read[a.id]=1;knSave(p)}
  const r=knRole(),[,ct,ci,cc]=knCat(a.cat),L=knAll().filter(x=>x.cat==a.cat&&knVis(x)),i=L.findIndex(x=>x.id==a.id),nx=L[i+1],pv=L[i-1];const y=scrollY;
  M(`<div class="ab knbar"><button class="btn ghost sm" onclick="KNS.id='';knR()">${ic('back','sm')} ${esc(ct)}</button><span class="knbt">
    ${r=='t'?`<button class="btn ghost sm" onclick="knBig()">${ic('dash','sm')} ฉายขึ้นจอ</button><button class="btn ghost sm" onclick="knPrint('${a.id}')">${ic('print','sm')} พิมพ์ใบความรู้</button>${a.cat=='kt'||a.cat=='pr'?`<button class="btn ghost sm" onclick="knMis('${a.id}')">${ic('flag','sm')} สร้างภารกิจ</button>`:''}${a.my?`<button class="btn ghost sm" onclick="knEd('${a.my.id}')">${ic('edit','sm')} แก้ไข</button>`:''}`:''}</span></div>
   <div id="knart" class="knart"><div class="card knah" style="--kc:${cc}">${a.ph?`<figure class="knbig knphoto">${kwmImg(a,960)}<figcaption>${kwmCred(a.ph)}</figcaption></figure>`:a.pic?`<div class="knbig">${a.pic()}</div>`:''}<div><small style="color:${cc}">${ic(ci,'sm')} ${esc(ct)}${a.lv?' · '+KLV[a.lv]:''}</small><h1>${esc(a.t)}</h1>${a.en?`<p class="mu-t" style="margin:0">${esc(a.en)}</p>`:''}<p class="sub">${esc(a.sub||'')}</p></div></div>
   ${a.ph&&a.pic?`<div class="card knimg"><div class="knimgb k3b">${a.pic()}</div><p class="sub"><b>ภาพจำลอง 3 มิติ</b><br>สีแดงกับสีน้ำเงินช่วยให้เห็นว่าเชือกเส้นไหนทับ เส้นไหนลอด</p></div>`:''}${a.b.map((b,bi)=>knBlock(b,bi)).join('')}</div>
   <div class="ab knnav">${pv?`<button class="btn ghost" onclick="KNS.id='${pv.id}';knR()">${ic('back','sm')} ${esc(pv.t)}</button>`:'<span></span>'}${nx?`<button class="btn" onclick="KNS.id='${nx.id}';knR()">${esc(nx.t)} ›</button>`:`<button class="btn" onclick="knQuiz()">${ic('quiz','sm')} ทดสอบความรู้</button>`}</div>`);
  if(keep)scrollTo(0,y);else scrollTo(0,0)}
// ---------- ทดสอบความรู้ (สุ่ม 10 ข้อ จากเนื้อหาตามประเภทที่เลือก) ----------
const knSh=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const knOpt=(ans,pool)=>knSh([ans,...knSh(pool.filter(x=>x!=ans)).slice(0,3)]);
function knBank(lv){const Q=[],law=KN.find(a=>a.id=='pr-s').b[1].items,pro=KN.find(a=>a.id=='pr-s').b[0].items,claw=KN.find(a=>a.id=='pr-c').b[1].items,cpro=KN.find(a=>a.id=='pr-c').b[0].items;
  if(lv!='c'){law.forEach((s,i)=>Q.push({q:`กฎของลูกเสือ ข้อ ${i+1} คือข้อใด`,a:s,o:knOpt(s,law)}));pro.forEach((s,i)=>Q.push({q:`คำปฏิญาณของลูกเสือสามัญ ข้อ ${i+1} คือข้อใด`,a:s,o:knOpt(s,[...pro,'ข้าจะยึดมั่นในกฎของลูกเสือสำรอง'])}));
    Q.push({q:'คติพจน์ของลูกเสือสามัญคือข้อใด',a:'จงเตรียมพร้อม',o:knOpt('จงเตรียมพร้อม',['ทำดีที่สุด','มองไกล','บริการ'])},{q:'รหัสของลูกเสือสามัญชูกี่นิ้ว',a:'3 นิ้ว',o:['2 นิ้ว','3 นิ้ว','4 นิ้ว','5 นิ้ว']},{q:'คำปฏิญาณของลูกเสือสามัญขึ้นต้นด้วยคำว่าอะไร',a:'ด้วยเกียรติของข้า ข้าสัญญาว่า',o:knOpt('ด้วยเกียรติของข้า ข้าสัญญาว่า',['ข้าสัญญาว่า','ข้าขอปฏิญาณว่า','ด้วยใจของข้า ข้าขอสัญญา'])})}
  if(lv!='s'){claw.forEach((s,i)=>Q.push({q:`กฎของลูกเสือสำรอง ข้อ ${i+1} คือข้อใด`,a:s,o:knOpt(s,[...claw,'ลูกเสือสำรองทำตามใจตนเอง','ลูกเสือสำรองเป็นผู้มัธยัสถ์'])}));cpro.forEach((s,i)=>Q.push({q:`คำปฏิญาณของลูกเสือสำรอง ข้อ ${i+1} คือข้อใด`,a:s,o:knOpt(s,[...cpro,'ข้าจะช่วยเหลือผู้อื่นทุกเมื่อ','ข้าจะปฏิบัติตามกฎของลูกเสือ'])}));
    Q.push({q:'คติพจน์ของลูกเสือสำรองคือข้อใด',a:'ทำดีที่สุด',o:knOpt('ทำดีที่สุด',['จงเตรียมพร้อม','มองไกล','บริการ'])},{q:'รหัสของลูกเสือสำรองชูกี่นิ้ว',a:'2 นิ้ว',o:['1 นิ้ว','2 นิ้ว','3 นิ้ว','4 นิ้ว']})}
  const K=KN.filter(a=>a.cat=='kt'),kn=K.map(a=>a.t);
  K.forEach(a=>{Q.push({q:'ภาพนี้คือเงื่อนอะไร',pic:()=>kwmImg(a,500),a:a.t,o:knOpt(a.t,kn)});Q.push({q:`ถ้าต้องการ “${a.b[0].ul[0]}” ควรใช้เงื่อนใด`,a:a.t,o:knOpt(a.t,kn)})});
  const D=KART.DIRS;D.forEach(([t,s])=>Q.push({q:`ทิศ “${s}” คือทิศใด`,a:t,o:knOpt(t,D.map(d=>d[0]))}));
  Q.push({q:'ลูกเสือไทยก่อตั้งขึ้นในวันใด',a:'1 กรกฎาคม พ.ศ. 2454',o:knOpt('1 กรกฎาคม พ.ศ. 2454',['25 พฤศจิกายน พ.ศ. 2454','1 กรกฎาคม พ.ศ. 2475','22 กุมภาพันธ์ พ.ศ. 2450'])},
    {q:'ใครคือผู้ให้กำเนิดลูกเสือโลก',a:'ลอร์ด เบเดน-โพเอลล์ (บี-พี)',o:knOpt('ลอร์ด เบเดน-โพเอลล์ (บี-พี)',['รัชกาลที่ 6','ลอร์ด เนลสัน','เซอร์ ไอแซก นิวตัน'])},
    {q:'ลูกเสือทั่วโลกจับมือกันด้วยมือข้างใด',a:'มือซ้าย',o:['มือซ้าย','มือขวา','สองมือ','ไม่จับมือ']},
    {q:'เลือดกำเดาไหล ควรทำอย่างไร',a:'นั่งโน้มตัวไปข้างหน้า บีบปีกจมูกไว้',o:knOpt('นั่งโน้มตัวไปข้างหน้า บีบปีกจมูกไว้',['นอนหงายแล้วเงยหน้าขึ้น','วิ่งไปล้างหน้าแรง ๆ','เอาสำลีอุดจมูกแล้ววิ่งเล่นต่อ'])},
    {q:'ถูกไฟหรือน้ำร้อนลวก ควรทำอย่างไรก่อน',a:'ให้น้ำสะอาดไหลผ่านแผลนาน ๆ',o:knOpt('ให้น้ำสะอาดไหลผ่านแผลนาน ๆ',['ทายาสีฟัน','ราดน้ำปลา','เจาะตุ่มพองให้แตก'])},
    {q:'เบอร์โทรเรียกรถพยาบาลฉุกเฉินคือเบอร์ใด',a:'1669',o:['1669','191','199','1155']});
  return Q}
function knQuiz(){const Q=knSh(knBank(KNS.lv)).slice(0,10).map(q=>({...q,o:q.o.length?q.o:[q.a]}));KNS.quiz={Q,i:0,ok:0,pick:null};knQuizR()}
function knQuizR(){const z=KNS.quiz,q=z.Q[z.i];
  if(!q){const p=knP(),k=KNS.lv||'all',b=p.best[k];if(b==null||z.ok>b){p.best[k]=z.ok;knSave(p)}
    return M(`<div class="card knqz kndone">${art(z.ok>=8?'saw':'squiz',z.ok>=8?PC.aw:PC.quiz,z.ok>=8?'เก่งมาก!':'สู้ ๆ นะ')}<h2>ได้ ${z.ok}/${z.Q.length} คะแนน</h2><p class="sub">${z.ok==z.Q.length?'ถูกทุกข้อเลย ยอดเยี่ยม!':z.ok>=8?'เกือบเต็มแล้ว ทบทวนอีกนิดนะ':'ลองอ่านทบทวนแล้วทำใหม่อีกครั้ง'}${b!=null&&z.ok>b?' · ทำลายสถิติเดิม!':''}</p>
      <p><button class="btn" onclick="knQuiz()">${ic('quiz','sm')} ทำอีกครั้ง</button> <button class="btn ghost" onclick="KNS.quiz=null;knR()">กลับไปอ่าน</button></p></div>`)}
  M(`<div class="card knqz"><div class="ab"><small class="mu-t">ข้อ ${z.i+1}/${z.Q.length} · ${KLV[KNS.lv]}</small><button class="btn ghost sm" onclick="KNS.quiz=null;knR()">${ic('close','sm')} ออก</button></div>${pbar(z.i,z.Q.length)}
    ${q.pic?`<div class="knqp">${q.pic()}</div>`:''}<h2>${esc(q.q)}</h2><div class="knop">${q.o.map((o,i)=>{const s=z.pick==null?'':o==q.a?'ok':i==z.pick?'bad':'';return `<button class="${s}" ${z.pick!=null?'disabled':''} onclick="knPick(${i})">${esc(o)}</button>`}).join('')}</div>
    ${z.pick!=null?`<p class="${q.o[z.pick]==q.a?'ok-t':'err'}">${q.o[z.pick]==q.a?'ถูกต้อง!':'ยังไม่ถูก คำตอบคือ “'+esc(q.a)+'”'}</p><p><button class="btn" onclick="KNS.quiz.i++;KNS.quiz.pick=null;knQuizR()">${z.i+1<z.Q.length?'ข้อต่อไป ›':'ดูคะแนน'}</button></p>`:''}</div>`)}
function knPick(i){const z=KNS.quiz;if(z.pick!=null)return;z.pick=i;if(z.Q[z.i].o[i]==z.Q[z.i].a)z.ok++;knQuizR()}
// ---------- ครู: บทความของโรงเรียน · พิมพ์ · ฉายจอ · สร้างภารกิจ ----------
function knMine(){const L=(D.kn||[]).slice().sort((a,b)=>(+a.ord||0)-(+b.ord||0)||String(b.upd||'').localeCompare(String(a.upd||''))),e=KNS.ed;
  return `<div class="card" id="knf"><div class="ab"><h3 style="margin:0">${ic('book')} บทความจากครู</h3>${e?'':`<button class="btn sm" onclick="knEd('')">${ic('plus','sm')} เพิ่มบทความ</button>`}</div>
   <p class="sub">เพิ่มความรู้ของโรงเรียนเอง เช่น เพลงประจำกอง ระเบียบแถว เกมลูกเสือ หรือสรุปบทเรียน นักเรียนจะเห็นในเมนู “ความรู้”</p>
   ${e?`<div class="kngf"><label>ชื่อเรื่อง<input id="kt" value="${esc(e.title||'')}" maxlength="120"></label><label>หมวด<select id="kc">${opts(KNC.map(c=>[c[0],c[1]]),e.cat||'my')}</select></label>
     <label>สำหรับ<select id="kl">${opts([['','ทุกประเภท'],['c','ลูกเสือสำรอง'],['s','ลูกเสือสามัญ']],e.lv||'')}</select></label><label>ลิงก์ประกอบ (ถ้ามี เช่น YouTube)<input id="kk" value="${esc(e.link||'')}" placeholder="https://"></label></div>
     <label>เนื้อหา<textarea id="kb" rows="8" placeholder="เว้นบรรทัดว่างระหว่างย่อหน้า">${esc(e.body||'')}</textarea></label>
     <label class="ck"><input type="checkbox" id="ko" ${+e.vis===0?'':'checked'}> แสดงให้นักเรียนเห็น</label>
     <p><button class="btn" onclick="knSv()">${ic('save','sm')} บันทึก</button> <button class="btn ghost" onclick="KNS.ed=null;knR()">ยกเลิก</button>${e.id?` <button class="btn ghost red" onclick="knDel('${e.id}')">${ic('del','sm')} ลบ</button>`:''}</p>`
   :L.length?`<div class="knmy">${L.map(a=>`<div class="knmi"><span><b>${esc(a.title)}</b><small>${esc(knCat(a.cat)[1])} · ${KLV[a.lv||'']}${+a.vis===0?' · <em class="bd mu">ซ่อนอยู่</em>':''}${a.who?' · '+esc(a.who):''}</small></span><span><button class="btn ghost sm" onclick="KNS.id='my-${a.id}';knR()">ดู</button> <button class="btn ghost sm" onclick="knEd('${a.id}')">${ic('edit','sm')}</button></span></div>`).join('')}</div>`:''}</div>`}
function knEd(id){KNS.ed=id?{...(D.kn||[]).find(x=>x.id==id)}:{title:'',cat:'my',lv:'',body:'',link:'',vis:1};KNS.id='';KNS.cat='';knR();setTimeout(()=>{const f=$('#knf');if(f)f.scrollIntoView({behavior:'smooth'})},50)}
async function knSv(){const e=KNS.ed,t=$('#kt').value.trim();if(!t)return toast('ใส่ชื่อเรื่องก่อน');const lk=$('#kk').value.trim();if(lk&&!/^https?:\/\//.test(lk))return toast('ลิงก์ต้องขึ้นต้นด้วย https://');
  const x={id:e.id||uid(),title:t,cat:$('#kc').value,lv:$('#kl').value,body:$('#kb').value.trim(),link:lk,vis:$('#ko').checked?1:0,ord:e.ord||0,upd:new Date(Date.now()+7*36e5).toISOString().slice(0,16).replace('T',' ')};
  if(await put('kn',x)){KNS.ed=null;knSync();toast('บันทึกบทความแล้ว');knR()}}
async function knDel(id){const a=(D.kn||[]).find(x=>x.id==id);if(!a||!confirm(`ลบบทความ “${a.title}”?`))return;if(await del('kn',id)){KNS.ed=null;knSync();toast('ลบแล้ว');knR()}}
const knSync=()=>{KNMY=D.kn||[]};
// สร้างภารกิจจากหัวข้อ (เงื่อนเชือก / ท่องคำปฏิญาณ) — เปิดฟอร์มภารกิจที่กรอกไว้ให้แล้ว
async function knMis(id){const a=KN.find(x=>x.id==id);if(!a)return;
  const body=a.cat=='kt'?`ฝึกผูก${a.t}ที่บ้าน (ใช้เชือก เชือกผูกรองเท้า หรือผ้าก็ได้)\nถ่ายรูปเงื่อนที่ผูกเสร็จแล้วส่งครู\nทบทวนวิธีผูกได้ในเมนู “ความรู้”`:`ท่อง${a.t.replace('และ','และ')}ให้คล่อง\nฝึกในเมนู “ความรู้” โหมด “เติมคำ” และ “ปิดทั้งหมด”\nให้ผู้ปกครองฟังแล้วถ่ายรูปตอนทำรหัสส่งครู`;
  if(MODE!='api')return toast('ภารกิจใช้ได้เมื่อเชื่อมฐานข้อมูลแล้ว');await go('tw',0,'ms');ME={title:a.cat=='kt'?'ฝึกผูก'+a.t:'ท่อง'+a.t,body,units:[],stars:2,due:'',photo:1,active:1};if(TW&&$('#twc'))twR();scrollTo(0,0);toast('กรอกภารกิจให้แล้ว ตรวจสอบแล้วกดบันทึก')}
function knBig(){const el=$('#knart');if(!el)return;document.body.classList.add('knshow');const x=()=>{document.body.classList.remove('knshow');document.removeEventListener('fullscreenchange',f)},f=()=>{if(!document.fullscreenElement)x()};
  if(el.requestFullscreen){el.requestFullscreen().then(()=>document.addEventListener('fullscreenchange',f)).catch(()=>{})}else{toast('กด Esc หรือแตะจอเพื่อออก');el.onclick=()=>{x();el.onclick=null}}}
function knSheet(a){return `<table class="knfr"><thead><tr><td><div class="sp1"></div></td></tr></thead><tfoot><tr><td><div class="sp2"></div></td></tr></tfoot><tbody><tr><td><section class="knsh"><div class="knshh"><div>${a.ph?kwmImg(a,500):a.pic?a.pic():''}</div><div><small>ใบความรู้ลูกเสือ · ${esc(knCat(a.cat)[1])}${a.lv?' · '+KLV[a.lv]:''}</small><h1>${esc(a.t)}</h1>${a.en?`<p>${esc(a.en)}</p>`:''}</div></div>
   ${a.b.map(b=>b.rec?`<div class="knsec"><h3>${esc(b.rec)}</h3>${b.head?`<p><b>${esc(b.head)}</b></p>`:''}<ol>${b.items.map(s=>`<li>${esc(s)}</li>`).join('')}</ol></div>`:b.yt?'':knBlock(b,0)).join('')}
   <p class="knshf">${esc((typeof D!='undefined'&&D.cfg&&D.cfg.school)||'')} · ความรู้ลูกเสือ${a.ph?' · '+kwmCred(a.ph).replace(/<[^>]+>/g,''):''}</p></section></td></tr></tbody></table>`}
function knPrintGo(html){let w=$('#knp');if(!w){w=document.createElement('div');w.id='knp';document.body.appendChild(w)}w.innerHTML=html;document.body.classList.add('knprinting');
  const done=()=>{document.body.classList.remove('knprinting');w.innerHTML='';removeEventListener('afterprint',done)};addEventListener('afterprint',done);setTimeout(()=>print(),60)}
function knPrint(id){const a=knAll().find(x=>x.id==id);if(a)knPrintGo(knSheet(a))}
function knPrintCat(k){knPrintGo(knAll().filter(a=>a.cat==k&&knVis(a)).map(knSheet).join(''))}
// ---------- จุดเข้า ----------
function kn(){if(!D.kn)D.kn=[];knSync();KNS.quiz=null;KNS.cat=KNS.id='';KNS.lv=KNS.lv||'';knR()}
async function sKnow(){KNS.quiz=null;KNS.ed=null;KNS.cat=KNS.id='';if(!KNS.lvSet){KNS.lv=knMyLv();KNS.lvSet=1}try{const j=await sq('GET','know');KNMY=j.list||[]}catch(e){KNMY=[]}knR()}
