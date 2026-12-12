import assert from 'node:assert/strict';
import test from 'node:test';
import { FARE, PEOPLE, TRIP, newRide, next } from './public/ride-model.js';

const run = (who, status, steps) => Array.from({ length: steps }).reduce(next, newRide(who, status));

test('every passenger pays the full fare at the gate and gets the discount back only after a pass', () => {
  assert.equal(FARE, 30);
  for (const who of Object.keys(PEOPLE)) {
    assert.deepEqual([run(who, 'pass', 2).paid, run(who, 'pass', 3).paid], [0, 30]);
    assert.equal(run(who, 'pass', 3).refunded, 0);
    assert.equal(run(who, 'pass', 4).refunded, PEOPLE[who].refund);
    assert.deepEqual(run(who, 'pass', 9), run(who, 'pass', 4), 'a finished trip must not pay twice');
  }
  assert.equal(PEOPLE.senior.refund, FARE / 2);
  assert.equal(PEOPLE.veteran.refund, FARE / 2);
  assert.equal(TRIP.entryFee + TRIP.lineA + TRIP.lineB, 30);
});

test('a review holds the refund until staff finish, a failed check gets none, an unsupported card never pays', () => {
  const held = run('veteran', 'review', 4);
  assert.deepEqual([held.paid, held.refunded, held.held], [30, 0, true]);
  assert.deepEqual([next(held).refunded, next(held).held], [15, false]);
  assert.deepEqual([run('senior', 'fail', 6).paid, run('senior', 'fail', 6).refunded], [30, 0]);
  const denied = run('senior', 'unsupported', 6);
  assert.deepEqual([denied.stage, denied.paid, denied.refunded], ['denied', 0, 0]);
  assert.throws(() => newRide('official', 'pass'), TypeError);
});
