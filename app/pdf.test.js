import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import test from 'node:test';

import { root as PKG, manifestPath, printJobs, printFingerprints } from '../tools/print-fingerprints.mjs';

const PDF = resolve(PKG, 'report.pdf');
const recorded = JSON.parse(readFileSync(manifestPath, 'utf8'));

for (const [name, { pdf, build }] of Object.entries(printJobs)) {
  test(`${pdf} matches its recorded build inputs and output`, () => {
    const actual = printFingerprints(name);
    assert.deepEqual(Object.keys(actual), Object.keys(recorded[name] ?? {}), `Run ${build}`);
    for (const [path, hash] of Object.entries(actual)) {
      assert.equal(hash, recorded[name][path], `${path} changed — run ${build}`);
    }
  });
}

test('the PDF carries the report\'s own words, not an older draft', () => {
  // The text of the PDF must still contain the headline the page renders.
  // pdftotext is a developer tool, not a runtime dependency: when it is
  // missing the staleness check above still runs.
  let text;
  try {
    text = execFileSync('pdftotext', ['-layout', PDF, '-'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch (e) {
    if (e.code === 'ENOENT') return; // poppler is not installed here
    throw e;
  }
  const html = readFileSync(resolve(PKG, 'app/public/report.html'), 'utf8');
  const heading = /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html)?.[1]
    ?.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
  assert.ok(heading, 'the report has no h1 to check against');
  // The PDF breaks the headline across lines, so compare without whitespace.
  const flat = (s) => s.replace(/\s+/g, '');
  assert.ok(
    flat(text).includes(flat(heading).slice(0, 16)),
    `report.pdf does not carry the report's headline ("${heading.slice(0, 40)}")`,
  );
});

test('the shareable deck PDF contains the current decision brief', () => {
  const deck = resolve(PKG, 'otp-dg-deck.pdf');
  assert.ok(existsSync(deck), 'deck PDF is missing — run tools/build-deck-pdf.sh');
  let text;
  try {
    text = execFileSync('pdftotext', ['-layout', deck, '-'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch (e) {
    if (e.code === 'ENOENT') return;
    throw e;
  }
  const flat = text.replace(/\s+/g, '');
  assert.match(flat, /109,792–173,472/, 'regenerate the deck PDF from the current source');
  assert.match(flat, /ขอให้สนข\.ตัดสินใจสามเรื่อง/, 'the three decisions are missing');
  assert.equal(text.split('\f').filter((page) => page.trim()).length, 5, 'the deck is five slides');
  assert.doesNotMatch(text, /Cabinet approval/);
});

test('the A4 handout fits one page and carries the shared transfer example', () => {
  const guide = resolve(PKG, 'app/public/tap-guide.pdf');
  assert.ok(existsSync(guide), 'the handout is a kept file; its source page is in studies/archive/site-2026-12-13');
  let text;
  try {
    text = execFileSync('pdftotext', ['-layout', guide, '-'], { encoding: 'utf8' });
  } catch (e) {
    if (e.code === 'ENOENT') return;
    throw e;
  }
  const pages = text.split('\f').filter(page => page.trim());
  assert.equal(pages.length, 1, 'the fare handout must fit on one A4 sheet');
  const flat = pages[0].replace(/\s+/g, '');
  assert.match(flat, /เปลี่ยนสายค่าแรกเข้าเพิ่ม0บาท/);
  assert.match(flat, /ค่าแรกเข้าครั้งเดียว15\+ค่าเดินทางสายก8\+ค่าเดินทางสายข730บาท/);
  assert.match(flat, /30บาท−ส่วนลดนักเรียน10บาท=20บาท/);
});
