// One fictional through-fare, with the same stops and rule for every card.
export const TRIP = Object.freeze({
  entryFare: 1500,
  firstLeg: 800,
  secondLeg: 700,
  openingBalance: 10000,
});
export const FARE = TRIP.entryFare + TRIP.firstLeg + TRIP.secondLeg;
export const MEDIA = Object.freeze({
  stored: Object.freeze({
    label: 'บัตรเติมเงิน',
    ready: 'บัตรนี้เติมเงินสดได้ มียอดบนบัตร 100 บาท',
    location: 'ยอดเงินอยู่บนบัตรเดินทาง',
  }),
  account: Object.freeze({
    label: 'บัตรบัญชีเดินทาง',
    ready: 'บัตรเดินทางอ้างถึงบัญชีที่เติมไว้ 100 บาท',
    location: 'ยอดเงินอยู่ในบัญชีของผู้เดินรถ',
  }),
  bank: Object.freeze({
    label: 'บัตรธนาคาร',
    ready: 'บัตรธนาคารไร้สัมผัสที่ระบบรองรับ ใช้ใบเดิมทุกครั้งตลอดเที่ยว',
    location: 'รายการเรียกเก็บปรากฏในบัญชีบัตรธนาคาร',
  }),
});

export function newTapTrip(medium = 'stored', unsupported = false) {
  if (!Object.hasOwn(MEDIA, medium)) throw new TypeError('Unknown fare medium');
  return { medium, unsupported: medium === 'bank' && unsupported, stage: 'entry', entryCharges: 0, payment: null };
}

export function advanceTapTrip(trip) {
  if (trip.stage === 'entry' && trip.unsupported) return { ...trip, stage: 'denied' };
  if (trip.stage === 'entry') return { ...trip, stage: 'transfer', entryCharges: 1 };
  if (trip.stage === 'exit') {
    const bank = trip.medium === 'bank';
    const fare = trip.entryCharges * TRIP.entryFare + TRIP.firstLeg + TRIP.secondLeg;
    return {
      ...trip,
      stage: bank ? 'pending' : 'complete',
      payment: {
        reference: 'TRIP-001',
        fare,
        posted: !bank,
        balance: bank ? null : TRIP.openingBalance - fare,
      },
    };
  }
  if (trip.stage === 'pending') {
    return { ...trip, stage: 'complete', payment: { ...trip.payment, posted: true } };
  }
  if (trip.stage === 'transfer') return { ...trip, stage: 'exit' };
  return trip;
}

export function baht(satang) {
  return (satang / 100).toLocaleString('en-US', { maximumFractionDigits: 2 });
}
