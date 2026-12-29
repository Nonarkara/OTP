// The site is five pages and each fact is stated once. These checks keep it that way.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const b = JSON.parse(read('data/briefing.json'));
const PAGES = ['index', 'ride', 'report', 'demo', 'deck'];
const page = Object.fromEntries(PAGES.map((p) => [p, read(`public/${p}.html`)]));
const ARCHIVE = '../studies/archive/site-2026-12-13/';
const plain = (html) => html.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
const n = (x) => x.toLocaleString('en-US');

test('five pages, one four-item menu, author credit', () => {
  assert.deepEqual(readdirSync(new URL('public', import.meta.url)).filter((f) => f.endsWith('.html')).sort(), PAGES.map((p) => `${p}.html`).sort());
  for (const p of PAGES) {
    const menu = page[p].match(/<nav aria-label="หน้าหลัก">([\s\S]*?)<\/nav>/)[1];
    assert.deepEqual([...menu.matchAll(/href="([^"]+)"/g)].map((m) => m[1]), ['/ride.html', '/report.html', '/demo.html', '/deck.html'], p);
    if (p !== 'deck') assert.ok(page[p].includes('ข้อเสนอโดย ดร.นน เพื่อการพิจารณาของ สนข. และประชาชน'), p);
  }
});

test('homepage and deck figures match briefing.json', () => {
  const row = (id) => b.costs.rows.find((r) => r.id === id);
  const range = ([lo, hi]) => `${n(lo)}–${n(hi)}`;
  const lotA = row('lot_a');
  for (const p of ['index', 'deck']) for (const r of [lotA.A, lotA.C]) assert.ok(plain(page[p]).includes(range(r)), `${p} ${range(r)}`);
  for (const r of [lotA.A, lotA.C]) assert.ok(plain(page.index).includes(`เหลือ ${n(b.ceiling - r[1])}`), 'headroom');
  for (const r of [row('option3').A, row('option3').C]) assert.ok(plain(page.deck).includes(range(r)), `deck ${range(r)}`);
  const bars = (html) => [...html.matchAll(/<b style="left:([\d.]+)%;width:([\d.]+)%"/g)].map((m) => [Number(m[1]), Number(m[2])]);
  const near = (got, want, max) => want.forEach(([lo, hi], i) => {
    assert.ok(Math.abs(got[i][0] - (lo / max) * 100) < 0.2 && Math.abs(got[i][1] - ((hi - lo) / max) * 100) < 0.2, `bar ${i}: ${got[i]}`);
  });
  near(bars(page.index), [lotA.A, lotA.C], b.ceiling);
  near(bars(page.deck), [lotA.A, lotA.C, row('option3').A, row('option3').C], 1_250_000);
});

test('the homepage stays an answer and the stylesheets stay small', () => {
  const raw = page.index.slice(page.index.indexOf('<body'));
  const brief = raw.slice(raw.indexOf('id="main"'));
  const body = plain(brief);
  assert.ok(body.length <= 1800, `${body.length} characters`);
  assert.ok(page.index.includes('id="map"'), 'homepage opens on the map');
  const base = JSON.parse(read('data/basemap.json'));
  assert.ok(base.river.length > 10 && base.roads.length > 100, 'basemap is missing river or roads');
  assert.equal(base.source.attribution, '© OpenStreetMap contributors');
  const total = PAGES.reduce((sum, p) => sum + plain(page[p].slice(page[p].indexOf('<body')).replace(/<details class="ref app"[\s\S]*?<\/details>/g, '')).length, 0);
  assert.ok(total <= 30000, `${total} characters outside the appendices`);
  const css = readdirSync(new URL('public', import.meta.url)).filter((f) => f.endsWith('.css'));
  const lines = css.reduce((sum, f) => sum + read(`public/${f}`).split('\n').length, 0);
  assert.ok(lines <= 1200, `${lines} lines of CSS`);
});

test('every ledger row still has its fact at the destination', () => {
  const rows = read('../reviews/one-answer/fact-ledger.md').split('\n## Removed')[0].split('\n')
    .filter((l) => /^\| [a-z]/.test(l)).map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));
  assert.ok(rows.length > 60, 'the ledger did not parse');
  for (const [from, fact, to, check] of rows) {
    const text = to.endsWith('.html') ? plain(read(`public/${to}`)) : read(to === 'briefing.json' ? 'data/briefing.json' : `public/${to}`);
    assert.ok(text.includes(check), `${from}: "${fact}" is missing from ${to}`);
  }
});

test('every outside source cited by a retired page is still cited', () => {
  const decode = (s) => s.replaceAll('&amp;', '&');
  const now = decode(Object.values(page).join('') + JSON.stringify(b));
  const old = new Set();
  for (const f of readdirSync(new URL(ARCHIVE, import.meta.url)).filter((x) => x.endsWith('.html'))) {
    for (const [u] of decode(read(ARCHIVE + f)).matchAll(/https?:\/\/[^\s"'<>)]+/g)) if (!/nonarkara|w3\.org/.test(u)) old.add(u);
  }
  assert.ok(old.size > 30, `only ${old.size} links found`);
  assert.deepEqual([...old].filter((u) => !now.includes(u)), []);
});

test('published anchors of retired pages still land', () => {
  const moved = read('server.js').match(/const MOVED = (\{[\s\S]*?\});/)[1];
  const to = Object.fromEntries([...moved.matchAll(/'(\/[^']+)': '(\/[^']*)'/g)].map((m) => [m[1], m[2]]));
  const alias = read('public/moved.js');
  const file = { '/': 'index', '/ride.html': 'ride', '/report.html': 'report', '/demo.html': 'demo' };
  const codes = [...read('../04-rfp-scope-th.md').matchAll(/\b(?:PASS|FAIL|REVIEW)_[A-Z0-9_]+\b/g)].map((m) => m[0]);
  const ANCHORS = {
    '/': ['ride-lab', 'fare-flow', 'fare-money'],
    '/eligibility.html': ['answer', 'eligibility-title', 'evidence-route-title', 'world-title', 'eligibility-options-title', 'eligibility-mcp-title', 'h-path', 'h-opt', 'h-cost', 'h-ask', 'h-q', 'h-audit', 'h-docs', 'cases', 'questions', 'docs', 'sources'],
    '/kb.html': ['card', 'discount', 'mechanism', 'verification-codes', 'options', 'questions', ...new Set(codes)],
    '/kb-compare.html': ['s01', 's02', 's03', 's04', 's05'],
    '/studies.html': ['findings', 'library', 'otp-study', 'act-study', 'pdpa-study', 'dopa-study', 'pdmo-base', 'pdmo-circular', 'comparisons', 'roadmap', 'costs'],
    '/systems.html': ['settlement', 'landscape', 'handoff', 'case-choice', 'decision', 'source-notes'],
    '/architecture.html': ['levels', 'media', 'rights', 'settle', 'fields', 'replay'],
    '/tap.html': ['compare-payments', 'student-payment', 'sample-fare'],
  };
  const has = (p, id) => page[p].includes(`id="${id}"`);
  for (const [path, ids] of Object.entries(ANCHORS)) {
    const landing = file[to[path] ?? path];
    assert.ok(landing, `${path} goes nowhere`);
    for (const id of ids) {
      if (has(landing, id)) continue;
      const entry = alias.match(new RegExp(`(?:^|[\\s{,])'?${id}'?: '(/[a-z.]*)(?:#([\\w-]+))?'`, 'm'));
      const listed = alias.match(/of \[([^\]]+)\]/)[1].includes(`'${id}'`);
      assert.ok(entry || listed, `${path}#${id} is lost`);
      if (entry?.[2]) assert.ok(has(file[entry[1]], entry[2]), `${path}#${id} points at a missing ${entry[2]}`);
      if (listed) assert.ok(has('report', id), `${path}#${id}`);
    }
  }
});

test('what is undecided or assumed still says so', () => {
  const SAY = {
    index: ['ขอให้ สนข. ตัดสินใจสามเรื่อง', 'ราคาตลาด (สมมติฐาน)', 'ราคาเป็นประมาณการ', 'ผูกบัตร EMV หนึ่งใบ'],
    ride: ['ตัวอย่างสมมติ', 'ยังไม่มีข้อตกลงว่าใครจ่าย', 'กติกาที่ประกาศแล้ว'],
    deck: ['ราคาตลาด (สมมติฐาน)', 'หลักเกณฑ์ผู้สูงอายุ', 'ไม่ใช่ใบเสนอราคา', 'ถ้าเข้าถึงข้อมูลได้แล้ว'],
    report: ['ไม่ใช่ใบเสนอราคา', 'ทหารผ่านศึกนอกประจำการใช้หลักเกณฑ์ผู้สูงอายุ', 'ยังไม่ได้ติดต่อ สนข.'],
    demo: ['ข้อมูลทั้งหมดในหน้านี้เป็นข้อมูลสมมติ'],
  };
  for (const [p, phrases] of Object.entries(SAY)) for (const t of phrases) assert.ok(plain(page[p]).includes(t), `${p} lost "${t}"`);
  assert.match(read('public/ride-model.js'), /veteran:.*หลักเกณฑ์ผู้สูงอายุ/);
});

test('the network file uses only feed coordinates and records missing last-mile data', () => {
  const net = JSON.parse(read('data/network.json'));
  assert.equal(net.counts.interchanges, 17);
  assert.equal(net.source.version, '20261228');
  assert.ok(net.stations.length >= 180);
  assert.ok(net.paths.every((p) => p.pts.length >= 2));
  const bare = net.stations.filter((s) => {
    const lm = net.lastMile[s.id];
    return !lm.bus.length && !lm.boat.length;
  });
  assert.ok(bare.length >= 1, 'a station with no nearby stop must stay empty, not guessed');
  const tao = net.interchanges.find((ix) => ix.name === 'เตาปูน');
  assert.deepEqual(tao.ends.map((e) => e.line).sort(), ['blue', 'purple']);
});
