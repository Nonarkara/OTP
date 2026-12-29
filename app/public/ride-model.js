// One made-up trip, whole baht. It follows the recommendation: pay in full at the gate, refund after the check.
export const TRIP = Object.freeze({ entryFee: 15, lineA: 8, lineB: 7 });
export const FARE = TRIP.entryFee + TRIP.lineA + TRIP.lineB;
export const PEOPLE = Object.freeze({
  senior: { name: 'ผู้มีอายุ 60 ปีขึ้นไป', registry: 'กรมการปกครอง', refund: 15, failed: 'ทะเบียนราษฎรแสดงว่ายังไม่ครบ 60 ปีหรือไม่มีสัญชาติไทย' },
  veteran: { name: 'ทหารผ่านศึก', registry: 'องค์การสงเคราะห์ทหารผ่านศึก (อผศ.)', refund: 15, failed: 'บัตรทหารผ่านศึกหมดอายุหรือถูกระงับ', note: 'ทหารผ่านศึกนอกประจำการใช้หลักเกณฑ์ผู้สูงอายุ ตาม FAQ ของเว็บไซต์มาตรการ' },
  student: { name: 'นักเรียน', registry: 'สถานศึกษา', refund: 10, failed: 'สถานศึกษาแจ้งว่าพ้นสถานภาพนักเรียนแล้ว', note: 'นักเรียนไม่อยู่ในคำขอของ สนข. ส่วนลด 10 บาทเป็นตัวเลขสมมติ' },
});
export const CASES = Object.freeze(['pass', 'review', 'fail', 'unsupported']);
const ORDER = ['apply', 'entry', 'transfer', 'exit', 'settled'];

export function newRide(who = 'senior', status = 'pass') {
  if (!Object.hasOwn(PEOPLE, who) || !CASES.includes(status)) throw new TypeError('unknown ride');
  return { who, status, stage: 'apply', paid: 0, refunded: 0, held: false };
}

// The entry fee is charged once, at the first gate. The full fare settles at the exit.
export function next(ride) {
  if (ride.stage === 'entry' && ride.status === 'unsupported') return { ...ride, stage: 'denied' };
  if (ride.stage === 'settled' && ride.held) return { ...ride, held: false, refunded: PEOPLE[ride.who].refund };
  const i = ORDER.indexOf(ride.stage);
  if (i < 0 || i === ORDER.length - 1) return ride;
  const stage = ORDER[i + 1];
  if (stage === 'exit') return { ...ride, stage, paid: FARE };
  if (stage === 'settled') {
    return { ...ride, stage, held: ride.status === 'review', refunded: ride.status === 'pass' ? PEOPLE[ride.who].refund : 0 };
  }
  return { ...ride, stage };
}
