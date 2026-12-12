import { advanceTapTrip, baht, MEDIA, newTapTrip, TRIP } from './tap-model.js';

const get = id => document.getElementById(id);
const write = (id, value) => { get(id).textContent = value; };
const form = get('tap-controls');
const transferNotice = 'ค่าแรกเข้าเพิ่ม 0 บาท';
const stops = [...form.querySelectorAll('.tap-route li')];
let trip = newTapTrip();

function describe() {
  const { medium, stage, unsupported } = trip;
  const card = MEDIA[medium];
  switch (stage) {
    case 'entry':
      return [0, 'พร้อมแตะเข้าสาย ก', unsupported ? 'กำลังทดลองใช้บัตรที่ประตูนี้ไม่รองรับ' : card.ready, 'ลองแตะบัตร'];
    case 'transfer':
      return [1, 'ผ่านประตูสาย ก แล้ว', 'บันทึกค่าแรกเข้า ' + baht(TRIP.entryFare) + ' บาท', 'แตะต่อสาย ข'];
    case 'exit':
      return [2, 'ต่อสาย ข แล้ว', medium === 'stored' ? 'เครื่องอ่านใช้ข้อมูลเที่ยวบนบัตร แตะออกเพื่อดูยอด' : 'ระบบจับคู่รายการแตะของทั้งสองสาย แตะออกเพื่อปิดเที่ยว', 'แตะออกและดูยอด'];
    case 'pending':
      return [2, 'ถึงปลายทาง · รอเรียกเก็บ', '', 'ดูยอดเมื่อเรียกเก็บสำเร็จ'];
    case 'complete':
      return [2, 'ถึงปลายทาง · ชำระแล้ว', card.location, 'ลองบัตรแบบถัดไป'];
    case 'denied':
      return [0, 'ประตูยังไม่เปิด', 'เครื่องอ่านไม่รองรับบัตรใบนี้ ยังไม่มีค่าใช้จ่าย ลองใช้บัตรเดินทางหรือขอให้เจ้าหน้าที่สถานีช่วย', 'เปลี่ยนเป็นบัตรเติมเงิน'];
  }
}

function draw(announce = false) {
  const [stop, title, message, button] = describe();
  stops.forEach((item, index) => {
    if (index === stop) item.setAttribute('aria-current', 'step');
    else item.removeAttribute('aria-current');
  });
  get('tap-opening').dataset.scene = trip.stage === 'denied' ? 'help' : trip.stage === 'entry' ? 'entry'
    : trip.payment ? 'receipt' : 'transfer';
  const atInterchange = stop === 1 || trip.stage === 'exit';
  const notice = get('tap-transfer-zero');
  notice.hidden = !atInterchange;
  notice.textContent = atInterchange ? transferNotice : '';
  form.elements.medium.value = trip.medium;
  write('tap-status', title);
  write('tap-message', message);
  get('tap-message').hidden = !message;
  write('tap-action', button);
  const { payment } = trip;
  get('tap-receipt').hidden = !payment;
  get('tap-money').hidden = !payment?.posted;
  if (payment) {
    write('tap-breakdown', `แรกเข้า ${baht(TRIP.entryFare)} + สาย ก ${baht(TRIP.firstLeg)} + สาย ข ${baht(TRIP.secondLeg)}`);
    write('tap-total', `${baht(payment.fare)} บาท`);
    write('tap-posting', !payment.posted ? 'ยอดที่จะเรียกเก็บจากบัตรธนาคาร'
      : payment.balance === null ? 'รายการจำลองขึ้นในบัญชีบัตรแล้ว'
        : `ยอดเหลือ ${baht(payment.balance)} บาท`);
  }
  if (announce) {
    write('tap-announcement', [title, payment ? get('tap-total').textContent : message,
      payment ? get('tap-posting').textContent : '', atInterchange ? transferNotice : ''].filter(Boolean).join(' · '));
  }
}

form.addEventListener('change', event => {
  if (event.target.name !== 'medium') return;
  trip = newTapTrip(event.target.value);
  draw(true);
});
form.addEventListener('submit', event => {
  event.preventDefault();
  if (trip.stage === 'complete') {
    const media = Object.keys(MEDIA);
    trip = newTapTrip(media[(media.indexOf(trip.medium) + 1) % media.length]);
  } else {
    trip = trip.stage === 'denied' ? newTapTrip() : advanceTapTrip(trip);
  }
  draw(true);
});
get('try-unsupported').addEventListener('click', () => {
  trip = advanceTapTrip(newTapTrip('bank', true));
  draw(true);
  get('tap-action').focus();
});
draw();
form.hidden = false;
