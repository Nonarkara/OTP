const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = (n) => n.toLocaleString('en-US');

function countdown(dates) {
  const open = dates.find((d) => d.iso === '2026-12-15');
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const days = Math.round((new Date(open.iso + 'T00:00:00') - today) / 86400000);
  $('count').firstChild.textContent = Math.abs(days);
  $('count-label').textContent = days >= 0
    ? `วันก่อนเปิดลงทะเบียน ${open.date} (นับจากวันนี้)`
    : `วันหลังเปิดลงทะเบียน ${open.date}`;
}

function costTable(c, ceiling) {
  const max = Math.max(...c.rows.flatMap((r) => r.C));
  const pct = (v) => (v / max) * 100;
  const cell = (lo, hi) => {
    const margin = ceiling - hi;
    const cls = margin < 0 ? 'over' : margin < 0.02 * ceiling ? 'thin' : 'ok';
    const label = margin < 0 ? `เกิน ${fmt(-margin)}` : `เหลือ ${fmt(margin)}`;
    const fill = `left:${pct(lo)}%;width:${pct(Math.min(hi, ceiling)) - pct(lo) > 0 ? pct(Math.min(hi, ceiling)) - pct(lo) : 0}%`;
    const over = hi > ceiling ? `<i class="over" style="left:${pct(Math.max(lo, ceiling))}%;width:${pct(hi) - pct(Math.max(lo, ceiling))}%"></i>` : '';
    return `<span class="num">${fmt(lo)} – ${fmt(hi)}</span><br><span class="tag ${cls}">${label}</span>
      <div class="track" role="img" aria-label="${fmt(lo)} to ${fmt(hi)} baht; ceiling 500,000"><i style="${fill}"></i>${over}<span class="ceil" style="left:${pct(ceiling)}%"></span></div>`;
  };
  $('cost').innerHTML = `<thead><tr><th>ขอบเขต</th>${c.columns.map((k) => `<th class="${k.id === 'C' ? 'hide-s' : ''}">${k.id} · ${esc(k.th)}</th>`).join('')}</tr></thead>
    <tbody>${c.rows.map((r) => `<tr class="${r.recommended ? 'rec' : ''}">
      <th>${esc(r.th)}<br><span class="en">${esc(r.days)} คน-วัน · ${esc(r.weeks)} สัปดาห์</span></th>
      <td>${cell(...r.A)}</td><td>${cell(...r.B)}</td><td class="hide-s">${cell(...r.C)}</td></tr>`).join('')}</tbody>`;
  $('cost-src').textContent = `${c.note} แถบสีอำพัน = เพดาน 500,000 บาท. ที่มา: ${c.src}`;
}

function compare(o) {
  $('compare').innerHTML = `<thead><tr><th></th><th>Option 1 Real-time</th><th>Option 2 Batch</th><th class="rec">Option 3 Hybrid (แนะนำ)</th></tr></thead>
    <tbody>${o.criteria.map((r) => `<tr><th>${esc(r.k)}</th><td>${esc(r.o1)}</td><td>${esc(r.o2)}</td><td class="rec">${esc(r.o3)}</td></tr>`).join('')}</tbody>`;
  $('compare-src').textContent = `ที่มา: ${o.src}`;
}

// The draft is read from 07 itself, so the page never holds a second copy that can drift.
async function draft() {
  const md = await (await fetch('/docs/07-draft-reply-to-dg-th.md')).text();
  const body = md.split(/^## .*$/m)[1] || md;
  const plain = body.trim().replace(/\*\*(.+?)\*\*/g, '$1').replace(/(^|\s)\*(\(.+?\))\*/g, '$1$2').replace(/`/g, '');
  $('draft').textContent = plain;
  $('copy').onclick = async () => {
    try { await navigator.clipboard.writeText(plain); $('copy-state').textContent = 'คัดลอกแล้ว'; }
    catch { $('copy-state').textContent = 'คัดลอกไม่ได้ ให้เลือกข้อความเอง'; }
  };
}

(async () => {
  const b = await (await fetch('/data/briefing.json')).json();
  countdown(b.dates);
  $('answer').textContent = b.answer.headline_th;
  $('answer-th').textContent = b.answer.th;
  $('answer-en').textContent = b.answer.en;
  $('dates').innerHTML = b.dates.slice(1).map((d) => `<li><b>${esc(d.date)}</b> ${esc(d.label_th)}</li>`).join('');
  $('status').textContent = `สถานะ ${b.asof}: ${b.status}`;
  $('ask').textContent = b.ask.th;
  $('scheme').innerHTML = b.scheme.map((f) => `<dt>${esc(f.k_th)}</dt><dd>${esc(f.v)}</dd>`).join('');
  $('scheme-src').textContent = `ที่มา: ${b.scheme_src}`;
  costTable(b.costs, b.ceiling);
  compare(b.options);
  $('questions').innerHTML = b.questions.map((q) => `<li><span class="id">${esc(q.id)}</span><span>${esc(q.th)}</span><span class="who">${esc(q.who)}</span><span class="why">${esc(q.why)}</span></li>`).join('');
  $('questions-src').textContent = `ที่มา: ${b.questions_src}`;
  $('fixed').innerHTML = b.audit.fixed.map(([id, t]) => `<li><span class="id">${esc(id)}</span>${esc(t)}</li>`).join('');
  $('open').innerHTML = b.audit.open.map(([id, p, t]) => `<li><span class="id">${esc(id)}</span>${esc(p)} · ${esc(t)}</li>`).join('');
  $('audit-src').textContent = `ที่มา: ${b.audit.src}`;
  $('docs').innerHTML = b.docs.map(([f, th, en]) => `<li><a href="/docs/${encodeURIComponent(f)}">${esc(th)}</a> <span class="en">${esc(en)}</span></li>`).join('');
  $('sources').innerHTML = b.sources.map(([t, u]) => `<li><a href="${esc(u)}" rel="noopener" target="_blank">${esc(t)}</a></li>`).join('');
  draft();
  document.querySelectorAll('.en').forEach((e) => { e.lang = 'en'; });
})();
