/**
 * ที่เก็บรูป "ห้องลูกเสือ" (Google Apps Script → Google Drive)
 * ระบบลูกเสือส่งรูปงานนักเรียนมาเก็บในโฟลเดอร์ Drive ที่ไม่เปิดแชร์ · ฐานข้อมูล D1 เก็บแค่รหัสไฟล์ (fileId)
 *
 * Script properties ที่ต้องตั้ง (Project Settings → Script Properties):
 *   KEY        รหัสลับยาว ๆ (ต้องตรงกับ GAS_KEY ใน Cloudflare)
 *   FOLDER_ID  รหัสโฟลเดอร์ Drive ที่ใช้เก็บรูป (ส่วนท้ายของลิงก์โฟลเดอร์)
 *
 * Deploy → New deployment → Web app · Execute as: Me · Who has access: Anyone
 * (ทุกคำสั่งต้องมี KEY ที่ถูกต้อง และอ่าน/ลบได้เฉพาะไฟล์ในโฟลเดอร์ FOLDER_ID เท่านั้น)
 *
 * ภารกิจอัตโนมัติ (ไม่บังคับ แต่แนะนำ): กด Run ฟังก์ชัน setupTick 1 ครั้ง
 *   → สคริปต์จะเรียก SITE/api/tick ทุกชั่วโมง ภารกิจรอบใหม่จึงเปิดและแจ้งเตือนตรงเวลา แม้ยังไม่มีใครเปิดเว็บ
 *   (ไม่ต้อง Deploy ใหม่ · ถ้าเว็บใช้โดเมนอื่น แก้ค่า SITE ด้านล่าง)
 */
var SITE = 'https://banrai-scout.pages.dev';
var MAX_BYTES = 300 * 1024;   // กันไฟล์ใหญ่ผิดปกติ (รูปย่อให้ไม่เกิน 100 KB · ไฟล์แนบไม่เกิน 300 KB ตามที่ผู้ดูแลตั้ง)
var MIMES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf', 'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation', 'text/plain', 'text/csv',
  'audio/mpeg', 'audio/mp4', 'audio/aac', 'audio/ogg', 'audio/wav', 'audio/webm', 'audio/amr'];

function doPost(e) {
  try {
    var p = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var props = PropertiesService.getScriptProperties();
    var key = props.getProperty('KEY');
    if (!key || p.key !== key) return out_({ ok: false, error: 'รหัส KEY ไม่ถูกต้อง' });
    var folder = DriveApp.getFolderById(props.getProperty('FOLDER_ID'));

    if (p.action === 'save') {
      var bytes = Utilities.base64Decode(String(p.data || ''));
      if (!bytes.length) return out_({ ok: false, error: 'ไม่มีข้อมูลไฟล์' });
      if (bytes.length > MAX_BYTES) return out_({ ok: false, error: 'ไฟล์ใหญ่เกินไป' });
      // รูป + ไฟล์แนบงาน (เอกสาร/ตาราง/งานนำเสนอ/เสียง) — ระบบตรวจชนิดและขนาดก่อนส่งมาแล้ว
      var mime = MIMES.indexOf(p.mime) >= 0 ? p.mime : 'application/octet-stream';
      var name = String(p.name || 'photo.jpg').replace(/[^\w.\-]/g, '_').slice(0, 120);
      var file = folder.createFile(Utilities.newBlob(bytes, mime, name));
      return out_({ ok: true, id: file.getId() });
    }

    if (p.action === 'get' || p.action === 'del') {
      var f = DriveApp.getFileById(String(p.id || ''));
      if (!inFolder_(f, folder)) return out_({ ok: false, error: 'ไม่พบไฟล์' });
      if (p.action === 'del') { f.setTrashed(true); return out_({ ok: true }); }
      var blob = f.getBlob();
      return out_({ ok: true, mime: blob.getContentType(), data: Utilities.base64Encode(blob.getBytes()) });
    }
    return out_({ ok: false, error: 'ไม่รู้จักคำสั่ง' });
  } catch (err) {
    return out_({ ok: false, error: String(err && err.message || err) });
  }
}

// เปิดลิงก์ Web app ในเบราว์เซอร์เพื่อเช็กว่าใช้งานได้ (ไม่แสดงข้อมูลใด ๆ)
function doGet() {
  return out_({ ok: true, msg: 'ที่เก็บรูปห้องลูกเสือ พร้อมใช้งาน' });
}

// กด Run ฟังก์ชันนี้ 1 ครั้งในหน้าแก้ไขสคริปต์ เพื่ออนุญาตสิทธิ์ Drive และตรวจการตั้งค่า
function testSetup() {
  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty('KEY')) throw new Error('ยังไม่ได้ตั้ง Script property ชื่อ KEY');
  var folder = DriveApp.getFolderById(props.getProperty('FOLDER_ID'));
  Logger.log('พร้อมใช้งาน: เก็บรูปในโฟลเดอร์ "' + folder.getName() + '" · การแชร์: ' + folder.getSharingAccess());
}

function inFolder_(file, folder) {
  var it = file.getParents(), id = folder.getId();
  while (it.hasNext()) if (it.next().getId() === id) return true;
  return false;
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// ---------- ภารกิจอัตโนมัติ: ปลุกระบบทุกชั่วโมง ----------
function tickScout() {
  var r = UrlFetchApp.fetch(SITE + '/api/tick', { muteHttpExceptions: true });
  Logger.log('tick: ' + r.getResponseCode() + ' ' + r.getContentText().slice(0, 200));
}
// กด Run 1 ครั้ง (อนุญาตสิทธิ์) เพื่อตั้งให้ tickScout ทำงานทุกชั่วโมง · กดซ้ำได้ ไม่ซ้อนกัน
function setupTick() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'tickScout') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('tickScout').timeBased().everyHours(1).create();
  tickScout();
  Logger.log('ตั้งเวลาเรียบร้อย: tickScout ทำงานทุกชั่วโมง');
}
