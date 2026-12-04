const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let session;
let busy = false;
const api = async (path, body) => {
  const headers = session ? { 'x-otp-session': session } : {};
  const options = { headers };
  if (body !== undefined) {
    headers['content-type'] = 'application/json';
    Object.assign(options, { method: 'POST', body: JSON.stringify(body) });
  }
  const r = await fetch(path, options);
  const j = await r.json();
  if (!r.ok) throw new Error(j.error || r.status);
  return j;
};
const form = $('form');
const catalogue = document.querySelector('.demo-catalogue');
catalogue.open = matchMedia('(min-width: 861px)').matches;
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
    <p>${r.reason_code === 'REVIEW_UPSTREAM_UNAVAILABLE' ? 'DOPA ขัดข้องชั่วคราว ปิดการจำลองขัดข้องแล้วเลือกกรณีอื่นเพื่อตรวจใหม่' : esc(r.reason_th)}</p>${r.entitlement_tier !== 'NONE' || r.case_id ? `<p class="muted">${r.entitlement_tier !== 'NONE' ? `สิทธิ์: ${esc(TIER[r.entitlement_tier] || r.entitlement_tier)}` : ''}${r.case_id ? ` เคส ${esc(r.case_id)}` : ''}</p>` : ''}`;
  $('trace').innerHTML = r.trace.map((t) => `<li>${esc(t.step)} <span class="t">${t.at_ms.toFixed(2)} ms</span></li>`).join('');
}

async function refresh() {
  const [rev, aud, st] = await Promise.all([api('/api/review'), api('/api/audit'), api('/api/state')]);
  $('rows').textContent = st.wvoRows.toLocaleString('en-US');
  $('dopa-down').checked = st.dopaDown;
  const fails = Object.keys(reasons).filter((k) => reasons[k][0] === 'FAIL' && k !== 'FAIL_INVALID_CID_FORMAT');
  // One block per case: who and why on the first lines, the officer's actions together on the last.
  const open = rev.filter((c) => c.status === 'OPEN').length;
  $('n-cases').textContent = rev.length ? `${rev.length} เคส · รอตรวจ ${open}` : 'ยังไม่มีเคส';
  $('reviews').innerHTML = rev.length ? rev.map((c) => `<li>
      <p class="case-head"><span class="code">${esc(c.case_id)}</span><span class="code">${esc(c.cid_masked)}</span><b class="st-${esc(c.status)}">${esc(c.status)}</b>${c.final_reason ? `<span class="code">${esc(c.final_reason)}</span>` : ''}</p>
      <p class="code">${esc(c.reason_code)}${c.registry_finding ? ` <span class="muted">· ทะเบียน: ${esc(c.registry_finding)}</span>` : ''}</p>
      ${c.status === 'OPEN' ? `<div class="actions tight">
        ${c.approve_as ? `<button class="btn sm ghost" data-case="${esc(c.case_id)}" data-d="APPROVE" data-code="${esc(c.approve_as)}">อนุมัติเป็น ${c.approve_as === 'PASS_VETERAN' ? 'ทหารผ่านศึก' : '60+'}</button>` : ''}
        <select aria-label="เหตุผลที่ไม่อนุมัติ" data-for="${esc(c.case_id)}" class="sm"><option value=""${c.registry_finding ? '' : ' selected'}>เลือกเหตุผลที่ไม่อนุมัติ</option>${fails.map((f) => `<option${f === c.registry_finding ? ' selected' : ''}>${f}</option>`).join('')}</select>
        <button class="btn sm ghost" data-case="${esc(c.case_id)}" data-d="REJECT">ไม่อนุมัติ</button></div>` : ''}</li>`).join('')
    : '';
  const chain = aud.chain.ok ? 'สาย hash ถูกต้อง' : `สาย hash ขาดที่รายการ ${aud.chain.brokenAt}`;
  $('n-log').textContent = aud.chain.length ? `ล่าสุด ${aud.tail.length} จาก ${aud.chain.length} รายการ · ${chain}` : '';
  // three stacked columns so the log fits its panel; reason codes may break after an underscore
  const wb = (s) => esc(s).replace(/_/g, '_<wbr>');
  $('audit').innerHTML = `<thead><tr><th>#<br>เวลา</th><th>เหตุการณ์<br>ผล</th><th>cid_hmac<br>hash</th></tr></thead><tbody>${aud.tail.map((e) => `<tr>
    <td class="num">${e.seq}<br>${esc(e.ts.slice(11, 19))}</td>
    <td>${esc(e.event)}<br><span class="code st-${esc(e.outcome || e.decision || '')}">${wb(e.reason_code || e.dopa || '')}</span></td>
    <td class="code">${e.cid_hmac ? esc(e.cid_hmac.slice(0, 10)) + '…' : '—'}<br>${esc(e.hash.slice(0, 8))}</td></tr>`).join('')}</tbody>`;
  return { aud, st };
}

async function act(operation) {
  if (busy) return;
  busy = true;
  $('dopa-down').disabled = $('reset').disabled = true;
  $('demo-status').textContent = '';
  try {
    await operation();
    await refresh();
  } catch (e) {
    $('demo-status').textContent = e.message;
    try { await refresh(); } catch { /* The original error is already shown. */ }
  } finally {
    busy = false;
    $('dopa-down').disabled = $('reset').disabled = false;
  }
}

async function verify(body, expected = null, { initial = false } = {}) {
  await act(async () => {
    expect = expected;
    const res = await api('/api/verify', body);
    try { sessionStorage.setItem('otp-last-outcome', JSON.stringify(res)); } catch {}
    show(res);
    if (!initial) {
      $('h-result').focus({ preventScroll: true });
      // ponytail: on phone the result stacks under the form, so 'nearest' left the outcome below the fold; bring its head to the top when it sits in the lower half
      $('h-result').scrollIntoView({ block: $('h-result').getBoundingClientRect().top > innerHeight / 2 ? 'start' : 'nearest' });
    }
  });
}

form.onsubmit = async (ev) => {
  ev.preventDefault();
  if ($('manual-fields').hidden || busy) return;
  const body = Object.fromEntries(new FormData(form));
  await verify({ ...body, ...extra, request_id: crypto.randomUUID() });
  extra = {};
};
form.addEventListener('input', () => { extra = {}; regBE(); });
regBE();

$('reviews').onclick = (ev) => {
  const b = ev.target.closest('button[data-case]');
  if (!b || busy) return;
  const select = document.querySelector(`select[data-for="${b.dataset.case}"]`);
  const code = b.dataset.d === 'APPROVE' ? b.dataset.code : select.value;
  if (!code) { select.focus(); return; }
  act(() => api(`/api/review/${b.dataset.case}`, { decision: b.dataset.d, reason_code: code }));
};
$('dopa-down').onchange = (ev) => act(async () => {
  await api('/api/upstream', { dopaDown: ev.target.checked });
  try { sessionStorage.removeItem('otp-last-chip'); } catch {}
  document.querySelectorAll('.chip').forEach((chip) => chip.setAttribute('aria-pressed', 'false'));
});
$('reset').onclick = () => act(async () => {
  await api('/api/reset', {});
  try {
    sessionStorage.removeItem('otp-last-outcome');
    sessionStorage.removeItem('otp-last-chip');
  } catch {}
  $('outcome').innerHTML = '<p class="empty">ล้างแล้ว กดเลือกกรณีในข้อ 1 เพื่อตรวจใหม่</p>';
  $('trace').textContent = '';
  document.querySelectorAll('.chip').forEach((chip) => chip.setAttribute('aria-pressed', 'false'));
});

document.querySelectorAll('.en').forEach((e) => { e.lang = 'en'; });
async function init() {
  const { scenarios, reasons: rs, scenarioOnly } = await api('/api/scenarios');
  reasons = rs;
  // Reuse this tab's session across reloads; ask for a new one only when it is missing or expired.
  // A missing session must be created BEFORE the first read: calling the data endpoints
  // without one answered 410 three times on every fresh load.
  session = sessionStorage.getItem('otp-session');
  if (!session) {
    ({ session } = await api('/api/session', {}));
    sessionStorage.setItem('otp-session', session);
  }
  let state;
  try { state = await refresh(); } catch {
    ({ session } = await api('/api/session', {}));
    sessionStorage.setItem('otp-session', session);
    sessionStorage.removeItem('otp-last-outcome');
    sessionStorage.removeItem('otp-last-chip');
    state = await refresh();
  }
  $('manual-fields').hidden = scenarioOnly;
  $('manual-wrap').hidden = scenarioOnly;
  $('dopa-down').disabled = $('reset').disabled = false;
  $('n-chips').textContent = `${scenarios.length} กรณี`;
  $('chips').innerHTML = scenarios.map((s, i) => `<button type="button" class="chip" data-i="${i}" aria-pressed="false" title="${esc(s.en)} → ${esc(s.expect)}">${esc(s.th)}</button>`).join('');
  function runScenario(chip, opts = {}) {
    if (!chip || busy) return;
    if (!opts.initial && chip.getAttribute('aria-pressed') === 'true') {
      $('h-result').focus({ preventScroll: true });
      $('h-result').scrollIntoView({ block: $('h-result').getBoundingClientRect().top > innerHeight / 2 ? 'start' : 'nearest' });
      return;
    }
    document.querySelectorAll('.chip').forEach((x) => x.setAttribute('aria-pressed', String(x === chip)));
    const scenario = scenarios[chip.dataset.i];
    try { sessionStorage.setItem('otp-last-chip', scenario.id); } catch {}
    if (!scenarioOnly) fill(scenario.request);
    verify({ scenario: scenario.id }, scenario.expect, opts);
  }
  $('chips').onclick = (ev) => runScenario(ev.target.closest('.chip'));
  const starter = scenarios.findIndex((scenario) => scenario.id === 'senior');
  if (starter >= 0) {
    const starterChip = $('chips').children[starter];
    if ($('run-example')) {
      $('run-example').disabled = false;
      $('run-example').onclick = () => runScenario(starterChip);
    }
    // Run the starter synthetic case only on a pristine session; on same-tab reload, restore both outcome and pressed chip.
    if (state.aud.chain.length <= 1) {
      await runScenario(starterChip, { initial: true });
    } else {
      const saved = sessionStorage.getItem('otp-last-outcome');
      const lastChipId = sessionStorage.getItem('otp-last-chip') || 'senior';
      const chipIdx = scenarios.findIndex((s) => s.id === lastChipId);
      if (chipIdx >= 0 && $('chips').children[chipIdx]) {
        $('chips').children[chipIdx].setAttribute('aria-pressed', 'true');
      }
      if (saved) {
        try { show(JSON.parse(saved)); } catch {}
      } else {
        $('outcome').innerHTML = '<p class="empty">กดเลือกกรณีในข้อ 1 เพื่อดูผลตรวจ</p>';
      }
    }
  }
}
init().catch((e) => { $('demo-status').textContent = e.message; });
