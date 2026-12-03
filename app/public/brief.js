import { rangeChart } from '/chart.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// One line: the two dates that set the deadline, and how far away the first one is.
function kicker(dates) {
  const [, open, travel] = dates;
  const bangkokToday = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Bangkok', year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(new Date());
  const days = (Date.parse(open.iso) - Date.parse(bangkokToday)) / 86400000;
  const left = days > 0 ? ` (อีก ${days} วัน)` : days === 0 ? ' (วันนี้)' : ` (ผ่านมา ${-days} วัน)`;
  $('kicker').innerHTML = `${esc(open.label_th)} <b>${esc(open.date)}</b>${left} · ${esc(travel.label_th)} <b>${esc(travel.date)}</b>`;
}

function compare(o) {
  $('compare').innerHTML = `<thead><tr><th scope="col"></th><th scope="col" class="option1">Option 1 Real-time</th><th scope="col" class="option2">Option 2 Batch</th><th scope="col" class="option3 rec">Option 3 Hybrid · แนะนำ</th></tr></thead>
    <tbody>${o.criteria.map((r) => `<tr><th scope="row">${esc(r.k)}</th><td>${esc(r.o1)}</td><td>${esc(r.o2)}</td><td class="rec">${esc(r.o3)}</td></tr>`).join('')}</tbody>`;
  $('compare-src').textContent = `ที่มา: ${o.src}`;
}

// The draft and its notes are read from 07 itself, so the page never holds a second copy that can drift.
async function draft() {
  const md = await (await fetch('/docs/07-draft-reply-to-dg-th.md')).text();
  const parts = md.split(/^## .*$/m);
  const clean = (t) => t.trim().replace(/\*\*(.+?)\*\*/g, '$1').replace(/(^|\s)\*(\(.+?\))\*/g, '$1$2').replace(/`/g, '');
  const plain = clean(parts[1] || md);
  // Lines are classed from the raw Markdown, before clean() strips the bold: a bold "**1. …**" line is a part heading,
  // "1. …" an ordered item, "- …" a bullet, an indented item a child of the one above. Blank lines never become voids.
  const ITEM = /^(\s*)([-*]|(\d+)\.)\s+(.*)$/;
  $('draft').innerHTML = (parts[1] || md).trim().split(/\n\s*\n/).map((blk) => {
    const lines = blk.split('\n');
    const hasList = lines.some((l) => ITEM.test(l));
    let html = '', items = [], type = null, start = 1;
    const li = (t) => esc(clean(t));
    const flush = () => {
      if (!items.length) return;
      html += `<${type}${type === 'ol' && start !== 1 ? ` start="${start}"` : ''}>${items.map((i) => `<li>${li(i.t)}${i.kids.length ? `<ul>${i.kids.map((k) => `<li>${li(k)}</li>`).join('')}</ul>` : ''}</li>`).join('')}</${type}>`;
      items = []; type = null;
    };
    for (const l of lines) {
      const m = ITEM.exec(l);
      if (!m) { flush(); html += `<p${hasList ? ' class="dh"' : ''}>${li(l)}</p>`; continue; }
      if (m[1].length && items.length) { items.at(-1).kids.push(m[4]); continue; }
      const t = m[3] ? 'ol' : 'ul';
      if (type && type !== t) flush();
      if (!type) { type = t; start = Number(m[3] || 1); }
      items.push({ t: m[4], kids: [] });
    }
    flush();
    return html;
  }).join('');
  $('notes').innerHTML = clean(parts[2] || '').split('\n').filter((l) => l.startsWith('- ')).map((l) => `<p>${esc(l.slice(2))}</p>`).join('');
  $('copy').onclick = async () => {
    try { await navigator.clipboard.writeText(plain); $('copy-state').textContent = 'คัดลอกแล้ว'; }
    catch { $('copy-state').textContent = 'คัดลอกไม่ได้ ให้เลือกข้อความเอง'; }
  };
}

(async () => {
  const b = await (await fetch('/data/briefing.json')).json();
  kicker(b.dates);
  $('chart').innerHTML = rangeChart(b.costs, b.ceiling);
  $('cost-src').textContent = `ที่มา: ${b.costs.src} ${b.costs.note}`;
  const lot = b.costs.rows.find((row) => row.id === 'lot_a');
  const [low, high] = lot.C;
  const number = new Intl.NumberFormat('en-US');
  $('lead-cost').innerHTML = `<p class="lead-price"><b>ระยะแรก Lot A · เรตตลาด</b><br><strong>${number.format(low)}–${number.format(high)} บาท</strong></p>
    <p class="lead-margin">ช่วงบนเหลือ ${number.format(b.ceiling - high)} บาทจากเพดาน ${number.format(b.ceiling)} บาท ก่อนรวมค่าใช้จ่ายเพิ่มเติม<br><a href="#cost-src">ดูค่าใช้จ่ายที่ยังไม่รวม</a></p>`;
  $('answer-th').textContent = b.answer.th;
  $('status').textContent = `${b.asof}: ${b.status}`;
  $('ask').textContent = b.ask.th;
  $('scheme').innerHTML = b.scheme.map((f) => `<dt>${esc(f.k_th)}</dt><dd>${esc(f.v)}</dd>`).join('');
  $('scheme-src').textContent = `ที่มา: ${b.scheme_src}`;
  compare(b.options);
  $('questions').innerHTML = `<thead><tr><th scope="col">ข้อ</th><th scope="col">คำถาม</th><th scope="col">ทำไมสำคัญ</th><th scope="col">ใครตอบ</th></tr></thead>
    <tbody>${b.questions.map((q) => `<tr><td class="id">${esc(q.id)}</td><td class="q">${esc(q.th)}</td><td>${esc(q.why)}</td><td>${esc(q.who)}</td></tr>`).join('')}</tbody>`;
  $('questions-src').textContent = `ที่มา: ${b.questions_src}`;
  $('fixed').innerHTML = b.audit.fixed.map(([id, t]) => `<li><span class="id">${esc(id)}</span>${esc(t)}</li>`).join('');
  $('fixed-n').textContent = b.audit.fixed.length;
  $('open').innerHTML = b.audit.open.filter(([, p]) => p !== '—').map(([id, p, t, th]) => `<li><span class="id">${esc(id)}</span>${esc(p)} · ${esc(th || t)}</li>`).join('');
  $('audit-src').textContent = `ที่มา: ${b.audit.src}`;
  $('docs').innerHTML = b.docs.map(([f, th, en]) => `<li><a href="/docs/${encodeURIComponent(f)}">${esc(th)}</a> <span class="en">${esc(en)}</span></li>`).join('');
  $('sources').innerHTML = b.sources.map(([t, u]) => `<li><a href="${esc(u)}" rel="noopener" target="_blank">${esc(t)}</a></li>`).join('');
  await draft();
  if (matchMedia('(max-width: 860px)').matches) $('draft-fold').open = false; // phone: the long draft folds, the copy action stays
  document.querySelectorAll('.en').forEach((e) => { e.lang = 'en'; });
})().catch(() => {
  // the page's numbers all come from briefing.json and 07; if either fails, say so at the top and in every slot still waiting
  document.querySelector('main').insertAdjacentHTML('afterbegin', '<p class="load-err wrap" role="alert">โหลดข้อมูลบางส่วนไม่สำเร็จ ตัวเลขในหน้านี้อาจไม่ครบ <a class="btn sm ghost" href="">ลองใหม่</a></p>');
  document.querySelectorAll('#chart, #draft, #answer').forEach((e) => { if (!e.textContent.trim() || /กำลังโหลด/.test(e.textContent)) e.textContent = 'โหลดไม่สำเร็จ'; });
});
