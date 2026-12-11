// All states are fictional. No network, registry, card or MCP access is performed.
export function counterDecision(mode, status) {
  if (mode === 'gate') return { bound: true, message: 'ผูกบัตรเดินทางแล้ว ยังไม่ได้ตรวจสถานะโรงเรียน' };
  if (status === 'valid') return { bound: true, message: 'MCP จำลองตรวจโรงเรียนที่เคาน์เตอร์: ยังเป็นนักเรียน ผูกสิทธิ์แล้ว' };
  if (status === 'pending') return { bound: false, message: 'MCP จำลองตรวจโรงเรียนที่เคาน์เตอร์: รอยืนยัน ยังผูกสิทธิ์ไม่ได้' };
  return { bound: false, message: 'MCP จำลองตรวจโรงเรียนที่เคาน์เตอร์: สิทธิ์หมดอายุ ยังผูกสิทธิ์ไม่ได้' };
}
export function gateDecision(mode, bound, status) {
  if (!bound) return { allowed: false, message: 'ยังไม่มีบัตรที่ผูกแล้ว กลับไปที่เคาน์เตอร์' };
  if (mode === 'gate' && status !== 'valid') return { allowed: false, message: status === 'pending' ? 'MCP จำลองตรวจโรงเรียนที่ประตู: รอยืนยัน ยังไม่ให้ส่วนลด' : 'MCP จำลองตรวจโรงเรียนที่ประตู: สิทธิ์หมดอายุ ยังไม่ให้ส่วนลด' };
  return { allowed: true, message: mode === 'gate' ? 'MCP จำลองตรวจโรงเรียนที่ประตู: ยังเป็นนักเรียน ได้ส่วนลด' : 'ประตูอ่านสิทธิ์ที่ผูกไว้และยังใช้ได้ ไม่ตรวจโรงเรียนซ้ำ' };
}
if (typeof document !== 'undefined') {
  const $ = (id) => document.getElementById(id);
  let bound = false, log = [], gateTimer;
  const mode = () => document.querySelector('input[name="mode"]:checked').value;
  const status = () => $('school-status').value;
  function announce(message) { $('announcement').textContent = message; }
  function drawLog() { $('trace').replaceChildren(...log.map((line) => { const li = document.createElement('li'); li.textContent = line; return li; })); }
  function addLog(line) { log.push(line); log = log.slice(-8); drawLog(); }
  function reset() {
    $('bind').textContent = mode() === 'once' ? 'แสดงบัตรและผูกสิทธิ์' : 'แสดงหลักฐานและผูกบัตรเดินทาง';
    bound = false; log = ['เลือกวิธีตรวจ แล้วแสดงบัตรที่เคาน์เตอร์'];
    $('counter-result').textContent = 'ยังไม่ได้แสดงบัตร'; $('counter-data').textContent = 'เคาน์เตอร์ยังไม่ได้ตรวจหรือบันทึกสิทธิ์';
    $('card-state').textContent = 'ยังไม่ผูกสิทธิ์'; $('gate-result').textContent = 'รอแตะบัตร'; $('gate-data').textContent = 'ประตูยังไม่ได้อ่านข้อมูล';
    $('discount').textContent = '—'; $('fare').textContent = '—'; $('fare-note').textContent = 'ราคาและส่วนลดสมมติ ไม่มีการเก็บเงินจริง';
    $('gate-visual').classList.remove('gate-accept', 'gate-deny'); clearTimeout(gateTimer); drawLog();
  }
  document.querySelectorAll('input[name="mode"]').forEach((radio) => radio.addEventListener('change', () => { reset(); announce('เปลี่ยนวิธีตรวจแล้ว เริ่มที่เคาน์เตอร์'); }));
  $('school-status').addEventListener('change', () => {
    reset();
    $('counter-result').textContent = 'เริ่มสถานการณ์ใหม่ กรุณาแสดงบัตรอีกครั้ง';
    addLog('เปลี่ยนสถานการณ์โรงเรียน เริ่มตรวจใหม่ที่เคาน์เตอร์');
    announce('เริ่มสถานการณ์ใหม่ กรุณาแสดงบัตรที่เคาน์เตอร์');
  });
  $('bind').addEventListener('click', () => {
    const result = counterDecision(mode(), status()); bound = result.bound;
    $('counter-result').textContent = result.message;
    $('card-state').textContent = !bound ? 'ยังไม่ผูกสิทธิ์' : mode() === 'once' ? 'นักเรียน · ถึง 31 ธ.ค. 2570 (สมมติ)' : 'ผูกบัตร · รอตรวจที่ประตู';
    $('counter-data').textContent = !bound ? 'ไม่ได้บันทึกสิทธิ์ในบัตรเดินทาง' : mode() === 'once' ? 'ข้อมูลสิทธิ์ที่ผูก: ประเภทนักเรียน + วันหมดอายุ 31 ธ.ค. 2570 (สมมติ) ไม่มีชื่อโรงเรียน' : 'ผูกบัตรเดินทางเท่านั้น ยังไม่มีผลตรวจโรงเรียน';
    $('gate-result').textContent = 'รอแตะบัตร'; $('gate-data').textContent = 'ประตูยังไม่ได้อ่านข้อมูล';
    $('discount').textContent = '—'; $('fare').textContent = '—'; $('fare-note').textContent = 'ราคาและส่วนลดสมมติ ไม่มีการเก็บเงินจริง';
    log = [result.message]; drawLog(); announce(result.message);
  });
  $('tap').addEventListener('click', () => {
    const result = gateDecision(mode(), bound, status());
    $('gate-result').textContent = result.message;
    $('gate-data').textContent = !bound ? 'ประตูไม่พบสิทธิ์ที่ผูกไว้' : mode() === 'once' ? 'ประตูอ่าน: ประเภทนักเรียน + วันหมดอายุที่ผูกไว้ ไม่มีการถามโรงเรียน' : 'ประตูขอสถานะปัจจุบันจากโรงเรียนผ่าน MCP จำลอง';
    $('discount').textContent = result.allowed ? '10 บาท' : 'ไม่ได้ส่วนลด';
    $('fare').textContent = result.allowed ? '20 บาท' : '30 บาท (ราคาปกติ)';
    $('fare-note').textContent = result.allowed ? 'ตัวอย่างเท่านั้น ไม่มีการเก็บเงินจริง' : 'ราคาปกติเป็นทางเลือกสมมติ ยังไม่ได้ออกตั๋ว เก็บเงิน หรือเปิดประตู';
    const visual = $('gate-visual'); visual.classList.remove('gate-accept', 'gate-deny'); void visual.offsetWidth; visual.classList.add(result.allowed ? 'gate-accept' : 'gate-deny');
    clearTimeout(gateTimer); gateTimer = setTimeout(() => visual.classList.remove('gate-accept', 'gate-deny'), 700);
    addLog(result.message); announce(result.message + (result.allowed ? ' ค่าโดยสารตัวอย่าง 20 บาท ไม่มีการเก็บเงินจริง' : ' ราคาปกติตัวอย่าง 30 บาท ยังไม่ได้เก็บเงินหรือเปิดประตู'));
  });
  $('reset').addEventListener('click', () => { reset(); announce('เริ่มใหม่แล้ว'); });
  reset();
}
