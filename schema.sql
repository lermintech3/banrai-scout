-- ฐานข้อมูลระบบลูกเสือ (Cloudflare D1) — วางทั้งไฟล์ในแท็บ Console ของ D1 แล้วกด Execute
CREATE TABLE IF NOT EXISTS cfg(key TEXT PRIMARY KEY,value TEXT);
-- กองลูกเสือ: ty = c (สำรอง) / s (สามัญ) · cls = ชั้นที่อยู่ในกอง เช่น "ป.4" หรือ "ป.4,ป.5"
CREATE TABLE IF NOT EXISTS units(id TEXT PRIMARY KEY,name TEXT NOT NULL,ty TEXT,cls TEXT,leader TEXT,ord INTEGER DEFAULT 0,patrols TEXT,pleads TEXT);  -- patrols = ชื่อหมู่ของกอง (JSON) · pleads = ผู้กำกับประจำหมู่ {หมู่:[ชื่อ]}
-- ลูกเสือ (สมาชิก): unit = รหัสกอง · patrol = หมู่ · role = นายหมู่/รองนายหมู่/ลูกหมู่
CREATE TABLE IF NOT EXISTS members(id TEXT PRIMARY KEY,code TEXT,name TEXT NOT NULL,cls TEXT,sex TEXT,unit TEXT,patrol TEXT,role TEXT,ord INTEGER DEFAULT 0);  -- ord = ลำดับในหมู่
CREATE INDEX IF NOT EXISTS ix_mb_unit ON members(unit);
-- คาบเรียน/การเช็กชื่อ: marks = JSON {รหัสลูกเสือ: p มา / l สาย / e ลา / a ขาด}
CREATE TABLE IF NOT EXISTS sessions(id TEXT PRIMARY KEY,unit TEXT,term TEXT,d TEXT,topic TEXT,hrs REAL DEFAULT 1,marks TEXT,who TEXT,created TEXT DEFAULT (datetime('now')));
CREATE INDEX IF NOT EXISTS ix_ss_unit ON sessions(unit,term);
-- ผลการปฏิบัติกิจกรรมรายภาค: perf = p ผ่าน / f ไม่ผ่าน
CREATE TABLE IF NOT EXISTS evals(id TEXT PRIMARY KEY,mid TEXT,term TEXT,perf TEXT,note TEXT,who TEXT);
-- เครื่องหมาย: kind = r (เครื่องหมายชั้น) / b (วิชาพิเศษ)
CREATE TABLE IF NOT EXISTS awards(id TEXT PRIMARY KEY,mid TEXT,kind TEXT,item TEXT,d TEXT,note TEXT,who TEXT);
CREATE INDEX IF NOT EXISTS ix_aw_mid ON awards(mid);
-- กิจกรรม/เข้าค่าย: mids = JSON รายชื่อผู้เข้าร่วม · info = JSON รายละเอียด (วัตถุประสงค์ วิธีดำเนินการ ผล งบประมาณ ฯลฯ)
-- ฐานข้อมูลเดิมที่ยังไม่มีคอลัมน์ info ระบบจะเพิ่มให้เองอัตโนมัติ
CREATE TABLE IF NOT EXISTS acts(id TEXT PRIMARY KEY,title TEXT,kind TEXT,d1 TEXT,d2 TEXT,place TEXT,mids TEXT,note TEXT,link TEXT,info TEXT,who TEXT);
-- ภาพกิจกรรม (ย่อขนาดจากเครื่องก่อนส่ง เก็บเป็น data URL) — ระบบสร้างตารางนี้ให้อัตโนมัติถ้ายังไม่มี
CREATE TABLE IF NOT EXISTS photos(id TEXT PRIMARY KEY,act TEXT,cap TEXT,ord INTEGER DEFAULT 0,data TEXT,th TEXT,who TEXT,created TEXT DEFAULT (datetime('now')));
CREATE INDEX IF NOT EXISTS ix_ph_act ON photos(act);
-- ===== ห้องลูกเสือ (นักเรียน) — ระบบสร้างตารางเหล่านี้ให้อัตโนมัติ ไม่ต้องรันเอง =====
-- PIN นักเรียน: เก็บ hash (PBKDF2-SHA256) + salt ไม่เก็บตัวเลข PIN · fails/lock = ใส่ผิด 5 ครั้ง ล็อก 10 นาที
-- seen = JSON เวลาที่เปิดดูแต่ละหมวดล่าสุด (ใช้นับแจ้งเตือน) · self = 1 นักเรียนลงทะเบียนเอง (ครูจัดกอง/หมู่ให้ที่ งานนักเรียน → ลงทะเบียนใหม่)
CREATE TABLE IF NOT EXISTS st_auth(mid TEXT PRIMARY KEY,salt TEXT,hash TEXT,it INTEGER,fails INTEGER DEFAULT 0,lock INTEGER DEFAULT 0,updated TEXT,self INTEGER DEFAULT 0,seen TEXT);
-- token จำการเข้าระบบ 30 วัน (เก็บเป็น SHA-256 ของ token)
CREATE TABLE IF NOT EXISTS st_tok(tok TEXT PRIMARY KEY,mid TEXT,exp INTEGER);
CREATE INDEX IF NOT EXISTS ix_tok_mid ON st_tok(mid);
-- บันทึกดาว: ใคร (mid) ได้จากอะไร (src = mission/good/quiz) อ้างอิงรายการไหน (ref) จำนวน (n) วันที่ (d)
CREATE TABLE IF NOT EXISTS stars(id TEXT PRIMARY KEY,mid TEXT,src TEXT,ref TEXT,n INTEGER,d TEXT,note TEXT,who TEXT);
CREATE INDEX IF NOT EXISTS ix_star_mid ON stars(mid);
-- ภารกิจลูกเสือ: units = JSON รหัสกองที่ทำได้ ([] = ทุกกอง) · photo = 1 ต้องแนบรูป
CREATE TABLE IF NOT EXISTS missions(id TEXT PRIMARY KEY,title TEXT,body TEXT,units TEXT,stars INTEGER DEFAULT 1,due TEXT,photo INTEGER DEFAULT 0,active INTEGER DEFAULT 1,who TEXT,created TEXT,auto TEXT);
-- งานที่นักเรียนส่ง: st = wait รอตรวจ / pass ผ่าน / back ส่งกลับแก้ไข · photo = fileId ใน Google Drive
CREATE TABLE IF NOT EXISTS subs(id TEXT PRIMARY KEY,mission TEXT,mid TEXT,txt TEXT,photo TEXT,st TEXT,cmt TEXT,rv TEXT,at TEXT,rat TEXT,files TEXT);   -- files = ไฟล์แนบ [{id,n,m,s}]
CREATE INDEX IF NOT EXISTS ix_sub_m ON subs(mission);
CREATE INDEX IF NOT EXISTS ix_sub_mid ON subs(mid);
-- บันทึกความดี (วันละ 1 ครั้ง: id = รหัสลูกเสือ|วันที่)
CREATE TABLE IF NOT EXISTS goods(id TEXT PRIMARY KEY,mid TEXT,d TEXT,txt TEXT,photo TEXT,st TEXT,cmt TEXT,rv TEXT,at TEXT,rat TEXT,files TEXT);
CREATE INDEX IF NOT EXISTS ix_gd_mid ON goods(mid);
-- แบบทดสอบ: ty = c สำรอง / s สามัญ / ว่าง = ทุกประเภท · qs = JSON [{q,c:[4 ตัวเลือก],a:ข้อที่ถูก 0-3}] · pass = เกณฑ์ร้อยละ
CREATE TABLE IF NOT EXISTS quizzes(id TEXT PRIMARY KEY,title TEXT,ty TEXT,qs TEXT,pass INTEGER DEFAULT 60,stars INTEGER DEFAULT 1,active INTEGER DEFAULT 0,sample INTEGER DEFAULT 0,who TEXT,created TEXT,opened TEXT);
-- คะแนนสอบ (เก็บคะแนนสูงสุด)
CREATE TABLE IF NOT EXISTS qtries(id TEXT PRIMARY KEY,quiz TEXT,mid TEXT,best INTEGER,total INTEGER,tries INTEGER,passed INTEGER DEFAULT 0,last TEXT);
CREATE INDEX IF NOT EXISTS ix_qt_mid ON qtries(mid);
-- ใบสมัครกิจกรรม/ค่าย: st = wait รอครูยืนยัน / ok ยืนยันแล้ว (ชื่อเข้า acts.mids) · การเปิดรับสมัครเก็บใน acts.info.reg
CREATE TABLE IF NOT EXISTS regs(id TEXT PRIMARY KEY,act TEXT,mid TEXT,st TEXT,at TEXT,who TEXT,okat TEXT);
CREATE INDEX IF NOT EXISTS ix_rg_act ON regs(act);
-- รูปโปรไฟล์นักเรียน: ตัวการ์ตูน (p0–p19) หรือรูปถ่าย JPEG สี่เหลี่ยมเล็ก ≤ 30 KB
CREATE TABLE IF NOT EXISTS st_prof(mid TEXT PRIMARY KEY,av TEXT,upd TEXT);
-- ลานเล่น: prefs = ค่าปรับแต่ง (ธีม กรอบรูป ฉายา) · ci = เช็กอินรายวัน {last,streak,best,n,h} · games = คะแนนมินิเกม {best,plays,last,day}
-- dq = คำถามประจำวัน + ตราประทับภารกิจประจำวัน {d,ok,n,c,h:[วันที่ได้ตรา],sn} (ฐานข้อมูลเดิม: ALTER TABLE st_fun ADD COLUMN dq TEXT — ระบบเพิ่มให้เอง)
CREATE TABLE IF NOT EXISTS st_fun(mid TEXT PRIMARY KEY,prefs TEXT,ci TEXT,games TEXT,upd TEXT,dq TEXT);
-- ภารกิจอัตโนมัติ: kind=week (wd 0=อาทิตย์…6=เสาร์) / year (md=MM-DD, เปิดก่อน pre วัน) · ส่งได้ span วัน · เปิดเวลา hr:00 · ใช้ในช่วง d1–d2
CREATE TABLE IF NOT EXISTS autos(id TEXT PRIMARY KEY,title TEXT,body TEXT,units TEXT,stars INTEGER DEFAULT 1,photo INTEGER DEFAULT 1,kind TEXT,wd INTEGER DEFAULT 6,md TEXT,pre INTEGER DEFAULT 0,span INTEGER DEFAULT 2,hr INTEGER DEFAULT 7,d1 TEXT,d2 TEXT,active INTEGER DEFAULT 1,who TEXT,created TEXT,runs INTEGER DEFAULT 0,last TEXT);
-- เตรียมเข้าค่าย: data = {src,out,lists:[{t,stu,items:[{t,done,who,due,n}]}],cols:[],tick:{mid:{คอลัมน์:1}}}
-- ความรู้ลูกเสือ: บทความที่ครูเพิ่มเอง (เนื้อหาหลักอยู่ใน public/js/know.js)
CREATE TABLE IF NOT EXISTS knows(id TEXT PRIMARY KEY,title TEXT,cat TEXT,lv TEXT,body TEXT,link TEXT,vis INTEGER DEFAULT 1,ord INTEGER DEFAULT 0,who TEXT,upd TEXT);
CREATE TABLE IF NOT EXISTS camps(id TEXT PRIMARY KEY,title TEXT,d1 TEXT,d2 TEXT,place TEXT,note TEXT,act TEXT,units TEXT,data TEXT,who TEXT,upd TEXT);
-- ผจญภัยลูกเสือ (lib/adv.js): st_fun.adv = {done:{ฐาน:{st,n,last,first}},inv:{w,r,t},gave:{w,r,t}} (ALTER TABLE st_fun ADD COLUMN adv TEXT)
-- ค่ายหมู่: id = กอง|หมู่ · pool = ของในกองกลาง {w,r,t} · built = จำนวนสิ่งก่อสร้างที่สร้างแล้ว · pcamp_log kind = give/build/cheer
CREATE TABLE IF NOT EXISTS pcamp(id TEXT PRIMARY KEY,unit TEXT,patrol TEXT,pool TEXT,built INTEGER DEFAULT 0,upd TEXT);
CREATE TABLE IF NOT EXISTS pcamp_log(id TEXT PRIMARY KEY,camp TEXT,mid TEXT,kind TEXT,txt TEXT,at TEXT);
-- ค่ายกลางคืน: นัดของครู + ใครอยู่รอบกองไฟ (at = เวลาล่าสุดที่หน้าเว็บส่งสัญญาณ ms · emo = ท่าทาง)
CREATE TABLE IF NOT EXISTS nights(id TEXT PRIMARY KEY,title TEXT,d TEXT,t1 TEXT,t2 TEXT,units TEXT,msg TEXT,who TEXT,created TEXT);
CREATE TABLE IF NOT EXISTS night_here(id TEXT PRIMARY KEY,night TEXT,mid TEXT,at INTEGER,emo INTEGER,emoat INTEGER);
