const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const api = async (path, body) => {
  const r = await fetch(path, body === undefined ? {} : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error || r.status);
  return j;
};
const form = $('form');
let reasons = {};
let expect = null; // the chip's expected code, cleared when the form is edited
let extra = {}; // scenario-only flags (e.g. simulate_dopa_down) that the form does not show

const TIER = { DISCOUNT_50_SENIOR: 'ส่วนลด 50% ผู้สูงอายุ', DISCOUNT_50_VETERAN: 'ส่วนลด 50% ทหารผ่านศึก', NONE: 'ไม่ได้รับสิทธิ์', PENDING: 'รอเจ้าหน้าที่ตรวจ' };
const MONTH = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
// The API takes the Gregorian date Paotang sends; show the same day in the Thai calendar the officer reads.
function regBE() {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(form.elements.registered_at.value);
  $('reg-be').textContent = m ? `= ${+m[3]} ${MONTH[+m[2] - 1]} ${+m[1] + 543}` : '';
}

function fill(req) {
  for (const k of ['cid', 'first_name', 'last_name', 'dob', 'registered_at', 'requested_type']) form.elements[k].value = req[k] ?? '';
  extra = req.simulate_dopa_down ? { simulate_dopa_down: true } : {};
  regBE();
}

function show(r) {
  const label = { PASS: 'ผ่าน', FAIL: 'ไม่ผ่าน', MANUAL_REVIEW: 'ส่งเจ้าหน้าที่ตรวจ' }[r.outcome];
  $('outcome').innerHTML = `<div class="big ${r.outcome}">${label}</div>
    <div class="code">${esc(r.reason_code)}${r.idempotent_replay ? ' · ผลเดิม (request_id ซ้ำ)' : ''}</div>
    ${expect && expect !== r.reason_code ? `<p><b>ตัวอย่างนี้คาดว่าได้ ${esc(expect)}</b> ${r.reason_code === 'FAIL_DUPLICATE_ACTIVE' ? 'แต่คนเดียวกันได้สิทธิ์ไปแล้วในรอบก่อน (1 คน 1 สิทธิ์)' : 'แต่สถานะทดลองตอนนี้ต่างจากตัวอย่าง (เช่น เปิดจำลอง DOPA ขัดข้องไว้)'} กด “ล้างข้อมูลทดลอง” เพื่อเริ่มใหม่</p>` : ''}
    <p>${esc(r.reason_th)}</p>${r.entitlement_tier !== 'NONE' || r.case_id ? `<p class="muted">${r.entitlement_tier !== 'NONE' ? `สิทธิ์: ${esc(TIER[r.entitlement_tier] || r.entitlement_tier)}` : ''}${r.case_id ? ` เคส ${esc(r.case_id)}` : ''}</p>` : ''}`;
  $('trace').innerHTML = r.trace.map((t) => `<li>${esc(t.step)} <span class="t">${t.at_ms.toFixed(2)} ms</span></li>`).join('');
}

async function refresh() {
  const [rev, aud, st] = await Promise.all([api('/api/review'), api('/api/audit'), api('/api/state')]);
  $('rows').textContent = st.wvoRows.toLocaleString('en-US');
  $('dopa-down').checked = st.dopaDown;
  const fails = Object.keys(reasons).filter((k) => reasons[k][0] === 'FAIL' && k !== 'FAIL_INVALID_CID_FORMAT');
  // One block per case: who and why on the first lines, the officer's actions together on the last.
  const open = rev.filter((c) => c.status === 'OPEN').length;
  $('n-cases').textContent = rev.length ? `${rev.length} เคส · รอตรวจ ${open}` : '';
  $('reviews').innerHTML = rev.length ? rev.map((c) => `<li>
      <p class="case-head"><span class="code">${esc(c.case_id)}</span><span class="code">${esc(c.cid_masked)}</span><b class="st-${esc(c.status)}">${esc(c.status)}</b>${c.final_reason ? `<span class="code">${esc(c.final_reason)}</span>` : ''}</p>
      <p class="code">${esc(c.reason_code)}${c.registry_finding ? ` <span class="muted">· ทะเบียน: ${esc(c.registry_finding)}</span>` : ''}</p>
      ${c.status === 'OPEN' ? `<div class="actions tight">
        ${c.approve_as ? `<button class="btn sm ghost" data-case="${esc(c.case_id)}" data-d="APPROVE" data-code="${esc(c.approve_as)}">อนุมัติเป็น ${c.approve_as === 'PASS_VETERAN' ? 'ทหารผ่านศึก' : '60+'}</button>` : ''}
        <select aria-label="เหตุผลที่ไม่อนุมัติ" data-for="${esc(c.case_id)}" class="sm"><option value=""${c.registry_finding ? '' : ' selected'}>เลือกเหตุผลที่ไม่อนุมัติ</option>${fails.map((f) => `<option${f === c.registry_finding ? ' selected' : ''}>${f}</option>`).join('')}</select>
        <button class="btn sm ghost" data-case="${esc(c.case_id)}" data-d="REJECT">ไม่อนุมัติ</button></div>` : ''}</li>`).join('')
    : '<li class="muted">ยังไม่มีเคส</li>';
  $('chain').textContent = aud.chain.ok
    ? `Audit log · hash chain valid · ${aud.chain.length} entries · stores cid_hmac only`
    : `Audit log · CHAIN BROKEN at entry ${aud.chain.brokenAt}`;
  $('n-log').textContent = aud.chain.length ? `ล่าสุด ${aud.tail.length} จาก ${aud.chain.length} รายการ` : '';
  // three stacked columns so the log fits its panel; reason codes may break after an underscore
  const wb = (s) => esc(s).replace(/_/g, '_<wbr>');
  $('audit').innerHTML = `<thead><tr><th>#<br>เวลา</th><th>เหตุการณ์<br>ผล</th><th>cid_hmac<br>hash</th></tr></thead><tbody>${aud.tail.map((e) => `<tr>
    <td class="num">${e.seq}<br>${esc(e.ts.slice(11, 19))}</td>
    <td>${esc(e.event)}<br><span class="code st-${esc(e.outcome || e.decision || '')}">${wb(e.reason_code || e.dopa || '')}</span></td>
    <td class="code">${e.cid_hmac ? esc(e.cid_hmac.slice(0, 10)) + '…' : '—'}<br>${esc(e.hash.slice(0, 8))}</td></tr>`).join('')}</tbody>`;
}

form.onsubmit = async (ev) => {
  ev.preventDefault();
  const body = Object.fromEntries(new FormData(form));
  try { show(await api('/api/verify', { ...body, ...extra, request_id: crypto.randomUUID() })); if (matchMedia('(max-width: 860px)').matches) $('h-result').scrollIntoView({ block: 'start' }); }
  catch (e) { $('outcome').innerHTML = `<p class="empty">ผิดพลาด: ${esc(e.message)}</p>`; }
  extra = {};
  refresh();
};
form.addEventListener('input', () => { extra = {}; expect = null; regBE(); });
regBE();

$('reviews').onclick = async (ev) => {
  const b = ev.target.closest('button[data-case]');
  if (!b) return;
  const code = b.dataset.d === 'APPROVE' ? b.dataset.code : document.querySelector(`select[data-for="${b.dataset.case}"]`).value;
  if (!code) { document.querySelector(`select[data-for="${b.dataset.case}"]`).focus(); return; }
  try { await api(`/api/review/${b.dataset.case}`, { decision: b.dataset.d, reason_code: code }); }
  catch (e) { $('outcome').innerHTML = `<p class="empty">ตรวจเคสไม่สำเร็จ: ${esc(e.message)}</p>`; }
  refresh();
};
$('dopa-down').onchange = async (ev) => { await api('/api/upstream', { dopaDown: ev.target.checked }); refresh(); };
$('reset').onclick = async () => {
  await api('/api/reset', {});
  $('outcome').innerHTML = '<p class="empty">ล้างแล้ว เริ่มใหม่ได้</p>'; $('trace').innerHTML = '';
  refresh();
};

document.querySelectorAll('.en').forEach((e) => { e.lang = 'en'; });
(async () => {
  // ponytail: one local demo, so a fresh load starts from a clean registry and every chip shows its named outcome
  await api('/api/reset', {});
  const { scenarios, reasons: rs } = await api('/api/scenarios');
  reasons = rs;
  $('n-chips').textContent = `${scenarios.length} กรณี`;
  $('chips').innerHTML = scenarios.map((s, i) => `<button type="button" class="chip" data-i="${i}" title="${esc(s.en)} → ${esc(s.expect)}">${esc(s.th)}</button>`).join('');
  $('chips').onclick = (ev) => {
    const c = ev.target.closest('.chip');
    if (!c) return;
    document.querySelectorAll('.chip').forEach((x) => x.setAttribute('aria-pressed', x === c));
    fill(scenarios[c.dataset.i].request);
    expect = scenarios[c.dataset.i].expect;
    form.requestSubmit();
  };
  refresh();
})();
