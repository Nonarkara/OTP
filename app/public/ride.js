import { FARE, PEOPLE, TRIP, newRide, next } from './ride-model.js';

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
  if (ride.stage === 'apply' && ride.who === 'student') return ['ลองสมัครในฉากสมมติ', 'ในตัวอย่างนี้ โรงเรียนยืนยันสถานะนักเรียนก่อนคืนเงิน', 'แตะเข้าสาย ก'];
  if (ride.stage === 'apply' && ride.who === 'veteran') return ['สมัครในเป๋าตัง', 'เลือกบัตรหนึ่งใบ สนข. ขอให้ อผศ. ตรวจสิทธิ์', 'แตะเข้าสาย ก'];
  if (ride.stage === 'apply') return ['สมัครในเป๋าตัง', `เลือกบัตรหนึ่งใบ สนข. ขอให้${p.registry}ตรวจสิทธิ์`, 'แตะเข้าสาย ก'];
  if (ride.stage === 'entry' && ride.status === 'unsupported') return ['ลองใช้บัตรที่ประตู', 'เครื่องอ่านกำลังตรวจว่ารองรับบัตรใบนี้หรือไม่', 'ลองแตะ'];
  if (ride.stage === 'entry') return ['แตะเข้าสาย ก', `คิดค่าแรกเข้า ${TRIP.entryFee} บาท รวมในยอดตอนแตะออก`, 'เปลี่ยนไปสาย ข'];
  if (ride.stage === 'denied') return ['ประตูไม่รับบัตรใบนี้', 'ยังไม่เสียเงิน เจ้าหน้าที่ช่วยดูว่าใช้บัตรใดได้ หรือแนะนำบัตรเดินทางที่ซื้อด้วยเงินสด', 'เริ่มใหม่'];
  if (ride.stage === 'transfer') return ['เปลี่ยนสาย ค่าแรกเข้าเพิ่ม 0 บาท', 'ใช้บัตรใบเดิม ระบบจึงรู้ว่าเป็นเที่ยวเดียวกัน', 'แตะออก'];
  if (ride.stage === 'exit') return [`แตะออก จ่าย ${ride.paid} บาท`, `แรกเข้า ${TRIP.entryFee} + สาย ก ${TRIP.lineA} + สาย ข ${TRIP.lineB} รอผลตรวจสิทธิ์`, 'ดูรอบคืนเงิน'];
  if (ride.held) return ['รอเจ้าหน้าที่ตรวจ', `พักเงินคืน ${p.refund} บาท เจ้าหน้าที่ สนข. ตรวจหลักฐานกับ${p.registry}`, 'สมมติว่าเจ้าหน้าที่ยืนยันว่าผ่าน'];
  if (!ride.refunded) return ['ไม่ได้เงินคืน ตรวจสิทธิ์ไม่ผ่าน', p.failed, 'เริ่มใหม่'];
  return [`คืน ${ride.refunded} บาทเข้า G-Wallet`, 'ตรวจสิทธิ์ผ่านแล้ว เงินเข้ากระเป๋าเงินในเป๋าตังในเที่ยวตัวอย่าง', 'เริ่มใหม่'];
}

function drawMoney() {
  const { paid, refunded, stage, held } = ride;
  const { name, refund } = PEOPLE[ride.who];
  let passenger = `${name}จะจ่าย ${FARE} บาทตอนแตะออก ถ้าตรวจผ่านจะได้คืน ${refund} บาท`;
  let operator = `เมื่อจบเที่ยว ค่าโดยสารเต็ม ${FARE} บาทเข้าระบบแบ่งรายได้`;
  let funding = `กรณีตรวจผ่านมีเงินคืน ${refund} บาทในตัวอย่างนี้`;

  if (stage === 'denied') {
    passenger = `${name}ยังไม่ได้เดินทาง จ่าย 0 บาท`;
    operator = 'เที่ยวนี้ไม่มีค่าโดยสารเข้าระบบแบ่งรายได้';
    funding = 'เที่ยวนี้ไม่มีเงินคืน';
  } else if (paid) {
    operator = `ค่าโดยสารเต็ม ${paid} บาทเข้าระบบแบ่งรายได้`;
    const charge = `${name}จ่าย ${paid} บาทตอนแตะออก`;
    if (refunded) {
      passenger = `${charge} ได้คืน ${refunded} บาท จ่ายจริง ${paid - refunded} บาท`;
      funding = `ยอดเงินคืนในตัวอย่างนี้คือ ${refunded} บาท`;
    } else if (held) {
      passenger = `${charge} พักเงินคืน ${refund} บาทจนกว่าเจ้าหน้าที่ตรวจเสร็จ`;
      funding = `ยอดที่รอตรวจคือ ${refund} บาท`;
    } else if (stage === 'settled') {
      passenger = `${charge} ตรวจสิทธิ์ไม่ผ่าน จ่ายจริง ${paid} บาท`;
      funding = 'กรณีนี้ไม่มีเงินคืน';
    } else {
      passenger = `${charge} รอผลตรวจสิทธิ์ก่อนคืนเงิน`;
    }
  }
  $('passenger-money').textContent = passenger;
  $('operator-money').textContent = operator;
  $('funding-money').textContent = funding;
}

function draw() {
  const [title, text, button] = words();
  $('now').textContent = title;
  $('why').textContent = text;
  $('go').textContent = button;
  $('paid').textContent = ride.paid;
  $('back').textContent = ride.refunded;
  $('net').textContent = ride.paid - ride.refunded;
  drawMoney();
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
