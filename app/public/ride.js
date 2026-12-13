import { PEOPLE, newRide, next } from './ride-model.js';

const $ = (id) => document.getElementById(id);
const STAGES = ['apply', 'entry', 'transfer', 'exit', 'settled'];
const SCENE = { entry: 'manga-tap', transfer: 'manga-transfer', exit: 'manga-tap', denied: 'manga-officer' };
const form = $('ride');
const asked = new URLSearchParams(location.search).get('p');
if (Object.hasOwn(PEOPLE, asked ?? '')) form.who.value = asked;
let ride = newRide(form.who.value, form.status.value);

// Each screen: what just happened, what it means, what the next press does.
function words() {
  const p = PEOPLE[ride.who];
  if (ride.stage === 'apply') return ['สมัครในเป๋าตัง เลือกบัตรหนึ่งใบ', `สนข. ส่งคำขอไปตรวจกับ${p.registry} ระหว่างรอผล เดินทางได้ตามปกติ`, 'แตะเข้าสาย ก'];
  if (ride.stage === 'entry') return ['แตะเข้าสาย ก', 'ค่าแรกเข้า 15 บาท จ่ายครั้งเดียว', ride.status === 'unsupported' ? 'ลองแตะ' : 'เปลี่ยนไปสาย ข'];
  if (ride.stage === 'denied') return ['ประตูไม่รับบัตรใบนี้', 'ยังไม่เสียเงิน เจ้าหน้าที่ช่วยดูว่าใช้บัตรใดได้ หรือแนะนำบัตรเดินทางที่ซื้อด้วยเงินสด', 'เริ่มใหม่'];
  if (ride.stage === 'transfer') return ['เปลี่ยนสาย ค่าแรกเข้าเพิ่ม 0 บาท', 'ใช้บัตรใบเดิม ระบบจึงรู้ว่าเป็นเที่ยวเดียวกัน', 'แตะออก'];
  if (ride.stage === 'exit') return ['แตะออก จ่าย 30 บาท', 'แรกเข้า 15 + สาย ก 8 + สาย ข 7 ยังไม่ได้ลดที่ประตู', 'ดูรอบคืนเงิน'];
  if (ride.held) return ['ยังไม่คืนเงิน รอเจ้าหน้าที่ตรวจ', 'ข้อมูลไม่ตรงกับทะเบียน ยังต้องถามกรุงไทยว่าแอปแสดงสถานะรอตรวจได้หรือไม่', 'เจ้าหน้าที่ตรวจแล้วว่าผ่าน'];
  if (!ride.refunded) return ['ไม่ได้เงินคืน ตรวจสิทธิ์ไม่ผ่าน', p.failed, 'เริ่มใหม่'];
  return [`คืน ${ride.refunded} บาทเข้า G-Wallet`, p.note ? 'ตรวจสิทธิ์ผ่านแล้ว เงินเข้ากระเป๋าเงินในเป๋าตัง' : 'ตรวจสิทธิ์ผ่านแล้ว เงินเข้ากระเป๋าเงินในเป๋าตังภายใน 3 วันทำการตามเงื่อนไขโครงการ', 'เริ่มใหม่'];
}

function draw() {
  const [title, text, button] = words();
  $('now').textContent = title;
  $('why').textContent = text;
  $('go').textContent = button;
  $('paid').textContent = ride.paid;
  $('back').textContent = ride.refunded;
  $('net').textContent = ride.paid - ride.refunded;
  $('outside').textContent = PEOPLE[ride.who].note ?? '';
  $('outside').hidden = !PEOPLE[ride.who].note;
  const person = ride.who === 'student' ? 'manga-counter' : `manga-${ride.who}`;
  const scene = ride.held ? 'manga-officer' : SCENE[ride.stage] || person;
  if (!$('scene').src.endsWith(`${scene}.webp`)) $('scene').src = `/art/${scene}.webp`;
  $('scene').dataset.scene = scene;
  const at = STAGES.indexOf(ride.stage === 'denied' ? 'entry' : ride.stage);
  document.querySelectorAll('#route li').forEach((li, i) => {
    li.classList.toggle('done', i < at);
    if (i === at) li.setAttribute('aria-current', 'step');
    else li.removeAttribute('aria-current');
  });
}

form.addEventListener('change', () => { ride = newRide(form.who.value, form.status.value); draw(); });
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const after = next(ride);
  ride = after === ride ? newRide(ride.who, ride.status) : after;
  draw();
});
$('go').disabled = false;
draw();
