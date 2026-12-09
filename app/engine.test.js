import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { cidChecksumOk, withChecksum, ageStatus, parseBeDate, normName, registrationDate, REASONS } from './engine.js';
import { buildWorld } from './synthetic.js';

test('every reason code is produced by its scenario', () => {
  const { engine, scenarios } = buildWorld({ bulkVeterans: 1000 });
  const seen = new Set();
  for (const s of scenarios) {
    const r = engine.verify({ ...s.request, request_id: `t-${s.id}` });
    assert.equal(r.reason_code, s.expect, s.id);
    seen.add(r.reason_code);
  }
  assert.deepEqual([...seen].sort(), Object.keys(REASONS).sort());
});

test('CID checksum (mod 11)', () => {
  assert.ok(cidChecksumOk(withChecksum('110170020345')));
  assert.ok(!cidChecksumOk('1234567890123'));
  assert.ok(!cidChecksumOk('12345'));
});

test('age 60 boundary: day before vs the day itself, BE→CE', () => {
  const dob = parseBeDate('2509-12-15'); // CE 1966-12-15
  assert.deepEqual(dob, { y: 1966, m: 12, d: 15 });
  assert.equal(ageStatus(dob, { y: 2026, m: 12, d: 14 }), 'NO');
  assert.equal(ageStatus(dob, { y: 2026, m: 12, d: 15 }), 'YES');
});

test('Feb 29 birth turns 60 on Feb 29 in a leap year, Mar 1 otherwise', () => {
  assert.equal(ageStatus(parseBeDate('2507-02-29'), { y: 2024, m: 2, d: 28 }), 'NO'); // CE 1964 → 2024 leap
  assert.equal(ageStatus(parseBeDate('2507-02-29'), { y: 2024, m: 2, d: 29 }), 'YES');
  assert.equal(ageStatus({ y: 2040, m: 2, d: 29 }, { y: 2100, m: 2, d: 28 }), 'NO');  // 2100 is not leap (the only way a Feb 29 birth hits a non-leap 60th)
  assert.equal(ageStatus({ y: 2040, m: 2, d: 29 }, { y: 2100, m: 3, d: 1 }), 'YES');
});

test('partial 00 DOB: clear outside the boundary year, review inside it', () => {
  assert.equal(ageStatus(parseBeDate('2500-00-00'), { y: 2026, m: 12, d: 15 }), 'YES');
  assert.equal(ageStatus(parseBeDate('2509-00-00'), { y: 2026, m: 12, d: 15 }), 'BOUNDARY');
  assert.equal(ageStatus(parseBeDate('2509-12-00'), { y: 2026, m: 12, d: 31 }), 'YES');
  assert.equal(ageStatus(parseBeDate('2520-00-00'), { y: 2026, m: 12, d: 15 }), 'NO');
});

test('names: ranks and titles stripped, sara am normalised', () => {
  assert.equal(normName('จ.ส.อ. ประยูร'), normName('ประยูร'));
  assert.equal(normName('นาย  สมชาย'), 'สมชาย');
  assert.equal(normName('คํา'), normName('คำ'));
});

test('idempotent replay returns the same decision', () => {
  const { engine, scenarios } = buildWorld({ bulkVeterans: 10 });
  const s = scenarios.find((x) => x.id === 'senior');
  const a = engine.verify({ ...s.request, request_id: 'same' });
  const b = engine.verify({ ...s.request, request_id: 'same' });
  assert.equal(a.reason_code, 'PASS_SENIOR_60');
  assert.equal(b.reason_code, 'PASS_SENIOR_60');
  assert.ok(b.idempotent_replay);
  const c = engine.verify({ ...s.request, request_id: 'new' });
  assert.equal(c.reason_code, 'FAIL_DUPLICATE_ACTIVE');
});

test('audit log holds no raw CID, name or DOB; tampering breaks the chain', () => {
  const { engine, scenarios } = buildWorld({ bulkVeterans: 10 });
  for (const s of scenarios) engine.verify({ ...s.request, request_id: `a-${s.id}` });
  const dump = JSON.stringify(engine.audit) + JSON.stringify(engine.reviews());
  for (const s of scenarios) {
    assert.ok(!dump.includes(s.request.cid), `raw CID leaked for ${s.id}`);
    if (s.request.last_name) assert.ok(!dump.includes(s.request.last_name), `name leaked for ${s.id}`);
    if (s.request.first_name) assert.ok(!dump.includes(s.request.first_name), `first name leaked for ${s.id}`);
    if (s.request.dob) assert.ok(!dump.includes(s.request.dob), `DOB leaked for ${s.id}`);
  }
  assert.equal(engine.verifyChain().ok, true);
  const copy = structuredClone(engine.audit);
  copy[2].reason_code = 'PASS_SENIOR_60';
  assert.equal(engine.verifyChain(copy).ok, false);
});

test('manual review: approve grants once, then duplicate', () => {
  const { engine, scenarios } = buildWorld({ bulkVeterans: 10 });
  const s = scenarios.find((x) => x.id === 'partial');
  const r = engine.verify({ ...s.request, request_id: 'p1' });
  assert.equal(r.outcome, 'MANUAL_REVIEW');
  const c = engine.decide(r.case_id, { decision: 'APPROVE', reason_code: 'PASS_SENIOR_60' });
  assert.equal(c.status, 'APPROVE');
  assert.match(c.cid_masked, /^\d-xxxx-xxxxx-xx-\d$/);
  assert.equal(engine.decide(r.case_id, { decision: 'REJECT' }), null);
  assert.throws(() => engine.decide(engine.verify({ ...scenarios.find((x) => x.id === 'mismatch').request }).case_id, { decision: 'APPROVE', reason_code: 'FAIL_DECEASED' }));
  assert.equal(engine.verify({ ...s.request, request_id: 'p2' }).reason_code, 'FAIL_DUPLICATE_ACTIVE');
  assert.equal(engine.verifyChain().ok, true);
});

test('briefing drift: every cost cell on the site equals the cost model, row by row', () => {
  const model = JSON.parse(execFileSync('python3', [new URL('../tools/cost_model.py', import.meta.url).pathname, '--json'], { encoding: 'utf8' }));
  const brief = JSON.parse(readFileSync(new URL('./data/briefing.json', import.meta.url)));
  assert.deepEqual(brief.costs.rows.map((r) => r.id).sort(), Object.keys(model).sort());
  for (const row of brief.costs.rows) for (const col of ['A', 'B', 'C']) assert.deepEqual(row[col], model[row.id][col], `${row.id}/${col}`);
});

test('registration date: Buddhist-era and malformed values are rejected; timestamps use Bangkok time', () => {
  assert.throws(() => registrationDate('2569-12-15'), /not Gregorian/);
  assert.throws(() => registrationDate('zz'), /Gregorian date/);
  assert.throws(() => registrationDate('2026-02-30'), /not a real date/);
  // 01:00 Bangkok on 15 Dec is 18:00 UTC on 14 Dec; the Bangkok date must win.
  assert.equal(registrationDate('2026-12-14T18:00:00Z').iso, '2026-12-15');
  const { engine, scenarios } = buildWorld({ bulkVeterans: 10 });
  const young = scenarios.find((x) => x.id === 'young');
  assert.throws(() => engine.verify({ ...young.request, registered_at: '2569-12-15' }), /not Gregorian/);
});

test('a CID alone reveals no status: wrong name gets the generic identity review', () => {
  const { engine, scenarios } = buildWorld({ bulkVeterans: 10 });
  for (const id of ['deceased', 'foreign', 'duplicate']) {
    const s = scenarios.find((x) => x.id === id);
    const r = engine.verify({ ...s.request, first_name: 'x', last_name: 'y', request_id: `probe-${id}` });
    assert.equal(r.reason_code, 'REVIEW_IDENTITY_NAME_MISMATCH', id);
  }
});

test('request_id reused with a different payload is refused, not replayed', () => {
  const { engine, scenarios } = buildWorld({ bulkVeterans: 10 });
  engine.verify({ ...scenarios.find((x) => x.id === 'senior').request, request_id: 'k' });
  assert.throws(() => engine.verify({ ...scenarios.find((x) => x.id === 'young').request, request_id: 'k' }), /different request/);
});

test('required fields are enforced', () => {
  const { engine, scenarios } = buildWorld({ bulkVeterans: 10 });
  const s = scenarios.find((x) => x.id === 'senior');
  assert.throws(() => engine.verify({ ...s.request, dob: '' }), /dob is required/);
});

test('review approval code must fit the case: a legacy veteran case cannot be approved as senior', () => {
  const { engine, scenarios } = buildWorld({ bulkVeterans: 10 });
  const r = engine.verify({ ...scenarios.find((x) => x.id === 'legacy').request, request_id: 'l1' });
  assert.throws(() => engine.decide(r.case_id, { decision: 'APPROVE', reason_code: 'PASS_SENIOR_60' }), /PASS_VETERAN/);
  assert.equal(engine.decide(r.case_id, { decision: 'APPROVE', reason_code: 'PASS_VETERAN' }).entitlement_tier, 'DISCOUNT_50_VETERAN');
});

test('N1: a name typo cannot turn a deceased, non-Thai or under-60 person into a grant', () => {
  const { engine, scenarios } = buildWorld({ bulkVeterans: 10 });
  const typo = (id) => { const s = scenarios.find((x) => x.id === id); return { ...s.request, last_name: s.request.last_name + 'x' }; };
  for (const [id, finding] of [['deceased', 'FAIL_DECEASED'], ['foreign', 'FAIL_NON_THAI_NATIONAL'], ['young', 'FAIL_UNDER_60_NOT_VETERAN']]) {
    const r = engine.verify({ ...typo(id), request_id: `n1-${id}` });
    assert.equal(r.reason_code, 'REVIEW_IDENTITY_NAME_MISMATCH', id);
    const c = engine.reviews().find((x) => x.case_id === r.case_id);
    assert.equal(c.approve_as, null, id);
    assert.equal(c.registry_finding, finding, id);
    for (const code of ['PASS_SENIOR_60', 'PASS_VETERAN']) assert.throws(() => engine.decide(r.case_id, { decision: 'APPROVE', reason_code: code }), /cannot be approved/, id);
  }
  assert.equal(engine.stats().grants, 1); // only the seeded prior registration
  // an eligible senior with a typo can be approved, and only as a senior
  const r = engine.verify({ ...typo('senior'), request_id: 'n1-senior' });
  assert.throws(() => engine.decide(r.case_id, { decision: 'APPROVE', reason_code: 'PASS_VETERAN' }), /PASS_SENIOR_60/);
  assert.equal(engine.decide(r.case_id, { decision: 'APPROVE', reason_code: 'PASS_SENIOR_60' }).status, 'APPROVE');
});

test('repeated probes of one person reuse the open case; an outage case must be resubmitted, not approved', () => {
  const { engine, scenarios } = buildWorld({ bulkVeterans: 10 });
  const s = scenarios.find((x) => x.id === 'deceased');
  const a = engine.verify({ ...s.request, last_name: 'x', request_id: 'p1' });
  const b = engine.verify({ ...s.request, last_name: 'y', request_id: 'p2' });
  assert.equal(a.case_id, b.case_id);
  const o = engine.verify({ ...scenarios.find((x) => x.id === 'outage').request, request_id: 'o1' });
  assert.throws(() => engine.decide(o.case_id, { decision: 'APPROVE', reason_code: 'PASS_SENIOR_60' }), /cannot be approved/);
});

test('a timestamp without an offset is read as Bangkok time', () => {
  assert.equal(registrationDate('2026-12-15T01:00').iso, '2026-12-15');
  assert.equal(registrationDate('2026-12-15T01:00:00+07:00').iso, '2026-12-15');
});

test('registered_at must sit in the registration window; it cannot buy age or an unexpired card', () => {
  const { engine, scenarios } = buildWorld({ bulkVeterans: 10 });
  const req = (id) => scenarios.find((x) => x.id === id).request;
  assert.throws(() => engine.verify({ ...req('young'), registered_at: '2045-01-01', request_id: 'w1' }), /outside the registration window/);
  assert.throws(() => engine.verify({ ...req('expired'), registered_at: '2020-01-01', request_id: 'w2' }), /outside the registration window/);
  assert.equal(registrationDate('2026-12-15 01:00').iso, '2026-12-15');
});

test('a name typo on a partial-DOB record leaves the age question open: no one-click approval', () => {
  const { engine, scenarios } = buildWorld({ bulkVeterans: 10 });
  const s = scenarios.find((x) => x.id === 'partial');
  const r = engine.verify({ ...s.request, last_name: s.request.last_name + 'x', request_id: 'pd1' });
  const c = engine.reviews().find((x) => x.case_id === r.case_id);
  assert.equal(c.registry_finding, 'REVIEW_PARTIAL_DOB_BOUNDARY');
  assert.equal(c.approve_as, null);
});

test('invalid calendar dates are rejected before Bangkok conversion', () => {
  for (const date of ['2026-02-30', '2026-02-30T23:00:00Z', '2026-12-15T24:00:00', '12/15/2026']) {
    assert.throws(() => registrationDate(date), /registered_at/);
  }
  assert.equal(registrationDate('2026-12-14T16:59:59Z').iso, '2026-12-14');
  assert.equal(registrationDate('2026-12-14T17:00:00Z').iso, '2026-12-15');
  assert.equal(parseBeDate('2509-02-29'), null);
  assert.deepEqual(parseBeDate('2507-02-29'), { y: 1964, m: 2, d: 29 });
});

test('manually entered demo cases validate DOB and the requested entitlement type', () => {
  const { engine, scenarios } = buildWorld({ bulkVeterans: 10 });
  const { request } = scenarios.find(({ id }) => id === 'senior');
  assert.throws(() => engine.verify({ ...request, dob: '2500-02-30' }), /dob must/);
  assert.throws(() => engine.verify({ ...request, requested_type: 'UNKNOWN' }), /requested_type must/);
});

test('the pre-registered fixture is marked in the audit log, a visitor check is not', () => {
  const { engine, scenarios } = buildWorld({ bulkVeterans: 10 });
  assert.ok(engine.audit.length >= 1 && engine.audit.every((e) => e.source === 'fixture'));
  engine.verify({ ...scenarios.find(({ id }) => id === 'senior').request, request_id: 'visitor-1' });
  assert.equal(engine.audit.at(-1).source, undefined);
  assert.ok(engine.verifyChain().ok);
});
