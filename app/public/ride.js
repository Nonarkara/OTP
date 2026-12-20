import { CASES, FARE, PEOPLE, TRIP, newRide, next } from './ride-model.js';

const $ = (id) => document.getElementById(id);
const STAGES = ['apply', 'entry', 'transfer', 'exit', 'settled'];
const SCENE = { entry: 'manga-tap', transfer: 'manga-transfer', exit: 'manga-tap', denied: 'manga-officer' };
const form = $('ride');
let ride;
let step = 0;

function restore() {
  const params = new URLSearchParams(location.search);
  const who = params.get('p');
  const status = params.get('outcome');
  form.who.value = Object.hasOwn(PEOPLE, who ?? '') ? who : 'senior';
  form.status.value = CASES.includes(status) ? status : 'pass';
  ride = newRide(form.who.value, form.status.value);
  const count = Number(params.get('step'));
  step = 0;
  while (Number.isInteger(count) && step < Math.min(count, 5)) {
    const after = next(ride);
    if (after === ride) break;
    ride = after;
    step++;
  }
}

function remember() {
  const url = new URL(location.href);
  url.searchParams.set('p', ride.who);
  url.searchParams.set('outcome', ride.status);
  url.searchParams.set('step', step);
  history.pushState(history.state, '', url);
}

restore();

const stateWords = {
  apply: [['Register in Paotang', 'Paotangで登録'], ['Choose one card and link it to the request.', '使うカードを1枚選び、申請とひも付けます。'], ['Tap into Line A', 'A線に入場する']],
  student: [['A fictional student applies', '架空の生徒が申し込む'], ['The school confirms their status before the refund.', '返金前に、学校が在学状況を確認します。'], ['Tap into Line A', 'A線に入場する']],
  entry: [['Tap into Line A', 'A線に入場'], ['The ฿15 entry fee will be included when you tap out.', '入場料15バーツは、出場時の運賃に含まれます。'], ['Change to Line B', 'B線に乗り換える']],
  untested: [['Try this card at the gate', '改札でカードを試す'], ['The reader checks whether this card is accepted.', '読み取り機が対応カードかどうかを確認します。'], ['Tap the card', 'タッチする']],
  denied: [['This gate cannot read that card', 'このカードは改札で使えません'], ['You paid ฿0. Ask staff which cards work or where you can get a ticket with cash.', '支払いは0バーツです。使えるカードや現金で買える券について、係員に聞きましょう。'], ['Start again', 'もう一度試す']],
  transfer: [['Change lines. No new entry fee.', '乗り換え。入場料の追加はなし'], ['Use the same card so the system can join your taps.', '同じカードを使うと、システムが利用記録をつなげられます。'], ['Tap out', '出場する']],
  exit: [['Tap out and pay ฿30', '出場時に30バーツを支払う'], ['฿15 entry + ฿8 on A + ฿7 on B. The eligibility check is still pending.', '入場料15＋A線8＋B線7バーツ。割引の確認はまだ終わっていません。'], ['See the refund', '返金を確認する']],
  held: [['Staff are checking the evidence', '係員が証明書を確認中'], ['The refund waits while an officer checks with the relevant authority.', '担当者が所管機関に確認するまで、返金を保留します。'], ['Confirm in this example', '確認できた場合を見る']],
  failed: [['No refund for this trip', 'この乗車の返金はなし'], ['The record did not establish eligibility. The full fare stands.', '対象であることを記録で確認できなかったため、通常運賃のままです。'], ['Start again', 'もう一度試す']],
  settled: [['Refund sent to G-Wallet', 'G-Walletに返金'], ['The sample check passed. Paotang shows the refund.', '確認が取れた例です。Paotangに返金が表示されます。'], ['Start again', 'もう一度試す']],
};

function localizedWords(locale) {
  const index = locale === 'en' ? 0 : 1;
  let key = ride.stage;
  if (key === 'apply' && ride.who === 'student') key = 'student';
  if (key === 'entry' && ride.status === 'unsupported') key = 'untested';
  if (key === 'settled' && !ride.refunded) key = ride.held ? 'held' : 'failed';
  return stateWords[key].map(pair => pair[index]);
}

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
  const language = document.documentElement.lang;
  const [title, text, button] = language === 'th' ? words() : localizedWords(language);
  $('now').lang = $('why').lang = $('go').lang = language;
  $('now').textContent = title;
  $('why').textContent = text;
  $('go').textContent = button;
  $('paid').textContent = ride.paid;
  $('back').textContent = ride.refunded;
  $('net').textContent = ride.paid - ride.refunded;
  drawMoney();
  const notes = {
    en: { veteran: 'The 50% veteran discount still needs a published basis.', student: 'Student and ฿10 refund are fictional examples outside the OTP brief.' },
    ja: { veteran: '退役軍人の5割引は、公表された根拠を確認中です。', student: '学生と10バーツの返金は架空の例です。OTPの依頼対象には含まれません。' },
  };
  $('outside').textContent = notes[language]?.[ride.who] ?? PEOPLE[ride.who].note ?? '';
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

form.addEventListener('change', () => {
  ride = newRide(form.who.value, form.status.value);
  step = 0;
  remember();
  draw();
});
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const after = next(ride);
  ride = after === ride ? newRide(ride.who, ride.status) : after;
  step = after === ride ? step + 1 : 0;
  remember();
  draw();
});
$('go').disabled = false;
document.addEventListener('otp-language-change', draw);
addEventListener('popstate', () => { restore(); draw(); });
draw();
