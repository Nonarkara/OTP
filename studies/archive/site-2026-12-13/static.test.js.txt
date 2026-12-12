// The briefing's first screen is static HTML (no layout shift). This keeps its words and figures tied to briefing.json.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const b = JSON.parse(readFileSync(new URL('data/briefing.json', import.meta.url), 'utf8'));
const html = readFileSync(new URL('public/eligibility.html', import.meta.url), 'utf8');
const text = html.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
const n = (x) => x.toLocaleString('en-US');
const flat = (s) => s.replace(/\s+/g, ' '); // NBSP in the JSON headline counts as a space

test('static briefing hero matches briefing.json', () => {
  assert.ok(text.includes(flat(b.answer.headline_th)), 'headline');
  assert.ok(text.includes(flat(b.answer.th)), 'answer');
  const lotA = b.costs.rows.find((r) => r.id === 'lot_a');
  const [lo, hi] = lotA.C;
  assert.ok(text.includes(`${n(lo)}–${n(hi)} บาท`), 'Lot A range');
  assert.ok(text.includes(`เหลือ ${n(b.ceiling - hi)} บาท`), 'headroom');
  assert.ok(text.includes(`${n(b.ceiling)} บาท`), 'ceiling');
  for (const d of b.dates.filter((d) => d.label_th !== 'วันนี้')) assert.ok(text.includes(d.date), d.date);
  const bar = html.match(/budget-range[^>]*><i style="left:([\d.]+)%;width:([\d.]+)%/);
  const max = 500000; // ponytail: hero bar scale is 0–500,000 (the ceiling is its right edge)
  assert.ok(bar, 'range bar');
  assert.equal(Number(bar[1]), Math.round((lo / max) * 1000) / 10);
  assert.equal(Number(bar[2]), Math.round(((hi - lo) / max) * 1000) / 10);
});

test('every publication page carries the six primary destinations and author credit', () => {
  const expectedMasthead = ['/', '/eligibility.html', '/systems.html', '/architecture.html', '/studies.html', '/deck.html'];
  const expectedFooter = ['/report.html', '/demo.html', '/kb.html', '/kb-compare.html', '/ride-lab.html'];
  const credit = 'ข้อเสนอโดย ดร.นน เพื่อการพิจารณาของ สนข. และประชาชน';
  const pages = ['index', 'eligibility', 'systems', 'architecture', 'studies', 'report', 'demo', 'kb', 'kb-compare', 'tap'];
  const links = (block) => [...block.matchAll(/href="(\/[^"]*)"/g)].map((match) => match[1]);

  for (const page of pages) {
    const source = readFileSync(new URL(`public/${page}.html`, import.meta.url), 'utf8');
    const masthead = source.match(/<header class="publication-mast[^"]*">([\s\S]*?)<\/header>/);
    const footer = source.match(/<footer class="pub-foot">([\s\S]*?)<\/footer>/);
    assert.ok(masthead && footer, `Shared publication chrome on ${page}`);
    assert.deepEqual(links(masthead[1]), expectedMasthead, `Masthead links on ${page}`);
    assert.deepEqual(links(footer[1]), expectedFooter, `Footer links on ${page}`);
    assert.ok(footer[1].includes(credit), `Author credit on ${page}`);
  }
});
