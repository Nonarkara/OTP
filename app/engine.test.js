import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cidChecksumOk, withChecksum, ageStatus, parseBeDate, normName, REASONS } from './engine.js';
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

test('briefing drift: every PDMO figure on the site appears in 06-cost-estimate.md', () => {
  const brief = JSON.parse(readFileSync(new URL('./data/briefing.json', import.meta.url)));
  const doc = readFileSync(new URL('../06-cost-estimate.md', import.meta.url), 'utf8');
  for (const row of brief.costs.rows) {
    for (const col of ['A', 'B', 'C']) {
      for (const v of row[col]) assert.ok(doc.includes(v.toLocaleString('en-US')), `${row.id}/${col}: ${v} not in 06`);
    }
  }
});
