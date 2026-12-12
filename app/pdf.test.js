// report.pdf is a build output, not a document: it must be derived from the
// report it prints. A stale PDF is a published claim about the wrong bytes,
// and nothing else in the package would notice.
import assert from 'node:assert/strict';
import { readFileSync, statSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import test from 'node:test';

const HERE = dirname(fileURLToPath(import.meta.url));
const PKG = resolve(HERE, '..');
const PDF = resolve(PKG, 'report.pdf');
const SOURCES = ['app/public/report.html', 'app/public/report.css'].map((f) => resolve(PKG, f));

test('the tracked PDF exists and is newer than the report it prints', () => {
  assert.ok(existsSync(PDF), 'report.pdf is missing — run tools/build-pdf.sh');
  const pdfAt = statSync(PDF).mtimeMs;
  for (const src of SOURCES) {
    const srcAt = statSync(src).mtimeMs;
    assert.ok(pdfAt >= srcAt, `${src.replace(PKG + '/', '')} is newer than report.pdf — regenerate it: tools/build-pdf.sh`);
  }
});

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
  assert.match(flat, /ตั๋วร่วมทำงานอย่างไร/, 'regenerate the deck PDF from the current source');
  assert.match(flat, /สี่วิธี|ตรวจเป็นรอบ/, 'eligibility comparison is missing');
  assert.doesNotMatch(text, /Cabinet approval/);
});

test('the A4 handout fits one page and carries the shared transfer example', () => {
  const guide = resolve(HERE, 'public/tap-guide.pdf');
  assert.ok(existsSync(guide), 'run tools/build-pdf.sh tap');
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
