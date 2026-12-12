import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { advanceTapTrip, baht, FARE, MEDIA, newTapTrip, TRIP } from './public/tap-model.js';
import { PERSONAS } from './public/ride-model.js';

function toExit(medium) {
  const entry = newTapTrip(medium);
  const transfer = advanceTapTrip(entry);
  const exit = advanceTapTrip(transfer);
  assert.deepEqual([entry.stage, transfer.stage, exit.stage], ['entry', 'transfer', 'exit']);
  assert.deepEqual([entry.entryCharges, transfer.entryCharges, exit.entryCharges], [0, 1, 1]);
  for (const trip of [entry, transfer, exit]) assert.equal(trip.payment, null);
  return advanceTapTrip(exit);
}

test('both transit cards use the same through-fare and deduct once', () => {
  for (const medium of ['stored', 'account']) {
    const trip = toExit(medium);
    assert.equal(trip.stage, 'complete');
    assert.deepEqual(trip.payment, { reference: 'TRIP-001', fare: FARE, posted: true, balance: 7000 });
    assert.equal(advanceTapTrip(trip), trip);
  }
});

test('bank acceptance precedes pricing and posting; replay keeps one payment', () => {
  const pending = toExit('bank');
  assert.equal(pending.stage, 'pending');
  assert.deepEqual(pending.payment, { reference: 'TRIP-001', fare: FARE, posted: false, balance: null });
  const posted = advanceTapTrip(pending);
  assert.equal(posted.stage, 'complete');
  assert.deepEqual(posted.payment, { ...pending.payment, posted: true });
  assert.equal(advanceTapTrip(posted), posted);
});

test('an unsupported bank card cannot start a journey or create a charge', () => {
  const denied = advanceTapTrip(newTapTrip('bank', true));
  assert.equal(denied.stage, 'denied');
  assert.equal(denied.payment, null);
  assert.equal(denied.entryCharges, 0);
  assert.equal(advanceTapTrip(denied), denied);
  assert.ok(toExit('stored').payment.posted);
});

test('static and printable examples agree with the trip and student fixtures', () => {
  const html = readFileSync(new URL('./public/tap.html', import.meta.url), 'utf8');
  for (const { label } of Object.values(MEDIA)) assert.ok(html.includes(label));
  assert.ok(html.includes(`ค่าแรกเข้าครั้งเดียว ${baht(TRIP.entryFare)} + ค่าเดินทางสาย ก ${baht(TRIP.firstLeg)} + ค่าเดินทางสาย ข ${baht(TRIP.secondLeg)} = <strong>${baht(FARE)} บาท`));
  assert.ok(html.includes(`${baht(TRIP.openingBalance)} → ${baht(TRIP.openingBalance - FARE)} บาท`));
  const discount = PERSONAS.student.discount * 100;
  assert.ok(html.includes(`${baht(FARE)} บาท − ส่วนลดนักเรียน ${baht(discount)} บาท = ${baht(FARE - discount)} บาท`));
});
