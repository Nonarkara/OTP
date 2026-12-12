import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createJourney, advance, PERSONAS, VALID_UNTIL } from './public/ride-model.js';

const issue = (s) => advance(advance(s, 'PICK_ID'), 'ISSUE');
const taps = (s, n) => { for (let i = 0; i < n; i++) s = advance(s, 'TAP'); return s; };

test('three journeys require one enrollment check or three gate checks', () => {
  for (const persona of Object.keys(PERSONAS)) {
    const once = taps(issue(createJourney(persona, 'once')), 3);
    const live = taps(issue(createJourney(persona, 'gate')), 3);
    assert.equal(once.checks, 1); assert.equal(live.checks, 3);
    assert.equal(once.journeys, 3); assert.equal(live.journeys, 3);
    assert.deepEqual(once.receipt, { base: 30, discount: PERSONAS[persona].discount, total: 30 - PERSONAS[persona].discount, charged: false, currency: 'THB', synthetic: true });
    assert.equal(once.credential.category, persona);
    assert.equal(once.credential.validUntil, VALID_UNTIL);
    assert.equal(once.credential.issuer, 'ผู้เดินรถสมมติ');
    assert.equal(live.credential.category, null);
    assert.equal(live.events.filter((e) => e.kind === 'card_acceptance').length, 3);
    assert.equal(live.events.filter((e) => e.kind === 'eligibility_check').length, 3);
  }
});

test('pending or unavailable live source blocks a discounted fare without a charge', () => {
  for (const action of ['PENDING', 'OUTAGE']) {
    let s = issue(createJourney('student', 'gate'));
    s = advance(advance(s, action), 'TAP');
    assert.equal(s.phase, 'pending'); assert.equal(s.journeys, 0);
    assert.deepEqual(s.receipt, { base: 30, discount: 0, total: 30, charged: false, currency: 'THB', synthetic: true });
    assert.equal(s.events.findLast((e) => e.kind === 'eligibility_check').decision, 'pending');
    s = advance(advance(s, 'RESTORE'), 'TAP');
    assert.equal(s.journeys, 1); assert.equal(s.checks, 2);
  }
});

test('stored entitlement survives an outage but expires or revokes explicitly', () => {
  let s = issue(createJourney('student', 'once'));
  s = advance(advance(s, 'OUTAGE'), 'TAP');
  assert.equal(s.journeys, 1); assert.equal(s.checks, 1);
  for (const action of ['EXPIRE', 'REVOKE']) {
    const invalid = advance(s, action);
    const attempted = advance(invalid, 'TAP');
    assert.equal(attempted.phase, 'ineligible'); assert.equal(attempted.journeys, 1);
    assert.equal(attempted.receipt.charged, false); assert.equal(attempted.receipt.discount, 0);
    assert.equal(attempted.events.at(-1).decision, action === 'EXPIRE' ? 'expired' : 'revoked');
  }
});

test('assisted review and renewal require reissue; state and event history are immutable', () => {
  const initial = createJourney('veteran', 'once', 'pending');
  const selected = advance(initial, 'PICK_ID');
  const waiting = advance(selected, 'ISSUE');
  assert.equal(initial.events.length, 0); assert.equal(initial.proofSelected, false);
  assert.equal(waiting.phase, 'pending'); assert.equal(waiting.credential.bound, false);
  const reviewed = advance(advance(waiting, 'REQUEST_REVIEW'), 'RESOLVE');
  const issued = advance(reviewed, 'ISSUE');
  assert.equal(issued.credential.bound, true); assert.equal(issued.checks, 2);
  const renewal = advance(advance(issued, 'EXPIRE'), 'RENEW');
  assert.equal(renewal.credential.bound, false);
  assert.equal(advance(renewal, 'ISSUE').credential.validity, 'valid');
  assert.throws(() => advance(initial, 'ISSUE'));
  assert.throws(() => advance(initial, 'RESOLVE'));
  for (const e of issued.events) for (const key of ['id', 'kind', 'from', 'to', 'timing', 'decision']) assert.ok(e[key]);
});
