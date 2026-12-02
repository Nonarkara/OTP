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
let extra = {}; // scenario-only flags (e.g. simulate_dopa_down) that the form does not show

function fill(req) {
  for (const k of ['cid', 'first_name', 'last_name', 'dob', 'registered_at', 'requested_type']) form.elements[k].value = req[k] ?? '';
  extra = req.simulate_dopa_down ? { simulate_dopa_down: true } : {};
}

function show(r) {
  const label = { PASS: 'ผ่าน', FAIL: 'ไม่ผ่าน', MANUAL_REVIEW: 'ส่งเจ้าหน้าที่ตรวจ' }[r.outcome];
  $('outcome').innerHTML = `<div class="big ${r.outcome}">${label}</div>
    <div class="code">${esc(r.reason_code)}${r.idempotent_replay ? ' · ผลเดิม (request_id ซ้ำ)' : ''}</div>
    <p>${esc(r.reason_th)}</p><p class="en">${esc(r.reason_en)} · tier ${esc(r.entitlement_tier)}${r.case_id ? ` · case ${esc(r.case_id)}` : ''}</p>`;
  $('trace').innerHTML = r.trace.map((t) => `<li>${esc(t.step)} <span class="t">${t.at_ms.toFixed(2)} ms</span></li>`).join('');
}

async function refresh() {
  const [rev, aud, st] = await Promise.all([api('/api/review'), api('/api/audit'), api('/api/state')]);
  $('rows').textContent = st.wvoRows.toLocaleString('en-US');
  $('dopa-down').checked = st.dopaDown;
  const fails = Object.keys(reasons).filter((k) => reasons[k][0] === 'FAIL' && k !== 'FAIL_INVALID_CID_FORMAT');
  $('reviews').innerHTML = rev.length
    ? `<thead><tr><th>เคส</th><th>เลขบัตร</th><th>เหตุผล</th><th>สถานะ</th><th></th></tr></thead><tbody>${rev.map((c) => `<tr>
        <td class="mono">${esc(c.case_id)}</td><td class="mono">${esc(c.cid_masked)}</td>
        <td>${esc(c.reason_code)}${c.registry_finding ? `<br><span class="mono muted">ทะเบียน: ${esc(c.registry_finding)}</span>` : ''}</td>
        <td class="st-${esc(c.status)}">${esc(c.status)}${c.final_reason ? `<br><span class="mono">${esc(c.final_reason)}</span>` : ''}</td>
        <td>${c.status === 'OPEN' ? `<div class="actions tight">
          ${c.approve_as ? `<button class="btn sm" data-case="${esc(c.case_id)}" data-d="APPROVE" data-code="${esc(c.approve_as)}">อนุมัติเป็น ${c.approve_as === 'PASS_VETERAN' ? 'ทหารผ่านศึก' : '60+'}</button>` : ''}
          <select aria-label="เหตุผลที่ไม่อนุมัติ" data-for="${esc(c.case_id)}" class="sm">${fails.map((f) => `<option${f === c.registry_finding ? ' selected' : ''}>${f}</option>`).join('')}</select>
          <button class="btn sm ghost" data-case="${esc(c.case_id)}" data-d="REJECT">ไม่อนุมัติ</button></div>` : ''}</td></tr>`).join('')}</tbody>`
    : '<tbody><tr><td class="muted">ยังไม่มีเคส</td></tr></tbody>';
  $('chain').textContent = aud.chain.ok
    ? `Audit log · hash chain valid · ${aud.chain.length} entries · stores cid_hmac only`
    : `Audit log · CHAIN BROKEN at entry ${aud.chain.brokenAt}`;
  $('audit').innerHTML = `<thead><tr><th>#</th><th>เวลา</th><th>เหตุการณ์</th><th>cid_hmac</th><th>ผล</th><th>hash</th></tr></thead><tbody>${aud.tail.map((e) => `<tr>
    <td class="num">${e.seq}</td><td class="mono">${esc(e.ts.slice(11, 19))}</td><td>${esc(e.event)}</td>
    <td class="mono">${e.cid_hmac ? esc(e.cid_hmac.slice(0, 10)) + '…' : '—'}</td>
    <td class="st-${esc(e.outcome || e.decision || '')}">${esc(e.reason_code || e.dopa || '')}</td><td class="mono">${esc(e.hash.slice(0, 8))}</td></tr>`).join('')}</tbody>`;
}

form.onsubmit = async (ev) => {
  ev.preventDefault();
  const body = Object.fromEntries(new FormData(form));
  try { show(await api('/api/verify', { ...body, ...extra, request_id: crypto.randomUUID() })); }
  catch (e) { $('outcome').innerHTML = `<p class="empty">ผิดพลาด: ${esc(e.message)}</p>`; }
  extra = {};
  refresh();
};
form.addEventListener('input', () => { extra = {}; });

$('reviews').onclick = async (ev) => {
  const b = ev.target.closest('button[data-case]');
  if (!b) return;
  const code = b.dataset.d === 'APPROVE' ? b.dataset.code : document.querySelector(`select[data-for="${b.dataset.case}"]`).value;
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
  const { scenarios, reasons: rs } = await api('/api/scenarios');
  reasons = rs;
  $('chips').innerHTML = scenarios.map((s, i) => `<button type="button" class="chip" data-i="${i}" title="${esc(s.en)} → ${esc(s.expect)}">${esc(s.th)}</button>`).join('');
  $('chips').onclick = (ev) => {
    const c = ev.target.closest('.chip');
    if (!c) return;
    document.querySelectorAll('.chip').forEach((x) => x.setAttribute('aria-pressed', x === c));
    fill(scenarios[c.dataset.i].request);
    form.requestSubmit();
    if (matchMedia('(max-width: 760px)').matches) $('h-result').scrollIntoView({ block: 'start' });
  };
  refresh();
})();
