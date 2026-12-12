import { rangeChart } from '/chart.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// The plan dates are static in the cost section; only the countdown to registration depends on today (Bangkok).
function countdown(dates) {
  const open = dates.find((d) => d.iso === '2026-12-15') || dates[1];
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bangkok', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const days = Math.round((Date.parse(open.iso) - Date.parse(today)) / 86400000);
  $('left').textContent = days > 0 ? ` (อีก ${days} วัน)` : days === 0 ? ' (วันนี้)' : ` (ผ่านมา ${-days} วัน)`;
}

function compare(o) {
  $('compare').innerHTML = `<thead><tr><th scope="col"></th><th scope="col" class="option1">1 · ตรวจทันที</th><th scope="col" class="option2">2 · ตรวจเป็นรอบ</th><th scope="col" class="option3 rec">3 · ตรวจแบบผสม</th></tr></thead>
    <tbody>${o.criteria.map((r) => `<tr><th scope="row">${esc(r.k)}</th><td>${esc(r.o1)}</td><td>${esc(r.o2)}</td><td class="rec">${esc(r.o3)}</td></tr>`).join('')}</tbody>`;
  $('compare-src').textContent = `ที่มา: ${o.src}`;
}

// These workflows use the same option IDs as the cost chart.
const models = {
  option2: {
    flow: ['รับคำขอจากเป๋าตัง', 'รวมคำขอเพื่อตรวจเป็นรอบ', 'ส่งผลกลับให้กรุงไทย'],
    wait: 'รู้ผลหลังจบรอบตรวจ ระยะรอขึ้นกับรอบคืนเงินและคิวตรวจ',
    reviewer: 'สนข. ดูรายการที่ผลไม่ชัด ส่วนกรุงไทยรับผลที่ยืนยันแล้ว',
    need: 'สนข. ต้องได้รับอนุญาตให้ใช้ข้อมูลทะเบียนราษฎรและรายการทหารผ่านศึก รวมถึงผลเทียบตัวตน',
    downtime: 'พักรายการที่ขาดข้อมูลเพื่อตรวจรอบถัดไปหรือส่งเจ้าหน้าที่',
    fit: 'เหมาะกับระยะแรกเมื่อรอผลได้และตกลงรอบคืนเงินกันแล้ว',
  },
  option3: {
    flow: ['รับคำขอจากเป๋าตัง', 'ตรวจทะเบียนทันทีและเทียบรายการทหารผ่านศึกในระบบ สนข.', 'คืนผลรายคำขอ ส่งเคสก้ำกึ่งให้เจ้าหน้าที่'],
    wait: 'รายการที่ยืนยันได้จากทะเบียนและบัญชีที่อัปเดตแล้วแจ้งผลได้เร็ว',
    reviewer: 'เจ้าหน้าที่ สนข. ตรวจรายการจับคู่ไม่ได้หรือข้อมูลไม่ทันสมัย',
    need: 'ต้องเชื่อมทะเบียนราษฎรแบบทันที ส่วน อผศ. ส่งรายการตามรอบที่ตกลง',
    downtime: 'รับคำขอไว้แล้วตรวจใหม่หรือส่งเจ้าหน้าที่',
    fit: 'เหมาะเป็นเป้าหมายเมื่อ สนข. ได้สิทธิ์เชื่อมทะเบียนและต้องการตอบผลเร็ว',
  },
  option1: {
    flow: ['รับคำขอจากเป๋าตัง', 'เรียกข้อมูลจากทั้งสองหน่วยงานตามสิทธิ์ที่ขอ', 'ส่งผลที่ยืนยันได้ทันที'],
    wait: 'รู้ผลทันทีเมื่อฐานข้อมูลที่ต้องใช้ตอบกลับและยืนยันได้',
    reviewer: 'สนข. ตรวจคำขอที่ค้างและประสานผู้ดูแลฐานข้อมูลต้นทาง',
    need: 'ทั้งสองหน่วยงานต้องมีช่องทางตอบข้อมูลและรองรับปริมาณคำขอ',
    downtime: 'พักคำขอที่ต้องใช้ข้อมูลจากหน่วยงานที่ขัดข้อง ตรวจใหม่เมื่อพร้อม',
    fit: 'พิจารณาเมื่อการได้ผลทันทีคุ้มกับต้นทุนและภาระดูแลของทุกหน่วยงาน',
  },
};

function showModel(form) {
  const method = form.elements.method.value;
  const model = models[method];
  const flow = model.flow.map((step) => '<li>' + esc(step) + '</li>').join('');
  $('model-result').innerHTML = '<div class="' + method + '"><ol class="model-flow">' + flow + '</ol>' +
    '<dl class="model-facts"><div><dt>รู้ผลเมื่อไร</dt><dd>' + esc(model.wait) +
    '</dd></div><div><dt>หน่วยงานต้องเตรียมอะไร</dt><dd>' + esc(model.need) +
    '</dd></div><div><dt>เมื่อแหล่งข้อมูลขัดข้อง</dt><dd>' + esc(model.downtime) +
    '</dd></div><div><dt>ใครตรวจรายการที่ค้าง</dt><dd>' + esc(model.reviewer) +
    '</dd></div><div><dt>เหมาะเมื่อไร</dt><dd>' + esc(model.fit) + '</dd></div></dl></div>';
}

const caseOptions = $('cases');
const handoff = document.querySelector('[data-handoff]');
const [refundArt, reviewerArt] = document.querySelectorAll('.case-art img');
const result = document.querySelector('#case-result');
const resultRoute = document.querySelector('#result-route');
const resultNote = document.querySelector('#result-note');
const paymentRoute = document.querySelector('#payment-route');
const paymentNote = document.querySelector('#payment-note');
const outcomes = {
  ok: 'สนข. ยืนยันสิทธิ์และส่งผลให้กรุงไทยดำเนินการในรอบคืนเงิน',
  mismatch: 'เจ้าหน้าที่ สนข. ตรวจชื่อหรือหลักฐานเพิ่มและพักการคืนเงินไว้จนยืนยันสิทธิ์ได้',
  down: 'สนข. พักคำขอไว้และตรวจซ้ำเมื่อทะเบียนกลับมา พร้อมแจ้งผู้โดยสารว่ารอผล'
};
caseOptions.addEventListener('change', (event) => {
  const state = event.target.value;
  const verified = state === 'ok';
  resultRoute.textContent = verified ? 'ผลตรวจ → กรุงไทย' : 'คำขอ → รอที่ สนข.';
  resultNote.textContent = verified ? 'สนข. ส่งเฉพาะผลที่จำเป็น' : 'กรุงไทยยังไม่ได้รับผลยืนยัน';
  paymentRoute.textContent = verified ? 'เงินคืน → ผู้โดยสาร' : 'เงินคืน → พักไว้ก่อน';
  paymentNote.textContent = verified ? 'กรุงไทยจ่ายตามข้อตกลง' : 'รอผลยืนยันสิทธิ์ก่อนจ่าย';
  result.textContent = outcomes[state];
  handoff.dataset.case = state;
  refundArt.hidden = !verified;
  reviewerArt.hidden = verified;
});

(async () => {
  const b = await (await fetch('/data/briefing.json')).json();
  countdown(b.dates);
  $('chart').innerHTML = rangeChart(b.costs, b.ceiling);
  $('cost-src').textContent = `ที่มา: ${b.costs.src} ${b.costs.note}`;
  $('status').textContent = `${b.asof}: ${b.status}`;
  $('ask').textContent = b.ask.th;
  $('scheme').innerHTML = b.scheme.map((f) => `<dt>${esc(f.k_th)}</dt><dd>${esc(f.v)}</dd>`).join('');
  $('scheme-src').textContent = `ที่มา: ${b.scheme_src}`;
  compare(b.options);
  const model = $('system-model');
  model.addEventListener('change', () => showModel(model));
  showModel(model);
  $('questions').innerHTML = `<thead><tr><th scope="col">ข้อ</th><th scope="col">คำถาม</th><th scope="col">ทำไมสำคัญ</th><th scope="col">ใครตอบ</th></tr></thead>
    <tbody>${b.questions.map((q) => `<tr><td class="id">${esc(q.id)}</td><td class="q">${esc(q.th)}</td><td>${esc(q.why)}</td><td>${esc(q.who)}</td></tr>`).join('')}</tbody>`;
  $('questions-src').textContent = `ที่มา: ${b.questions_src}`;
  $('fixed').innerHTML = b.audit.fixed.map(([id, t]) => `<li><span class="id">${esc(id)}</span>${esc(t)}</li>`).join('');
  $('fixed-n').textContent = b.audit.fixed.length;
  // Open and withdrawn are separate states: a withdrawn finding stays visible instead of vanishing from the ledger.
  const stillOpen = b.audit.open.filter(([, p]) => p !== '—');
  const withdrawn = b.audit.open.filter(([, p]) => p === '—');
  $('audit-state').innerHTML =
    (stillOpen.length
      ? `<h3>ยังเปิดอยู่ ${stillOpen.length} ข้อ</h3><ul class="plain">${stillOpen.map(([id, p, t, th]) => `<li><span class="id">${esc(id)}</span>${esc(p)} · ${esc(th || t)}</li>`).join('')}</ul>`
      : `<h3>ยังเปิดอยู่ 0 ข้อ</h3><p class="note">ไม่มีข้อตรวจทานเอกสารค้าง — ทุกข้อในบัญชีถูกแก้แล้วหรือถูกถอนแล้ว ส่วนที่ยังค้างของระบบทดลองและการวัดหน้าจออยู่ในบันทึกการตรวจทานที่อ้างอิงด้านล่าง</p>`) +
    (withdrawn.length
      ? `<h3>ถอนแล้ว ${withdrawn.length} ข้อ</h3><ul class="plain">${withdrawn.map(([id, , t, th]) => `<li><span class="id">${esc(id)}</span>${esc(th || t)}</li>`).join('')}</ul>`
      : '');
  $('audit-src').textContent = `ที่มา: ${b.audit.src}`;
  $('docs').innerHTML = b.docs.map(([f, th, en]) => `<li><a href="/docs/${encodeURIComponent(f)}">${esc(th)}</a>${f.startsWith('07-') ? ' · ร่าง ยังไม่ได้ส่ง' : ''} <span class="en">${esc(en)}</span></li>`).join('');
  $('sources').innerHTML = b.sources.map(([t, u]) => `<li><a href="${esc(u)}" rel="noopener" target="_blank">${esc(t)}</a></li>`).join('');
  $('docs-n').textContent = b.docs.length;
  $('sources-n').textContent = b.sources.length;
  document.querySelectorAll('.en').forEach((e) => { e.lang = 'en'; });
})().catch(() => {
  // the page's numbers all come from briefing.json and 07; if either fails, say so at the top and in every slot still waiting
  document.querySelector('main').insertAdjacentHTML('afterbegin', '<p class="load-err wrap" role="alert">โหลดข้อมูลบางส่วนไม่สำเร็จ ตัวเลขในหน้านี้อาจไม่ครบ <a class="btn sm ghost" href="">ลองใหม่</a></p>');
  document.querySelectorAll('#chart, #model-result').forEach((e) => { if (!e.textContent.trim() || /กำลังโหลด/.test(e.textContent)) e.textContent = 'โหลดไม่สำเร็จ'; });
});
