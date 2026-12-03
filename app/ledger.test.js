// The audit ledger has one source of truth: the record the site cites.
// An F-ID means one finding and only one. When a second pass (or a second
// agent) re-used an ID for a different finding, the site's provenance quietly
// became false while both sides still looked correct. This fails on that.
//
// The record is the file the site names in briefing.json's audit.src, so the
// citation and the check can never drift apart.
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { basename, dirname, resolve } from 'node:path';
import test from 'node:test';

const HERE = dirname(fileURLToPath(import.meta.url));
const PKG = resolve(HERE, '..');
const b = JSON.parse(readFileSync(new URL('data/briefing.json', import.meta.url), 'utf8'));

// The record now lives inside the package, and the site cites it at a URL a reader
// can open — so the citation, the check and the file cannot drift apart.
const RECORD = process.env.OTP_AUDIT_RECORD || resolve(PKG, basename(b.audit.src));

/** The record's §2 ledger table: | ID | Status | Finding | */
function recordLedger(md) {
  const section = md.slice(md.indexOf('\n## 2.'), md.indexOf('\n## 3.'));
  const rows = [];
  for (const line of section.split('\n')) {
    const m = /^\|\s*([A-Z]\d+[a-z]?(?:-\d+)?)\s*\|\s*(fixed|open|withdrawn)\s*\|\s*(.+?)\s*\|\s*$/.exec(line);
    if (m) rows.push({ id: m[1], status: m[2], title: m[3] });
  }
  return rows;
}

/** The site's ledger, in the same shape. */
function siteLedger() {
  const rows = [];
  for (const [id, title] of b.audit.fixed) rows.push({ id, status: 'fixed', title });
  for (const [id, priority, title] of b.audit.open) {
    rows.push({ id, status: priority === '—' ? 'withdrawn' : 'open', title });
  }
  return rows;
}

const sortById = (rows) => [...rows].sort((x, y) => (x.id < y.id ? -1 : x.id > y.id ? 1 : 0));

test('the record the site cites is a real file', () => {
  assert.ok(existsSync(RECORD), `the site cites ${b.audit.src} but ${RECORD} is missing`);
});

test('no F-ID is used twice', () => {
  for (const [name, rows] of [['record', recordLedger(readFileSync(RECORD, 'utf8'))], ['site', siteLedger()]]) {
    const ids = rows.map((r) => r.id);
    const dupes = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
    assert.deepEqual(dupes, [], `${name} ledger reuses these IDs: ${dupes.join(', ')}`);
  }
});

test('the site and the record agree on every finding', () => {
  const rec = sortById(recordLedger(readFileSync(RECORD, 'utf8')));
  const site = sortById(siteLedger());
  assert.ok(rec.length > 0, 'the record carries no ledger rows — the table moved');
  assert.deepEqual(site, rec, 'the site and the record disagree: an ID was renamed, re-scoped or closed on one side only');
});
