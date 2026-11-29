-- ฐานข้อมูลระบบลูกเสือ (Cloudflare D1) — วางทั้งไฟล์ในแท็บ Console ของ D1 แล้วกด Execute
CREATE TABLE IF NOT EXISTS cfg(key TEXT PRIMARY KEY,value TEXT);
-- กองลูกเสือ: ty = c (สำรอง) / s (สามัญ) · cls = ชั้นที่อยู่ในกอง เช่น "ป.4" หรือ "ป.4,ป.5"
CREATE TABLE IF NOT EXISTS units(id TEXT PRIMARY KEY,name TEXT NOT NULL,ty TEXT,cls TEXT,leader TEXT,ord INTEGER DEFAULT 0);
-- ลูกเสือ (สมาชิก): unit = รหัสกอง · patrol = หมู่ · role = นายหมู่/รองนายหมู่/ลูกหมู่
CREATE TABLE IF NOT EXISTS members(id TEXT PRIMARY KEY,code TEXT,name TEXT NOT NULL,cls TEXT,sex TEXT,unit TEXT,patrol TEXT,role TEXT);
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
