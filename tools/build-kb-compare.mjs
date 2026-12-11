#!/usr/bin/env node
// Emit app/public/kb-compare.html from tools/kb-compare-spec.json.
// The comparison layer: the same questions put to all six documents, and what
// each one answers, leaves out, or answers differently.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const spec = JSON.parse(readFileSync(join(ROOT, 'tools/kb-compare-spec.json'), 'utf8'));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const table = (T) => `
      <div class="kb-matrix-block">
        <div class="kb-scroll" tabindex="0" role="region" aria-label="${esc(T.label)}">
          <table class="cmp-table" aria-label="${esc(T.label)}">
            <colgroup>${T.widths.map((w) => `<col style="width:${w}">`).join('')}</colgroup>
            <thead>
              <tr>${T.cols.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr>
            </thead>
            <tbody>
${T.rows.map((r) => {
    const silent = r[3] === true;
    const cells = r.slice(0, 3).map((v, i) => {
      const label = `<span class="cmp-l">${esc(T.cols[i])}</span>`;
      if (i === 0) return `<th scope="row">${label}${esc(v)}</th>`;
      return `<td${silent && i === 1 ? ' class="none"' : ''}>${label}${esc(v)}</td>`;
    }).join('\n                ');
    return `              <tr${silent ? ' class="silent"' : ''}>
                ${cells}
              </tr>`;
  }).join('\n')}
            </tbody>
          </table>
        </div>
      </div>`;

const panel = (P) => `
      <figure class="kb-panel cmp-panel">
        <img src="${esc(P.art)}" alt="${esc(P.alt)}" width="1200" height="756">
        <figcaption>
          <p class="kb-beat"><span>${esc(P.beat)}</span></p>
          <p class="kb-say">${esc(P.say)}</p>
          <p class="kb-src">${esc(P.src)}</p>
        </figcaption>
      </figure>`;

const findings = (F) => `
      <div class="kb-findings">
${F.title ? `        <h3>${esc(F.title)}</h3>\n` : ''}${F.note ? `        <p class="kb-matrix-note">${esc(F.note)}</p>\n` : ''}        <dl>
${F.rows.map(([t, d]) => `          <dt>${esc(t)}</dt>
          <dd>${esc(d)}</dd>`).join('\n')}
        </dl>
        <p class="kb-src">${esc(F.src)}</p>
      </div>`;

const sections = spec.sections.map((s) => `
    <section class="kb-chapter" id="s${s.no}">
      <header class="kb-ch-head">
        <span class="kb-no">${s.no}</span>
        <h2>${esc(s.title)}</h2>
        <p class="kb-lead">${esc(s.lead)}</p>
      </header>${s.panel ? panel(s.panel) : ''}${s.table ? table(s.table) : ''}${s.findings ? findings(s.findings) : ''}
    </section>`).join('\n');

const P = spec.page;
const html = `<!doctype html>
<html lang="th">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(P.title)}</title>
<meta name="description" content="${esc(P.description)}">
<link rel="stylesheet" href="/fonts/fonts.css">
<link rel="stylesheet" href="/style.css">
<link rel="stylesheet" href="/publication.css">
<link rel="stylesheet" href="/kb.css">
</head>
<body class="briefing decision-edition">
<header class="publication-mast no-print">
  <div class="publication-mast-inner">
    <b>ตั๋วร่วม <span class="latin">17–45</span></b>
    <nav aria-label="หน้าหลักของข้อเสนอ"><a href="/">ภาพรวม</a><a href="/eligibility.html">สิทธิ์ส่วนลด</a><a href="/systems.html"><span class="nav-long">ระบบ สนข.</span><span class="nav-short">ระบบ</span></a><a href="/report.html">รายงาน</a><a href="/demo.html"><span class="nav-long">ทดลองระบบ</span><span class="nav-short">ทดลอง</span></a><a href="/kb.html"><span class="nav-long">ฐานความรู้</span><span class="nav-short">ความรู้</span></a><a href="/kb-compare.html" aria-current="page"><span class="nav-long">เทียบเอกสาร</span><span class="nav-short">เทียบ</span></a></nav>
  </div>
</header>
<main>
  <div class="kb-wrap">
    <header class="kb-opening${P.hero ? "" : " kb-opening--text"}">
      ${P.hero ? `<img src="${esc(P.hero)}" alt="${esc(P.heroAlt)}" width="900" height="900">` : ""}
      <div>
        <p class="kb-kicker">${esc(P.kicker)}</p>
        <h1>${P.h1}</h1>
        <p class="kb-lede">${esc(P.lede)}</p>
      </div>
    </header>
${sections}
    <p class="cmp-back"><a href="${esc(P.back.href)}">${esc(P.back.label)}</a></p>
    <section class="kb-sources">
      <h2>เอกสารที่หน้านี้ใช้</h2>
      <ol>
${spec.sources.map((s) => `        <li>${esc(s)}</li>`).join('\n')}
      </ol>
    </section>
  </div>
</main>
</body>
</html>
`;

writeFileSync(join(ROOT, 'app/public/kb-compare.html'), html);
console.log('kb-compare.html', html.length, 'bytes,', spec.sections.length, 'sections');
