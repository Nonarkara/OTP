import { test } from 'node:test';
import assert from 'node:assert/strict';
import { counterDecision, gateDecision } from './public/ride-lab.js';
test('student fare requires enrollment and follows the selected check point', () => {
  assert.equal(gateDecision('once', false, 'valid').allowed, false);
  assert.equal(counterDecision('once', 'valid').bound, true);
  assert.match(gateDecision('once', true, 'valid').message, /ไม่ตรวจโรงเรียนซ้ำ/);
  assert.equal(gateDecision('once', true, 'valid').allowed, true); // repeat tap uses the stored entitlement
  assert.equal(gateDecision('once', false, 'expired').allowed, false);
  assert.equal(counterDecision('once', 'pending').bound, false);
  assert.equal(counterDecision('once', 'expired').bound, false);
  assert.equal(counterDecision('gate', 'valid').bound, true);
  assert.equal(gateDecision('gate', true, 'pending').allowed, false);
  assert.equal(gateDecision('gate', true, 'expired').allowed, false);
  assert.equal(gateDecision('gate', true, 'valid').allowed, true);
});
