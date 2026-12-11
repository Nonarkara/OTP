import { advance, createJourney, PERSONAS } from './ride-model.js';

const element = id => document.getElementById(id);
const set = (id, text) => { element(id).textContent = text; };
const labels = {
  valid: 'ยืนยันได้', pending: 'รอยืนยัน', expired: 'หมดอายุ',
  revoked: 'ถูกเพิกถอน', outage: 'ทะเบียนขัดข้อง',
};
const decisions = {
  presented: 'เลือกหลักฐาน', proof_presented: 'ยื่นหลักฐาน', eligible: 'ยืนยันสิทธิ์ได้', pending: 'รอผลยืนยัน',
  ineligible: 'ใช้ส่วนลดไม่ได้', bound_entitlement: 'ผูกสิทธิ์และวันหมดอายุ',
  bound_card_only: 'ผูกเฉพาะบัตรเดินทาง', accepted: 'อ่านบัตรได้',
  expired: 'สิทธิ์หมดอายุ', revoked: 'สิทธิ์ถูกเพิกถอน', no_card: 'รอรับบัตร',
  discount_available: 'คำนวณส่วนลด', requested: 'รอตรวจหลักฐาน',
  resolved_reissue_required: 'ยืนยันแล้ว ออกบัตรใหม่ได้',
  reissue_required: 'พร้อมออกบัตรใหม่', valid: 'ทะเบียนพร้อม', outage: 'ทะเบียนขัดข้อง',
};
const issuedStages = new Set(['ready_to_tap', 'needs_card', 'travelled']);
const requestedPersona = new URLSearchParams(location.search).get('p');
const firstPersona = Object.hasOwn(PERSONAS, requestedPersona) ? requestedPersona : 'student';
let state = createJourney(firstPersona);
let visualTimer;
let lastScene;

function describeStep() {
  const profile = PERSONAS[state.persona];
  const { phase, credential, mode, sourceStatus, receipt } = state;
  if (phase === 'choose_proof') return {
    image: state.persona === 'student' ? 'id' : state.persona,
    stop: 'id', title: 'หยิบ' + profile.proof,
    body: 'นำหลักฐานไปที่เคาน์เตอร์เพื่อเชื่อมบัตรเดินทาง',
    action: 'PICK_ID', label: 'หยิบหลักฐาน',
  };
  if (phase === 'review') return {
    image: 'officer', stop: 'counter', title: 'ให้เจ้าหน้าที่ช่วยตรวจ',
    body: 'เจ้าหน้าที่จำลองตรวจหลักฐานและแจ้งผลก่อนออกบัตรใหม่',
    action: 'RESOLVE', label: 'ดูผลจากเจ้าหน้าที่',
  };
  if (phase === 'ready_to_issue' || (phase === 'pending' && sourceStatus === 'valid' && !credential.bound)) return {
    image: state.persona === 'student' ? 'counter' : state.persona,
    stop: 'counter', title: 'ยื่นหลักฐานที่เคาน์เตอร์',
    body: mode === 'once' ? 'เคาน์เตอร์ขอยืนยันสถานะกับ' + profile.authority + ' แล้วผูกสิทธิ์กับบัตรเดินทาง'
      : 'เคาน์เตอร์ผูกบัตรเดินทาง ประตูจะขอตรวจสิทธิ์เมื่อแตะ',
    action: 'ISSUE', label: mode === 'once' ? 'ยื่นหลักฐานและรับบัตร' : 'ยื่นหลักฐานและผูกบัตร',
  };
  if (phase === 'pending' && sourceStatus !== 'valid') return {
    image: 'officer', stop: credential.bound ? 'gate' : 'counter', title: 'ระบบกำลังรอยืนยัน',
    body: sourceStatus === 'outage' ? 'ทะเบียนขัดข้อง เจ้าหน้าที่ช่วยตรวจหลักฐานได้'
      : 'ผลยังมาไม่ถึง เจ้าหน้าที่ช่วยตรวจหลักฐานได้',
    action: 'REQUEST_REVIEW', label: 'ขอให้เจ้าหน้าที่ช่วย',
  };
  if (phase === 'ineligible' && (receipt || !credential.bound)) return {
    image: 'officer', stop: credential.bound ? 'gate' : 'counter',
    title: credential.validity === 'expired' ? 'บัตรหมดอายุ' : credential.validity === 'revoked' ? 'บัตรถูกเพิกถอน' : 'ยังใช้ส่วนลดไม่ได้',
    body: 'ต้องตรวจหลักฐานใหม่ก่อนใช้สิทธิ์ในเที่ยวถัดไป',
    action: 'RENEW', label: 'ไปที่เคาน์เตอร์เพื่อตรวจใหม่',
  };
  if (phase === 'travelled') return {
    image: 'gate', stop: 'gate', title: 'ผ่านประตูแล้ว',
    body: mode === 'once' ? 'ประตูอ่านสิทธิ์ที่บันทึกไว้บนบัตร ครั้งต่อไปใช้บัตรเดิมได้'
      : 'ประตูได้ผลยืนยันจาก' + profile.authority + ' เที่ยวต่อไปจะขอผลใหม่',
    action: 'TAP', label: 'แตะอีกเที่ยว',
  };
  return {
    image: 'gate', stop: 'gate', title: 'แตะบัตรที่ประตู',
    body: !receipt && phase === 'ineligible' ? 'ลองแตะเพื่อดูว่าเครื่องอ่านจัดการกับสิทธิ์ที่ใช้ไม่ได้อย่างไร'
      : mode === 'once' ? 'ประตูอ่านประเภทสิทธิ์และวันหมดอายุจากผลที่บันทึกไว้'
        : 'ประตูอ่านบัตรแล้วขอผลการตรวจจำลองจาก' + profile.authority,
    action: 'TAP', label: 'แตะบัตรเดินทาง',
  };
}

function drawReceipt() {
  const { receipt, phase } = state;
  element('receipt').hidden = !receipt;
  if (!receipt) return;
  if (phase === 'travelled') {
    set('receipt-caption', 'ราคาปกติ − ส่วนลด = ค่าโดยสารตัวอย่าง');
    set('arithmetic', `${receipt.base} − ${receipt.discount} = ${receipt.total} บาท`);
    set('receipt-note', 'จำนวนเงินสมมติ');
  } else {
    set('receipt-caption', 'ราคาปกติที่จ่ายได้หากเลือกเดินทาง');
    set('arithmetic', `${receipt.total} บาท`);
    set('receipt-note', 'เที่ยวนี้ยังไม่ได้เปิดประตูหรือคิดเงิน');
  }
}

function drawInspection() {
  const profile = PERSONAS[state.persona];
  const { mode, events, droppedEvents, credential, persona } = state;
  element('technical-demo').href = persona === 'student' ? '/demo.html' : '/demo.html?case=' + persona;
  set('technical-demo', persona === 'student' ? 'เปิดตัวอย่างทางเทคนิคของ สนข. ↗' : 'เปิดเคส' + profile.label + 'ในระบบตรวจของ สนข. ↗');
  set('path-description', mode === 'once'
    ? 'เคาน์เตอร์ขอตรวจผ่านตัวเชื่อมจำลอง บัตรเดินทางอ้างอิงผลและวันหมดอายุ ประตูอ่านเฉพาะส่วนที่ใช้คิดค่าโดยสาร'
    : 'เมื่อแตะบัตร ประตูขอผลตรวจปัจจุบันผ่านตัวเชื่อม MCP จำลอง แล้วใช้ผลคำนวณราคา');
  const path = mode === 'once'
    ? ['เคาน์เตอร์', profile.authority, 'บัตรเดินทาง', 'ประตู']
    : ['บัตรเดินทาง', 'ประตู', profile.authority, 'คิดค่าโดยสาร'];
  element('data-path').replaceChildren(...path.map(label => {
    const stop = document.createElement('li');
    stop.textContent = label;
    return stop;
  }));
  set('check-explanation', ['เมื่อผ่านสามเที่ยวด้วยบัตรที่ใช้ได้ การตรวจที่เคาน์เตอร์ใช้ 1 ครั้ง การตรวจที่ประตูใช้ 3 ครั้ง',
    credential.issuer ? 'ผู้ออกบัตรในตัวอย่างนี้คือ' + credential.issuer : ''].filter(Boolean).join(' · '));
  const trace = events.slice(-8).reverse();
  const omitted = events.length - trace.length + droppedEvents;
  element('trace').start = state.eventSequence;
  element('trace').replaceChildren(...trace.map(event => {
    const row = document.createElement('li');
    const detail = document.createElement('small');
    row.textContent = decisions[event.decision] ?? event.decision;
    detail.textContent = `${event.timing} · ${event.from} → ${event.to}`;
    row.append(detail);
    return row;
  }));
  element('trace-empty').hidden = trace.length > 0 && !omitted;
  set('trace-empty', trace.length ? `แสดง 8 เหตุการณ์ล่าสุด จากทั้งหมด ${state.eventSequence}` : 'จะเห็นรายการเมื่อเริ่มเดินทาง');
}

function available(action) {
  if (action === 'RESOLVE') return state.review === 'requested' && state.phase === 'review';
  if (action === 'REQUEST_REVIEW') return ['pending', 'ineligible'].includes(state.phase);
  if (action === 'EXPIRE' || action === 'REVOKE') return state.credential.validity === 'valid';
  if (action === 'RENEW') return state.credential.bound && state.credential.validity !== 'valid';
  return true;
}

function render() {
  const profile = PERSONAS[state.persona];
  const step = describeStep();
  set('story-title', 'ขึ้นรถด้วยสิทธิ์' + profile.label);
  set('stage-title', step.title);
  set('story-result', step.body);
  set('scene-kicker', { id: 'ที่สถานี', counter: 'ที่เคาน์เตอร์', gate: 'ที่ประตูรถไฟ' }[step.stop]);
  const action = element('journey-action');
  action.dataset.action = step.action;
  action.firstChild.textContent = step.label + ' ';
  element('scene').dataset.scene = step.stop;
  element('scene').dataset.result = state.receipt ? state.phase === 'travelled' ? 'accepted' : 'held' : '';
  element('gate-signal').textContent = state.phase === 'travelled' ? '✓ ผ่าน' : state.phase === 'pending' ? 'รอผล' : 'พักการเดินทาง';
  const sceneKey = state.persona + ':' + step.image;
  if (lastScene !== sceneKey) {
    const art = name => `/art/manga-${name}.webp`;
    element('story-image').src = art(state.persona === 'student' ? 'id' : state.persona);
    element('counter-image').src = art(step.image === 'officer' || state.persona !== 'student' ? 'officer' : 'counter');
    element('gate-image').src = art(state.persona === 'student' ? 'gate' : 'gate-reader');
    lastScene = sceneKey;
  }
  document.querySelectorAll('.route li').forEach(stop => {
    if (stop.id === 'stop-' + step.stop) stop.setAttribute('aria-current', 'step');
    else stop.removeAttribute('aria-current');
  });
  document.querySelectorAll('[data-persona]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.persona === state.persona)));
  document.querySelectorAll('.exceptions button').forEach(button => { button.disabled = !available(button.dataset.action); });
  set('source-status', `${profile.authority} · ${labels[state.sourceStatus]}`);
  set('journeys', state.journeys);
  set('checks', state.checks);
  const card = state.credential;
  set('credential', !card.bound ? 'รอรับบัตร' : card.validity !== 'valid' ? labels[card.validity]
    : card.category ? `สิทธิ์${profile.label}ถึง ${card.validUntil.slice(8)}/${card.validUntil.slice(5, 7)}/${Number(card.validUntil.slice(0, 4)) + 543}` : 'ผูกบัตรแล้ว · ตรวจสิทธิ์ตอนแตะ');
  drawReceipt();
  drawInspection();
}

function apply(action) {
  if (action === 'TAP' && !issuedStages.has(state.phase) && !state.credential.bound) return;
  state = advance(state, action);
  render();
  const step = describeStep();
  const price = state.receipt ? ` · ${element('arithmetic').textContent}` : '';
  set('announcement', step.title + price + ` · ขอตรวจแล้ว ${state.checks} ครั้ง`);
  const scene = element('scene');
  clearTimeout(visualTimer);
  scene.classList.remove('tapped');
  if (action === 'TAP') {
    void scene.offsetWidth;
    scene.classList.add('tapped');
    visualTimer = setTimeout(() => scene.classList.remove('tapped'), 600);
  }
}

element('journey-action').addEventListener('click', event => apply(event.currentTarget.dataset.action));
element('reset').addEventListener('click', () => apply('RESET'));
document.querySelectorAll('[data-persona]').forEach(button => button.addEventListener('click', () => {
  if (state.persona === button.dataset.persona) return;
  state = createJourney(button.dataset.persona, state.mode);
  const url = new URL(location.href);
  url.searchParams.set('p', state.persona);
  history.replaceState(null, '', url);
  render();
  set('announcement', describeStep().title);
}));
document.querySelectorAll('input[name="mode"]').forEach(input => input.addEventListener('change', () => {
  state = createJourney(state.persona, input.value);
  render();
  set('announcement', 'เปลี่ยนวิธีตรวจแล้ว · ' + describeStep().title);
}));
document.querySelectorAll('.exceptions button').forEach(button => button.addEventListener('click', () => apply(button.dataset.action)));
render();
