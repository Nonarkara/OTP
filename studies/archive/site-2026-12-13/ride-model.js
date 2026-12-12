// Pure, synthetic fare journey. Dates, names, amounts and status are fixtures.
// No personal records, transport payments, or remote services are accessed.
export const FIXTURE_DATE = '2026-12-11';
export const VALID_UNTIL = '2027-12-31';
const FIXTURE_EXPIRED_DATE = '2028-01-01';
const BASE_FARE = 30;
export const PERSONAS = Object.freeze({
  student: Object.freeze({ label: 'นักเรียน', proof: 'บัตรนักเรียนสมมติ', authority: 'โรงเรียนสมมติ', discount: 10 }),
  senior: Object.freeze({ label: 'ผู้สูงอายุ', proof: 'บัตรประชาชนสมมติ', authority: 'ทะเบียนราษฎรสมมติ', discount: 15 }),
  veteran: Object.freeze({ label: 'ทหารผ่านศึก', proof: 'บัตรทหารผ่านศึกสมมติ', authority: 'ทะเบียนทหารผ่านศึกสมมติ', discount: 15 }),
});
const MODES = ['once', 'gate'];
const STATUSES = ['valid', 'pending', 'expired', 'revoked', 'outage'];
function fare(discount = 0) {
  return { base: BASE_FARE, discount, total: BASE_FARE - discount, charged: false, currency: 'THB', synthetic: true };
}

function emptyCredential() {
  return { type: 'transit-card', bound: false, category: null, validUntil: null, validity: 'none', issuer: null };
}

export function createJourney(persona = 'student', mode = 'once', status = 'valid') {
  if (!Object.hasOwn(PERSONAS, persona) || !MODES.includes(mode) || !STATUSES.includes(status)) throw new TypeError('Unknown fixture persona, mode or status');
  return {
    synthetic: true, fixtureDate: FIXTURE_DATE, persona, mode, sourceStatus: status,
    phase: 'choose_proof', proofSelected: false, checks: 0, journeys: 0,
    credential: emptyCredential(),
    review: 'none', receipt: null, events: [], eventSequence: 0, droppedEvents: 0,
  };
}

function copy(state) {
  return { ...state, credential: { ...state.credential }, receipt: state.receipt && { ...state.receipt }, events: [...state.events] };
}
function event(s, kind, from, to, timing, decision) {
  s.eventSequence += 1;
  s.events.push({ id: `event-${String(s.eventSequence).padStart(3, '0')}`, kind, from, to, timing, decision });
  if (s.events.length > 100) { s.events.shift(); s.droppedEvents += 1; }
}
function check(s, timing) {
  s.checks += 1;
  const decision = s.sourceStatus === 'valid' ? 'eligible' : s.sourceStatus === 'pending' || s.sourceStatus === 'outage' ? 'pending' : 'ineligible';
  event(s, 'eligibility_check', PERSONAS[s.persona].authority, 'ผู้ตรวจสิทธิ์สมมติ', timing, decision);
  return decision;
}
function credentialValidity(state) {
  const { credential, fixtureDate } = state;
  if (credential.validity === 'valid' && credential.validUntil && fixtureDate > credential.validUntil) return 'expired';
  return credential.validity;
}

// Actions never mutate the prior state. Invalid transitions are explicit, not successful no-ops.
export function advance(state, action) {
  if (!state || !Object.hasOwn(PERSONAS, state.persona) || !MODES.includes(state.mode)) throw new TypeError('Invalid journey state');
  const type = typeof action === 'string' ? action : action?.type;
  if (type === 'RESET') return createJourney(state.persona, state.mode, 'valid');
  const s = copy(state);
  const authority = PERSONAS[s.persona].authority;
  switch (type) {
    case 'PICK_ID':
      s.proofSelected = true; s.phase = 'ready_to_issue';
      event(s, 'proof_selected', 'ผู้โดยสารสมมติ', 'หลักฐานสมมติ', 'ก่อนออกบัตร', 'presented');
      break;
    case 'ISSUE': {
      if (!s.proofSelected) throw new Error('Select proof before issuing a travel card');
      event(s, 'proof_presented', 'ผู้โดยสารสมมติ', 'เคาน์เตอร์สมมติ', 'ยื่นหลักฐาน', 'proof_presented');
      const decision = s.mode === 'once' ? check(s, 'ขอออก / เติมบัตร') : 'deferred';
      if (decision !== 'eligible' && decision !== 'deferred') {
        s.phase = decision === 'pending' ? 'pending' : 'ineligible';
        s.credential = emptyCredential();
        event(s, 'card_issue', 'เคาน์เตอร์สมมติ', 'บัตรเดินทางสมมติ', 'ขอออก / เติมบัตร', decision);
        break;
      }
      s.credential = {
        type: 'transit-card', bound: true, category: s.mode === 'once' ? s.persona : null,
        validUntil: s.mode === 'once' ? VALID_UNTIL : null, validity: 'valid',
        issuer: 'ผู้เดินรถสมมติ',
      };
      s.phase = 'ready_to_tap'; s.receipt = null;
      event(s, 'card_issue', 'เคาน์เตอร์สมมติ', 'บัตรเดินทางสมมติ', 'ขอออก / เติมบัตร', decision === 'eligible' ? 'bound_entitlement' : 'bound_card_only');
      break;
    }
    case 'TAP': {
      if (!s.credential.bound) {
        s.phase = 'needs_card'; s.receipt = fare();
        event(s, 'card_acceptance', 'บัตรเดินทางสมมติ', 'ประตูสมมติ', 'แตะบัตร', 'no_card');
        break;
      }
      const validity = credentialValidity(s);
      if (validity !== 'valid') {
        s.phase = 'ineligible'; s.receipt = fare();
        event(s, 'card_acceptance', 'บัตรเดินทางสมมติ', 'ประตูสมมติ', 'แตะบัตร', validity);
        break;
      }
      event(s, 'card_acceptance', 'บัตรเดินทางสมมติ', 'ประตูสมมติ', 'แตะบัตร', 'accepted');
      const decision = s.mode === 'gate' ? check(s, 'แตะบัตร') : 'eligible';
      if (decision !== 'eligible') {
        s.phase = decision === 'pending' ? 'pending' : 'ineligible'; s.receipt = fare();
        event(s, 'fare', 'ประตูสมมติ', 'ผู้โดยสารสมมติ', 'แตะบัตร', decision);
        break;
      }
      s.journeys += 1; s.phase = 'travelled'; s.receipt = fare(PERSONAS[s.persona].discount);
      event(s, 'fare', 'ประตูสมมติ', 'ผู้โดยสารสมมติ', 'แตะบัตร', 'discount_available');
      break;
    }
    case 'EXPIRE':
    case 'REVOKE':
      s.sourceStatus = type === 'EXPIRE' ? 'expired' : 'revoked';
      if (type === 'EXPIRE') s.fixtureDate = FIXTURE_EXPIRED_DATE;
      if (s.credential.bound) s.credential.validity = s.sourceStatus;
      s.phase = 'ineligible'; s.receipt = null;
      event(s, 'status_change', authority, 'สิทธิ์จำลอง', 'เปลี่ยนสถานการณ์', s.sourceStatus);
      break;
    case 'OUTAGE':
    case 'PENDING':
      s.sourceStatus = type === 'OUTAGE' ? 'outage' : 'pending';
      event(s, 'source_state', authority, 'ระบบจำลอง', 'เปลี่ยนสถานการณ์', s.sourceStatus);
      break;
    case 'RESTORE':
      s.sourceStatus = 'valid';
      event(s, 'source_state', authority, 'ระบบจำลอง', 'ระบบกลับมา', 'valid');
      break;
    case 'REQUEST_REVIEW':
      s.review = 'requested'; s.phase = 'review'; s.receipt = null;
      event(s, 'review', 'ผู้โดยสารสมมติ', 'เจ้าหน้าที่สมมติ', 'ขอความช่วยเหลือ', 'requested');
      break;
    case 'RESOLVE':
      if (s.review !== 'requested') throw new Error('Request assisted review before resolving');
      s.review = 'resolved'; s.sourceStatus = 'valid'; s.fixtureDate = FIXTURE_DATE; s.phase = 'ready_to_issue';
      s.credential = emptyCredential();
      event(s, 'review', 'เจ้าหน้าที่สมมติ', authority, 'ตรวจหลักฐาน', 'resolved_reissue_required');
      break;
    case 'RENEW':
      s.sourceStatus = 'valid'; s.fixtureDate = FIXTURE_DATE; s.phase = 'ready_to_issue'; s.receipt = null;
      s.credential = emptyCredential();
      event(s, 'renewal', 'ผู้โดยสารสมมติ', 'เคาน์เตอร์สมมติ', 'ต่ออายุสมมติ', 'reissue_required');
      break;
    default: throw new TypeError(`Unknown action: ${type}`);
  }
  return s;
}
