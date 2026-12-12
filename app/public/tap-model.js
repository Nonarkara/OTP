// One fictional through-fare, with the same stops and rule for every card.
export const TRIP = Object.freeze({
  firstLeg: 1800,
  secondLeg: 1800,
  transferDiscount: 600,
  openingBalance: 10000,
});
export const FARE = TRIP.firstLeg + TRIP.secondLeg - TRIP.transferDiscount;
export const MEDIA = Object.freeze({
  stored: Object.freeze({
    label: 'บัตรเติมเงิน',
    ready: 'บัตรนี้เติมเงินสดได้ มียอดบนบัตร 100 บาท',
    accepted: 'ประตูอ่านบัตรเดินทางและตรวจยอดบนบัตร',
    location: 'ยอดเงินอยู่บนบัตรเดินทาง',
  }),
  account: Object.freeze({
    label: 'บัตรบัญชีเดินทาง',
    ready: 'บัตรเดินทางอ้างถึงบัญชีที่เติมไว้ 100 บาท',
    accepted: 'ประตูอ่านรหัสที่อ้างถึงบัญชีเดินทาง',
    location: 'ยอดเงินอยู่ในบัญชีของผู้เดินรถ',
  }),
  bank: Object.freeze({
    label: 'บัตรธนาคาร',
    ready: 'บัตรธนาคารไร้สัมผัสที่ระบบรองรับ ใช้ใบเดิมทุกครั้งตลอดเที่ยว',
    accepted: 'ประตูรับบัตรไร้สัมผัสใบนี้สำหรับการเดินทาง',
    location: 'รายการเรียกเก็บปรากฏในบัญชีบัตรธนาคาร',
  }),
});
const STAGES = ['entry', 'transfer', 'exit'];

export function newTapTrip(medium = 'stored', unsupported = false) {
  if (!Object.hasOwn(MEDIA, medium)) throw new TypeError('Unknown fare medium');
  return { medium, unsupported: medium === 'bank' && unsupported, stage: 'entry', payment: null };
}

export function advanceTapTrip(trip) {
  if (trip.stage === 'entry' && trip.unsupported) return { ...trip, stage: 'denied' };
  if (trip.stage === 'exit') {
    const bank = trip.medium === 'bank';
    return {
      ...trip,
      stage: bank ? 'pending' : 'complete',
      payment: {
        reference: 'TRIP-001',
        fare: FARE,
        posted: !bank,
        balance: bank ? null : TRIP.openingBalance - FARE,
      },
    };
  }
  if (trip.stage === 'pending') {
    return { ...trip, stage: 'complete', payment: { ...trip.payment, posted: true } };
  }
  const index = STAGES.indexOf(trip.stage);
  if (index >= 0) return { ...trip, stage: STAGES[index + 1] };
  return trip;
}

export function baht(satang) {
  return (satang / 100).toLocaleString('en-US', { maximumFractionDigits: 2 });
}
