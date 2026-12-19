import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import net from 'node:net';
import test from 'node:test';

test('public demo isolates review, audit, outage and reset between visitors', async (t) => {
  const reservation = net.createServer().listen(0, '127.0.0.1');
  await once(reservation, 'listening');
  const { port } = reservation.address();
  await new Promise((resolve) => reservation.close(resolve));
  const server = spawn(process.execPath, ['server.js'], {
    cwd: new URL('.', import.meta.url),
    env: { ...process.env, PORT: String(port), PUBLIC_HOST: 'otp.example' },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  t.after(() => server.kill());
  // The budget only has to catch a server that never starts. It is not a speed
  // assertion: under node --test's parallel file runs this spawn measured 6-7.5s
  // on a loaded machine and tripped a 5s limit, failing a suite that was correct.
  await Promise.race([
    once(server.stdout, 'data', { signal: AbortSignal.timeout(30000) }),
    once(server, 'exit').then(() => { throw new Error('demo server stopped during startup'); }),
  ]);
  const api = async (path, { session, body } = {}) => {
    const headers = session ? { 'x-otp-session': session } : {};
    if (body !== undefined) headers['content-type'] = 'application/json';
    const response = await fetch(`http://127.0.0.1:${port}${path}`, {
      headers, method: body === undefined ? 'GET' : 'POST', body: JSON.stringify(body),
    });
    return { status: response.status, data: await response.json() };
  };
  const publicScenarios = await api('/api/scenarios');
  assert.equal(publicScenarios.data.scenarioOnly, true);
  assert.equal(publicScenarios.data.scenarios.length, 16);
  assert.ok(publicScenarios.data.scenarios.every((scenario) => !('request' in scenario)));
  const sessionA = await api('/api/session', { body: {} });
  const session = sessionA.data.session;
  assert.equal(sessionA.status, 201);
  assert.equal((await api('/api/verify', { session, body: { scenario: 'senior' } })).data.reason_code, 'PASS_SENIOR_60');
  const review = await api('/api/verify', { session, body: { scenario: 'partial' } });
  assert.equal(review.data.reason_code, 'REVIEW_PARTIAL_DOB_BOUNDARY');
  await api('/api/upstream', { session, body: { dopaDown: true } });
  const { data: { session: other } } = await api('/api/session', { body: {} });
  assert.deepEqual((await api('/api/review', { session: other })).data, []);
  const { data: cases } = await api('/api/review', { session });
  assert.equal(cases[0].case_id, review.data.case_id);
  assert.ok(!('cid_hmac' in cases[0]));
  assert.equal((await api('/api/state', { session })).data.dopaDown, true);
  assert.equal((await api('/api/state', { session: other })).data.dopaDown, false);
  assert.equal((await api('/api/audit', { session: other })).data.tail.length, 1);
  assert.equal((await api('/api/verify', { session: other, body: { scenario: 'senior' } })).data.reason_code, 'PASS_SENIOR_60');
  assert.equal((await api('/api/reset', { session, body: {} })).data.ok, true);
  assert.equal((await api('/api/reset', { session, body: {} })).data.ok, true);
  assert.deepEqual((await api('/api/review', { session })).data, []);
  assert.equal((await api('/api/state', { session: other })).data.grants, 2);
  assert.equal((await api('/api/state')).status, 410);
  assert.equal((await api('/api/verify', { session, body: { cid: 'fixture' } })).status, 400);
  assert.equal((await api('/api/verify', { session, body: { scenario: 'senior', cid: 'fixture' } })).status, 400);
  for (const { id, expect } of publicScenarios.data.scenarios) {
    assert.equal((await api('/api/reset', { session, body: {} })).status, 200);
    const result = await api('/api/verify', { session, body: { scenario: id } });
    assert.equal(result.status, 200, id);
    assert.equal(result.data.reason_code, expect, id);
  }
  // A full server drops the least recently used visitor instead of refusing new ones.
  for (let i = 0; i < 126; i++) assert.equal((await api('/api/session', { body: {} })).status, 201);
  await api('/api/state', { session: other }); // other stays alive even though it was created earlier
  assert.equal((await api('/api/session', { body: {} })).status, 201);
  assert.equal((await api('/api/state', { session })).status, 410);
  assert.equal((await api('/api/state', { session: other })).status, 200);
  const moved = await fetch(`http://127.0.0.1:${port}/ride-lab.html?p=veteran`, { redirect: 'manual' });
  assert.deepEqual([moved.status, moved.headers.get('location')], [301, '/ride.html?p=veteran']);
  assert.equal((await fetch(`http://127.0.0.1:${port}/kb.html`)).url, `http://127.0.0.1:${port}/report.html`);
  for (const name of ['report.pdf', 'otp-dg-deck.pdf', 'README.md', '08-audit-record.md']) {
    const pdf = name.endsWith('.pdf');
    const route = pdf ? `/${name}` : `/docs/${name}`;
    const response = await fetch(`http://127.0.0.1:${port}${route}`);
    assert.equal(response.status, 200, route);
    assert.match(response.headers.get('content-type'), pdf ? /^application\/pdf/ : /^text\/plain/);
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), await readFile(new URL(`../${name}`, import.meta.url)));
  }
  assert.equal((await fetch(`http://127.0.0.1:${port}/docs/09-private-placeholder.md`)).status, 404);
  const headers = (await fetch(`http://127.0.0.1:${port}/`)).headers;
  assert.match(headers.get('strict-transport-security'), /max-age=/);
  assert.match(headers.get('permissions-policy'), /camera=\(\)/);
});
