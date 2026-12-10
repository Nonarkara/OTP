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
