#!/usr/bin/env node
// Emit studies/archive/kb-manga.html from tools/kb-spec.json (archived 9 Dec 2026:
// the manga page was replaced by the card page; this builder and its spec are kept
// intact so the earlier page can be regenerated. Not served. Do not delete.
// One source of truth for captions, art filenames and the functional matrix.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const spec = JSON.parse(readFileSync(join(ROOT, 'tools/kb-spec.json'), 'utf8'));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const M = spec.matrix;
const matrix = `
      <div class="kb-matrix-block">
        <h3>${esc(M.title)}</h3>
        <p class="kb-matrix-note">${esc(M.note)}</p>
        <p class="kb-scroll-hint">เลื่อนแนวนอนเพื่อดูครบทุกระดับ</p>
        <div class="kb-scroll" tabindex="0" role="region" aria-label="${esc(M.title)}">
          <table class="kb-matrix" aria-label="${esc(M.title)}">
            <colgroup><col style="width:30%">${M.cols.map(() => '<col style="width:8.75%">').join('')}</colgroup>
            <thead>
              <tr><th scope="col">ฟังก์ชัน</th>${M.cols.map(([l, n]) =>
                `<th scope="col">${esc(l)}<span>${esc(n)}</span></th>`).join('')}</tr>
            </thead>
            <tbody>
${M.rows.map(([name, marks, key]) => `              <tr${key ? ' class="key"' : ''}>
                <th scope="row">${esc(name)}</th>
${marks.map((m) => `                <td class="mark"${m
  ? ' aria-label="ต้องมี"' : ''}>${m ? '<i aria-hidden="true"></i>' : ''}</td>`).join('\n')}
              </tr>`).join('\n')}
            </tbody>
          </table>
        </div>
        <p class="kb-legend">
          <span><i aria-hidden="true"></i>${esc(M.legend[0])}</span>
          <span><i class="hot" aria-hidden="true"></i>${esc(M.legend[1])}</span>
        </p>
      </div>`;

const toc = spec.chapters.map((c) =>
  `        <li><a href="#ch${c.no}"><span class="n">${c.no}</span><span class="t">${esc(c.title)}</span></a></li>`
).join('\n');

const findingsBlock = (c) => {
  if (!c.findings) return '';
  const F = c.findings;
  return `
      <div class="kb-findings">
        <h3>${esc(F.title)}</h3>
        <p class="kb-matrix-note">${esc(F.note)}</p>
        <dl>
${F.rows.map(([t, d]) => `          <dt>${esc(t)}</dt>
          <dd>${esc(d)}</dd>`).join('\n')}
        </dl>
        <p class="kb-src">${esc(F.src)}</p>
      </div>`;
};

const chapters = spec.chapters.map((c) => `
    <section class="kb-chapter" id="ch${c.no}">
      <header class="kb-ch-head">
        <span class="kb-no">${c.no}</span>
        <h2>${esc(c.title)}</h2>
        <p class="kb-lead">${esc(c.lead)}</p>
      </header>
      <div class="kb-panels">
${c.panels.map((p, i) => `        <figure class="kb-panel">
          <img src="/art/kb-${p.id}.webp" alt="${esc(p.alt)}" width="1200" height="900" loading="${i < 2 && c.no === '01' ? 'eager' : 'lazy'}">
          <figcaption>
            <p class="kb-beat"><span class="pn">${i + 1}</span><span>${esc(p.beat)}</span></p>
            <p class="kb-say">${esc(p.say)}</p>
            <p class="kb-src">${esc(p.src)}</p>
          </figcaption>
        </figure>`).join('\n')}
      </div>${c.no === '02' ? matrix : ''}${findingsBlock(c)}
    </section>`).join('\n');

const html = `<!doctype html>
<html lang="th">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ฐานความรู้ตั๋วร่วม · ข้อเสนอโดย ดร.นน</title>
<meta name="description" content="ตั๋วร่วมในแปดหน้า อ่านจากรายงานศึกษา พระราชบัญญัติ และกฎหมายคุ้มครองข้อมูล ทุกช่องมีที่มาของตัวเลข">
<link rel="stylesheet" href="/fonts/fonts.css">
<link rel="stylesheet" href="/style.css">
<link rel="stylesheet" href="/publication.css">
<link rel="stylesheet" href="/kb.css">
</head>
<body class="briefing decision-edition">
<header class="publication-mast no-print">
  <div class="publication-mast-inner">
    <b>ตั๋วร่วม <span class="latin">17–45</span></b>
    <nav aria-label="หน้าหลักของข้อเสนอ"><a href="/">ภาพรวม</a><a href="/eligibility.html">สิทธิ์ส่วนลด</a><a href="/systems.html"><span class="nav-long">ระบบ สนข.</span><span class="nav-short">ระบบ</span></a><a href="/report.html">รายงาน</a><a href="/demo.html"><span class="nav-long">ทดลองระบบ</span><span class="nav-short">ทดลอง</span></a><a href="/kb.html" aria-current="page"><span class="nav-long">ฐานความรู้</span><span class="nav-short">ความรู้</span></a><a href="/kb-compare.html"><span class="nav-long">เทียบเอกสาร</span><span class="nav-short">เทียบ</span></a></nav>
  </div>
</header>
<main>
  <div class="kb-wrap">
    <header class="kb-opening">
      <img src="/art/kb-hero.webp" alt="${esc(spec.hero.alt)}" width="900" height="887">
      <div>
        <p class="kb-kicker">ฐานความรู้ตั๋วร่วม · ข้อเสนอโดย ดร.นน</p>
        <h1>ตั๋วร่วม อ่านจาก<em>เอกสารจริง</em></h1>
        <p class="kb-lede">ผมอ่านรายงานศึกษา พระราชบัญญัติ และกฎหมายคุ้มครองข้อมูลที่ สนข. อ้างถึง แล้วเรียงสิ่งที่เอกสารเหล่านั้นพูดจริงออกเป็นแปดหน้า ทุกช่องมีที่มาของตัวเลข</p>
      </div>
    </header>
    <nav aria-label="หน้าของฐานความรู้">
      <ul class="kb-toc">
${toc}
      </ul>
    </nav>
${chapters}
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

writeFileSync(join(ROOT, 'studies/archive/kb-manga.html'), html);
console.log('studies/archive/kb-manga.html', Buffer.byteLength(html, 'utf8'), 'bytes,', spec.chapters.length, 'chapters,',
  spec.chapters.reduce((n, c) => n + c.panels.length, 0), 'panels');
