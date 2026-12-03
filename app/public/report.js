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
  $('sources').innerHTML = b.sources.map(([t, u]) => `<li>${esc(t)} <a href="${esc(u)}" rel="noopener" target="_blank">${esc(u)}</a></li>`).join('');
  $('print').onclick = () => window.print();
  document.querySelectorAll('.en').forEach((e) => { e.lang = 'en'; });
})().catch(() => {
  // the page's numbers all come from briefing.json; without it, say so instead of loading forever
  $('chart').innerHTML = '<p class="empty">โหลดข้อมูลไม่สำเร็จ <a class="btn sm ghost" href="">ลองใหม่</a></p>';
});
