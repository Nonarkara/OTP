// Option 3 hybrid eligibility engine (01-requirements.md FR-01..FR-07, edge cases E1..E7).
// The engine never stores a raw CID, name or DOB: grants, review cases and audit entries hold cid_hmac only.
import { createHmac, createHash, randomUUID } from 'node:crypto';

export const REASONS = {
  PASS_SENIOR_60: ['PASS', 'ผ่านเกณฑ์ผู้สูงอายุ 60 ปีขึ้นไป', 'Verified Thai citizen aged 60 or over', 'DISCOUNT_50_SENIOR'],
  PASS_VETERAN: ['PASS', 'ผ่านเกณฑ์ทหารผ่านศึกนอกประจำการ', 'Verified active eligible veteran', 'DISCOUNT_50_VETERAN'],
  PASS_DUAL_ELIGIBLE: ['PASS', 'ผ่านทั้งเกณฑ์ 60+ และทหารผ่านศึก (รับ 1 สิทธิ์ ไม่ซ้อนทับ)', 'Both 60+ and veteran; one 50% right', 'DISCOUNT_50_SENIOR'],
  FAIL_INVALID_CID_FORMAT: ['FAIL', 'เลข 13 หลักผิดรูปแบบหรือไม่ผ่าน checksum', 'Invalid 13-digit CID or checksum', 'NONE'],
  FAIL_DOPA_NOT_FOUND: ['FAIL', 'ไม่พบเลขประจำตัวประชาชนในฐานข้อมูล DOPA', 'CID not found in DOPA', 'NONE'],
  FAIL_DECEASED: ['FAIL', 'ทะเบียนราษฎรแจ้งถึงแก่กรรม', 'Registrant recorded as deceased', 'NONE'],
  FAIL_NON_THAI_NATIONAL: ['FAIL', 'ไม่มีสัญชาติไทยตามเงื่อนไขโครงการ', 'Non-Thai nationality in DOPA', 'NONE'],
  FAIL_UNDER_60_NOT_VETERAN: ['FAIL', 'อายุยังไม่ครบ 60 ปีบริบูรณ์ และไม่พบสิทธิ์ทหารผ่านศึก', 'Under 60 and not in the WVO index', 'NONE'],
  FAIL_VETERAN_INACTIVE_OR_EXPIRED: ['FAIL', 'พบประวัติทหารผ่านศึกแต่บัตรหมดอายุหรือถูกระงับ', 'WVO card expired or revoked', 'NONE'],
  FAIL_VETERAN_CLASS_EXCLUDED: ['FAIL', 'ประเภทบัตรไม่อยู่ในเกณฑ์ได้รับสิทธิ์', 'Card class not covered by the scheme', 'NONE'],
  FAIL_DUPLICATE_ACTIVE: ['FAIL', 'ลงทะเบียนรับสิทธิ์ไว้แล้ว (1 คน 1 สิทธิ์)', 'Active entitlement already exists', 'NONE'],
  REVIEW_IDENTITY_NAME_MISMATCH: ['MANUAL_REVIEW', 'เลข 13 หลักถูกต้องแต่ชื่อ-สกุลหรือวันเกิดไม่ตรงทะเบียน', 'CID valid; name or DOB differs from DOPA', 'PENDING'],
  REVIEW_PARTIAL_DOB_BOUNDARY: ['MANUAL_REVIEW', 'วัน/เดือนเกิดเป็น 00 และอยู่ในปีรอยต่อครบ 60 ปี', 'Partial DOB on the age-60 boundary', 'PENDING'],
  REVIEW_LEGACY_VETERAN_NO_CID: ['MANUAL_REVIEW', 'บัตรทหารผ่านศึกรุ่นเก่ายังไม่มีเลข 13 หลักในฐาน อผศ.', 'Legacy WVO record without CID', 'PENDING'],
  REVIEW_UPSTREAM_UNAVAILABLE: ['MANUAL_REVIEW', 'ระบบต้นทางขัดข้องชั่วคราว รอประมวลผลซ้ำ', 'Upstream unavailable; queued for retry', 'PENDING'],
};

// ---------- pure helpers ----------

export function cidChecksumOk(cid) {
  if (!/^\d{13}$/.test(cid)) return false;
  let sum = 0;
  for (let i = 0; i < 12; i++) sum += Number(cid[i]) * (13 - i);
  return (11 - (sum % 11)) % 10 === Number(cid[12]);
}

export function withChecksum(first12) {
  let sum = 0;
  for (let i = 0; i < 12; i++) sum += Number(first12[i]) * (13 - i);
  return first12 + ((11 - (sum % 11)) % 10);
}

export const maskCid = (cid) => `${cid[0]}-xxxx-xxxxx-xx-${cid[12]}`;

// E1: strip titles and ranks, normalise Unicode before comparing names.
const TITLES = ['นางสาว', 'น.ส.', 'นาย', 'นาง', 'จ.ส.อ.', 'ส.อ.', 'พลฯ', 'ร.ต.', 'ร.ท.', 'ร.อ.', 'พ.ต.', 'พ.ท.', 'พ.อ.', 'ด.ต.', 'ดร.'];
export function normName(s) {
  let t = String(s || '').normalize('NFC').replace(/ํา/g, 'ำ').replace(/\s+/g, ' ').trim();
  for (let again = true; again;) {
    again = false;
    for (const ti of TITLES) if (t.startsWith(ti)) { t = t.slice(ti.length).trim(); again = true; }
  }
  return t.toLowerCase();
}

// E2: DOB is Buddhist-era "YYYY-MM-DD"; MM or DD may be "00" (legacy registry records).
export function parseBeDate(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (y < 2400 || y > 2700 || mo > 12 || d > 31) return null;
  return { y: y - 543, m: mo, d };
}

const key = (y, m, d) => y * 10000 + m * 100 + d;
const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

// 60th birthday as a sortable key. Feb 29 births turn 60 on Mar 1 in a non-leap year
// (FR-03 leaves Feb 28 vs Mar 1 to a configured legal rule; Mar 1 is this demo's default).
function sixtieth(y, m, d) {
  const Y = y + 60;
  if (m === 2 && d === 29 && !isLeap(Y)) return key(Y, 3, 1);
  return key(Y, m, d);
}

// Returns 'YES' | 'NO' | 'BOUNDARY'. regCe = {y,m,d}.
export function ageStatus(dobCe, regCe) {
  const reg = key(regCe.y, regCe.m, regCe.d);
  const { y, m, d } = dobCe;
  // Bracket an unknown month/day by the earliest and latest possible birth date.
  const early = sixtieth(y, m || 1, d || 1);
  const lateM = m || 12;
  const lateD = d || new Date(Date.UTC(y, lateM, 0)).getUTCDate();
  const late = sixtieth(y, lateM, lateD);
  if (reg >= late) return 'YES';
  if (reg < early) return 'NO';
  return 'BOUNDARY';
}

const sha256 = (s) => createHash('sha256').update(s).digest('hex');

export class InputError extends Error {
  constructor(msg, status = 400) { super(msg); this.status = status; }
}

// FR-03 / E2: the registration date is a Gregorian date in Asia/Bangkok.
// A bare "YYYY-MM-DD" is taken as a Bangkok calendar date; a timestamp is converted to Bangkok.
// Years outside 1900–2100 (e.g. Buddhist-era 2569) are rejected, never guessed.
export function registrationDate(v) {
  let iso;
  if (v === undefined || v === null || v === '') iso = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Bangkok' });
  else if (/^\d{4}-\d{2}-\d{2}$/.test(String(v))) iso = String(v);
  else {
    const t = new Date(String(v));
    if (Number.isNaN(t.getTime())) throw new InputError('registered_at must be a Gregorian date (YYYY-MM-DD) or ISO timestamp');
    iso = t.toLocaleDateString('en-CA', { timeZone: 'Asia/Bangkok' });
  }
  const [y, m, d] = iso.split('-').map(Number);
  if (y < 1900 || y > 2100) throw new InputError(`registered_at year ${y} is not Gregorian (Buddhist-era dates are rejected; subtract 543)`);
  if (m < 1 || m > 12 || d < 1 || d > new Date(Date.UTC(y, m, 0)).getUTCDate()) throw new InputError('registered_at is not a real date');
  return { y, m, d, iso };
}

const fingerprint = (req) => sha256(JSON.stringify(['cid', 'first_name', 'last_name', 'dob', 'requested_type', 'registered_at'].map((k) => String(req[k] ?? ''))));

// ---------- engine ----------

export function createEngine({ hmacKey, dopa, wvoIndex, legacyIndex, config = {} }) {
  const cfg = { allowFamilyClass1: false, allowSimulation: false, ...config };
  const hmac = (s) => createHmac('sha256', hmacKey).update(s).digest('hex');
  const grants = new Set();          // cid_hmac with an ACTIVE entitlement
  const byRequest = new Map();       // request_id -> result (idempotency, FR-05)
  const reviews = new Map();         // case_id -> review case (masked CID only)
  const audit = [];
  let upstreamDown = false;

  function log(event, fields) {
    const prev = audit.length ? audit[audit.length - 1].hash : '0'.repeat(64);
    const entry = { seq: audit.length + 1, ts: new Date().toISOString(), event, ...fields, prev };
    entry.hash = sha256(prev + JSON.stringify({ ...entry, hash: undefined }));
    audit.push(entry);
  }

  function verifyChain(entries = audit) {
    let prev = '0'.repeat(64);
    for (const e of entries) {
      if (e.prev !== prev || e.hash !== sha256(prev + JSON.stringify({ ...e, hash: undefined }))) return { ok: false, brokenAt: e.seq };
      prev = e.hash;
    }
    return { ok: true, length: entries.length };
  }

  function result(code, ctx) {
    const [outcome, th, en, tier] = REASONS[code];
    const r = { request_id: ctx.request_id, outcome, reason_code: code, reason_th: th, reason_en: en, entitlement_tier: tier, trace: ctx.trace };
    if (outcome === 'PASS') grants.add(ctx.cidHmac);
    if (outcome === 'MANUAL_REVIEW') {
      const case_id = randomUUID().slice(0, 8);
      reviews.set(case_id, { case_id, cid_masked: ctx.masked, cid_hmac: ctx.cidHmac, reason_code: code, reason_th: th, requested: ctx.requested, created: new Date().toISOString(), status: 'OPEN' });
      r.case_id = case_id;
    }
    log('VERIFY', { cid_hmac: ctx.cidHmac || null, outcome, reason_code: code, upstreams: ctx.trace.filter((t) => t.upstream).map((t) => t.upstream) });
    byRequest.set(ctx.request_id, { fp: ctx.fp, r });
    return r;
  }

  function verify(req) {
    const t0 = process.hrtime.bigint();
    const ms = () => Number(process.hrtime.bigint() - t0) / 1e6;
    const request_id = String(req.request_id || randomUUID());
    // FR-05 idempotency: a request_id is bound to its payload; reuse with a different payload is refused.
    const fp = fingerprint(req);
    if (byRequest.has(request_id)) {
      const prior = byRequest.get(request_id);
      if (prior.fp !== fp) throw new InputError('request_id already used for a different request', 409);
      return { ...prior.r, idempotent_replay: true };
    }

    // FR-01: required fields and an unambiguous registration date (E2).
    for (const f of ['first_name', 'last_name', 'dob']) if (!String(req[f] || '').trim()) throw new InputError(`${f} is required`);
    const reg = registrationDate(req.registered_at);

    const trace = [];
    const step = (s, extra = {}) => trace.push({ step: s, at_ms: Number(ms().toFixed(3)), ...extra });
    const cid = String(req.cid || '').replace(/[\s-]/g, '');
    const ctx = { request_id, fp, trace, requested: req.requested_type || 'AUTO' };

    // FR-01: format + checksum. Never judge nationality from the first digit (E7).
    if (!cidChecksumOk(cid)) { step('CID format / checksum: fail'); return result('FAIL_INVALID_CID_FORMAT', ctx); }
    ctx.cidHmac = hmac(cid);
    ctx.masked = maskCid(cid);
    step('CID format / checksum: ok; cid_hmac computed');

    // FR-02: DOPA (simulated). Identity is matched BEFORE any status is revealed, so a caller holding
    // only someone's CID learns nothing about whether that person is alive, Thai or already registered.
    if (upstreamDown || (cfg.allowSimulation && req.simulate_dopa_down)) { step('DOPA Linkage: timeout (simulated outage)', { upstream: 'DOPA' }); return result('REVIEW_UPSTREAM_UNAVAILABLE', ctx); }
    const p = dopa.get(cid);
    step(`DOPA Linkage: ${p ? 'record found' : 'not found'} (simulated)`, { upstream: 'DOPA' });
    if (!p) return result('FAIL_DOPA_NOT_FOUND', ctx);
    const nameOk = normName(req.first_name) === normName(p.first) && normName(req.last_name) === normName(p.last);
    const dobOk = String(req.dob).trim() === p.dob_be;
    if (!nameOk || !dobOk) { step(`Identity match: ${nameOk ? '' : 'name '}${dobOk ? '' : 'dob '}differs`); return result('REVIEW_IDENTITY_NAME_MISMATCH', ctx); }
    step('Identity match: name and DOB agree with DOPA');
    if (!p.alive) return result('FAIL_DECEASED', ctx);
    if (p.nationality !== 'THA') return result('FAIL_NON_THAI_NATIONAL', ctx);

    // FR-05: one person, one right.
    if (grants.has(ctx.cidHmac)) { step('Duplicate check: active grant exists'); return result('FAIL_DUPLICATE_ACTIVE', ctx); }
    step('Duplicate check: none');

    // FR-03: age on the registration date (Asia/Bangkok), from the DOPA DOB.
    const age = ageStatus(parseBeDate(p.dob_be), reg);
    step(`Age ≥ 60 on ${reg.iso} (Bangkok): ${age}`);
    if (age === 'BOUNDARY') return result('REVIEW_PARTIAL_DOB_BOUNDARY', ctx);

    // E5: a 60+ citizen passes without touching veteran data, unless they claimed veteran status.
    if (age === 'YES' && ctx.requested !== 'VETERAN') { step('Veteran index: not queried (data minimisation)'); return result('PASS_SENIOR_60', ctx); }

    // FR-04: keyed-HMAC lookup in the WVO index.
    const t1 = process.hrtime.bigint();
    const v = wvoIndex.get(ctx.cidHmac);
    const lookupMs = Number(process.hrtime.bigint() - t1) / 1e6;
    step(`WVO HMAC index (${wvoIndex.size.toLocaleString()} rows): ${v ? 'match' : 'no match'} in ${lookupMs.toFixed(3)} ms`, { upstream: 'WVO-index' });

    const vetOk = v && v.status === 'ACTIVE' && v.valid_until >= reg.iso && (v.holder === 'VETERAN' || cfg.allowFamilyClass1);
    if (age === 'YES') return result(vetOk ? 'PASS_DUAL_ELIGIBLE' : 'PASS_SENIOR_60', ctx);
    if (!v) {
      const legacy = legacyIndex.has(hmac(`${normName(p.first)}|${normName(p.last)}|${p.dob_be}`));
      step(`Legacy WVO list (no CID): ${legacy ? 'name+DOB match' : 'no match'}`, { upstream: 'WVO-legacy' });
      return result(legacy ? 'REVIEW_LEGACY_VETERAN_NO_CID' : 'FAIL_UNDER_60_NOT_VETERAN', ctx);
    }
    if (v.holder !== 'VETERAN' && !cfg.allowFamilyClass1) return result('FAIL_VETERAN_CLASS_EXCLUDED', ctx);
    if (v.status !== 'ACTIVE' || v.valid_until < reg.iso) return result('FAIL_VETERAN_INACTIVE_OR_EXPIRED', ctx);
    return result('PASS_VETERAN', ctx);
  }

  // Manual review (01 §4): reviewer sees a masked CID only; the approval code must fit the case type.
  const APPROVABLE = {
    REVIEW_PARTIAL_DOB_BOUNDARY: ['PASS_SENIOR_60'],
    REVIEW_LEGACY_VETERAN_NO_CID: ['PASS_VETERAN'],
  };
  function decide(case_id, { decision, reason_code, reviewer = 'officer-demo', note = '' }) {
    const c = reviews.get(case_id);
    if (!c || c.status !== 'OPEN') return null;
    if (!['APPROVE', 'REJECT'].includes(decision)) throw new InputError('decision must be APPROVE or REJECT');
    const allowed = decision === 'APPROVE'
      ? (APPROVABLE[c.reason_code] || Object.keys(REASONS).filter((k) => REASONS[k][0] === 'PASS'))
      : Object.keys(REASONS).filter((k) => REASONS[k][0] === 'FAIL' && k !== 'FAIL_INVALID_CID_FORMAT');
    if (!allowed.includes(reason_code)) throw new InputError(`reason_code must be one of: ${allowed.join(', ')}`);
    if (decision === 'APPROVE' && grants.has(c.cid_hmac)) throw new InputError('this person already holds an active entitlement', 409);
    if (decision === 'APPROVE') grants.add(c.cid_hmac);
    // The free-text note stays on the case (purgeable with it) and never enters the permanent audit log.
    Object.assign(c, { status: decision, final_reason: reason_code, entitlement_tier: REASONS[reason_code][3], reviewer, note: String(note).slice(0, 140), decided: new Date().toISOString() });
    log('REVIEW', { cid_hmac: c.cid_hmac, case_id, decision, reason_code, reviewer });
    return c;
  }

  return {
    verify, decide, verifyChain, audit,
    reviews: () => [...reviews.values()].reverse(),
    setUpstreamDown: (v) => { upstreamDown = !!v; log('UPSTREAM', { dopa: upstreamDown ? 'DOWN' : 'UP' }); },
    isUpstreamDown: () => upstreamDown,
    stats: () => ({ grants: grants.size, wvoRows: wvoIndex.size, openReviews: [...reviews.values()].filter((c) => c.status === 'OPEN').length, auditLength: audit.length }),
  };
}
