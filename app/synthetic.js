// Synthetic world for the demo. No real citizen or veteran data: every CID is generated and only
// passes the mod-11 checksum. The HMAC key is random per run unless OTP_HMAC_KEY is set; it is never written to disk.
import { createHmac, randomBytes } from 'node:crypto';
import { withChecksum, normName, createEngine } from './engine.js';

export const REG_DATE = '2026-12-15'; // registration opens 15 ธ.ค. 2569

function rng(seed) { // mulberry32, deterministic
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function cidGen(rand, first) {
  let s = String(first);
  while (s.length < 12) s += Math.floor(rand() * 10);
  return withChecksum(s);
}

// Scenario people: one per reason code, plus the E7 naturalised-citizen case.
// dopa: what the simulated registry holds; wvo: what the WVO index holds; req: what the applicant submits.
function people(rand) {
  const P = (id, first, o) => ({ id, cid: cidGen(rand, first), ...o });
  return [
    P('senior', 1, { th: 'ผู้สูงอายุ 69 ปี', en: 'Senior, 69', expect: 'PASS_SENIOR_60', dopa: { first: 'สมชาย', last: 'ใจดี', dob_be: '2500-05-12' } }),
    P('veteran', 3, { th: 'ทหารผ่านศึก อายุ 51 (มียศ)', en: 'Veteran, 51, with rank', expect: 'PASS_VETERAN', dopa: { first: 'ประยูร', last: 'กล้าหาญ', dob_be: '2518-03-03' }, wvo: { holder: 'VETERAN', klass: 2, status: 'ACTIVE', valid_until: '2028-06-30' }, req: { first_name: 'จ.ส.อ. ประยูร', requested_type: 'VETERAN' } }),
    P('dual', 3, { th: 'ทหารผ่านศึก อายุ 66', en: 'Veteran, 66', expect: 'PASS_DUAL_ELIGIBLE', dopa: { first: 'บุญมี', last: 'ทองคำ', dob_be: '2503-08-20' }, wvo: { holder: 'VETERAN', klass: 1, status: 'ACTIVE', valid_until: '2029-01-31' }, req: { requested_type: 'VETERAN' } }),
    P('naturalised', 8, { th: 'ผู้แปลงสัญชาติไทย เลขขึ้นต้น 8', en: 'Naturalised Thai, CID starts 8 (E7)', expect: 'PASS_SENIOR_60', dopa: { first: 'วิไล', last: 'ศรีสุข', dob_be: '2498-11-02' } }),
    { id: 'badcid', cid: '1234567890123', th: 'เลข 13 หลักผิด checksum', en: 'Bad checksum', expect: 'FAIL_INVALID_CID_FORMAT', req: { first_name: 'ทดสอบ', last_name: 'ทดลองสุ่ม', dob: '2500-01-01' } },
    P('notfound', 1, { th: 'ไม่มีในทะเบียนราษฎร', en: 'Not in DOPA', expect: 'FAIL_DOPA_NOT_FOUND', req: { first_name: 'สมหมาย', last_name: 'ไม่มีจริง', dob: '2500-01-01' } }),
    P('deceased', 1, { th: 'ถึงแก่กรรมแล้ว', en: 'Deceased', expect: 'FAIL_DECEASED', dopa: { first: 'สมพร', last: 'อดีตกาล', dob_be: '2490-02-14', alive: false } }),
    P('foreign', 6, { th: 'ไม่มีสัญชาติไทย อายุ 70', en: 'Non-Thai, 70', expect: 'FAIL_NON_THAI_NATIONAL', dopa: { first: 'จอห์น', last: 'สมิธ', dob_be: '2499-07-07', nationality: 'GBR' } }),
    P('young', 1, { th: 'อายุ 45 ไม่ใช่ทหารผ่านศึก', en: 'Age 45, not a veteran', expect: 'FAIL_UNDER_60_NOT_VETERAN', dopa: { first: 'สุดา', last: 'รักเรียน', dob_be: '2524-09-09' } }),
    P('expired', 3, { th: 'บัตรทหารผ่านศึกหมดอายุ', en: 'Veteran card expired', expect: 'FAIL_VETERAN_INACTIVE_OR_EXPIRED', dopa: { first: 'ชาญ', last: 'ชัยชนะ', dob_be: '2515-12-01' }, wvo: { holder: 'VETERAN', klass: 3, status: 'ACTIVE', valid_until: '2025-12-31' }, req: { requested_type: 'VETERAN' } }),
    P('family', 1, { th: 'บัตรครอบครัวทหารผ่านศึก ชั้น 1', en: 'Veteran family card, class 1', expect: 'FAIL_VETERAN_CLASS_EXCLUDED', dopa: { first: 'มาลี', last: 'กล้าหาญ', dob_be: '2520-04-04' }, wvo: { holder: 'FAMILY', klass: 1, status: 'ACTIVE', valid_until: '2028-12-31' }, req: { requested_type: 'VETERAN' } }),
    P('duplicate', 1, { th: 'ลงทะเบียนไปแล้ว', en: 'Already registered', expect: 'FAIL_DUPLICATE_ACTIVE', dopa: { first: 'ประเสริฐ', last: 'ซ้ำสอง', dob_be: '2497-01-20' }, preRegistered: true }),
    P('mismatch', 1, { th: 'สะกดนามสกุลต่างจากทะเบียน', en: 'Surname spelt differently', expect: 'REVIEW_IDENTITY_NAME_MISMATCH', dopa: { first: 'สมศรี', last: 'มีสุข', dob_be: '2501-06-15' }, req: { last_name: 'มีศุข' } }),
    P('partial', 1, { th: 'วันเกิด 00/00 ปีรอยต่อ', en: 'DOB 00/00 in the boundary year', expect: 'REVIEW_PARTIAL_DOB_BOUNDARY', dopa: { first: 'ทองดี', last: 'เก่าแก่', dob_be: '2509-00-00' } }),
    P('legacy', 3, { th: 'ทหารผ่านศึกบัตรรุ่นเก่าไม่มีเลข 13 หลัก', en: 'Legacy veteran card, no CID', expect: 'REVIEW_LEGACY_VETERAN_NO_CID', dopa: { first: 'อำนาจ', last: 'ยืนยง', dob_be: '2512-10-10' }, legacy: true, req: { requested_type: 'VETERAN' } }),
    P('outage', 1, { th: 'DOPA ขัดข้องระหว่างตรวจ', en: 'DOPA outage during the check', expect: 'REVIEW_UPSTREAM_UNAVAILABLE', dopa: { first: 'อรุณ', last: 'รอคอย', dob_be: '2499-03-30' }, req: { simulate_dopa_down: true } }),
  ];
}

export function buildFixtures({ hmacKey = process.env.OTP_HMAC_KEY || randomBytes(32), bulkVeterans = 200_000, config } = {}) {
  const hmac = (s) => createHmac('sha256', hmacKey).update(s).digest('hex');
  const rand = rng(1745);
  const dopa = new Map();
  const wvoIndex = new Map();
  const legacyIndex = new Set();
  const scenarios = people(rand);

  for (const s of scenarios) {
    if (s.dopa) dopa.set(s.cid, { alive: true, nationality: 'THA', ...s.dopa });
    if (s.wvo) wvoIndex.set(hmac(s.cid), s.wvo);
    if (s.legacy) legacyIndex.add(hmac(`${normName(s.dopa.first)}|${normName(s.dopa.last)}|${s.dopa.dob_be}`));
    s.request = {
      cid: s.cid,
      first_name: s.dopa?.first, last_name: s.dopa?.last, dob: s.dopa?.dob_be,
      requested_type: 'AUTO', registered_at: REG_DATE, ...s.req,
    };
  }

  // Bulk index: ~200k generated veterans, hashed on arrival; only (cid_hmac, holder, class, status, valid_until) kept.
  const bulk = rng(200000);
  for (let i = 0; i < bulkVeterans; i++) {
    wvoIndex.set(hmac(cidGen(bulk, 1 + Math.floor(bulk() * 5))), { holder: 'VETERAN', klass: 1 + Math.floor(bulk() * 4), status: bulk() < 0.97 ? 'ACTIVE' : 'REVOKED', valid_until: '2028-12-31' });
  }

  // The demo world lets a request simulate a DOPA outage; a real deployment leaves allowSimulation off.
  function newEngine() {
    const engine = createEngine({ hmacKey, dopa, wvoIndex, legacyIndex, config: { allowSimulation: true, ...config } });
    for (const s of scenarios) if (s.preRegistered) engine.verify({ ...s.request, request_id: `seed-${s.id}` });
    return engine;
  }

  const publicScenarios = scenarios.map(({ id, th, en, expect, request }) => ({ id, th, en, expect, request }));
  return { newEngine, scenarios: publicScenarios };
}

export function buildWorld(options) {
  const { newEngine, scenarios } = buildFixtures(options);
  return { engine: newEngine(), scenarios };
}
