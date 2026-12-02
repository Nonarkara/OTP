import { rangeChart } from '/chart.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

(async () => {
  const b = await (await fetch('/data/briefing.json')).json();
  $('chart').innerHTML = rangeChart(b.costs, b.ceiling);
  $('cost-src').textContent = `ที่มา: ${b.costs.src}`;
  $('scheme').innerHTML = b.scheme.map((f) => `<dt>${esc(f.k_th)}</dt><dd>${esc(f.v)}</dd>`).join('');
  $('scheme-src').textContent = `ที่มา: ${b.scheme_src}`;
  $('questions').innerHTML = `<thead><tr><th scope="col">ข้อ</th><th scope="col">คำถาม</th><th scope="col">ทำไมสำคัญ</th><th scope="col">ใครตอบ</th></tr></thead>
    <tbody>${b.questions.map((q) => `<tr><td class="id">${esc(q.id)}</td><td class="q">${esc(q.th)}</td><td>${esc(q.why)}</td><td>${esc(q.who)}</td></tr>`).join('')}</tbody>`;
  $('questions-src').textContent = `ที่มา: ${b.questions_src}`;
  $('open').innerHTML = b.audit.open.filter(([, p]) => p !== '—').map(([id, p, t, th]) => `<li><span class="id">${esc(id)}</span>${esc(p)} · ${esc(th || t)}</li>`).join('');
  $('sources').innerHTML = b.sources.map(([t, u]) => `<li>${esc(t)} <a href="${esc(u)}" rel="noopener" target="_blank">${esc(u)}</a></li>`).join('');
  $('print').onclick = () => window.print();
  document.querySelectorAll('.en').forEach((e) => { e.lang = 'en'; });
})();
