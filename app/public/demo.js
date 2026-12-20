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
let lastRun = null;
const runKey = 'otp-last-run';
const language = () => document.documentElement.lang;
const say = (th, en, ja) => ({th, en, ja})[language()] || th;
const caseJapanese = {
  senior: '69歳の利用者', veteran: '51歳の退役軍人', dual: '66歳の退役軍人',
  naturalised: '帰化したタイ国民', badcid: '住民番号の形式が不正', notfound: '登録情報がない',
  deceased: '死亡の記録がある', foreign: '外国籍の70歳', young: '45歳で退役軍人ではない',
  expired: '退役軍人証の期限切れ', family: '退役軍人の家族証', duplicate: 'すでに登録済み',
  mismatch: '姓が記録と一致しない', partial: '生年月日の一部が不明', legacy: '旧式の退役軍人証',
  outage: '照会できない',
};
const reasonJapanese = {
  PASS_SENIOR_60: '60歳以上のタイ国民と確認できました。',
  PASS_VETERAN: '有効な退役軍人の資格を確認できました。',
  PASS_DUAL_ELIGIBLE: '両方の基準を満たします。割引は1人につき1件です。',
  FAIL_INVALID_CID_FORMAT: '13桁の住民番号を確認できません。',
  FAIL_DOPA_NOT_FOUND: '住民登録に該当する番号がありません。',
  FAIL_DECEASED: '住民登録に死亡の記録があります。',
  FAIL_NON_THAI_NATIONAL: '対象となるタイ国籍を確認できません。',
  FAIL_UNDER_60_NOT_VETERAN: '60歳未満で、退役軍人の資格も確認できません。',
  FAIL_VETERAN_INACTIVE_OR_EXPIRED: '退役軍人証が失効しています。',
  FAIL_VETERAN_CLASS_EXCLUDED: 'この種類の証明書は対象外です。',
  FAIL_DUPLICATE_ACTIVE: 'すでに有効な登録があります。',
  REVIEW_IDENTITY_NAME_MISMATCH: '名前または生年月日が住民登録と一致しません。',
  REVIEW_PARTIAL_DOB_BOUNDARY: '60歳になる年ですが、生年月日の一部が不明です。',
  REVIEW_LEGACY_VETERAN_NO_CID: '古い退役軍人記録に住民番号がありません。',
  REVIEW_UPSTREAM_UNAVAILABLE: '照会先が応答できません。再照会が必要です。',
};

function selectLastRun(run) {
  lastRun = run;
  for (const chip of $('chips').children) {
    chip.setAttribute('aria-pressed', String(chip.dataset.scenario === run?.scenario));
  }
  try {
    if (run) sessionStorage.setItem(runKey, JSON.stringify(run));
    else sessionStorage.removeItem(runKey);
  } catch { /* Results still work when storage is unavailable. */ }
}

function clearResult(message) {
  selectLastRun(null);
  $('outcome').textContent = message;
  $('trace').textContent = '';
}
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

function show(r, expected, labelText) {
  if (language() !== 'th') {
    const labels = {
      PASS: say('', 'Approved', '承認'),
      FAIL: say('', 'Ineligible', '対象外'),
      MANUAL_REVIEW: say('', 'Staff review', '担当者が確認'),
    };
    const caption = language() === 'ja' ? caseJapanese[lastRun?.scenario] : reasons[r.reason_code]?.[2];
    const reason = language() === 'ja' ? reasonJapanese[r.reason_code] : r.reason_en;
    $('outcome').innerHTML = `<p class="checked-case">${esc(caption || say('', 'Sample request', 'サンプルの申請'))}</p><div class="big ${r.outcome}">${labels[r.outcome]}</div>
      <div class="code">${esc(r.reason_code)}${r.idempotent_replay ? say('', ' · Previous result', '・前回の結果') : ''}</div>
      <p>${esc(reason)}</p>${r.case_id ? `<p class="code">${esc(r.case_id)}</p>` : ''}`;
    $('trace').innerHTML = r.trace.map(t => `<li lang="en">${esc(t.step)} <span class="t">${t.at_ms.toFixed(2)} ms</span></li>`).join('');
    return;
  }
  const label = { PASS: 'ผ่าน', FAIL: 'ไม่ผ่าน', MANUAL_REVIEW: 'ส่งเจ้าหน้าที่ตรวจ' }[r.outcome];
  $('outcome').innerHTML = `<p class="checked-case">${esc(labelText)}</p><div class="big ${r.outcome}">${label}</div>
    <div class="code">${esc(r.reason_code)}${r.idempotent_replay ? ' · ผลเดิม (request_id ซ้ำ)' : ''}</div>
    ${expected && expected !== r.reason_code ? `<p><b>ตัวอย่างนี้คาดว่าได้ ${esc(expected)}</b> ${r.reason_code === 'FAIL_DUPLICATE_ACTIVE' ? 'แต่คนเดียวกันได้สิทธิ์ไปแล้วในรอบก่อน (1 คน 1 สิทธิ์)' : 'แต่สถานะทดลองตอนนี้ต่างจากตัวอย่าง (เช่น เปิดจำลอง DOPA ขัดข้องไว้)'} กด “ล้างข้อมูลทดลอง” เพื่อเริ่มใหม่</p>` : ''}
    <p>${r.reason_code === 'REVIEW_UPSTREAM_UNAVAILABLE' ? 'ทะเบียนราษฎรขัดข้อง ส่งรายการให้ตรวจซ้ำหลังทะเบียนกลับมา' : esc(r.reason_th)}</p>${r.entitlement_tier !== 'NONE' || r.case_id ? `<p class="muted">${r.entitlement_tier !== 'NONE' ? `สิทธิ์: ${esc(TIER[r.entitlement_tier] || r.entitlement_tier)}` : ''}${r.case_id ? ` เคส ${esc(r.case_id)}` : ''}</p>` : ''}`;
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
      ${c.status === 'OPEN' ? `<div class="actions">
        ${c.approve_as ? `<button class="btn sm" data-case="${esc(c.case_id)}" data-d="APPROVE" data-code="${esc(c.approve_as)}">อนุมัติเป็น ${c.approve_as === 'PASS_VETERAN' ? 'ทหารผ่านศึก' : '60+'}</button>` : ''}
        <select aria-label="เหตุผลที่ไม่อนุมัติ" data-for="${esc(c.case_id)}" class="sm"><option value=""${c.registry_finding ? '' : ' selected'}>เลือกเหตุผลที่ไม่อนุมัติ</option>${fails.map((f) => `<option${f === c.registry_finding ? ' selected' : ''}>${f}</option>`).join('')}</select>
        <button class="btn sm" data-case="${esc(c.case_id)}" data-d="REJECT">ไม่อนุมัติ</button></div>` : ''}</li>`).join('')
    : '';
  const chain = aud.chain.ok ? 'สาย hash ถูกต้อง' : `สาย hash ขาดที่รายการ ${aud.chain.brokenAt}`;
  $('n-log').textContent = aud.chain.length ? `ล่าสุด ${aud.tail.length} จาก ${aud.chain.length} รายการ · ${chain}` : '';
  // three stacked columns so the log fits its panel; reason codes may break after an underscore
  const wb = (s) => esc(s).replace(/_/g, '_<wbr>');
  $('audit').innerHTML = `<thead><tr><th>#<br>เวลา</th><th>เหตุการณ์<br>ผล</th><th>cid_hmac<br>hash</th></tr></thead><tbody>${aud.tail.map((e) => `<tr>
    <td class="num">${e.seq}<br>${esc(e.ts.slice(11, 19))}</td>
    <td>${esc(e.event)}${e.source === 'fixture' ? ' · ข้อมูลตั้งต้น' : ''}<br><span class="code st-${esc(e.outcome || e.decision || '')}">${wb(e.reason_code || e.dopa || '')}</span></td>
    <td class="code">${e.cid_hmac ? esc(e.cid_hmac.slice(0, 10)) + '…' : '—'}<br>${esc(e.hash.slice(0, 8))}</td></tr>`).join('')}</tbody>`;
}

async function act(operation) {
  if (busy) return;
  busy = true;
  $('dopa-down').disabled = $('reset').disabled = $('run-example').disabled = true;
  $('demo-status').textContent = '';
  try {
    await operation();
    await refresh();
  } catch (e) {
    $('demo-status').textContent = e.message;
    try { await refresh(); } catch { /* The original error is already shown. */ }
  } finally {
    busy = false;
    $('dopa-down').disabled = $('reset').disabled = $('run-example').disabled = false;
  }
}

function focusResult() {
  if (document.body.classList.contains('edition-ready')) {
    document.dispatchEvent(new Event('otp-demo-result'));
    return;
  }
  $('h-result').focus({ preventScroll: true });
  $('h-result').scrollIntoView({ block: 'start' });
}

async function verify(body, scenario) {
  await act(async () => {
    const response = await api('/api/verify', body);
    const run = {
      session,
      scenario: scenario?.id ?? null,
      expected: scenario?.expect ?? null,
      label: scenario?.th ?? 'คำขอที่กรอกเอง',
      response,
    };
    selectLastRun(run);
    show(run.response, run.expected, run.label);
    focusResult();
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
  clearResult(ev.target.checked
    ? 'เปิดจำลองทะเบียนขัดข้องแล้ว เลือกคำขอเดิมหรือคำขออื่นเพื่อดูผล'
    : 'ปิดจำลองทะเบียนขัดข้องแล้ว เลือกคำขอเพื่อตรวจใหม่');
});
$('reset').onclick = () => act(async () => {
  await api('/api/reset', {});
  clearResult('เริ่มการทดลองใหม่แล้ว เลือกคำขอเพื่อตรวจ');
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
  try { await refresh(); } catch {
    ({ session } = await api('/api/session', {}));
    sessionStorage.setItem('otp-session', session);
    await refresh();
  }
  $('manual-fields').hidden = scenarioOnly;
  $('manual-wrap').hidden = scenarioOnly;
  $('dopa-down').disabled = $('reset').disabled = false;
  const picker = $('demo-cases');
  function localizeCases() {
    const label = item => say(item.th, item.en, caseJapanese[item.id]);
    const savedChoice = picker.value;
    picker.replaceChildren(...scenarios.map(item => new Option(label(item), item.id)));
    if (savedChoice) picker.value = savedChoice;
    $('n-chips').textContent = say(`${scenarios.length} กรณี`, `${scenarios.length} cases`, `${scenarios.length}件`);
    $('chips').innerHTML = scenarios.map((scenario) => `<button type="button" class="chip" data-scenario="${esc(scenario.id)}" aria-pressed="${String(lastRun?.scenario === scenario.id)}">${esc(label(scenario))}</button>`).join('');
    if (lastRun) show(lastRun.response, lastRun.expected, lastRun.label);
  }
  localizeCases();
  picker.parentElement.hidden = false;
  document.addEventListener('otp-language-change', localizeCases);

  function runScenario(id) {
    if (busy || !id) return;
    if (lastRun?.scenario === id) {
      focusResult();
      return;
    }
    const scenario = scenarios.find((entry) => entry.id === id);
    if (!scenario) return;
    if (!scenarioOnly) fill(scenario.request);
    verify({ scenario: id }, scenario);
  }
  $('chips').onclick = (event) => runScenario(event.target.closest('.chip')?.dataset.scenario);
  $('demo-case-go').onclick = () => runScenario(picker.value);
  const selectedExample = new URLSearchParams(location.search).get('case') === 'veteran' ? 'veteran' : 'senior';
  const exampleButton = $('run-example');
  if (selectedExample === 'veteran') exampleButton.textContent = 'ทดลองตรวจสิทธิ์ทหารผ่านศึก';
  exampleButton.onclick = () => runScenario(selectedExample);
  exampleButton.disabled = !scenarios.some((scenario) => scenario.id === selectedExample);

  try {
    const saved = JSON.parse(sessionStorage.getItem(runKey));
    if (saved?.session === session && Array.isArray(saved.response?.trace)) {
      show(saved.response, saved.expected, saved.label);
      selectLastRun(saved);
    }
  } catch { /* Ignore an old or damaged snapshot. */ }
}
init().catch(() => {
  $('demo-status').textContent = 'เปิดระบบทดลองไม่ได้ ลองโหลดหน้านี้อีกครั้ง';
});
