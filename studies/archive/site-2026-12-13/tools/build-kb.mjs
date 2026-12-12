#!/usr/bin/env node
// Emit app/public/kb.html — the card page — from tools/kb-card-spec.json.
// One source of truth for every figure, every date and every source line.
// The manga page this replaced is still buildable: node tools/build-kb-manga.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { masthead, footer } from './publication-html.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const spec = JSON.parse(readFileSync(join(ROOT, 'tools/kb-card-spec.json'), 'utf8'));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const M = spec.meta;

const src = (s) => (s ? `\n        <p class="kc-src">${esc(s)}</p>` : '');

/* ---------- block renderers ---------- */

// A plain table stacks on the phone, so every cell carries its column name in the DOM
// and shows it only where the header row is gone. A block that names phoneWidths stays
// a table on the phone instead: its first column is short enough to sit beside its value.
const cell = (c, j, b) => `<td><span class="kc-l">${esc(b.cols[j])}</span>${esc(c)}</td>`;

const colVars = (b) => {
  const v = b.widths.map((w, i) => `--c${i}:${w}`);
  if (b.phoneWidths) b.phoneWidths.forEach((w, i) => v.push(`--p${i}:${w}`));
  return v.join(';');
};

const table = (b) => `
      <div class="kc-block">
        <h3>${esc(b.head)}</h3>
        <table class="kc-table${b.phoneWidths ? ' kc-keep' : ''}" style="${colVars(b)}">
          <colgroup>${b.widths.map(() => '<col>').join('')}</colgroup>
          <thead><tr>${b.cols.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead>
          <tbody>
${b.rows.map((r, i) => `              <tr${b.flag && b.flag[i] ? ' class="flag"' : ''}>
${r.map((c, j) => (j === 0 && b.cols.length > 2
    ? `<th scope="row">${esc(c)}</th>`
    : cell(c, j, b))).join('\n')}
              </tr>`).join('\n')}
          </tbody>
        </table>${src(b.src)}
      </div>`;

const matrix = (b) => `
      <div class="kc-block">
        <h3>${esc(b.head)}</h3>
        <div class="kc-scroll" tabindex="0" role="region" aria-label="${esc(b.head)}">
          <table class="kc-table kc-matrix">
            <colgroup><col style="width:26%"><col style="width:24.6%"><col style="width:24.6%"><col style="width:24.8%"></colgroup>
            <thead><tr>${b.cols.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead>
            <tbody>
${b.rows.map((r) => `              <tr>
                <th scope="row">${esc(r[0])}</th>
${r.slice(1).map((c) => `<td>${esc(c)}</td>`).join('\n')}
              </tr>`).join('\n')}
            </tbody>
          </table>
        </div>
        <p class="kc-hint">เลื่อนแนวนอนเพื่อดูครบทั้งสามทางเลือก</p>
        <p class="kc-concl">${esc(b.conclusion)}</p>${src(b.src)}
      </div>`;

const strip = (b) => `
      <div class="kc-block">
        <h3>${esc(b.head)}</h3>
        <ul class="kc-strip">${b.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>${src(b.src)}
      </div>`;

const note = (b) => `
      <div class="kc-block kc-note">
        <h3>${esc(b.head)}</h3>
        <p>${esc(b.body)}</p>${src(b.src)}
      </div>`;

const pairs = (b) => `
      <div class="kc-block">
        <h3>${esc(b.head)}</h3>
        <dl class="kc-pairs">
${b.rows.map(([t, d]) => `          <dt>${esc(t)}</dt>
          <dd>${esc(d)}</dd>`).join('\n')}
        </dl>${src(b.src)}
      </div>`;

const findings = (b) => `
      <div class="kc-block">
        <h3>${esc(b.head)}</h3>
        <ol class="kc-findings">
${b.items.map((t) => `          <li>${esc(t)}</li>`).join('\n')}
        </ol>
        <p class="kc-concl">${esc(b.conclusion)}</p>${src(b.src)}
      </div>`;

const OUTCOME = { pass: 'ผ่าน', fail: 'ไม่ผ่าน', review: 'ส่งเจ้าหน้าที่ตรวจ' };

const codes = (b) => `
      <div class="kc-block">
        <h3>${esc(b.head)}</h3>
        <p class="kc-note-line">${esc(b.note)}</p>
        <ul class="kc-counts">
${b.counts.map((c) => `          <li class="${c.k === 'ผ่าน' ? 'pass' : c.k === 'ไม่ผ่าน' ? 'fail' : 'review'}"><b>${esc(c.v)}</b>${esc(c.k)}</li>`).join('\n')}
        </ul>
        <p class="kc-legend">รหัสขึ้นต้นด้วย <span class="kc-code">PASS</span> ผ่าน · <span class="kc-code">FAIL</span> ไม่ผ่าน · <span class="kc-code">REVIEW</span> ส่งเจ้าหน้าที่ตรวจ</p>
        <details class="kc-lookup" id="verification-codes" open>
          <summary>ตารางรหัสตรวจสิทธิ์ 15 กรณี</summary>
          <table class="kc-table kc-codes" role="table">
          <!-- the outcome column takes a fixed measure, not a percentage: its longest label
               is 113 px and a percentage cannot hold it at every width -->
          <colgroup><col style="width:26%"><col><col style="width:132px"></colgroup>
          <thead><tr><th scope="col">รหัส</th><th scope="col">กรณีที่เจอ</th><th scope="col">ผล</th></tr></thead>
          <tbody role="rowgroup">
${b.rows.map(([code, kase, out]) => `              <tr class="${out}" id="${esc(code)}" role="row">
                <th scope="row" role="rowheader"><span class="kc-code">${esc(code)}</span></th>
                <td role="cell">${esc(kase)}</td>
                <td class="kc-out" role="cell"><i aria-hidden="true"></i>${esc(OUTCOME[out])}</td>
              </tr>`).join('\n')}
          </tbody>
          </table>
          <p class="kc-src"><a href="/docs/04-rfp-scope-th.md">${esc(b.src)}</a></p>
        </details>
      </div>`;

const RENDER = { table, matrix, strip, note, pairs, findings, codes };

/* ---------- page ---------- */

const sections = spec.sections.map((s) => `
    <section class="kc-sec" id="${esc(s.id)}">
      <header class="kc-sec-head">
        <span class="kc-no">${esc(s.no)}</span>
        <h2>${esc(s.title)}</h2>
        <p class="kc-lead">${esc(s.lead)}</p>${s.blocks.some((b) => b.type === 'codes') ? `
        <a class="kc-lookup-jump" href="#verification-codes">ไปที่ตารางรหัสตรวจสิทธิ์</a>` : ''}
      </header>
${s.blocks.map((b) => RENDER[b.type](b)).join('\n')}
    </section>`).join('\n');

const contents = spec.sections.map((s) =>
  `<a href="#${esc(s.id)}"><span class="kc-code">${esc(s.no)}</span>${esc(s.title)}</a>`).join('\n          ');

const stats = spec.stats.map((s) => `          <div class="kc-stat">
            <dt>${esc(s.k)}</dt>
            <dd><b>${esc(s.v)}</b>${esc(s.u)}</dd>
          </div>`).join('\n');

/* The card is drawn at its true ISO 7810 ID-1 proportion (85.60 x 53.98 mm, 10 units = 1 mm).
   It carries a chip and the EMV contactless mark and nothing else: no name, no number,
   no zone — because nothing printed on the card is something this page can source. */
const cardArt = `
          <svg class="kc-card-face" viewBox="0 0 856 540" role="img" aria-label="ภาพแผนผังบัตร EMV Contactless ตามสัดส่วนมาตรฐาน ISO 7810 ID-1 มีแผ่นชิปและเครื่องหมายแตะไร้สัมผัส ไม่มีชื่อและไม่มีเลขบนบัตร">
            <rect width="856" height="540" rx="32" fill="#1b2440"/>
            <g fill="none" stroke="#f99d1b" stroke-width="7">
              <rect x="92" y="206" width="136" height="108"/>
              <path d="M92 260h136M160 206v108M114 206v54M206 206v54"/>
            </g>
            <g fill="none" stroke="#f99d1b" stroke-width="9" stroke-linecap="butt">
              <path d="M622 232a48 48 0 0 1 0 76"/>
              <path d="M654 208a82 82 0 0 1 0 124"/>
              <path d="M686 184a116 116 0 0 1 0 172"/>
              <path d="M718 160a150 150 0 0 1 0 220"/>
            </g>
          </svg>`;

const html = `<!doctype html>
<html lang="th">
<head>
<meta charset="utf-8">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(M.title)}</title>
<meta name="description" content="${esc(M.description)}">
<link rel="stylesheet" href="/fonts/fonts.css">
<link rel="stylesheet" href="/style.css">
<link rel="stylesheet" href="/publication.css">
<link rel="stylesheet" href="/kb-card.css">
</head>
<body class="briefing decision-edition">
${masthead}
<main>
  <div class="kc-wrap">
    <header class="kc-opening">
      <figure class="kc-card">
${cardArt}
        <figcaption>${esc(M.cardCaption)}</figcaption>
      </figure>
      <div class="kc-open-copy">
        <p class="kc-kicker">${esc(M.kicker)}</p>
        <h1>${esc(M.h1)}</h1>
        <p class="kc-sub">${esc(M.sub)}</p>
        <p class="kc-lede">${esc(M.lede)}</p>
      </div>
      <div class="kc-stats-wrap">
        <dl class="kc-stats">
${stats}
        </dl>
        <p class="kc-src">${esc(M.statsSrc)}</p>
      </div>
    </header>

    <nav class="kc-contents" aria-label="หัวข้อในหน้านี้">
      <p>
          ${contents}
      </p>
    </nav>
${sections}

    <section class="kc-sources">
      <h2>เอกสารที่หน้านี้ใช้</h2>
      <ol>
${spec.sources.map((s) => `        <li>${esc(s)}</li>`).join('\n')}
      </ol>
    </section>
  </div>
</main>
  ${footer}
<script type="module" src="/kb-codes.js"></script>
</body>
</html>
`;

writeFileSync(join(ROOT, 'app/public/kb.html'), html);
console.log('kb.html', Buffer.byteLength(html, 'utf8'), 'bytes,', spec.sections.length, 'sections,',
  spec.sections.reduce((n, s) => n + s.blocks.length, 0), 'blocks');
