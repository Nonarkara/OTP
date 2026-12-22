import { rangeChart } from '/chart.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

(async () => {
  const b = await (await fetch('/data/briefing.json')).json();
  $('chart').innerHTML = rangeChart(b.costs, b.ceiling);
  $('cost-src').textContent = `ที่มา: ${b.costs.src}`;
  $('scheme').innerHTML = b.scheme.map((f) => `<div><dt>${esc(f.k_th)}</dt><dd>${esc(f.v)}</dd></div>`).join('');
  $('scheme-src').textContent = `ที่มา: ${b.scheme_src}`;
  $('questions').innerHTML = `<thead><tr><th scope="col">ข้อ</th><th scope="col">คำถาม</th><th scope="col">ทำไมสำคัญ</th><th scope="col">ใครตอบ</th></tr></thead>
    <tbody>${b.questions.map((q) => `<tr><td class="id">${esc(q.id)}</td><td class="q">${esc(q.th)}</td><td>${esc(q.why)}</td><td>${esc(q.who)}</td></tr>`).join('')}</tbody>`;
  $('questions-src').textContent = `ที่มา: ${b.questions_src}`;
  $('sources').innerHTML = b.sources.map(([t, u]) => `<li>${esc(t)} <a href="${esc(u)}" rel="noopener" target="_blank">${esc(u)}</a></li>`).join('');
  $('q-n').textContent = b.questions.length;
  $('src-n').textContent = b.sources.length;
  $('compare').innerHTML = `<thead><tr><th scope="col"></th><th scope="col">ตรวจทันที</th><th scope="col">ตรวจเป็นรอบ</th><th scope="col">แบบผสม</th></tr></thead>
    <tbody>${b.options.criteria.map((r) => `<tr><th scope="row">${esc(r.k)}</th><td>${esc(r.o1)}</td><td>${esc(r.o2)}</td><td>${esc(r.o3)}</td></tr>`).join('')}</tbody>`;
  $('compare-src').textContent = `ที่มา: ${b.options.src}`;
  // Open and withdrawn findings are separate states, so a withdrawn one stays visible.
  const list = (id, title, rows) => rows.length ? `<p id="${id}" data-evidence-heading data-evidence-break><b>${title} ${rows.length} ข้อ</b></p><ul class="plain">${rows.map(([finding, , original, th]) => `<li id="audit-${esc(finding)}"><b class="num">${esc(finding)}</b> ${esc(th || original)}</li>`).join('')}</ul>` : '';
  $('audit-state').innerHTML = list('audit-open', 'ยังเปิดอยู่', b.audit.open.filter(([, p]) => p !== '—'))
    + list('audit-withdrawn', 'ถอนแล้ว', b.audit.open.filter(([, p]) => p === '—'));
  $('fixed-n').textContent = b.audit.fixed.length;
  $('docs').innerHTML = b.docs.map(([f, th]) => `<li><a href="/docs/${encodeURIComponent(f)}">${esc(th)}</a>${f.startsWith('07-') ? ' (ร่าง ยังไม่ได้ส่ง)' : ''}</li>`).join('');
  $('print').onclick = () => window.print();
  document.dispatchEvent(new Event('otp-report-ready'));
})().catch(() => {
  // the page's numbers all come from briefing.json and 07; if either fails, say so at the top and in every slot still waiting
  document.querySelector('main').insertAdjacentHTML('afterbegin', '<p class="load-err wrap" role="alert">โหลดข้อมูลบางส่วนไม่สำเร็จ ตัวเลขในหน้านี้อาจไม่ครบ <a class="btn sm ghost" href="">ลองใหม่</a></p>');
  document.querySelectorAll('#chart').forEach((e) => { if (!e.textContent.trim() || /กำลังโหลด/.test(e.textContent)) e.textContent = 'โหลดไม่สำเร็จ'; });
});
