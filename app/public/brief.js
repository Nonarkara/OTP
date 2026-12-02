import { rangeChart } from '/chart.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function countdown(dates) {
  const open = dates.find((d) => d.iso === '2026-12-15');
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const days = Math.round((new Date(open.iso + 'T00:00:00') - today) / 86400000);
  $('count').textContent = Math.abs(days);
  $('count-label').textContent = days >= 0 ? `วันก่อนเปิดลงทะเบียน ${open.date}` : `วันหลังเปิดลงทะเบียน ${open.date}`;
}

function compare(o) {
  $('compare').innerHTML = `<thead><tr><th scope="col"></th><th scope="col">Option 1 Real-time</th><th scope="col">Option 2 Batch</th><th scope="col" class="rec">Option 3 Hybrid · แนะนำ</th></tr></thead>
    <tbody>${o.criteria.map((r) => `<tr><th scope="row">${esc(r.k)}</th><td>${esc(r.o1)}</td><td>${esc(r.o2)}</td><td class="rec">${esc(r.o3)}</td></tr>`).join('')}</tbody>`;
  $('compare-src').textContent = `ที่มา: ${o.src}`;
}

// The draft and its notes are read from 07 itself, so the page never holds a second copy that can drift.
async function draft() {
  const md = await (await fetch('/docs/07-draft-reply-to-dg-th.md')).text();
  const parts = md.split(/^## .*$/m);
  const clean = (t) => t.trim().replace(/\*\*(.+?)\*\*/g, '$1').replace(/(^|\s)\*(\(.+?\))\*/g, '$1$2').replace(/`/g, '');
  const plain = clean(parts[1] || md);
  // Paragraphs and list items, not pre-wrapped text: blank lines in the source must not become voids.
  $('draft').innerHTML = plain.split(/\n\s*\n/).map((blk) => {
    const lines = blk.split('\n');
    const items = lines.filter((l) => /^\s*([-*]|\d+\.)\s/.test(l));
    if (!items.length) return `<p>${esc(blk)}</p>`;
    const head = lines.filter((l) => !items.includes(l)).map((l) => `<p>${esc(l)}</p>`).join('');
    return `${head}<ul>${items.map((l) => `<li>${esc(l.replace(/^\s*([-*]|\d+\.)\s/, (m) => (/\d/.test(m) ? m.trim() + ' ' : '')))}</li>`).join('')}</ul>`;
  }).join('');
  $('notes').innerHTML = clean(parts[2] || '').split('\n').filter((l) => l.startsWith('- ')).map((l) => `<p>${esc(l.slice(2))}</p>`).join('');
  $('copy').onclick = async () => {
    try { await navigator.clipboard.writeText(plain); $('copy-state').textContent = 'คัดลอกแล้ว'; }
    catch { $('copy-state').textContent = 'คัดลอกไม่ได้ ให้เลือกข้อความเอง'; }
  };
}

(async () => {
  const b = await (await fetch('/data/briefing.json')).json();
  countdown(b.dates);
  $('chart').innerHTML = rangeChart(b.costs, b.ceiling);
  const [src, ...rest] = b.costs.src.split('. '); // first sentence under the chart; the caveats after the answer
  $('cost-src').textContent = `ที่มา: ${src}.`;
  $('cost-note').textContent = `${rest.join('. ')} ${b.costs.note}`;
  $('answer').textContent = b.answer.headline_th;
  $('answer-th').textContent = b.answer.th;
  $('answer-en').textContent = b.answer.en;
  $('dates').innerHTML = b.dates.slice(1).map((d) => `<li><b>${esc(d.date)}</b>${esc(d.label_th)}</li>`).join('');
  $('status').textContent = `${b.asof}: ${b.status}`;
  $('ask').textContent = b.ask.th;
  $('scheme').innerHTML = b.scheme.map((f) => `<dt>${esc(f.k_th)}</dt><dd>${esc(f.v)}</dd>`).join('');
  $('scheme-src').textContent = `ที่มา: ${b.scheme_src}`;
  compare(b.options);
  $('questions').innerHTML = `<thead><tr><th scope="col">ข้อ</th><th scope="col">คำถาม</th><th scope="col">ทำไมสำคัญ</th><th scope="col">ใครตอบ</th></tr></thead>
    <tbody>${b.questions.map((q) => `<tr><td class="id">${esc(q.id)}</td><td class="q">${esc(q.th)}</td><td>${esc(q.why)}</td><td>${esc(q.who)}</td></tr>`).join('')}</tbody>`;
  $('questions-src').textContent = `ที่มา: ${b.questions_src}`;
  $('fixed').innerHTML = b.audit.fixed.map(([id, t]) => `<li><span class="id">${esc(id)}</span>${esc(t)}</li>`).join('');
  $('open').innerHTML = b.audit.open.map(([id, p, t]) => `<li><span class="id">${esc(id)}</span>${esc(p)} · ${esc(t)}</li>`).join('');
  $('audit-src').textContent = `ที่มา: ${b.audit.src}`;
  $('docs').innerHTML = b.docs.map(([f, th, en]) => `<li><a href="/docs/${encodeURIComponent(f)}">${esc(th)}</a> <span class="en">${esc(en)}</span></li>`).join('');
  $('sources').innerHTML = b.sources.map(([t, u]) => `<li><a href="${esc(u)}" rel="noopener" target="_blank">${esc(t)}</a></li>`).join('');
  await draft();
  document.querySelectorAll('.en').forEach((e) => { e.lang = 'en'; });
})();
